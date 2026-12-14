type FetchResult<T> = {data?: T; response: {status: number}};

export type Settled<T> = {ok: true; data: T} | {ok: false; status: number};

/** Waits for an API call. A network failure counts as status 0, as in XMLHttpRequest. */
export const settle = async <T>(call: Promise<FetchResult<T>>): Promise<Settled<T>> => {
  try {
    const {data, response} = await call;
    const settled: Settled<T> =
      response.status < 400 ? {ok: true, data: data as T} : {ok: false, status: response.status};

    return settled;
  } catch {
    return {ok: false, status: 0};
  }
};
