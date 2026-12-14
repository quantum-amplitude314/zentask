import type {components} from './schema';

type ValidationProblem = components['schemas']['ValidationProblem'];

type FetchResult<T> = {data?: T; error?: unknown; response: {status: number}};

export type FieldErrors = Record<string, string>;

export type Settled<T> =
  | {ok: true; data: T}
  | {ok: false; status: number; fieldErrors: FieldErrors};

export const settle = async <T>(call: Promise<FetchResult<T>>) => {
  try {
    const {data, error, response} = await call;
    const {status} = response;
    if (status < 400) {
      const success: Settled<T> = {ok: true, data: data as T};

      return success;
    }

    const violations = status === 422 ? (error as ValidationProblem).violations : [];
    const failure: Settled<T> = {
      ok: false,
      status,
      fieldErrors: Object.fromEntries(
        violations.map(({propertyPath, title}) => [propertyPath, title])
      ),
    };

    return failure;
  } catch {
    const unreachable: Settled<T> = {ok: false, status: 0, fieldErrors: {}};

    return unreachable;
  }
};
