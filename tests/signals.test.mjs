import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const script = fileURLToPath(new URL('../scripts/check-signals.mjs', import.meta.url));

function check(input, error) {
  const result = spawnSync(process.execPath, [script], { input, encoding: 'utf8' });
  if (result.error) throw result.error;
  assert.equal(result.status, error ? 1 : 0, input + '\n' + result.stderr);
  if (error) assert.match(result.stderr, error, input);
}

test('signals are optional and only recognized at the start of the description', () => {
  check('fix(auth): restore sessions');
  check('fix(auth): [wHy] retry expired requests');
  check('fix: [%&!] retry the request');
  check('docs: [RFC] [WHY] [UGH] compare the options');
  check('docs: [WHY] [RFC] revise the proposal');
  check('docs: [WHY] explain [WARN] and [YAY]\n\n[UGH] [WHY] in the body');
  check('docs: [\\O/] [WHY] preserve the uppercase O');
  check('docs!: [WARNINGS] replace the old guide');
  check('docs!: explain [WARN] in the guide');
});

test('rejects two leading signals, including aliases and repeated spellings', () => {
  for (const pair of ['[YAY] [UGH]', '[why] [???]', '[\\o/] [%&!]', '[>>>] [WARN]', '[WHY]   [WHY]']) {
    check('fix: ' + pair + ' retry the request', /only one/);
  }
});

test('a recognized signal needs a space and a summary on the first line', () => {
  check('fix: [WHY]retry the request', /space/);
  check('fix: [???]   \n\nDetails in the body.', /summary/);
});

test('WARN and its alias conflict with either breaking marker or both', () => {
  for (const signal of ['[wArN]', '[>>>]']) {
    const subject = signal + ' remove the old API';
    check('feat(api)!: ' + subject, /breaking change/);
    check('chore!: ' + subject + '\n\nBREAKING CHANGE: Use v2.', /breaking change/);
    check('chore: ' + subject + '\n\nBREAKING-CHANGE: Use v2.', /breaking change/);
    check('chore: ' + subject + '\r\n\r\nRefs: #7\r\nBREAKING CHANGE: Use v2.', /breaking change/);
    check('feat(api): ' + signal + ' deprecate v1!\n\nMention BREAKING CHANGE: in prose.');
  }
  check('feat(api)!: [YAY] replace password login with passkeys');
  check('fix: [%&!] update retries\n\nBREAKING CHANGE: Set a timeout.');
});
