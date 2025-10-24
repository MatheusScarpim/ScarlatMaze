module.exports = {
  root: true,
  env: {
    browser: true,
    es2022: true
  },
  extends: [
    'plugin:vue/vue3-recommended',
    '@vue/eslint-config-typescript',
    '@vue/eslint-config-prettier'
  ],
  parserOptions: {
    project: ['./tsconfig.app.json'],
    extraFileExtensions: ['.vue']
  },
  rules: {
    'vue/multi-word-component-names': 'off'
  }
};
