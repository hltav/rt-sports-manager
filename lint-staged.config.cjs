module.exports = {
  'apps/api/**/*.{ts,tsx}': [
    'eslint --config apps/api/eslint.config.mjs --no-warn-ignored',
  ],
  '*.{md,json,yml,yaml}': ['prettier --check'],
  'docs/**/*.{md,json,yml,yaml}': ['prettier --check'],
  '.github/**/*.{md,yml,yaml}': ['prettier --check'],
  'apps/web/**/*.{ts,tsx,css,md,json,mjs}': ['prettier --check'],
};
