# domutils compatibility adapter

The dependency override routes legacy domutils consumers through patched upstream
domutils 4 (installed under the npm alias `domutils-modern`). No traversal,
serialization, ordering, or feed implementation is copied or replaced here.

Version 4 removed the domhandler type guard re-exports used by css-select 5 and
other installed consumers, and removed the deprecated `findOneChild` export.
This adapter restores the guards from maintained domhandler and implements
`findOneChild` using the same shallow Array.find behavior as version 3. Both
CommonJS and ESM entry points are supported on the repository's Node versions.

Remove this package and its override when all consumers support domutils 4.
Keep the upstream alias at 4.1.2 or later; the regression checks exercise legacy
parser nodes, deep traversal, node ordering, and nested feed extraction.
