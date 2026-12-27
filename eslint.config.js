import eslint from '@eslint/js';
import angular from 'angular-eslint';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

function selectors(prefix) {
  return {
    '@angular-eslint/component-selector': [
      'error',
      { type: 'element', prefix, style: 'kebab-case' },
    ],
    '@angular-eslint/directive-selector': [
      'error',
      { type: 'attribute', prefix, style: 'camelCase' },
    ],
  };
}

export default defineConfig(
  globalIgnores(['dist/', '.angular/', '.claude/', 'coverage/']),
  {
    files: ['**/*.ts'],
    extends: [
      eslint.configs.recommended,
      tseslint.configs.strict,
      tseslint.configs.stylistic,
      angular.configs.tsRecommended,
    ],
    processor: angular.processInlineTemplates,
    rules: {
      // Such as those of a template context guard, which only matter for their types.
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
    },
  },
  { files: ['projects/ngvz/**/*.ts'], rules: selectors('ngvz') },
  { files: ['projects/demo/**/*.ts'], rules: selectors('app') },
  {
    files: ['**/*.spec.ts'],
    rules: {
      '@typescript-eslint/no-non-null-assertion': 'off',
      '@angular-eslint/component-selector': 'off',
    },
  },
  { files: ['**/*.html'], extends: [angular.configs.templateRecommended] },
);
