export * from 'domutils-modern';
export { isTag, isCDATA, isText, isComment, isDocument, hasChildren } from 'domhandler';
export const findOneChild = (test, nodes) => nodes.find(test);
