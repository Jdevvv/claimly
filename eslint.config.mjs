import js from '@eslint/js';
import prettier from 'eslint-config-prettier';
import { defineConfig, globalIgnores } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  globalIgnores(['**/dist/', '**/coverage/', '**/.angular/']),
  js.configs.recommended,
  {
    files: ['**/*.ts'],
    extends: [tseslint.configs.recommendedTypeChecked],
    languageOptions: {
      parserOptions: {
        // picks the closest tsconfig for each file (api/ or web/)
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // keep this last, it turns off the rules that clash with Prettier
  prettier,
);
