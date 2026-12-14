import {Box, IconButton, LinkBox, LinkOverlay, Menu, Portal, Text} from '@chakra-ui/react';
import {useTranslation} from 'react-i18next';
import {Link} from 'react-router';
import type {components} from '../api/schema';
import moreIcon from '../assets/icons/icon-more.svg';
import {AssetIcon} from './AssetIcon';
import {RoundCheckbox} from './RoundCheckbox';

export type Todo = components['schemas']['TodoResponse'];

type TodoItemProps = {todo: Todo; onToggle: (todo: Todo) => void; onDelete: (todo: Todo) => void};

export function TodoItem({todo, onToggle, onDelete}: TodoItemProps) {
  const {t} = useTranslation();
  const {key, title, description, done} = todo;

  return (
    <LinkBox as="li" display="flex" gap="3" alignItems="flex-start" py="3">
      <Box position="relative" zIndex="1">
        <RoundCheckbox checked={done} label={title} onToggle={() => onToggle(todo)} />
      </Box>
      <Box flex="1" minW="0">
        <Text
          fontSize="text.small"
          fontWeight="text.alternative"
          color={done ? 'text.tertiary' : undefined}
          overflowWrap="anywhere"
        >
          <LinkOverlay asChild>
            <Link to={`/todos/${key}`}>{title}</Link>
          </LinkOverlay>
          <Text as="span" fontFamily="mono" fontSize="11px" color="text.tertiary" ms="2">
            {key}
          </Text>
        </Text>
        {description && (
          <Text fontSize="12px" color="text.tertiary" mt="0.5" overflowWrap="anywhere">
            {description}
          </Text>
        )}
      </Box>
      <Menu.Root positioning={{placement: 'bottom-end'}}>
        <Menu.Trigger asChild>
          <IconButton
            variant="ghost"
            size="xs"
            borderRadius="6px"
            color="text.secondary"
            position="relative"
            zIndex="1"
            aria-label={t('todo.actions', {title})}
          >
            <AssetIcon src={moreIcon} />
          </IconButton>
        </Menu.Trigger>
        <Portal>
          <Menu.Positioner>
            <Menu.Content minW="150px">
              <Menu.Item value="toggle" onSelect={() => onToggle(todo)}>
                {t(done ? 'todo.markIncomplete' : 'todo.complete')}
              </Menu.Item>
              <Menu.Item value="edit" asChild>
                <Link to={`/todos/${key}/edit`}>{t('todo.edit')}</Link>
              </Menu.Item>
              <Menu.Item value="delete" color="text.danger" onSelect={() => onDelete(todo)}>
                {t('todo.delete')}
              </Menu.Item>
            </Menu.Content>
          </Menu.Positioner>
        </Portal>
      </Menu.Root>
    </LinkBox>
  );
}
