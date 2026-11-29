import { defineConfig } from 'vitest/config';

export default defineConfig({
  // Relative asset paths, so the built page works at a site root (Vercel) and under a
  // sub-path (GitHub Pages: https://<user>.github.io/<repo>/).
  base: './',
  test: {
    include: ['tests/**/*.test.ts'],
    setupFiles: ['tests/silence-logs.ts'],
    coverage: {
      provider: 'v8',
      include: ['src/**/*.ts', 'api/**/*.ts'],
      exclude: ['src/main.ts', 'src/types.ts'],
      reporter: ['text', 'text-summary'],
    },
  },
});
