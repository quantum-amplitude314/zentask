import {Box, Button, Flex, Heading, Image, Stack, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useLoad} from '../api/useLoad';
import {useTodoActions} from '../api/useTodoActions';
import emptyUrl from '../assets/empty.svg';
import addIcon from '../assets/icons/icon-add.svg';
import {useUser} from '../auth/AuthContext';
import {AssetIcon} from '../components/AssetIcon';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {ErrorMessage} from '../components/ErrorMessage';
import {RequestError} from '../components/RequestError';
import type {Todo} from '../components/TodoItem';
import {TodoSection} from '../components/TodoSection';

const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'long',
  year: 'numeric',
});

export function TodoListPage() {
  const {t} = useTranslation();
  const {username} = useUser();
  const todos = useLoad('todos', () => settle(api.GET('/api/todos')));
  const actions = useTodoActions({
    onToggled: (changed) =>
      todos.update((list) => list.map((todo) => (todo.key === changed.key ? changed : todo))),
    onDeleted: (key) => todos.update((list) => list.filter((todo) => todo.key !== key)),
  });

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
        <Button asChild flexShrink="0">
          <Link to="/todos/new">
            {t('todos.add')}
            <AssetIcon src={addIcon} />
          </Link>
        </Button>
      </Flex>
      {actions.failed && <ErrorMessage>{t('request.failed')}</ErrorMessage>}
      {todos.state.status === 'loading' && <DelayedSpinner />}
      {todos.state.status === 'failed' && <RequestError onRetry={todos.retry} />}
      {todos.state.status === 'ready' && (
        <TodoGroups todos={todos.state.data} onToggle={actions.toggle} onDelete={actions.remove} />
      )}
    </Card>
  );
}

type TodoGroupsProps = {
  todos: Todo[];
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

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
