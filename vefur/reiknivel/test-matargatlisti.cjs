const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');

const html = fs.readFileSync(path.join(__dirname, 'index.html'), 'utf8');
const script = html.match(/<script id="food-checklist-ui">([\s\S]*?)<\/script>/)[1];
const catalog = JSON.parse(html.match(/const pantryCatalog = (\{[^\n]+\});/)[1]);
const storage = new Map();

class Element {
  children = [];
  dataset = {};
  events = {};
  value = '';
  validity = {valid: true};
  append(...children) {
    for (const child of children) { child.parent = this; this.children.push(child); }
  }
  add(child) { this.append(child); }
  replaceChildren() { this.children = []; }
  addEventListener(event, listener) { this.events[event] = listener; }
  setAttribute(key, value) { this[key] = value; }
  closest() { return this.dataset.row ? this : this.parent.closest(); }
  querySelector(cls) { return this.children.find(child => child.className === cls.slice(1)); }
}
function start() {
  const nodes = new Map([...html.matchAll(/\bid="([^"]+)"/g)].map(match => [match[1], new Element()]));
  const get = id => nodes.get(id);
  let csv = '';
  const document = {
    body: {classList: {toggle() {}}},
    getElementById: get, createElement: () => new Element(),
    addEventListener(event, listener) { assert.equal(event, 'DOMContentLoaded'); listener(); }
  };
  vm.runInNewContext(html.match(/^function csvCell[^\n]+/m)[0] + '\n' + script, {
    pantryCatalog: catalog, document, Option: Element,
    localStorage: {getItem: key => storage.get(key), setItem: (key, value) => storage.set(key, value)},
    window: {location: {hash: '#matargatlisti', pathname: '/reiknivel'}, addEventListener() {}},
    saveFile(content) { csv = content; }
  });
  function filter(id, value) {
    get(id).value = value;
    get(id).events[id === 'foodSearch' ? 'input' : 'change']();
  }
  function check(id) {
    const box = get('foodGroups').children.flatMap(group => group.children.slice(2))
      .map(label => label.children[0]).find(input => input.dataset.foodId === id);
    assert.ok(box, id); box.checked = true; get('foodGroups').events.change({target: box});
  }
  function adjust(id, field, value) {
    const row = get('foodRows').children.find(node => node.dataset.row === id);
    const input = row.children[1].children.map(label => label.children[0]).find(node => node.dataset.field === field);
    input.value = value; get('foodRows').events.input({target: input});
  }
  return {get, filter, check, adjust, exportCsv() { get('foodCSV').events.click(); return csv; }};
}
const t = start();
assert.equal(t.get('foodChecklist').hidden, false);
assert.equal(t.get('foodGroups').children.length, Object.keys(catalog.tips).length);
assert.equal(t.get('foodGroups').children.reduce((sum, group) => sum + group.children.length - 2, 0), catalog.items.length);
t.filter('formFilter', 'dos'); t.filter('roleFilter', 'protein'); t.filter('foodSearch', 'sardinur');
t.check('sardines'); t.adjust('sardines', 'have', '1'); t.adjust('sardines', 'target', '4'); t.adjust('sardines', 'pack', '120 g');
t.filter('foodSearch', ''); t.filter('formFilter', ''); t.filter('roleFilter', ''); t.filter('foodSearch', 'popp');
t.check('popcorn'); t.adjust('popcorn', 'have', '1');
t.get('wishOrganic').checked = true; t.get('wishOrganic').events.change();
t.get('wishGlass').checked = true; t.get('wishGlass').events.change();
const restored = start();
assert.equal(restored.get('foodRows').children.length, 2);
assert.equal(restored.get('wishOrganic').checked, true);
assert.equal(restored.get('wishGlass').checked, true);
const csv = restored.exportCsv();
assert.match(csv, /Sardínur í olíu/);
assert.match(csv, /"120 g";"1";"4";"3"/);
assert.match(csv, /Helst lífrænt vottað, Helst í gleri/);
assert.doesNotMatch(csv, /Poppbaunir/);
console.log('Matargátlisti: val, tvær síur, leit, pakkafjöldi, endurhleðsla og CSV í lagi.');
