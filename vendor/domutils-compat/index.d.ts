export * from 'domutils-modern';
export { isTag, isCDATA, isText, isComment, isDocument, hasChildren } from 'domhandler';
import type { AnyNode } from 'domhandler';
export declare function findOneChild(test: (node: AnyNode) => boolean, nodes: AnyNode[]): AnyNode | undefined;
