import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import { defineConfig, globalIgnores } from 'eslint/config'

// --- ESLint flat config for the React + Vite frontend ---
export default defineConfig([
  // Ignore the dist build output directory
  globalIgnores(['dist']),

  {
    // Apply to all JS and JSX files
    files: ['**/*.{js,jsx}'],
    extends: [
      js.configs.recommended,                    // Base JavaScript recommended rules
      reactHooks.configs.flat.recommended,       // React Hooks rules
      reactRefresh.configs.vite,                 // React Fast Refresh rules
    ],
    languageOptions: {
      globals: globals.browser,                  // Browser globals (window, document, etc.)
      parserOptions: { ecmaFeatures: { jsx: true } }, // Enable JSX parsing
    },
  },
])
