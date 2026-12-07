import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';

const db = readFileSync(join(import.meta.dirname, '../server/db/index.ts'), 'utf8');

test('an update never writes updatedAt twice', () => {
  // Ticket 5d8e7258: the row update appends "updatedAt" = now() to the SET list,
  // so a caller that also passes updatedAt sent Postgres two assignments to the
  // same column. It rejected the statement and every announcement edit, pin and
  // unpin failed silently.
  assert.doesNotMatch(db, /SET \$\{sets\}, "updatedAt" = now\(\)/);
  assert.match(db, /const touch = cols\.includes\('updatedAt'\) \? '' : ', "updatedAt" = now\(\)'/);
  assert.match(db, /const touch = updatable\.includes\('updatedAt'\) \? '' : ', "updatedAt" = now\(\)'/);
});
