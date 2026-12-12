import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync } from 'node:fs';

/**
 * Ticket: "other admins keep being notified that I haven't returned and that I
 * said I'd be back at 11:20."
 *
 * The alert itself is fine, the trigger was not. A check-in session closes and
 * presenceEnd does its job, which is voiding approval codes: it leaves every
 * away row exactly as it was. The overdue loop read all of those rows with no
 * regard for whether their session was still open, so a row from a session
 * weeks ago kept saying somebody was missing, on days with no session at all.
 */

const pass = readFileSync('src/api/notificationPass.ts', 'utf8');

test('overdue returns only fire while their session is still open', () => {
  // The set the loop filters on has to come from the open sessions, not every
  // session ever recorded.
  assert.match(pass, /const openSessionIds = new Set\(open\.map/);
  assert.match(
    pass,
    /if \(!openSessionIds\.has\(ids\(p\.session\)\[0\] \?\? ''\)\) continue;/,
  );
});

test('the overdue loop reads the row before it decides, never a closed session', () => {
  const loop = pass.slice(pass.indexOf('const openSessionIds'), pass.indexOf('// 4. The register'));
  assert.ok(loop.includes("p.state !== 'Expected Back'"), 'still filters on the away state');
  assert.ok(loop.includes('notifyOverdueReturn'), 'still sends the alert');
  assert.ok(
    loop.indexOf('openSessionIds.has') < loop.indexOf('notifyOverdueReturn'),
    'the session check happens before the alert',
  );
});
