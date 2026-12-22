# Contributing to Pitcrew

Ask questions in [Discussions](https://github.com/atsolute/pitcrew/discussions).
Use the [issue forms](https://github.com/atsolute/pitcrew/issues/new/choose) for
bugs, proposals and lessons. Follow the [code of conduct](CODE_OF_CONDUCT.md)
and [report security problems privately](SECURITY.md).

## Share a lesson

Use **Skill gap** for lessons about the method. Describe the smallest example,
what you tried and what you would change. Never name a private source or include
private paths, links or excerpts. Review the whole draft before posting.

The maintainer checks the evidence and decides rule changes under the
[learning process](skills/pitcrew/references/learning.md). Alongside GitHub's
default labels, we use `needs-info` for missing details, `accepted` for agreed
work and `rule change` for decisions about how Pitcrew works.

## Send a pull request

1. Branch from **`dev`**. Keep the change focused and follow [AGENTS.md](AGENTS.md).
   Update affected documents and add a line under Unreleased in [the changelog](CHANGELOG.md).
2. Sign your commits. GitHub requires verified signatures. Omit attribution
   trailers in commits and pull requests.
3. Choose **`dev`** as the base. GitHub defaults to `main`, which is for releases.
   Link the issue, explain the change and say which human and which agent and
   model, if any, made it. Include check results and anything skipped.

We squash-merge contributions. If GitHub blocks an unsigned pull request, the
maintainer may ask you to sign your commits or squash and sign locally, keeping
you as the author.

## Check the change

Use Git and Node 26. Stage new files first so the checks see them.

```sh
node scripts/check.mjs
node evals/trial/verify.mjs
gh skill publish --dry-run
```

The [offline trial](evals/trial/README.md) uses synthetic data. The last command
requires GitHub CLI 2.96 or newer. Try changed routines in a safe repository and
use the [routing cases](evals/routing.md) for description or job table changes.

## Private names

Keep an optional local `.private-names` at the repository root with one trusted
case-insensitive JavaScript regex per line, without delimiters. Escape punctuation
for literal matches. The check treats CRLF as LF and matches `^` and `$` at line
boundaries. Patterns that match the empty string are invalid.

```sh
node scripts/check.mjs --private-names < .private-names
```

In PowerShell use `Get-Content .private-names | node scripts/check.mjs --private-names`.
The checker reads the patterns from standard input. An empty or invalid list fails.
It covers tracked files, staged text and every local commit that is on no remote yet:
its message, author details, filenames and contents. Run it after committing and before pushing.
Never commit that list or `.private-notes.md`. CI has no private list. Review your
diff and filenames manually too. The check misses pushed history, hosted text, and encoded or
UTF-16 text.
