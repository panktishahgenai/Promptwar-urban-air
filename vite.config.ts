import { defineConfig } from 'vitest/config';

export default defineConfig({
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
