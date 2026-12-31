// https://docs.expo.dev/guides/using-eslint/
const { defineConfig } = require('eslint/config');
const expoConfig = require('eslint-config-expo/flat');

module.exports = defineConfig([
  expoConfig,
  { ignores: ['dist/*'] },
  {
    files: ['**/*.ts', '**/*.tsx'],
    // TypeScript already checks these names, and the rule does not see enums in some Expo packages.
    rules: { 'import/namespace': 'off' },
  },
]);
