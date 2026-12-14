// A stand-in for src/api/client in screen tests. The HTTP layer itself needs no tests here: tsc
// checks every call against the schema, and the backend tests check every response.

type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Route = `${Method} ${string}`;
type Reply = {status: number; body?: unknown} | 'network error';

const replies = new Map<Route, Reply[]>();

/** Queues the replies for a method and path template; the last one repeats. */
export const reply = (route: Route, ...queued: Reply[]) => {
  replies.set(route, queued);
};

const respond = (method: Method) => async (path: string) => {
  const queue = replies.get(`${method} ${path}`);
  if (!queue) throw new Error(`No reply for ${method} ${path}`);

  const next = queue.length > 1 ? queue.shift()! : queue[0];
  if (next === 'network error') throw new TypeError('Failed to fetch');

  const ok = next.status < 400;
  const result = {
    data: ok ? next.body : undefined,
    error: ok ? undefined : (next.body ?? {}),
    response: {ok, status: next.status},
  };

  return result;
};

export const fakeApi = {
  GET: jest.fn(respond('GET')),
  POST: jest.fn(respond('POST')),
  PUT: jest.fn(respond('PUT')),
  DELETE: jest.fn(respond('DELETE')),
};

afterEach(() => {
  replies.clear();
  jest.clearAllMocks();
});
