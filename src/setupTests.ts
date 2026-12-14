import '@testing-library/jest-dom';
import {TextEncoder} from 'util';

class ResizeObserver {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Object.assign(globalThis, {TextEncoder, ResizeObserver});
