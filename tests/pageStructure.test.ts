import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const read = (path: string) => readFileSync(join(import.meta.dirname, '..', path), 'utf8');

/** The pages an audit found without an h1 (ticket 31a7eb31). */
const TICKET_PAGES = ['/admin/support', '/admin/members', '/admin/events', '/admin/attendance', '/team', '/my-events'];

function lazyPages(): Map<string, string> {
  const app = read('src/App.tsx');
  const pages = new Map<string, string>();
  for (const m of app.matchAll(/const (\w+) = lazy\(\(\) => import\('(\.\/pages\/[^']+)'\)\)/g)) pages.set(m[1], m[2]);
  return pages;
}

test('the six signed-in pages from ticket 31a7eb31 still render an h1', () => {
  const app = read('src/App.tsx');
  const pages = lazyPages();
  for (const path of TICKET_PAGES) {
    const route = app.split('\n').find((line) => line.includes(`path="${path}"`));
    assert.ok(route, `${path} is still routed`);
    const name = route.match(/element=\{<(\w+)/)?.[1];
    assert.ok(name, `${path} renders a page component`);
    const file = pages.get(name);
    assert.ok(file, `${name} is loaded from src/pages`);
    assert.match(read(`src${file.slice(1)}.tsx`), /<h1/, `${file} has an h1`);
  }
});

test('every page is its own chunk instead of riding along in the app bundle', () => {
  const app = read('src/App.tsx');
  const eager = [...app.matchAll(/^import \w+ from '\.\/pages\//gm)];
  assert.equal(eager.length, 0, 'pages are imported lazily, not at the top of App.tsx');
  assert.ok(lazyPages().size > 30, 'the routes are all wired to lazy imports');
  assert.match(app, /<Suspense fallback=/, 'a route that is still downloading has a fallback');
});
