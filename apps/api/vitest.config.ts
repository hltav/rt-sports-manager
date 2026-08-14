import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    tsconfigPaths: true,
  },
  test: {
    globals: true,
    environment: 'node',
    // include: [
    //   'src/**/*.spec.ts',
    //   'src/**/*.test.ts',
    //   'test/**/*.spec.ts',
    //   'test/**/*.test.ts',
    // ],
    include: ['**/*.vitest.spec.ts'],
    setupFiles: ['./test/setup.ts'],
    coverage: {
      provider: 'v8',
      reporter: ['text', 'html'],
      thresholds: {
        lines: 80,
        functions: 80,
        branches: 80,
        statements: 80,
      },
    },
  },
});
