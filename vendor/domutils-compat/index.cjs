const modern = require('domutils-modern');
const { isTag, isCDATA, isText, isComment, isDocument, hasChildren } = require('domhandler');

module.exports = { ...modern, isTag, isCDATA, isText, isComment, isDocument, hasChildren, findOneChild: (test, nodes) => nodes.find(test) };
