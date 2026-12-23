import js from '@eslint/js'
import globals from 'globals'
import reactHooks from 'eslint-plugin-react-hooks'
import reactRefresh from 'eslint-plugin-react-refresh'
import tseslint from 'typescript-eslint'
import { globalIgnores } from 'eslint/config'

export default tseslint.config([
  // src/stacks/ui is the open-source base: checked by its own tsc project,
  // not edited on a product, so not linted here.
  globalIgnores(['dist', 'screenshots', '**/.nfs*', 'src/stacks/ui']),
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
      // platform; the house has a styled equivalent for each.
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXOpeningElement[name.name='input'] JSXAttribute[name.name='type'][value.value=/^(date|datetime-local|month|week|time|color)$/]",
          message: 'Native browser pickers are banned. Use DatePicker or TimeInput from @/stacks/ui.',
        },
        {
          selector: "JSXOpeningElement[name.name='select']",
          message: 'Native <select> is banned. Use Select from @/stacks/ui/select.',
        },
      ],
    },
  },
  // The icon set exports its glyphs beside the helper that draws them.
  {
    files: ['src/house/icons.tsx'],
    rules: {
      'react-refresh/only-export-components': 'off',
    },
  },
])
