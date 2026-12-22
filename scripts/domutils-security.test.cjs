const assert = require('node:assert/strict');
const { spawnSync } = require('node:child_process');
const { test } = require('node:test');
const dom = require('domutils');
const { parseDocument } = require('htmlparser2');

test('legacy parser nodes work with CJS and ESM domutils consumers', async () => {
  const esm = await import('domutils');
  const doc = parseDocument('<main><!--comment--><p id="first">one</p><p>two</p></main>');
  const main = doc.children[0];
  for (const api of [dom, esm]) {
    assert.equal(api.isDocument(doc), true);
    assert.equal(api.isTag(main), true);
    assert.equal(api.hasChildren(main), true);
    assert.equal(api.isComment(main.children[0]), true);
    assert.equal(api.isText(main.children[1].children[0]), true);
    assert.equal(api.isCDATA(main), false);
    assert.equal(api.findOneChild(api.isTag, main.children), main.children[1]);
    assert.equal(api.findOneChild(() => false, main.children), undefined);
    assert.equal(api.getElementById('first', doc.children), main.children[1]);
    assert.equal(api.textContent(doc), 'onetwo');
    assert.equal(api.getOuterHTML(main), '<main><!--comment--><p id="first">one</p><p>two</p></main>');
  }
});

test('deep trees, sibling ordering and nested feeds finish without unbounded traversal', () => {
  const result = spawnSync(process.execPath, ['-e', `
    const assert = require('node:assert/strict');
    const d = require(${JSON.stringify(require.resolve('domutils'))});
    const {parseDocument} = require(${JSON.stringify(require.resolve('htmlparser2'))});
    const deep = parseDocument('<div>'.repeat(20000) + '<b id="target">text</b>' + '</div>'.repeat(20000));
    for (const fn of [d.textContent, d.getText, d.innerText]) assert.equal(fn(deep.children), 'text');
    const match = n => n.name === 'b';
    assert.equal(d.findOne(match, deep.children).attribs.id, 'target');
    assert.equal(d.existsOne(match, deep.children), true);
    assert.equal(d.getElementById('target', deep.children).name, 'b');
    assert.equal(d.find(match, deep.children, true, Infinity).length, 1);
    assert.equal(d.findAll(match, deep.children).length, 1);
    const siblings = parseDocument('<i>x</i>'.repeat(20000)).children;
    assert.equal(d.compareDocumentPosition(siblings[0], siblings.at(-1)), d.DocumentPosition.PRECEDING);
    assert.deepEqual(d.uniqueSort([...siblings].reverse()), siblings);
    assert.equal(d.removeSubsets([...siblings]).length, siblings.length);
    assert.equal(d.findAll(() => true, siblings).length, siblings.length);
    assert.equal(d.find(d.isTag, siblings, true, Infinity).length, siblings.length);
    const feed = parseDocument('<rss><channel>' + '<item>'.repeat(1000) + '<media:content url="x"/>'.repeat(1000) + '</item>'.repeat(1000) + '</channel></rss>', {xmlMode:true});
    const parsed = d.getFeed(feed.children);
    assert.equal(parsed.items.length, 1);
    assert.equal(parsed.items[0].media.length, 1000);
  `], {encoding: 'utf8', timeout: 10000});
  assert.ifError(result.error);
  assert.equal(result.status, 0, result.stderr);
});

test('Docusaurus error formatting uses patched domutils with its legacy parsers', () => {
  const { createRequire } = require('node:module');
  const renderRequire = createRequire(require.resolve('renderkid'));
  for (const consumer of ['css-select', 'htmlparser2']) {
    const consumerRequire = createRequire(renderRequire.resolve(consumer));
    assert.equal(consumerRequire('domutils').textContent, dom.textContent);
  }
  const RenderKid = require('renderkid');
  const PrettyError = require('pretty-error');
  const output = new RenderKid().render('<div><span>legacy error formatting</span></div>');
  assert.match(output, /legacy error formatting/);
  assert.match(new PrettyError().render(new Error('parser security check')), /parser security check/);
});
