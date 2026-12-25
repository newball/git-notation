# Git Notation V2 Reference

## Optional signals

Use at most one signal at the start of the description. Follow it with a space and a nonblank summary. Conventional Commits tooling may carry the signal into changelogs.

| Keyword | Symbol | Use when |
| --- | --- | --- |
| `[YAY]` | `[\o/]` | The commit marks a milestone or resolves a difficult problem. |
| `[UGH]` | `[%&!]` | The change introduces a compromise or workaround worth revisiting. |
| `[WHY]` | `[???]` | The change leaves an unanswered question worth investigating. |
| `[WARN]` | `[>>>]` | Existing usage still works, but callers should prepare for a deprecation, migration, or change in support. |

Prefer uppercase keywords in drafts. When reading a subject, match the complete leading bracketed value against the table. Accept any keyword case and match symbols literally. Preserve unknown labels and later bracketed text. In `docs: [RFC] [why] revise the policy`, both labels are text. In `docs: [why] [RFC] revise the policy`, the signal is `WHY` and the summary begins with `[RFC]`.

Consecutive recognized signals count as duplicates even when they use different spellings. For `WARN`, explain how to prepare and when to act if known. Omit it when the commit breaks compatibility, including changes marked by `!`, `BREAKING CHANGE:`, or `BREAKING-CHANGE:`.

For a first, backward-compatible public API deprecation, recommend `feat` unless the project has its own deprecation policy. Name the replacement if known. This maps the change to the minor release SemVer requires from 1.0.0 onward. Use `docs` for later migration guidance alone. A warning by itself never determines the type or version.

```text
fix(auth): [YAY] resolve intermittent logout
fix(cache): [%&!] work around upstream expiry behavior
test(cache): [???] reproduce inconsistent expiry
feat(api): [WARN] deprecate getUser() in favor of findUser()
```

## Breaking changes

**Both markers are recommended. Either one alone is valid.** A breaking change needs at least one marker. Markers are separate from the one-signal limit.

**Both by default.** The `!` makes the break visible in a one-line log. The footer gives callers a migration step. Use a blank line before the footer.

```text
chore(api)!: remove getUser()

BREAKING CHANGE: Use findUser() instead of getUser().
```

**Subject only.** Use this when the subject says everything callers need to know and the release tools recognize `!`.

```text
chore(runtime)!: drop support for Node.js 18
```

**Footer only.** Use this when a template fixes the subject format or you need a single marker that works with tools that miss `!`. Prefer the uppercase spelling with a space.

```text
feat(auth): add bearer token authentication

BREAKING CHANGE: Basic auth is disabled. Send a bearer token instead.
```

## Moving from V1

Choose the V2 type from the purpose of the commit. The same V1 activity prefix can map to different types.

| V1 prefix | V2 guidance |
| --- | --- |
| `ADD`, `NEW`, `+` | Use `feat` for a new capability, `test` for new coverage, or the type that fits what was added. |
| `DEL`, `REM`, `-` | Prefer `chore(scope)!` for retiring a supported API alone and `feat(scope)!` for a new capability that breaks callers. Removing unused private code can be a `refactor`. |
| `CNG`, `DIF`, `UPD`, the tilde symbol | Use `refactor` for a behavior-preserving change, `fix` for a correction, `feat` for a capability, `perf` for performance, or a project-supported type such as `build` for a dependency bump. |
| `FIX`, `BUG`, `!`, `!!` | Use `fix` for a defect. In V2, `!` before the colon marks a breaking change. |
| `NOTE`, `*` | Retired. Use `docs` for documentation changes and put other relevant context in the description or body. |
| `YAY`, `UGH`, `WHY` and their symbols | Keep the corresponding bracketed signal when it adds context and choose the Conventional Commits type independently. |
