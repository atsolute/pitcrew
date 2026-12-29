# Pitcrew diagrams

All diagrams describe **v1.1.0**. Each box cites the files behind it in the
corresponding JSON source. If a file and a diagram disagree, follow the file.

## Overview

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="overview-dark.svg">
  <source media="(prefers-color-scheme: light)" srcset="overview-light.svg">
  <img src="overview.svg" alt="The owner chooses a job, the agent follows repository and personal instructions before skill defaults, and approved lessons reach users through a Pitcrew release.">
</picture>

Use plain words, `/pitcrew <job>` or, in Codex, `$pitcrew <job>`. Choose one
install route per agent from `npx skills`, the Claude Code plugin, the Codex
plugin and `gh skill`.

## A session, from Start to End session

![Start reports and waits for the owner to choose work, the agent checks and commits it, and End session cleans up and records the handoff.](session.svg)

Start never updates Pitcrew. When a newer release is out, it tells the owner to use the
original installer.
Project `npx skills` copies in the lock file follow project restore. In product repositories, agents write
decisions where the project keeps them, by default as Proposed ADRs in `docs/decisions/`. One the owner told
them is decided is Accepted. Only the owner can accept a record, and only Accepted records bind.

## Where a lesson goes

![An outside session removes private details and waits for owner approval before posting a public issue for Pitcrew to review.](lesson.svg)

Show the owner the full `[Skill gap]` title, body and public address. Without a
yes, leave the draft unposted. Only Pitcrew sessions turn lessons into commits
on `dev`. Outside contributions target `dev` by pull request.

## A release

![The owner approves a checked pull request into main, then the workflow verifies the signed tag and publishes a GitHub Release from the changelog.](release.svg)

Normally the pull request comes from `dev`. For an urgent fix, branch
`hotfix/<name>` from `main` and bring the merge back into `dev` as soon as it
is published. The workflow checks the signed `vX.Y.Z` tag, ancestry on `main`,
both plugin versions, the skill's version and the matching section of `CHANGELOG.md`.

## One Orca worker

![The coordinator dispatches a worker from origin/dev, verifies the report and combined changes, then releases the worker and removes its worktree when safe.](worker.svg)

## The routing trial

![The trial packages requests for disposable guests, blinds the returned evidence for independent scoring and locks scores before revealing identities.](trial.svg)

[The routing set](../../evals/routing.md) has 38 cases. The [trial](../../evals/trial/README.md)
compares a named version, a copy with a reviewed patch and a baseline without
Pitcrew. Without `TRIAL_VERSION`, it uses the tracked working files.

## Redrawing one

1. Update the JSON, its release tag in `meta.repository.revision` and every
   affected line range. Check out the version being illustrated. Before tagging,
   use the intended release checkout.
2. [Archify](../../skills/pitcrew/references/toolbox.md) validates a full commit
   hash and the local origin. In an ignored copy at `.archify/diagrams/<name>.json`,
   replace the tag with the output of `git rev-parse HEAD` and set
   `meta.repository.url` to the credential-free origin if it differs. Keep the
   public files on the release tag and public URL.
3. Run the following from the repository root, using the source's `diagram_type`
   for `<type>`. Build one page at a time. Use a fresh `--out-dir` for repeat
   checks. Inspect the rendered page and trace each branch before exporting.

   ```sh
   node <archify>/bin/archify.mjs finalize <type> .archify/diagrams/<name>.json .archify/diagrams/<name>.html --repo-root . --quality showcase --json
   node <archify>/bin/export-svg.mjs .archify/diagrams/<name>.html .archify/diagrams/<name>.svg auto
   ```

4. Export to unused paths. For the overview also export `overview-light.svg`
   with `light` and `overview-dark.svg` with `dark`. Inspect the exports at
   README width and replace the corresponding SVGs here. With all six pages
   built, `overview.html` links to the other five.
