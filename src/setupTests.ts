// jest-dom adds custom jest matchers for asserting on DOM nodes.
// allows you to do things like:
// expect(element).toHaveTextContent(/react/i)
// learn more: https://github.com/testing-library/jest-dom
import '@testing-library/jest-dom';
import {TextEncoder} from 'util';

// jsdom has no TextEncoder, which React Router uses, and no ResizeObserver, which Chakra's menus
// use to position themselves.
class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, {TextEncoder, ResizeObserver});
