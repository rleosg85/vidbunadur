import assert from 'node:assert/strict';
import {readFile, writeFile} from 'node:fs/promises';

const source = new URL('../../gogn/matargatlisti/matvorur.json', import.meta.url);
const page = new URL('./index.html', import.meta.url);
const catalog = JSON.parse(await readFile(source, 'utf8'));
const names = new Set();
const ids = new Set();
for (const item of catalog.items) {
  assert(typeof item.name === 'string' && item.name.trim() && !names.has(item.name));
  assert(/^[a-z0-9-]+$/.test(item.id) && !ids.has(item.id));
  assert(catalog.tips[item.group] && item.forms.length && item.roles.length);
  assert(item.forms.every(form => Object.hasOwn(catalog.forms, form)));
  assert(item.roles.every(role => Object.hasOwn(catalog.roles, role)));
  names.add(item.name);
  ids.add(item.id);
}
const original = await readFile(page, 'utf8');
const statement = /const pantryCatalog = \{.*\};$/gm;
assert.equal([...original.matchAll(statement)].length, 1);
const json = JSON.stringify(catalog).replaceAll('<', '\\u003c');
const updated = original.replace(statement, () => 'const pantryCatalog = ' + json + ';');
if (process.argv.includes('--check')) {
  assert.equal(updated === original, true, 'Uppfæra þarf innbyggða vörulistann.');
} else if (updated !== original) {
  await writeFile(page, updated, 'utf8');
}
console.log(ids.size + ' matvörur, ' + Object.keys(catalog.tips).length + ' flokkar.');
