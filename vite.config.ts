import {defineConfig} from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      babel: {
        plugins: ['babel-plugin-react-compiler'],
      },
    }),
  ],
  server: {
    proxy: {
      '/api': {
        // The backend from compose.yaml.
        target: 'http://localhost:8000',
        // Keep the browser's Host header: the backend's same-origin check compares it with the
        // Origin header. The string shorthand would set this to true.
        changeOrigin: false,
      },
    },
  },
});
