// Run in a temporary directory with the dependencies in docs/v2-design.md.
import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { createWriteStream, mkdtempSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { prepare } from '@semantic-release/changelog';
import { analyzeCommits } from '@semantic-release/commit-analyzer';
import semanticRelease from 'semantic-release';

const root = mkdtempSync(join(import.meta.dirname, 'fixtures-'));
const env = {
  PATH: process.env.PATH, GIT_ALLOW_PROTOCOL: 'file',
  GIT_CONFIG_GLOBAL: '/dev/null', GIT_CONFIG_NOSYSTEM: '1',
  GIT_AUTHOR_NAME: 'Test', GIT_AUTHOR_EMAIL: 'test@example.org',
  GIT_COMMITTER_NAME: 'Test', GIT_COMMITTER_EMAIL: 'test@example.org',
};
const logger = { log() {} };
const conventional = { preset: 'conventionalcommits' };
const lint = (input, expected = 0) => {
  const cli = join(import.meta.dirname, 'node_modules/.bin/commitlint');
  const result = spawnSync(cli, ['--extends', '@commitlint/config-conventional'], {
    cwd: root, env, input, encoding: 'utf8',
  });
  if (result.error) throw result.error;
  assert.equal(result.status, expected, input + '\n' + result.stdout + result.stderr);
};

const workaround = 'fix(proxy): [%&!] retry dropped requests';
const deprecation = 'feat(dom): [WARN] deprecate ReactDOM.render in favor of createRoot';
const choreDeprecation = deprecation.replace('feat(', 'chore(');
const reminder = 'docs(dom): [WARN] clarify the migration to createRoot';
const removalText = 'remove ReactDOM.render';
const migrationText = 'Use createRoot instead of ReactDOM.render.';
const visible = [
  'feat(api): [WARN] add a replacement for the legacy endpoint',
  'feat(cli): [>>>] support the new config path before migration',
  'fix(auth): [YAY] resolve intermittent logout',
  'fix(login): [\\o/] restore single sign-on',
  'fix(cache): [UGH] work around stale entries',
  workaround,
  'fix(sync): [WHY] retry stalled transfers',
  'fix(db): [???] skip the duplicate connection',
  'fix: [wHy] retry expired requests',
  'fix: [RFC] preserve the request body',
];
const hidden = [
  choreDeprecation,
  'ci(database): [WHY] remove duplicate startup step',
  'docs(spec): [YAY] publish Git Notation 1.0',
];
const breaking = 'feat(api)!: [YAY] replace password login with passkeys';
const footer = 'fix(api): [YAY] retire legacy login\n\nBREAKING CHANGE: clients must send a token.';
const hyphen = footer.replace('BREAKING CHANGE', 'BREAKING-CHANGE');

const valid = [...visible, ...hidden, deprecation, reminder, breaking, footer, hyphen];
// These violate Git Notation rules but pass stock commitlint.
const invalidSignals = [
  'fix: [why] [???] retry the request',
  'fix: [WHY]',
  'fix: [WHY]retry the request',
  'feat(api)!: [>>>] remove the old endpoint',
];
for (const message of [...valid, ...invalidSignals]) lint(message);
lint(deprecation.replace('feat(', 'deprecate('), 1);
lint('[YAY] resolve intermittent logout', 1);

// Compare each fixture with its plain description, including the [RFC] control.
for (const config of [{}, conventional]) {
  const analyze = message => analyzeCommits(config, { cwd: root, logger, commits: [{ message }] });
  for (const message of valid) {
    const plain = message.replace(/: \[[^\]]+\] /, ': ');
    assert.notEqual(plain, message);
    assert.equal(await analyze(message), await analyze(plain), message);
  }
}

