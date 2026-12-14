import type {components} from '../api/schema';

export type TaskValues = components['schemas']['TodoInput'];

export const trimmed = ({title, description}: TaskValues) => ({
  title: title.trim(),
  description: description.trim(),
});

export const canSave = ({values, saved}: {values: TaskValues; saved: TaskValues}) => {
  const current = trimmed(values);
  const original = trimmed(saved);
  const valid = current.title !== '';
  const changed = current.title !== original.title || current.description !== original.description;

  return valid && changed;
};
