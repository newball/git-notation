# Git Notation

Git Notation V2 is a practical guide to writing [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/). It helps you choose a commit type and write a clear subject. Optional signals make milestones, workarounds, open questions, and upcoming migrations visible in `git log --oneline`.

## Write the subject

Start with a type, add a scope in parentheses when it helps locate the change, and describe the result after the colon and space. Use a specific verb such as *extract*, *restore*, or *bump*.

```text
fix(auth): restore expired session handling
refactor(auth): extract token validation
build(deps): bump parser to 2.4
```

Choose the type by the purpose of the commit. A dependency bump updates a version, while a refactor reorganizes existing code.

| If the commit… | Use |
| --- | --- |
| Adds a capability | `feat` |
| First marks a public API as deprecated while it still works | [`feat` with an optional `[WARN]`](#when-to-use-warn) |
| Removes a supported public API without adding a capability | [`chore(scope)!`](#removing-a-public-api) |
| Corrects a defect | `fix` |
| Reorganizes code while preserving observable behavior | `refactor` |
| Improves performance | `perf` |
| Changes build tooling or dependencies | `build` |
| Changes documentation or test coverage | `docs` or `test` |

[Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/) defines `feat` and `fix`. For additional types, follow the conventions supported by your project. Use the body when readers need more context, such as why a workaround exists.

## Mark a breaking change

**Git Notation recommends using both `!` and a `BREAKING CHANGE:` footer. Either marker alone is valid.** A breaking change needs at least one marker under [Conventional Commits rules 11–13](https://www.conventionalcommits.org/en/v1.0.0/#specification).

**Use both by default**, especially when callers need to migrate. Put `!` immediately before the colon so the break stands out in `git log --oneline`. Leave a blank line before the footer and tell readers what to do.

```text
chore(api)!: remove getUser()

BREAKING CHANGE: Use findUser() instead of getUser().
```

**Use `!` alone** when the subject fully explains the break, no migration instructions are needed and your release tools recognize `!`.

```text
chore(runtime)!: drop support for Node.js 18
```

**Use the footer alone** when a project template fixes the subject format or you need a single marker that works with both [tested release presets](docs/v2-design.md#what-the-tools-check). Readers scanning the subject will miss the breaking-change marker.

```text
feat(auth): add bearer token authentication

BREAKING CHANGE: Basic auth is disabled. Send a bearer token instead.
```

## Add an optional signal

Use **at most one signal per commit**. Most subjects can stand on their own. When a signal helps someone scanning the history, put it in square brackets immediately after the colon and space. Choose either the keyword or its equivalent symbol.

| Keyword | Symbol | Use when |
| --- | --- | --- |
| `[YAY]` | `[\o/]` | The commit marks a milestone or resolves a difficult problem. |
| `[UGH]` | `[%&!]` | The change introduces a compromise or workaround worth revisiting. |
| `[WHY]` | `[???]` | The change leaves an unanswered question worth investigating. |
| `[WARN]` | `[>>>]` | Existing usage still works, but callers should prepare for a deprecation, migration, or change in support. |

If two signals fit, choose the one that tells a future reader the most. Put the remaining context in the commit body.

### How signals are recognized

**Write keywords in uppercase for consistency.** Git Notation accepts `[WHY]`, `[Why]`, and `[why]` as the same signal. Use the symbol aliases exactly as shown above.

Git Notation checks the start of the description for a complete bracketed keyword or symbol from the table. Follow the signal with a space and a short summary. Other labels, including `[RFC]`, stay part of the description.

| Subject | Git Notation reads |
| --- | --- |
| `fix(cache): [why] retry expired requests` | `WHY` |
| `docs: [RFC] revise the cache policy` | No signal |
| `docs: [RFC] [WHY] revise the cache policy` | No signal. Matching stops at `[RFC]`. |
| `docs: [WHY] [RFC] revise the cache policy` | `WHY`, with `[RFC]` preserved in the summary |
| `docs: explain [WARN] in the guide` | No signal. The brackets appear later in the text. |

The [matching and validation rules](docs/v2-design.md#matching-and-validation) cover missing summaries, duplicate signals, and breaking changes.

### Real commits, rewritten for V2

| Original change | Suggested subject |
| --- | --- |
| [WordPress moved from a release candidate to 1.2](https://github.com/WordPress/WordPress/commit/a939c7571a9a3f833180f83c7e084b78b26a2b83) | `chore(release): [YAY] release WordPress 1.2` |
| [Git Notation reached version 1.0](https://github.com/newball/git-notation/commit/1adebc65095915f7141ab99f0ee752ff6a5b8d05) | `docs(spec): [YAY] publish Git Notation 1.0` |
| [WordPress pinned older PHP images after certificate failures](https://github.com/WordPress/wordpress-develop/commit/06aca1229ead8d81bf6b5fb79bb07b8153f793d2) | `ci(php): [UGH] pin images to restore database connectivity` |
| [Starting the database twice triggered unexplained CI failures](https://github.com/WordPress/wordpress-develop/commit/b082308482443bf4269d2a9ae73feb8a3dfc1ba6) | `ci(database): [WHY] remove duplicate startup step` |
| [Git Notation's first commit created an empty file](https://github.com/newball/git-notation/commit/83c7a679067e01895251b54c6e84103938241538) | `chore: initialize the Git Notation repository` |

The PHP pin gives a future maintainer a workaround to revisit. The database change leaves a question to investigate. The [design notes](docs/v2-design.md#choosing-one-signal) show how to explain each in the body.

### When to use WARN

Use `[WARN]` or `[>>>]` to give readers time to act while the current behavior still works. Explain what will change, how to prepare, and the deadline if known. Use the body when the subject needs more detail.

**Use `feat` when you first mark a public API as deprecated.** Git Notation recommends this even if the replacement already exists. [Conventional Commits](https://www.conventionalcommits.org/en/v1.0.0/#specification) leaves the type for deprecations open. For stable APIs from 1.0.0 onward, [SemVer rules 7 and 8](https://semver.org/spec/v2.0.0.html#spec-item-7) require a minor release for a compatible deprecation and a major release for an incompatible removal.

Use `deprecate` as the verb in the description. This keeps the change searchable without adding a custom type. Update the API documentation when you announce the deprecation. For a later edit that only clarifies the migration, use `docs`, as in `docs(dom): clarify the migration to createRoot`.

If this commit breaks compatibility, omit `[WARN]` and [mark the breaking change](#mark-a-breaking-change). Neither marker counts toward the one-signal limit. For example, the subject `feat(api)!: [YAY] replace password login with passkeys` marks both a breaking change and a milestone.

These suggested subjects illustrate real deprecations and removals. The projects follow their own versioning policies.

| Project | Advance notice | Breaking change |
| --- | --- | --- |
| [WordPress 6.2](https://make.wordpress.org/core/2023/03/06/get_page_by_title-deprecated/) | `feat(posts): [WARN] deprecate get_page_by_title() in favor of WP_Query` | The function still worked in 6.2. |
| [React 18 and 19](https://react.dev/blog/2024/04/25/react-19-upgrade-guide#removed-reactdom-render) | `feat(dom): [WARN] deprecate ReactDOM.render in favor of createRoot` | `chore(dom)!: remove ReactDOM.render` |
| [Python 3.10 and 3.12](https://docs.python.org/3/whatsnew/3.12.html#distutils) | `feat(stdlib): [>>>] deprecate distutils ahead of Python 3.12` | `chore(stdlib)!: remove distutils from the standard library` |

The [WARN examples](docs/v2-design.md#warn-gives-advance-notice) show how to include migration instructions in the body and footer.

### Removing a public API

If the replacement already shipped and this commit only removes the old API, Git Notation recommends `chore`, as in the [`getUser()` example](#mark-a-breaking-change). If the commit introduces a new capability that breaks existing callers, use `feat`. Mark the break even after a deprecation period.

With the `conventionalcommits` preset, `!` makes a breaking `chore` visible under **Breaking Changes** and **Miscellaneous Chores**. Include the footer to explain the migration and cover tools that miss `!` alone. See the [removal tests](docs/v2-design.md#how-removals-appear-in-changelogs).

## Tooling and changelogs

### Optional signal checks with commitlint

Enforcement is **opt-in per clone**. The [signal checker](scripts/check-signals.mjs) rejects duplicate leading signals, missing spaces or summaries, and `[WARN]` or `[>>>]` on breaking changes. It accepts commits without signals and leaves labels such as `[RFC]` alone.

#### Use the checker in your own repo

Copy [`scripts/check-signals.mjs`](scripts/check-signals.mjs) to the same path in your repo. The checker needs Node.js and no npm packages. Choose one setup.

**Already have a [`commit-msg` hook](https://git-scm.com/docs/githooks#_commit_msg)?** Add this line after any existing checks, including commitlint.

```sh
node scripts/check-signals.mjs "$1" || exit 1
```

**Starting with [Git 2.54 or newer](https://git-scm.com/docs/git-hook/2.54.0)?** Run these commands from your repo root to register the checker locally.

```sh
git config --local hook.git-notation.command 'node scripts/check-signals.mjs'
git config --local hook.git-notation.event commit-msg
```

To undo this registration, run `git config --local --remove-section hook.git-notation`.

On older Git versions with the default hooks directory and no existing hook, create `.git/hooks/commit-msg` with `#!/bin/sh` on the first line and the Node command above on the second. Run `chmod +x .git/hooks/commit-msg`.

These setups check signals only. Keep commitlint if you also want to enforce the Conventional Commits format. [See examples and test the checker](docs/v2-design.md#checking-signals-alongside-commitlint).

#### Enable checks in a Git Notation clone

This repo includes a [`commit-msg` hook](.githooks/commit-msg) that runs commitlint with `@commitlint/config-conventional`, then checks signals. To opt in on a fresh clone, run these commands from its root with Node.js 22.12 or newer and npm.

```sh
npm install --prefix . --no-save --no-package-lock --ignore-scripts \
  @commitlint/cli@21.3.0 @commitlint/config-conventional@21.3.0
git config --local core.hooksPath .githooks
```

`core.hooksPath` selects the directory for **all** hooks in this clone. If you already use another hooks directory, keep it and integrate the checks there instead. To undo the fresh-clone setup, run `git config --local --unset core.hooksPath`.

### Generated changelogs

For semantic-release, use the `conventionalcommits` preset for both commit analysis and release notes so that `!` works even without a footer. The type determines the section. The signal stays in the description.

| Commit | Generated changelog entry |
| --- | --- |
| `fix(auth): [YAY] resolve intermittent logout` | **Bug Fixes** · **auth:** [YAY] resolve intermittent logout |
| `feat(dom): [WARN] deprecate ReactDOM.render in favor of createRoot` | **Features** · **dom:** [WARN] deprecate ReactDOM.render in favor of createRoot |
| `chore(dom): [WARN] deprecate ReactDOM.render in favor of createRoot` | Omitted by both tested presets |

Both tested presets gave the `feat` deprecation a minor release. The same description under `chore` triggered no release. See the [generated Markdown, version comparisons and repeatable test](docs/v2-design.md#tooling-and-generated-changelogs).

## Moving from V1

V1 is retired, including `NOTE` and its `*` alias. Put general commentary in the description or body. Use `docs` when the change itself updates documentation. The [V1 keyword mapping](docs/v2-design.md#moving-on-from-v1-activity-types) covers all 13 keywords. Earlier commit messages can stay as they are. [Archived V1 guide](https://github.com/newball/git-notation/blob/8c26b50bb622fc511987b4fc9f9aa98d25711adc/readme.md)

## Optional Codex skill

The [Git Notation commit skill](skills/git-notation-commit/SKILL.md) inspects your Git changes and drafts a V2 commit message. To install it for your Codex user, run this from the root of a local clone. This also updates an existing copy with the same name.

```sh
mkdir -p ~/.codex/skills
cp -R skills/git-notation-commit ~/.codex/skills/
```

In Codex, ask for a draft with “Use $git-notation-commit to draft a commit message for my staged changes.”

## License and attribution

The [MIT License](LICENSE) covers Git Notation’s original guide, examples, scripts, tests, and Codex skill. It also covers the original Git Notation material in [v1.0.0](https://github.com/newball/git-notation/tree/v1.0.0) and [v2.0.0](https://github.com/newball/git-notation/tree/v2.0.0).

Git Notation is an independent guide to [Conventional Commits 1.0.0](https://www.conventionalcommits.org/en/v1.0.0/) by the [Conventional Commits contributors](https://github.com/conventional-commits/conventionalcommits.org/graphs/contributors). The published specification retains its [Creative Commons Attribution 3.0 Unported](https://creativecommons.org/licenses/by/3.0/) license. Git Notation adds optional signals, migration guidance, and validation tools.
