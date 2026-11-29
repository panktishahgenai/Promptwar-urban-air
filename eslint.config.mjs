// Type-aware, strict linting for production code, plus enforced naming and documentation
// standards (see docs/CONVENTIONS.md). oxlint (fast, caps on size and complexity) runs
// alongside this; tests are covered by oxlint and tsc only, because mocks and fixtures
// legitimately bend the strictest type rules.
import jsdoc from 'eslint-plugin-jsdoc';
import sonarjs from 'eslint-plugin-sonarjs';
import tseslint from 'typescript-eslint';

/** Documented parameters and return values are required on the public (exported) API. */
const EXPORTED_FUNCTIONS = [
  'ExportNamedDeclaration > FunctionDeclaration',
  'ExportNamedDeclaration > VariableDeclaration > VariableDeclarator > ArrowFunctionExpression',
];

const BOOLEAN_PREFIXES = ['is', 'has', 'should', 'can', 'did', 'will'];

export default tseslint.config(
  { files: ['src/**/*.ts', 'api/**/*.ts'] },
  ...tseslint.configs.strictTypeChecked,
  ...tseslint.configs.stylisticTypeChecked,
  sonarjs.configs.recommended,
  jsdoc.configs['flat/recommended-typescript-error'],
  {
    languageOptions: {
      parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname },
    },
    rules: {
      // Naming: camelCase values, PascalCase types, UPPER_CASE constants, is/has/... booleans.
      '@typescript-eslint/naming-convention': [
        'error',
        { selector: 'default', format: ['camelCase'] },
        { selector: 'import', format: null },
        { selector: 'variable', format: ['camelCase', 'UPPER_CASE'] },
        {
          selector: ['variable', 'parameter'],
          types: ['boolean'],
          format: ['PascalCase'],
          prefix: BOOLEAN_PREFIXES,
        },
        {
          selector: 'function',
          format: ['camelCase'],
          filter: { regex: '^POST$', match: false },
        },
        { selector: 'function', format: null, filter: { regex: '^POST$', match: true } },
        { selector: 'typeLike', format: ['PascalCase'] },
        {
          selector: ['objectLiteralProperty', 'typeProperty', 'objectLiteralMethod'],
          format: null,
        },
      ],
      // Documentation: every function, interface and type has a description; the public API
      // also documents each parameter and return value.
      'jsdoc/require-jsdoc': [
        'error',
        {
          publicOnly: false,
          require: { FunctionDeclaration: true, ArrowFunctionExpression: false },
          contexts: [
            'TSInterfaceDeclaration',
            'TSTypeAliasDeclaration',
            'VariableDeclaration > VariableDeclarator > ArrowFunctionExpression',
          ],
        },
      ],
      'jsdoc/require-description': 'error',
      'jsdoc/tag-lines': ['error', 'never', { startLines: 1 }],
      'jsdoc/require-param': ['error', { contexts: EXPORTED_FUNCTIONS }],
      'jsdoc/require-param-description': 'error',
      'jsdoc/require-returns': ['error', { contexts: EXPORTED_FUNCTIONS }],
      'jsdoc/require-returns-description': 'error',
    },
  },
);
