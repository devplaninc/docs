const assert = require('node:assert/strict');
const { test } = require('node:test');
const { load } = require('cheerio');
const parse5 = require('parse5');

test('HTML parsing and selectors accept consecutive low surrogates', () => {
  for (const text of ['\uDC00\uDC00', 'before\uDFFF\uDC00after', '\uD800\uDC00']) {
    const html = `<p class="target">${text}</p>`;
    assert.equal(parse5.serialize(parse5.parseFragment(html)), html);
    const $ = load(html);
    assert.equal($('p.target:not(.absent)').text(), text);
    assert.equal($('body:has(p.target)').length, 1);
  }
});
