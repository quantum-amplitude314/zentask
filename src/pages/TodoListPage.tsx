import {Box, Flex, Heading, Image, Stack, Text} from '@chakra-ui/react';
import {useState} from 'react';
import {useTranslation} from 'react-i18next';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useLoad} from '../api/useLoad';
import emptyUrl from '../assets/empty.svg';
import {useAuth, useUser} from '../auth/AuthContext';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {RequestError} from '../components/RequestError';
import type {Todo} from '../components/TodoItem';
import {TodoSection} from '../components/TodoSection';

// The prototype's date under the greeting, such as "14 December 2026".
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function TodoListPage() {
  const {t} = useTranslation();
  const {setUser} = useAuth();
  const {username} = useUser();
  const todos = useLoad('todos', () => settle(api.GET('/api/todos')));
  const [actionFailed, setActionFailed] = useState(false);

  const fail = (status: number) => (status === 401 ? setUser(null) : setActionFailed(true));

  // The server's answer replaces the todo, so the list shows what was saved.
  const toggle = async ({key, done}: Todo) => {
    setActionFailed(false);
    const init = {params: {path: {key}}};
    const result = await settle(
      done
        ? api.POST('/api/todos/{key}/incomplete', init)
        : api.POST('/api/todos/{key}/complete', init)
    );
    if (result.ok)
      todos.update((list) => list.map((todo) => (todo.key === key ? result.data : todo)));
    else fail(result.status);
  };

  const remove = async ({key}: Todo) => {
    setActionFailed(false);
    const result = await settle(api.DELETE('/api/todos/{key}', {params: {path: {key}}}));
    if (result.ok) todos.update((list) => list.filter((todo) => todo.key !== key));
    else fail(result.status);
  };

  return (
    <Card>
      <Flex justify="space-between" align="flex-start" gap="3" mb="4">
        <Box minW="0">
          <Heading as="h1" fontSize="heading.3" fontWeight="heading.1" overflowWrap="anywhere">
            {t('todos.greeting', {username})}
          </Heading>
          <Text fontSize="text.small" color="text.tertiary">
            {dateFormat.format(new Date())}
          </Text>
        </Box>
      </Flex>
      {actionFailed && (
        <Text role="alert" color="text.danger" fontSize="text.small">
          {t('request.failed')}
        </Text>
      )}
      {todos.state.status === 'loading' && <DelayedSpinner />}
      {todos.state.status === 'failed' && <RequestError onRetry={todos.retry} />}
      {todos.state.status === 'ready' && (
        <TodoGroups todos={todos.state.data} onToggle={toggle} onDelete={remove} />
      )}
    </Card>
  );
}

type TodoGroupsProps = {
  todos: Todo[];
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

/** Open todos under To-do, or the empty state when there are none; then the completed ones. */
function TodoGroups({todos, onToggle, onDelete}: TodoGroupsProps) {
  const {t} = useTranslation();
  const open = todos.filter(({done}) => !done);
  const completed = todos.filter(({done}) => done);

  return (
    <>
      {open.length > 0 ? (
        <TodoSection title={t('todos.toDo')} todos={open} onToggle={onToggle} onDelete={onDelete} />
      ) : (
        <Stack align="center" gap="0" pt="2" pb="4" textAlign="center">
          <Image src={emptyUrl} alt="" w="150px" />
          <Text fontSize="text.small" fontWeight="bold" mt="2">
            {t('todos.emptyTitle')}
          </Text>
          <Text fontSize="12px" color="text.secondary">
            {t('todos.emptyText')}
          </Text>
        </Stack>
      )}
      {completed.length > 0 && (
        <TodoSection
          title={t('todos.completed')}
          todos={completed}
          onToggle={onToggle}
          onDelete={onDelete}
        />
      )}
    </>
  );
}
