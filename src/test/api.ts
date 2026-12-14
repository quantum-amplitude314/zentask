type Method = 'GET' | 'POST' | 'PUT' | 'DELETE';
type Route = `${Method} ${string}`;
type Reply = {status: number; body?: unknown} | 'network error';

const replies = new Map<string, Reply[]>();

export const reply = (routes: Record<Route, Reply | Reply[]>) => {
  for (const [route, queued] of Object.entries(routes)) replies.set(route, [queued].flat());
};

const respond = (method: Method) => async (path: string) => {
  const queue = replies.get(`${method} ${path}`);
  if (!queue) throw new Error(`No reply for ${method} ${path}`);

  const next = queue.length > 1 ? queue.shift()! : queue[0];
  if (next === 'network error') throw new TypeError('Failed to fetch');

  const {status, body} = next;
  const ok = status < 400;
  const result = {
    data: ok ? body : undefined,
    error: ok ? undefined : (body ?? {}),
    response: {ok, status},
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
