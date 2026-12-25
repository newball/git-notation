# Git Notation V2 design

Git Notation V2 is a practical guide to writing Conventional Commits, with optional signals that make milestones, workarounds, open questions, and upcoming migrations visible in Git history. The [README](../readme.md) contains the guide. This note records the design decisions, migration from V1 and tooling tests. V1 is retired. [Archived V1 guide](https://github.com/newball/git-notation/blob/8c26b50bb622fc511987b4fc9f9aa98d25711adc/readme.md)

## Writing a commit subject

1. Choose the Conventional Commits type that best explains why the change was made. Add a scope when it helps the reader find the affected area.
2. Write a short description that names the change. The V1 mapping below gives examples of how to choose a type for common changes.
3. Add a signal only when it gives someone scanning `git log --oneline` useful context. Place it in square brackets at the start of the description, immediately after the colon and space.

In a subject such as `fix(auth): [YAY] resolve intermittent logout`, the signal is part of the Conventional Commits description. The Conventional Commits type and breaking-change markers retain their usual meaning. General-purpose tooling may include the signal when displaying the description. [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)

```text
fix(auth): [YAY] resolve intermittent logout
fix(auth): [\o/] resolve intermittent logout
refactor(cache): [%&!] isolate the eviction workaround
```

## Marking a breaking change

**Recommend both markers by default. Accept either one alone.** [Conventional Commits rules 11–13](https://www.conventionalcommits.org/en/v1.0.0/#specification) require at least one marker for a breaking change. Git Notation adds a writing preference. A validator should accept all three forms. Using both declares one breaking change and produces a single major version bump under the [tested release configurations](#how-removals-appear-in-changelogs).

| Form | When to use it | What readers see |
| --- | --- | --- |
| `!` and footer | Default for breaking changes, especially API removals and migrations | The subject flags the break in a one-line log. The footer gives callers an action in the release notes. |
| `!` alone | The subject fully describes the break, no further instructions are needed and the project's tools recognize `!` | The `conventionalcommits` preset uses the description in the breaking section. The tested Angular preset missed the break. |
| Footer alone | A template constrains the subject, or the project wants one marker compatible with both tested presets | The breaking section contains the footer text. The marker is absent from a one-line log. |

**Both markers.** Put `!` immediately before the colon. Separate the footer from the subject or final body paragraph with a blank line. Use the footer to name the migration step.

```text
chore(api)!: remove getUser()

BREAKING CHANGE: Use findUser() instead of getUser().
```

**Subject only.** The dropped runtime version is the entire change.

```text
chore(runtime)!: drop support for Node.js 18
```

**Footer only.** The subject describes the new capability. The footer identifies which clients must change.

```text
feat(auth): add bearer token authentication

BREAKING CHANGE: Basic auth is disabled. Send a bearer token instead.
```

Prefer the uppercase spelling `BREAKING CHANGE:` with a space. Rule 16 also recognizes `BREAKING-CHANGE:`, but the tested Angular preset missed that spelling. Neither marker counts as a Git Notation signal.

## Choosing one signal

V2 allows **zero or one signal per commit**, including standalone subjects. Choose either the keyword or its equivalent symbol. Writing both counts as two signals. If several signals fit, pick the one most useful to someone scanning the history and explain the rest in the body.

| Keyword | Symbol | Intended meaning |
| --- | --- | --- |
| `[YAY]` | `[\o/]` | A milestone or a difficult problem resolved |
| `[UGH]` | `[%&!]` | A compromise or workaround worth revisiting |
| `[WHY]` | `[???]` | An unanswered question worth investigating |
| `[WARN]` | `[>>>]` | Advance notice of a migration or support change while existing usage still works |

The examples below show how to write V2 messages for changes from real projects. Each links to the original commit or release documentation.

### YAY marks a milestone

The original WordPress subject was `FINALLY.` The change moved the version from a release candidate to 1.2. Git Notation's own `UPD: Version 1.0` introduced descriptive keywords and new symbols. In both cases, the description names the milestone and the signal carries the celebration. [WordPress 1.2](https://github.com/WordPress/WordPress/commit/a939c7571a9a3f833180f83c7e084b78b26a2b83) · [Git Notation 1.0](https://github.com/newball/git-notation/commit/1adebc65095915f7141ab99f0ee752ff6a5b8d05)

```text
chore(release): [YAY] release WordPress 1.2
docs(spec): [YAY] publish Git Notation 1.0
```

### UGH flags a compromise

The WordPress team had an open question about certificate failures and a temporary workaround. The pin is what a future maintainer needs to revisit, so the subject gets `[UGH]` and the body explains the uncertainty. [WordPress PHP image pin](https://github.com/WordPress/wordpress-develop/commit/06aca1229ead8d81bf6b5fb79bb07b8153f793d2)

```text
ci(php): [UGH] pin images to restore database connectivity

Newer PHP images fail certificate verification when connecting to
the database containers. Keep the older images pinned while we
investigate the cause.

Refs: #63876
```

### WHY flags an open question

WordPress already started the database during service setup. Removing the redundant startup step made sense on its own. The intermittent failures it caused were still unexplained when the commit landed. [WordPress database startup change](https://github.com/WordPress/wordpress-develop/commit/b082308482443bf4269d2a9ae73feb8a3dfc1ba6)

```text
ci(database): [WHY] remove duplicate startup step

Service setup already starts the database container. Why does
starting the database a second time sometimes cause the job to fail?

Refs: #62221
```

### WARN gives advance notice

Use `[WARN]` for a backward-compatible change that gives callers a reason to prepare. The three forward chevrons in `[>>>]` suggest looking ahead. Like the other symbol aliases, they use three ASCII characters inside the brackets.

1. Check whether existing callers can still use the supported behavior. If so, a deprecation, planned migration, or upcoming change in support can warrant `[WARN]`.
2. Name the affected behavior, explain the recommended action, and include the target version or date when known.
3. When the change itself breaks compatibility, omit `[WARN]` and [mark the breaking change](#marking-a-breaking-change). Prefer both markers when callers need migration instructions.

The breaking-change markers belong to Conventional Commits and leave the optional signal available. In `feat(api)!: [YAY] replace password login with passkeys`, the `!` declares the break and `[YAY]` marks the milestone. [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/#specification)

#### Choosing a type for public API deprecations

**Git Notation recommends `feat` for the first release that marks a public API as deprecated while keeping it usable.** This applies even when the replacement already exists or the API documentation is where the deprecation first takes effect. Name the affected API and the migration path in the subject so readers see both in the changelog. Include the change in the public documentation.

[SemVer 2.0.0, rules 7 and 8](https://semver.org/spec/v2.0.0.html#spec-item-7) require a minor release for a compatible public API deprecation at 1.0.0 or later and a major release for an incompatible change. The [SemVer FAQ](https://semver.org/spec/v2.0.0.html#how-should-i-handle-deprecating-functionality) recommends announcing the deprecation before removal. Projects on 0.y.z follow their initial development policy.

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/#specification) requires `feat` for new features and leaves the type for a deprecation alone open. We recommend `feat` because [both tested presets](#what-the-tools-check) give it the required minor release and list it under **Features**. Use `deprecate` as the verb in the description. A dedicated `deprecate` type would require custom lint, release and changelog rules.

| What changed? | Suggested subject | Release effect with the tested presets |
| --- | --- | --- |
| A replacement ships and the old API becomes deprecated | `feat(api): [WARN] add findUser() and deprecate getUser()` | Minor |
| The old API becomes deprecated and a replacement already exists | `feat(api): [WARN] deprecate getUser() in favor of findUser()` | Minor |
| A later edit clarifies the existing migration guide | `docs(api): clarify how to migrate to findUser()` | No release on its own |
| An internal helper is marked for cleanup | `chore(internal): mark the old lookup helper for cleanup` | No release on its own |
| The supported API stops working | `chore(api)!: remove getUser()` with a `BREAKING CHANGE: Use findUser() instead.` footer | Major |

The same release decisions apply with `[WARN]`, `[>>>]` or no signal on a compatible deprecation. A general warning about a possible future change does not itself deprecate an API. Choose the type for the work in that commit.

#### Choosing a type for removals

Ask what callers gain in this commit. If `findUser()` shipped earlier and this commit only retires `getUser()`, Git Notation recommends `chore(api)!: remove getUser()`. If the commit introduces a new capability that replaces the old API, use `feat(api)!: add bulk lookup and retire getUser()`. Removing a private, unused helper can be an ordinary `refactor` when callers see no change.

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/#specification) allows any type to carry a breaking change. The choice of `chore` for a removal alone is our recommendation. A previous deprecation gives callers time to migrate. Removing the supported API still breaks compatibility and requires a major release under stable SemVer. Omit `[WARN]` and prefer [both markers](#marking-a-breaking-change) so callers see the break and the migration instructions. See [how removals appear in changelogs](#how-removals-appear-in-changelogs).

#### WordPress 6.2 kept the old function available

WordPress deprecated `get_page_by_title()` and recommended `WP_Query`. The replacement also has a timing constraint worth explaining in the body. [WordPress deprecation notice](https://make.wordpress.org/core/2023/03/06/get_page_by_title-deprecated/)

```text
feat(posts): [WARN] deprecate get_page_by_title() in favor of WP_Query

Use WP_Query for consistent results across database engines.
Run the query on plugins_loaded or later.
```

If a future release removed the function, the subject could read `chore(posts)!: remove get_page_by_title()`. That removal is hypothetical.

#### React 18 deprecated an API that React 19 removed

In React 18, applications using the legacy renderer could migrate to `createRoot`. React 19 removed the old entry point. The two subjects reflect what callers could do at each release. [React 19 upgrade guide](https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-reactdom-render)

```text
feat(dom): [WARN] deprecate ReactDOM.render in favor of createRoot
```

```text
chore(dom)!: remove ReactDOM.render

BREAKING CHANGE: Import createRoot from react-dom/client and call
root.render() on the root it returns.
```

#### Python 3.10 named the removal version

Python 3.10 deprecated `distutils` with a specific removal version. Python 3.12 removed it from the standard library. The first subject uses the symbol spelling of `[WARN]`. [PEP 632](https://peps.python.org/pep-0632/) · [Python 3.12 release notes](https://docs.python.org/3/whatsnew/3.12.html#distutils)

```text
feat(stdlib): [>>>] deprecate distutils ahead of Python 3.12

Migrate build scripts to setuptools or another build backend
before upgrading to Python 3.12.
```

```text
chore(stdlib)!: remove distutils from the standard library
```

### When to omit a signal

Git Notation's first subject was `* Initial Commit`. The V2 subject `chore: initialize the Git Notation repository` tells readers what happened on its own. V2 retires `NOTE` and `*` because general commentary can go in the description or body. [First Git Notation commit](https://github.com/newball/git-notation/commit/83c7a679067e01895251b54c6e84103938241538)

## Matching and validation

Git Notation extends the description of a Conventional Commit. Conventional Commits defines the message structure and leaves the meaning of bracketed text in the description to projects. Git Notation adopts the case-insensitive matching convention in rule 15 for its own keywords. The uppercase requirement for the `BREAKING CHANGE` footer still applies. [Conventional Commits 1.0.0, rules 1, 5 and 11–16](https://www.conventionalcommits.org/en/v1.0.0/#specification)

### Recognize the signal

1. Parse the Conventional Commit first. Inspect only the beginning of the first-line description, immediately after the prefix's colon and space. A missing type or malformed prefix remains a Conventional Commits issue.
2. If the description begins with `[`, match the full text between it and the first `]` against the [four keywords and their aliases](#choosing-one-signal). Prefer uppercase when writing. Match ASCII keywords case-insensitively and symbols literally. Normalize a match to the uppercase keyword for comparison or search, preserving the original message.
3. If the description starts with ordinary text, an unknown label, or an unclosed bracket, return the full description with no signal. Stop there. This keeps labels such as `[RFC]`, `[CI-42]`, and the retired `[NOTE]` available as text. To mention a registered signal literally, put it after a verb, as in `docs: explain [WHY]`.

Standalone Git Notation uses the same matching rules at the start of the subject. A standalone subject such as `[YAY] resolve intermittent logout` falls outside Conventional Commits because it lacks a type prefix. A Conventional Commits validator should keep reporting that missing prefix.

### Validate a recognized signal

- Require a space after the closing bracket and a nonblank summary on the same line.
- Reject a second recognized signal at the start of the remaining summary, including a second spelling of the same signal. Once the summary begins, treat further brackets as text. The body and footers are outside the signal search.
- Reject `WARN` and its alias on a commit marked as breaking by the prefix `!` or a `BREAKING CHANGE:` or `BREAKING-CHANGE:` footer. The `!` inside `[%&!]` belongs to the symbol.

Report signal errors separately from Conventional Commits errors. A project can apply its own style checks, such as requiring uppercase, while still recognizing the signal.

| Subject | Git Notation result |
| --- | --- |
| `fix(cache): [wHy] retry expired requests` | `WHY` with summary `retry expired requests` |
| `docs: [RFC] [WHY] revise the cache policy` | No signal. Preserve the entire description. |
| `docs: [WHY] [RFC] revise the cache policy` | `WHY` with summary `[RFC] revise the cache policy` |
| `docs: [WARNINGS] describe the migration` | No signal. A partial keyword match has no meaning. |
| `fix: [WHY]retry the request` | Signal error. Insert a space after `[WHY]`. |
| `fix: [WHY]` | Signal error. Supply a summary. |
| `fix: [why] [???] retry the request` | Signal error. Choose one spelling. |
| `feat(api)!: [>>>] remove the old endpoint` | Signal error. The removal already breaks compatibility. |
| `feat(api)!: [YAY] replace password login with passkeys` | `YAY` on a breaking change |

## Moving on from V1 activity types

V1 activity prefixes describe operations such as adding, removing, or updating. Conventional types describe the purpose of the change. Use the table to choose a type when writing new subjects. The same V1 keyword can lead to several choices depending on the commit. [V1 vocabulary](https://github.com/newball/git-notation/blob/8c26b50bb622fc511987b4fc9f9aa98d25711adc/readme.md#notation-symbols-and-keywords)

| V1 keyword | V2 guidance | Example subject |
| --- | --- | --- |
| `ADD`, `NEW` | Combine their guidance. Use `feat` for a new capability, `test` for coverage, or the type that fits the addition. | `feat(auth): add passkey sign-in` |
| `DEL`, `REM` | Combine their guidance. Use the purpose of the removal and mark a breaking change when it breaks the public contract. | `refactor(auth): remove the unused token helper` |
| `CNG` | Choose by purpose. Use `refactor` for behavior-preserving restructuring. | `refactor(auth): extract token validation` |
| `DIF` | Spell out the changed behavior and why it changed. Use `fix` for a correction, `feat` for a new capability, or `perf` for a performance improvement. | `perf(search): reduce query latency with an index` |
| `UPD` | Choose by what is being updated and why. Use `build` for a dependency bump if the project uses that convention, or `docs` for documentation. | `build(deps): bump parser to 2.4` |
| `FIX`, `BUG` | Combine under `fix` when correcting a defect. | `fix(auth): restore expired session handling` |
| `NOTE`, `*` | Retired. Put context in the description or body. Use `docs` for documentation changes. | `docs: explain the release process` |
| `UGH` | Flag a compromise or workaround worth revisiting. | `fix(cache): [UGH] work around upstream expiry behavior` |
| `WHY` | Flag an unanswered question worth investigating. | `test(cache): [WHY] reproduce inconsistent expiry` |
| `YAY` | Use as a signal for a milestone or hard-won result. | `fix(auth): [YAY] resolve intermittent logout` |

### Choosing a type for a change or update

| What changed | V1 subject | V2 subject | What the V2 type tells the reader |
| --- | --- | --- | --- |
| Extracted validation with the same observable behavior | `CNG[auth]: extract token validation` | `refactor(auth): extract token validation` | The code was reorganized. |
| Corrected retries to honor the server's existing `Retry-After` contract | `DIF[api]: honor Retry-After` | `fix(api): honor Retry-After` | The change corrects a defect. |
| Added support for a previously unsupported retry policy | `DIF[api]: support exponential backoff` | `feat(api): support exponential backoff` | A capability was added. |
| Bumped the version of a dependency | `UPD[deps]: bump parser to 2.4` | `build(deps): bump parser to 2.4` | The change affects a dependency. |
| Revised usage instructions | `UPD[docs]: refresh parser examples` | `docs(parser): refresh parser examples` | The change affects documentation. |

These examples use common ecosystem types. The project's Conventional Commits preset determines which additional types are available and how tooling handles them. [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/)

## Tooling and generated changelogs

**Keep signals as written in generated changelogs.** Commit types group the entries, and the project's release rules determine the version. This works without a Git Notation plugin.

### What readers see

The `conventionalcommits` preset generated these sections for a release from 1.0.0 to 1.1.0. The date and commit hashes are omitted here. The generator preserved the original spelling, including the mixed-case keyword and the unrelated label `[RFC]`.

```markdown
### Features

* **api:** [WARN] add a replacement for the legacy endpoint
* **cli:** [>>>] support the new config path before migration

### Bug Fixes

* [RFC] preserve the request body
* [wHy] retry expired requests
* **auth:** [YAY] resolve intermittent logout
* **cache:** [UGH] work around stale entries
* **db:** [???] skip the duplicate connection
* **login:** [\o/] restore single sign-on
* **proxy:** [%&!] retry dropped requests
* **sync:** [WHY] retry stalled transfers
```

Both tested presets omitted the nonbreaking `ci`, `docs` and `chore` examples, even alongside a feature that triggered a release. In a separate run, changing only `chore(dom)` to `feat(dom)` made the React deprecation appear under **Features**. See [choosing a type for public API deprecations](#choosing-a-type-for-public-api-deprecations).

### Checking signals alongside commitlint

Keep `@commitlint/config-conventional` for the Conventional Commit. Stock commitlint accepts duplicate signals and warnings on breaking changes. Its [built-in rules](https://commitlint.js.org/reference/rules.html) do not cover the Git Notation vocabulary. Leave `breaking-change-exclamation-mark` off for V2 because it requires both markers together or neither. Git Notation accepts either marker on its own.

Git Notation ships a [`commit-msg` hook](../.githooks/commit-msg) that runs commitlint first and passes the same message file to the [signal checker](../scripts/check-signals.mjs) if linting succeeds. A failure in either check stops the commit. The hook is [enabled locally per clone](../readme.md#enable-checks-in-a-git-notation-clone). Cloning the repo alone leaves enforcement off.

[Other projects](../readme.md#use-the-checker-in-your-own-repo) can use the checker independently or add it to an existing hook. It needs only Node.js and reads one message from a file or standard input. Running commitlint alone skips the signal check.

| Message | Stock commitlint | Signal check |
| --- | --- | --- |
| `fix: [why] [???] retry expired requests` | Pass | Reject duplicate signals |
| `feat(api)!: [>>>] remove the old endpoint` | Pass | Reject a warning on a breaking change |
| `chore: [WARN] remove v1` with a `BREAKING CHANGE:` footer | Pass | Reject a warning on a breaking change |
| `feat(api): [WARN] deprecate v1` | Pass | Pass |
| `feat(api)!: [YAY] replace password login with passkeys` | Pass | Pass |
| `docs: [RFC] [WHY] revise the proposal` | Pass | Pass. Matching stops at `[RFC]`. |

The checker follows the [matching rules](#matching-and-validation) for conventional subjects. It recognizes a break from `!` immediately before the prefix colon or a line beginning with `BREAKING CHANGE:` or `BREAKING-CHANGE:`. It exits with status 1 and a Git Notation message on a violation. It never edits the message.

Run the [signal tests](../tests/signals.test.mjs) or check a single commit locally. These commands need no project dependencies.

```sh
node --test tests/signals.test.mjs
git log -1 --format=%B | node scripts/check-signals.mjs
```

### What the tools check

Each semantic-release dry run started at `v1.0.0`. Adding or removing the leading label left the release decision unchanged in every paired comparison.

| Commit or group | Default Angular preset | `conventionalcommits` preset |
| --- | --- | --- |
| `fix(proxy): [%&!] retry dropped requests` | 1.0.1 | 1.0.1 |
| Features and fixes shown above, plus `ci`, `docs` and `chore` | 1.1.0 | 1.1.0 |
| `feat(dom): [WARN] deprecate ReactDOM.render in favor of createRoot` alone | 1.1.0 | 1.1.0 |
| `chore(dom): [WARN] deprecate ReactDOM.render in favor of createRoot` alone | No release | No release |
| `docs(dom): [WARN] clarify the migration to createRoot` | No release | No release |
| `feat(api)!: [YAY] replace password login with passkeys` | No release | 2.0.0 |
| `fix(api): [YAY] retire legacy login` with a `BREAKING CHANGE:` footer | 2.0.0 | 2.0.0 |
| Same fix with a `BREAKING-CHANGE:` footer | 1.0.1 | 2.0.0 |

### How removals appear in changelogs

We kept the description `remove ReactDOM.render` identical to isolate the effect of the prefix and footer. The first row deliberately leaves the break unmarked. Each run starts at 1.0.0.

| Prefix | `BREAKING CHANGE:` footer | Default Angular preset | `conventionalcommits` preset | Sections with `conventionalcommits` |
| --- | --- | --- | --- | --- |
| `chore(dom):` | No | No release | No release | None |
| `chore(dom)!:` | No | No release | 2.0.0 | Breaking Changes and Miscellaneous Chores |
| `feat(dom)!:` | No | No release | 2.0.0 | Breaking Changes and Features |
| `chore(dom)!:` | Yes | 2.0.0 | 2.0.0 | Breaking Changes and Miscellaneous Chores |
| `feat(dom)!:` | Yes | 2.0.0 | 2.0.0 | Breaking Changes and Features |

With `!` alone, the `conventionalcommits` preset repeated the description in both sections. Adding a footer gave readers a migration step in the breaking section. Here is the generated Markdown for `chore(dom)!` with the footer, omitting the version line and commit hash.

```markdown
### ⚠ BREAKING CHANGES

* **dom:** Use createRoot instead of ReactDOM.render.

### Miscellaneous Chores

* **dom:** remove ReactDOM.render
```

### Configure semantic-release

Install `conventional-changelog-conventionalcommits` and set the same preset on the [commit analyzer](https://github.com/semantic-release/commit-analyzer#options) and [release notes generator](https://github.com/semantic-release/release-notes-generator#options). Use these two entries in your existing `plugins` array, keeping any other plugins your project needs.

```json
[
  ["@semantic-release/commit-analyzer", { "preset": "conventionalcommits" }],
  ["@semantic-release/release-notes-generator", { "preset": "conventionalcommits" }]
]
```

Use the footer spelling `BREAKING CHANGE:` with a space for compatibility with both tested presets.

### Repeat the test

Run the [compatibility test](../tests/tooling.mjs) from the repository root with Git, Node.js and npm. These commands use a temporary directory so packages, repositories and generated files stay outside the checkout. The test used Node.js 26.15.0.

```sh
(
  set -e
  lab=$(mktemp -d)
  cp tests/tooling.mjs "$lab/"
  cd "$lab"
  npm install --ignore-scripts --no-audit --no-fund \
    @commitlint/cli@21.3.0 @commitlint/config-conventional@21.3.0 \
    semantic-release@26.0.3 @semantic-release/commit-analyzer@14.0.0 \
    @semantic-release/release-notes-generator@15.0.1 @semantic-release/changelog@8.0.0 \
    conventional-changelog-conventionalcommits@10.4.3
  node tooling.mjs
)
```

The test uses local Git remotes and no publishing plugins. A [dry run](https://semantic-release.gitbook.io/semantic-release/usage/configuration#dryrun) skips the file-writing step, so the test passes the returned notes to `@semantic-release/changelog` separately. Open `mixed/conventionalcommits.md` in the printed results directory to see the full generated example.
