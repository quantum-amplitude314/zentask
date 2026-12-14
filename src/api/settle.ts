import type {components} from './schema';

type ValidationProblem = components['schemas']['ValidationProblem'];

type FetchResult<T> = {data?: T; error?: unknown; response: {status: number}};

/** The message for each invalid field, by its name. */
export type FieldErrors = Record<string, string>;

export type Settled<T> =
  | {ok: true; data: T}
  | {ok: false; status: number; fieldErrors: FieldErrors};

/**
 * Waits for an API call. A network failure counts as status 0, as in XMLHttpRequest. A 422 gives
 * the message for each field; other failures give none.
 */
export const settle = async <T>(call: Promise<FetchResult<T>>): Promise<Settled<T>> => {
  try {
    const {data, error, response} = await call;
    const {status} = response;
    if (status < 400) return {ok: true, data: data as T};

    // The schema gives every 422 its violations, and the backend tests hold the API to it.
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
    return {ok: false, status: 0, fieldErrors: {}};
  }
};
