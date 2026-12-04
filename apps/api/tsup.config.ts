import { defineConfig } from 'tsup';

export default defineConfig({
  entry: ['src/server.ts', 'src/vercel.ts'],
  format: ['esm'],
  target: 'node22',
  clean: true,
  // O pacote shared é TypeScript puro: é empacotado junto no build.
  noExternal: ['@staimme/shared'],
});
