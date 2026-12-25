import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { updates } from '../src/data/updates.ts';
import { games, technologies } from '../src/data/engine.ts';
test('el historial conserva commits únicos, fuentes y fechas descendentes', () => {
  assert.ok(updates.length >= 16);
  assert.deepEqual(
    updates.slice(0, 16).map((u) => u.id),
    [
      '965b5eb', '9d63e66', '96e0ea9', 'bf09cae', '6f7dcbd', '7d9e89b', '06aaa22', '4d12ffd',
      'c69a7b9', '2009570', '6b3dcfb', '8440bbd', '2fc6d20', 'eb92562', '2438745', '840273f',
    ],
  );
  assert.equal(new Set(updates.map((u) => u.id)).size, updates.length);
  for (let i = 0; i < updates.length; i++) {
    const u = updates[i];
    assert.match(u.id, /^[0-9a-f]{7}$/);
    assert.match(
      u.source,
      /^https:\/\/github.com\/Arukado01\/AwesomeEngine\/commit\/[0-9a-f]{40}$/,
    );
    assert.equal(u.status, 'implemented');
    assert.ok(Number.isFinite(Date.parse(u.date)));
    if (i) assert.ok(Date.parse(updates[i - 1].date) >= Date.parse(u.date));
    assert.ok([u.added, u.fixed, u.performance, u.architecture].some((a) => a.length > 0));
  }
});
test('la información del motor mantiene alcance y estados verificables', () => {
  assert.equal(games.length, 9);
  assert.equal(new Set(games.map((g) => g.id)).size, 9);
  assert.ok(technologies.some((t) => t.name === 'SFML' && t.version === '3.1.0'));
});
test('las diez guías tienen orden único, enlaces de fuente y destinos internos existentes', () => {
  const names = readdirSync('src/content/docs').filter((x) => x.endsWith('.md'));
  assert.equal(names.length, 10);
  const orders = [];
  for (const name of names) {
    const text = readFileSync(`src/content/docs/${name}`, 'utf8');
    assert.match(text, /^---\r?\n/);
    for (const field of ['title', 'description', 'category', 'order'])
      assert.match(text, new RegExp(`^${field}:`, 'm'));
    orders.push(text.match(/^order:\s*(\d+)/m)?.[1]);
    assert.match(
      text,
      /github.com\/Arukado01\/AwesomeEngine\/blob\/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/,
    );
    for (const match of text.matchAll(/\]\(\/docs\/([\w-]+)\//g))
      assert.ok(names.includes(`${match[1]}.md`), `${name}: ${match[1]}`);
  }
  assert.equal(new Set(orders).size, names.length);
});
test('el formulario inactivo nunca ofrece un éxito ficticio', () => {
  const result = JSON.parse(
    readFileSync('public/api/contact-unavailable.json', 'utf8').replace(/^\uFEFF/, ''),
  );
  assert.equal(result.ok, false);
  assert.ok(result.message);
  const source = readFileSync('src/scripts/contact.ts', 'utf8');
  assert.match(source, /result\.ok\s*!==\s*true/);
  assert.match(source, /response\.ok/);
});
test('manifest multimedia: solo archivos reales, rutas seguras y duraciones solicitadas', () => {
  if (!existsSync('src/data/showcase-media.json')) return;
  const entries = JSON.parse(
    readFileSync('src/data/showcase-media.json', 'utf8').replace(/^\uFEFF/, ''),
  );
  assert.deepEqual(
    entries.map((g) => g.id),
    ['runner', 'plagetale', 'notrace'],
  );
  assert.deepEqual(
    Object.fromEntries(entries.filter((g) => g.store).map((g) => [g.id, g.store])),
    {
      plagetale: 'https://arukado01.itch.io/plaguefront',
      notrace: 'https://arukado01.itch.io/leave-no-trace',
    },
  );
  for (const g of entries) {
    assert.ok(g.screenshots.length >= 1);
    for (const s of g.screenshots) {
      assert.match(s.src, /^\/media\/showcase\/(runner|plagetale|notrace)\/screenshots\/[\w-]+\.png$/);
      assert.ok(existsSync(`public${s.src}`));
      assert.ok(s.alt && s.title);
    }
    for (const [i, v] of g.videos.entries()) {
      assert.ok(existsSync(`public${v.src}`));
      assert.ok(existsSync(`public${v.poster}`));
      assert.ok(v.duration >= (i === 0 ? 30 : 20) && v.duration <= (i === 0 ? 60 : 40));
    }
  }
});
