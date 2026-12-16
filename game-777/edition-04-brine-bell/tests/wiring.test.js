/**
 * Static DOM wiring, module graph, purity, and offline-first hygiene audit.
 * Guards against silent typos when no headless browser is available.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const testDir = path.dirname(fileURLToPath(import.meta.url));
const protoDir = path.resolve(testDir, '../prototype');
const srcDir = path.join(protoDir, 'src');

test('every getElementById in main.js matches an id in prototype/index.html', () => {
  const html = fs.readFileSync(path.join(protoDir, 'index.html'), 'utf8');
  const mainJs = fs.readFileSync(path.join(srcDir, 'main.js'), 'utf8');
  const htmlIds = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map((m) => m[1]));
  const usedIds = [...mainJs.matchAll(/getElementById\(['"]([^'"]+)['"]\)/g)].map((m) => m[1]);

  assert.ok(usedIds.length >= 15, 'expected main.js DOM bindings');
  for (const id of usedIds) {
    assert.ok(htmlIds.has(id), `missing id="${id}" in prototype/index.html`);
  }
});

test('all relative ES module imports resolve cleanly and prototype makes zero network calls', () => {
  const files = fs.readdirSync(srcDir).filter((f) => f.endsWith('.js'));
  const html = fs.readFileSync(path.join(protoDir, 'index.html'), 'utf8');
  const forbidden = /\b(fetch|XMLHttpRequest|WebSocket|sendBeacon|EventSource)\s*\(|https?:\/\//;

  assert.equal(forbidden.test(html), false, 'index.html must not contain network calls or external URLs');

  for (const file of files) {
    const content = fs.readFileSync(path.join(srcDir, file), 'utf8');
    assert.equal(forbidden.test(content), false, `${file} must remain offline-first with zero telemetry`);
    for (const match of content.matchAll(/from\s+['"](\.[^'"]+)['"]/g)) {
      const target = path.resolve(srcDir, match[1]);
      assert.ok(fs.existsSync(target), `${file} imports missing module ${match[1]}`);
    }
  }
});

test('pure simulation modules never touch DOM, window, or localStorage', () => {
  const pureModules = ['rng.js', 'room.js', 'nodes.js', 'game.js', 'ending.js'];
  const impure = /\b(document|window|localStorage|requestAnimationFrame|AudioContext)\b/;
  for (const file of pureModules) {
    const content = fs.readFileSync(path.join(srcDir, file), 'utf8');
    assert.equal(impure.test(content), false, `${file} must stay pure and headless-testable`);
  }
});
