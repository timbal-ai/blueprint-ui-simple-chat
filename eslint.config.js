import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
  globalIgnores(['dist', 'screenshots', '**/.nfs*']),
  {
    files: ['**/*.{ts,tsx}'],
    extends: [
      js.configs.recommended,
      tseslint.configs.recommended,
      reactHooks.configs['recommended-latest'],
      reactRefresh.configs.vite,
    ],
    languageOptions: {
      ecmaVersion: 2020,
      globals: globals.browser,
    },
    rules: {
      // The browser's own pickers cannot take the theme and differ per
      // platform; layer 1 has a styled equivalent for each.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXOpeningElement[name.name='input'] JSXAttribute[name.name='type'][value.value=/^(date|datetime-local|month|week|time|color)$/]",
          message: 'Native browser pickers are banned. Use DatePicker from @/ui/date-picker.',
        },
        {
          selector: "JSXOpeningElement[name.name='select']",
          message: 'Native <select> is banned. Use Select from @/ui/select.',
        },
      ],
    },
  },
  // Primitives export their variant helpers (`buttonVariants`) next to the
  // component, and a gallery demo default-exports a description object.
  {
    files: ['src/ui/**/*.{ts,tsx}', 'src/gallery/demos/**/*.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
