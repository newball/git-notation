---
name: git-notation-commit
description: Draft or revise Git Notation V2 commit messages from staged changes, unstaged changes, or a supplied message. Use to choose a Conventional Commits type and scope, decide whether an optional Git Notation signal helps, or migrate a V1 subject to V2.
---

# Git Notation Commit

Draft a commit message that describes the main purpose of the change in Git Notation V2.

## Inspect the changes

- Honor the user's requested files or change set. For a draft from the current repository, run `git status --short`, then inspect `git diff --cached` if changes are staged. Use `git diff` for requested unstaged changes or when nothing is staged. Read relevant untracked files when they belong to the requested change set.
- Use a supplied diff or commit message when it provides enough context. If the intent is unclear and cannot be determined from the repository, ask for the missing context.
- Check the project's commit conventions or recent subjects when choosing a type or scope. Pick the type by the purpose of the change. For a mixed diff, lead with its main outcome and use the body for secondary context when needed.

## Draft the subject

- Use a Conventional Commits type. `feat` adds a capability and `fix` corrects a defect. Use other types supported by the project, such as `refactor` for behavior-preserving restructuring, `perf` for performance, `build` for build tooling or dependencies, and `docs` or `test` for documentation or coverage.
- For a public API removal alone, prefer `chore` when the project allows it. Use `feat` when the breaking change introduces a new capability.
- Include `(scope)` when it locates the change. Add a concise body when readers need the reason for the change. Separate the body and any footers with blank lines.
- Start the description with a specific verb. Omit the signal by default. When the context warrants it, put the complete bracketed signal immediately after the colon and space. Use keyword spelling for readability or the equivalent symbol when requested or used by the project.
- Keep the type for Conventional Commits. Use the standalone form, such as `[YAY] resolve intermittent logout`, only when the user explicitly wants standalone Git Notation.

## Mark breaking changes

Use at least one marker for a breaking change. **Prefer both by default.** Put `!` immediately before the colon and explain what breaks and how to migrate in a `BREAKING CHANGE:` footer. Either marker alone is valid, including when revising an existing message.

```text
chore(api)!: remove getUser()

BREAKING CHANGE: Use findUser() instead of getUser().
```

- Use `!` alone when the subject fully describes the break, callers need no further instructions and the project's tools recognize it.
- Use the footer alone when the project constrains the subject or needs one marker compatible with tools that miss `!`.
- Omit `[WARN]` and `[>>>]` on breaking changes. Neither marker counts toward the one-signal limit.

Read the [V2 reference](references/git-notation.md) when choosing a signal or migrating a V1 subject. See its [breaking-change examples](references/git-notation.md#breaking-changes) when deciding which markers to use.

## Return the draft

Return one recommended commit message, including the body and footers where appropriate. Explain the type or signal briefly if useful or requested. Give an alternate only when the intent is genuinely ambiguous. Drafting alone does not authorize running `git commit`.
