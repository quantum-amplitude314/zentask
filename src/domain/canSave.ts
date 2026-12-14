import type {TaskValues} from '../api/types';

export const trimmed = ({title, description}: TaskValues) => ({
  title: title.trim(),
  description: description.trim(),
});

export const canSave = ({values, saved}: {values: TaskValues; saved: TaskValues}) => {
  const {title, description} = trimmed(values);
  const {title: savedTitle, description: savedDescription} = trimmed(saved);
  const valid = title !== '';
  const changed = title !== savedTitle || description !== savedDescription;

  return valid && changed;
};
