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
        // Rattache chaque fichier au tsconfig le plus proche (api/ ou web/).
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
  },
  // En dernier : désactive les règles de style qui entreraient en conflit avec Prettier.
  prettier,
);