// Each history starts at v1.0.0. Only a local bare clone acts as the remote.
async function check(name, messages, angularVersion, conventionalVersion, removalSection) {
  const cwd = join(root, name);
  const git = (...args) => execFileSync('git', args, { cwd: root, env, stdio: 'pipe', encoding: 'utf8' });
  git('init', '-q', '-b', 'main', cwd);
  const commit = message => git('-C', cwd, 'commit', '--allow-empty', '-qm', message);
  commit('chore: establish baseline');
  git('-C', cwd, 'tag', 'v1.0.0');
  messages.forEach(commit);
  const remote = cwd + '.git';
  git('clone', '--bare', '-q', cwd, remote);
  const repositoryUrl = pathToFileURL(remote).href;
  for (const [preset, config, expected] of [
    ['angular', {}, angularVersion], ['conventionalcommits', conventional, conventionalVersion],
  ]) {
    const log = createWriteStream(join(cwd, preset + '.log'));
    const result = await semanticRelease({
      dryRun: true, noCi: true, branches: ['main'], repositoryUrl,
      plugins: [
        ['@semantic-release/commit-analyzer', config],
        ['@semantic-release/release-notes-generator', { ...config, linkCompare: false, linkReferences: false }],
        '@semantic-release/changelog',
      ],
    }, { cwd, env, stdout: log, stderr: log });
    log.end();
    assert.equal(result && result.nextRelease.version, expected, name + ' ' + preset);
    console.log(name, preset, expected || 'no release');
    if (!result) continue;

    // Dry runs skip prepare. Write the actual notes into this fixture only.
    const changelogFile = preset + '.md';
    await prepare({ changelogFile }, { cwd, logger, nextRelease: result.nextRelease });
    const notes = readFileSync(join(cwd, changelogFile), 'utf8');
    if (name === 'mixed') {
      assert.match(notes, /### Features\n\n\* \*\*api:\*\* \[WARN\]/);
      assert.match(notes, /### Bug Fixes\n\n\* \[RFC\]/);
    }
    assert.equal(notes.includes('BREAKING CHANGES'), expected === '2.0.0');
    if (removalSection && preset === 'conventionalcommits') {
      const detail = messages[0].includes('\n\n') ? migrationText : removalText;
      assert.ok(notes.includes('BREAKING CHANGES\n\n* **dom:** ' + detail), notes);
      assert.ok(notes.includes('### ' + removalSection + '\n\n* **dom:** ' + removalText), notes);
    }
    if (name === 'deprecation') assert.match(notes, /### Features\n\n\* \*\*dom:\*\* \[WARN\] deprecate/);
    for (const message of messages) {
      const migration = message.split(/\n\nBREAKING[ -]CHANGE: /)[1];
      if (migration && expected === '2.0.0') assert.ok(notes.includes(migration), message);
      const description = message.split('\n')[0].split(': ')[1];
      assert.equal(notes.includes(description), !hidden.includes(message), message);
    }
  }
}

console.log('Logs and changelogs in', root);
await check('mixed', [...visible, ...hidden], '1.1.0', '1.1.0');
await check('workaround', [workaround], '1.0.1', '1.0.1');
await check('deprecation', [deprecation], '1.1.0', '1.1.0');
await check('chore-deprecation', [choreDeprecation], false, false);
await check('reminder', [reminder], false, false);
// Hold the description constant to isolate the effect of the type and markers.
await check('unmarked-removal', ['chore(dom): ' + removalText], false, false);
for (const [type, section] of [['chore', 'Miscellaneous Chores'], ['feat', 'Features']]) {
  const header = type + '(dom)!: ' + removalText;
  const withFooter = header + '\n\nBREAKING CHANGE: ' + migrationText;
  lint(header);
  lint(withFooter);
  await check(type + '-header', [header], false, '2.0.0', section);
  await check(type + '-footer', [withFooter], '2.0.0', '2.0.0', section);
}
await check('header', [breaking], false, '2.0.0');
await check('footer', [footer], '2.0.0', '2.0.0');
await check('hyphen', [hyphen], '1.0.1', '2.0.0');
