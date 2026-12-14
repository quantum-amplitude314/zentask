import {canSave} from './canSave';

const saved = {title: 'Lunch with Eddie', description: 'At noon.'};
const blank = {title: '', description: ''};

test.each([
  {change: 'none', values: saved, saved, expected: false},
  {change: 'edits reverted', values: {...saved}, saved, expected: false},
  {change: 'a new title', values: {...saved, title: 'Dinner with Eddie'}, saved, expected: true},
  {change: 'a new description', values: {...saved, description: 'At one.'}, saved, expected: true},
  {change: 'title of spaces', values: {...saved, title: '   '}, saved, expected: false},
  {
    change: 'spaces around the saved values',
    values: {title: ' Lunch with Eddie ', description: 'At noon. '},
    saved,
    expected: false,
  },
  {
    change: 'a new task with title',
    values: {...blank, title: 'Buy milk'},
    saved: blank,
    expected: true,
  },
])('change: $change → can save: $expected', ({values, saved: savedValues, expected}) => {
  expect(canSave({values, saved: savedValues})).toBe(expected);
});
