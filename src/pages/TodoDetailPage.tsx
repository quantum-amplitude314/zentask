import {Box, Button, Flex, Heading, IconButton, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link, Navigate, useNavigate, useParams} from 'react-router';
import {api} from '../api/client';
import {settle} from '../api/settle';
import {useLoad} from '../api/useLoad';
import {useTodoActions} from '../api/useTodoActions';
import backIcon from '../assets/icons/icon-backwards.svg';
import checkIcon from '../assets/icons/icon-check.svg';
import {AssetIcon} from '../components/AssetIcon';
import {Card} from '../components/Card';
import {DelayedSpinner} from '../components/DelayedSpinner';
import {ErrorMessage} from '../components/ErrorMessage';
import {RequestError} from '../components/RequestError';
import type {Todo} from '../components/TodoItem';

export function TodoDetailPage() {
  const {t} = useTranslation();
  const navigate = useNavigate();
  const {key = ''} = useParams();
  const todo = useLoad(key, () => settle(api.GET('/api/todos/{key}', {params: {path: {key}}})));
  const actions = useTodoActions({
    onToggled: (changed) => todo.update(() => changed),
    onDeleted: () => navigate('/', {replace: true}),
  });
  const {state} = todo;
  if (state.status === 'failed' && state.httpStatus === 404) return <Navigate to="/" replace />;

  return (
    <Card>
      <Flex align="center" gap="3" mb="6">
        <IconButton
          asChild
          size="xs"
          borderRadius="full"
          bg="fill.gray"
          color="text.primary"
          _hover={{bg: 'fill.grayHover'}}
          aria-label={t('detail.back')}
        >
          <Link to="/">
            <AssetIcon src={backIcon} />
          </Link>
        </IconButton>
        {state.status === 'ready' && (
          <>
            <Heading
              as="h1"
              fontSize="heading.3"
              fontWeight="heading.1"
              overflowWrap="anywhere"
              minW="0"
            >
              {state.data.title}
            </Heading>
            <Text fontFamily="mono" fontSize="11px" color="text.tertiary">
              {state.data.key}
            </Text>
          </>
        )}
      </Flex>
      {state.status === 'loading' && <DelayedSpinner />}
      {state.status === 'failed' && <RequestError onRetry={todo.retry} />}
      {state.status === 'ready' && (
        <>
          <TodoDescription description={state.data.description} />
          {actions.failed && <ErrorMessage mb="4">{t('request.failed')}</ErrorMessage>}
          <TodoActions todo={state.data} onToggle={actions.toggle} onDelete={actions.remove} />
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
  const {done} = todo;

  return (
    <Flex wrap="wrap" align="center" gap="3">
      <Button variant="plain" px="2" onClick={() => onToggle(todo)}>
        <CheckCircle checked={done} />
        {t(done ? 'todo.markIncomplete' : 'detail.markCompleted')}
      </Button>
      <Button
        w={{base: 'full', sm: 'auto'}}
        bg="fill.gray"
        color="text.danger"
        _hover={{bg: 'fill.grayHover'}}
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
