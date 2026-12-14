import createClient from 'openapi-fetch';
import type {paths} from './schema';

// Relative URLs: the dev server proxies /api to the backend, and the browser sends the session
// cookie to its own origin.
export const api = createClient<paths>();
