import {Box, Heading} from '@chakra-ui/react';
import {useId} from 'react';
import {type Todo, TodoItem} from './TodoItem';

type TodoSectionProps = {
  title: string;
  todos: Todo[];
  onToggle: (todo: Todo) => void;
  onDelete: (todo: Todo) => void;
};

/** A titled group of the list, such as To-do or Completed. */
export function TodoSection({title, todos, onToggle, onDelete}: TodoSectionProps) {
  const headingId = useId();

  return (
    <Box as="section" aria-labelledby={headingId} mt="6">
      <Heading
        as="h2"
        id={headingId}
        fontSize="text.small"
        fontWeight="heading.2"
        pb="2"
        borderBottomWidth="1px"
        borderColor="fill.grayHover"
      >
        {title}
      </Heading>
      <Box as="ul" listStyleType="none">
        {todos.map((todo) => (
          <TodoItem key={todo.key} todo={todo} onToggle={onToggle} onDelete={onDelete} />
        ))}
      </Box>
    </Box>
  );
}
