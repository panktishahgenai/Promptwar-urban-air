// Type-aware, strict linting for production code. oxlint (fast, caps on size and
// complexity) runs alongside this; tests are covered by oxlint and tsc only, because
// mocks and fixtures legitimately bend the strictest type rules.
import sonarjs from 'eslint-plugin-sonarjs';
import tseslint from 'typescript-eslint';

export default tseslint.config(
  { files: ['src/**/*.ts', 'api/**/*.ts'] },
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  sonarjs.configs.recommended,
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
  },
);
