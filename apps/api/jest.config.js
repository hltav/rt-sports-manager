/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  rootDir: '.',

  moduleFileExtensions: ['js', 'json', 'ts'],

  // Equivalente ao include: ['**/*.vitest.spec.ts']
  testMatch: ['**/*.jest.spec.ts', '**/*.jest.test.ts'],

  // Equivalente ao setupFiles do Vitest
  setupFilesAfterEnv: ['<rootDir>/test/setup.ts'],

  transform: {
    '^.+\\.ts$': ['ts-jest', { tsconfig: 'tsconfig.jest.json' }],
    '^.+\\.js$': [
      'babel-jest',
      {
        plugins: [
          require.resolve('./test/babel-transform-import-meta-url.js'),
          '@babel/plugin-transform-modules-commonjs',
        ],
      },
    ],
  },
  transformIgnorePatterns: ['/node_modules/(?!@nestjs/)'],

  // Equivalente ao alias/path mapping
  moduleNameMapper: {
    '^src/(.*)$': '<rootDir>/src/$1',
  },

  testPathIgnorePatterns: ['/node_modules/', '/dist/'],

  // Coverage
  collectCoverage: true,
  coverageProvider: 'v8',
  collectCoverageFrom: [
    'src/**/*.{ts,js}',
    '!src/**/*.d.ts',
    '!src/**/*.vitest.spec.ts',
    '!test/**/*.vitest.spec.ts',
    '!src/**/*.jest.spec.ts',
    '!test/**/*.jest.spec.ts',
  ],
  coverageDirectory: './coverage/jest',
  coverageReporters: ['text', 'html'],

  coverageThreshold: {
    global: {
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80,
    },
  },

  verbose: true,
};
