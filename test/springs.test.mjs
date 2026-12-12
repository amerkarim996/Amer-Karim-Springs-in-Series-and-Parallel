import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const S = require('../lib.js');
const near = (a, b, tol = 1e-9) => assert.ok(Math.abs(a - b) <= tol * Math.max(1, Math.abs(b)), `${a} != ${b}`);

test('two springs in series are softer than either', () => {
  const r = S.series([100, 200], 10);
  near(r.equivalent, 200 / 3);
  assert.ok(r.equivalent < 100);
  near(r.totalExtension, 0.15);
  near(r.checkExtension, r.totalExtension);
});

test('the same force acts on each spring in series', () => {
  const r = S.series([100, 200], 10);
  near(r.extensions[0] * 100, 10);
  near(r.extensions[1] * 200, 10);
  near(r.extensions[0] + r.extensions[1], r.totalExtension);
});

test('two springs in parallel are stiffer than either', () => {
  const r = S.parallel([100, 200], 0.1);
  near(r.equivalent, 300);
  near(r.totalForce, 30);
  near(r.checkForce, r.totalForce);
});

test('the same extension acts on each spring in parallel', () => {
  const r = S.parallel([100, 200], 0.1);
  near(r.forces[0], 10);
  near(r.forces[1], 20);
  near(r.forces[0] + r.forces[1], r.totalForce);
});

test('identical springs in parallel are n squared times stiffer than in series', () => {
  const r = S.identical(3, 100);
  near(r.seriesEquivalent, 100 / 3);
  near(r.parallelEquivalent, 300);
  near(r.ratio, 9);
});

test('two identical springs give a ratio of four', () => {
  near(S.identical(2, 50).ratio, 4);
  near(S.identical(2, 50).parallelEquivalent, 100);
});

test('equal springs in series halve the stiffness', () => {
  near(S.series([80, 80], 4).equivalent, 40);
});

test('the refusals carry their Arabic messages', () => {
  assert.throws(() => S.series([]), /زنبرك واحد على الأقل/);
  assert.throws(() => S.series([100, 0]), /ثابت الزنبرك رقم 2 لازم يكون أكبر من صفر/);
  assert.throws(() => S.parallel([100, -5]), /ثابت الزنبرك رقم 2 لازم يكون أكبر من صفر/);
  assert.throws(() => S.series([100], 0), /القوة لازم تكون أكبر من صفر/);
  assert.throws(() => S.parallel([100], 0), /الاستطالة لازم تكون أكبر من صفر/);
  assert.throws(() => S.identical(0, 100), /عدد الزنبركات لازم يكون عدد صحيح أكبر من صفر/);
  assert.throws(() => S.identical(2.5, 100), /عدد صحيح/);
  assert.throws(() => S.identical(2, 0), /ثابت الزنبرك لازم يكون أكبر من صفر/);
  assert.throws(() => S.series(['100']), /قيمة غير صالحة/);
});

test('the library loads in a bare context with no module', () => {
  const src = readFileSync(new URL('../lib.js', import.meta.url), 'utf8');
  const sandbox = { self: {} };
  sandbox.self = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(src, sandbox);
  assert.equal(typeof sandbox.Springs.series, 'function');
  near(sandbox.Springs.series([100, 200], 10).equivalent, 200 / 3);
});

test('no id appears twice on the page', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const ids = [...page.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  const seen = new Set();
  for (const id of ids) {
    assert.ok(!seen.has(id), `duplicate id ${id}`);
    seen.add(id);
  }
});

test('the page loads the same library and does not add the reciprocals itself', () => {
  const page = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  assert.match(page, /<script src="lib\.js\?v=\d+[a-z]?"><\/script>/);
  assert.match(page, /Springs\.series/);
  assert.match(page, /Springs\.parallel/);
  assert.match(page, /Springs\.identical/);
  const inline = page.split('<script>')[1] || '';
  assert.doesNotMatch(inline, /1 \/ k/);
});
