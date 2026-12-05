import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import ts from 'typescript';

// Exercise the actual SFC edit handler with the form and service boundary mocked.
const source = readFileSync(new URL('../src/plugins/view/components/group.vue', import.meta.url), 'utf8');
const script = source.match(/<script[^>]*>([\s\S]*?)<\/script>/)[1];
const ast = ts.createSourceFile('group.ts', script, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
const edit = ast.statements.find(node => ts.isFunctionDeclaration(node) && node.name?.text === 'edit');
assert.ok(edit, 'view group edit handler exists');
const compiled = ts.transpileModule(edit.getText(ast), {
  compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.None }
}).outputText;

function setup(item) {
  let options;
  const calls = [];
  const config = {
    label: '分类',
    service: {
      add: async data => calls.push(['add', data]),
      update: async data => calls.push(['update', data])
    },
    onEdit: () => ({ width: '420px' })
  };
  const handler = new Function('Form', 'config', 't', 'ElMessage', 'assign', 'refresh',
    `${compiled}; return edit;`)(
    { value: { open: value => { options = value; } } }, config, value => value,
    { success() {}, error() {} }, Object.assign, () => {}
  );
  handler(item);
  return { options, calls };
}

for (const [name, item, expected] of [
  ['top-level category', undefined, 'add'],
  ['new child with parent defaults', { parentId: 11, orderNum: 1 }, 'add'],
  ['existing child', { id: 12, parentId: 11, name: '旧名称' }, 'update']
]) {
  test(name, async () => {
    const { options, calls } = setup(item);
    assert.equal(options.title, expected === 'add' ? '添加分类' : '编辑分类');
    if (item?.parentId) assert.equal(options.form.parentId, 11);
    const payload = { ...options.form, name: '数码', code: 'digital' };
    options.on.submit(payload, { close() {}, done() {} });
    await new Promise(resolve => setImmediate(resolve));
    assert.deepEqual(calls, [[expected, payload]]);
    if (expected === 'add' && item) assert.equal(item.name, undefined);
    if (expected === 'update') assert.equal(item.name, '数码');
  });
}
