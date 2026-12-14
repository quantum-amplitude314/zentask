import type {components} from './schema';

type Schemas = components['schemas'];

export type User = Schemas['UserResponse'];
export type Credentials = Schemas['RegisterRequest'];
export type Todo = Schemas['TodoResponse'];
export type TaskValues = Schemas['TodoInput'];
