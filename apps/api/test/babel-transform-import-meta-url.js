module.exports = function transformImportMetaUrl() {
  return {
    visitor: {
      MetaProperty(path) {
        const { node, parent } = path;

        if (
          node.meta.name === 'import' &&
          node.property.name === 'meta' &&
          parent.type === 'MemberExpression' &&
          parent.property.type === 'Identifier' &&
          parent.property.name === 'url'
        ) {
          path.parentPath.replaceWithSourceString(
            'require("url").pathToFileURL(__filename).href',
          );
        }
      },
    },
  };
};
