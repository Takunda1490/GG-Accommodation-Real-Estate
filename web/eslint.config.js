import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// --- ESLint flat config for the React + Vite frontend ---
export default defineConfig([
  // Ignore the dist build output directory
  // Ignore build output, vendor bundles, and minified libraries
  globalIgnores(['dist', 'template', 'public', 'node_modules', '**/*.min.js']),
  {
    // Apply to all JS and JSX files
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended, // Base JavaScript recommended rules
      reactHooks.configs.flat.recommended, // React Hooks rules
      reactRefresh.configs.vite, // React Fast Refresh rules
    ],
    languageOptions: {
      globals: globals.browser, // Browser globals (window, document, etc.)
      parserOptions: { ecmaFeatures: { jsx: true } }, // Enable JSX parsing
    },
    rules: {
      // React 19's aggressive setState-in-effect rule — false positives on
      // the fetch-on-mount pattern (setLoading inside a useCallback called
      // from useEffect). Cost is 1 extra render per fetch — acceptable.
      'react-hooks/set-state-in-effect': 'off',
    },
  },

  {
    // Test files — vitest/jest globals
    files: ['tests/**/*.{js,jsx}', '**/*.test.{js,jsx}'],
    languageOptions: {
      globals: {
        describe: 'readonly',
        it: 'readonly',
        expect: 'readonly',
        beforeEach: 'readonly',
        afterEach: 'readonly',
        beforeAll: 'readonly',
        afterAll: 'readonly',
        vi: 'readonly',
        global: 'readonly',
      },
    },
  },
]);
