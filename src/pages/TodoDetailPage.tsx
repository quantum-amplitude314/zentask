import {Box, Button, Flex, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link, Navigate, useNavigate, useParams} from 'react-router';
import type {Todo} from '../api/types';
import {useTodo} from '../api/useTodo';
import {useTodoActions} from '../api/useTodoActions';
import checkIcon from '../assets/icons/icon-check.svg';
import forwardIcon from '../assets/icons/icon-forward.svg';
import {AssetIcon} from '../components/AssetIcon';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {ErrorMessage} from '../components/ErrorMessage';
import {PageHeader} from '../components/PageHeader';
import {RequestError} from '../components/RequestError';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {key = ''} = useParams();
  const {status, todo, missing, retry, update} = useTodo(key);
  const {toggle, remove, failed} = useTodoActions({
    onToggled: (changed) => update(() => changed),
    onDeleted: () => navigate('/', {replace: true}),
  });
  if (missing) return <Navigate to="/" replace />;

  return (
    <Card>
      <PageHeader title={todo?.title} todoKey={todo?.key} />
      {status === 'loading' && <DelayedSpinner />}
      {status === 'failed' && <RequestError onRetry={retry} />}
      {todo && (
        <>
          <TodoDescription description={todo.description} />
          {failed && <ErrorMessage mb="4">{t('request.failed')}</ErrorMessage>}
          <TodoActions todo={todo} onToggle={toggle} onDelete={remove} />
        </>
      )}
    </Card>
  );
}

function TodoDescription({description}: {description: string}) {
  const {t} = useTranslation();

  return description ? (
    <Text fontSize="text.small" whiteSpace="pre-wrap" overflowWrap="anywhere" mb="6">
      {description}
    </Text>
  ) : (
    <Text fontSize="text.small" color="text.tertiary" mb="6">
      {t('detail.noDescription')}
    </Text>
  );
}

type TodoActionsProps = {
  todo: Todo;
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

function TodoActions({todo, onToggle, onDelete}: TodoActionsProps) {
  const {t} = useTranslation();
  const {key, done} = todo;

  return (
    <Flex wrap="wrap" align="center" gap="3">
      <Button asChild w={{base: 'full', sm: 'auto'}}>
        <Link to={`/todos/${key}/edit`}>
          {t('todo.edit')}
          <AssetIcon src={forwardIcon} />
        </Link>
      </Button>
      <Button variant="plain" px="2" onClick={() => onToggle(todo)}>
        <CheckCircle checked={done} />
        {t(done ? 'todo.markIncomplete' : 'detail.markCompleted')}
      </Button>
      <Button
        variant="subtle"
        w={{base: 'full', sm: 'auto'}}
        color="text.danger"
        onClick={() => onDelete(todo)}
      >
        {t('todo.delete')}
      </Button>
    </Flex>
  );
}

function CheckCircle({checked}: {checked: boolean}) {
  return (
    <Box
      as="span"
      display="grid"
      placeItems="center"
      boxSize="5"
      borderRadius="full"
      borderWidth="1.5px"
      borderColor={checked ? 'fill.brand' : 'border.gray'}
      bg={checked ? 'fill.brand' : 'fill.white'}
      color="text.white"
    >
      {checked && <AssetIcon src={checkIcon} />}
    </Box>
  );
}
