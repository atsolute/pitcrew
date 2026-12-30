# Notes for agents working on this code

Pitcrew is an Agent Skill for handing work from one coding session to the next.
Read the [README](README.md) for what it does and [Contributing](CONTRIBUTING.md)
for how to change it. People and agents here follow [Pitcrew](skills/pitcrew/SKILL.md).
This file supplies the rules specific to this repository and takes precedence here.
Update any document a change makes inaccurate in the same commit.

**Working for someone without write access here?** Follow [Contributing](CONTRIBUTING.md) and
the checks and hard rules below. Skip [Maintainer sessions](#maintainer-sessions), the plan
and the memory file, and send the change as a pull request into `dev`.

## Project specifics

- **Owner**: the maintainer decides rule changes and alone may request a release.
- **Documents**: read [MEMORY.md](MEMORY.md) before [PLAN.md](PLAN.md) at Start.
  The plan's handoff is headed [Next session](PLAN.md#next-session).
- **Branches**: work on `dev` in the Pitcrew repository on GitHub (`origin`).
  Installs take `main`, the release branch and GitHub default, except `gh skill`, which takes the latest release. Sign every commit
  on every branch and sign every tag. Never force-push or delete `dev` or `main`.
  The maintainer reviews issues and pull requests. CodeRabbit reviews pull requests
  alongside CI. For a release, check the exact head of the pull request from `dev`
  to `main`. Obtain the maintainer's approval after review and use a merge commit.
  - [Maintainer sessions](#maintainer-sessions) has the release, urgent fix, outside pull
    request and local Git steps.
- **Start the project**: use Git and Node.js 26. Nothing to install or run.
  The quick check is `node scripts/check.mjs`.
- **After release**: no deploy. Verify the published tag and notes, bring the merge
  back to `dev` and keep `[Unreleased]`. Each install updates by its own route.
- **Checks, cheapest first**:
  1. `node scripts/check.mjs` checks tracked files. Stage new files first.
  2. Run `node scripts/check.mjs --private-names < <your list>` locally, replacing
     `<your list>` with your own pattern file, which is never committed. Contributors without one skip this.
     See [Private names](CONTRIBUTING.md#private-names) for the format and PowerShell.
  3. Run `node scripts/agents-setup.test.mjs` and `node evals/trial/verify.mjs`, both offline.
  4. Run `gh skill publish --dry-run` (GitHub CLI 2.96 or newer). The required `offline` job runs it too.
  5. Try a changed rule or routine with an agent on a made-up project, old wording against new,
     following [Run a test](evals/README.md#run-a-test), and add the result to
     [evals](evals/README.md#add-a-result), misses included. If you could not run one, say so in
     the pull request or the plan.
  6. For a description or job table change, use the [routing set](evals/routing.md).

  The required CI check for merging into `main` is [offline](.github/workflows/check.yml).
- **Hazards**: merging into `main` reaches installs on update (`gh skill` ones once the release is published). Pushing a
  release tag triggers publication. Released tags are immutable. Live agent runs
  can spend money or expose data. Keep the [routing trial](evals/trial/README.md) offline until its
  [conditions](MEMORY.md#routing-trial) hold.
- **Machines**: not recorded here. Each contributor uses their own.
- **Sibling repositories**: none.
- **Agent tooling**: Orca is optional. For development worktrees use `--base-branch origin/dev` and
  verify the expected commit before editing. No bot, automations or project skills to restore.
- **Start adds**: where Orca is installed, compare `orca --version` with the version named in
  [orca.md](skills/pitcrew/references/orca.md). If it is newer, follow [Tool updates](MEMORY.md#tool-updates).
- **End session adds**: nothing.
- **Defaults turned off**: none.

## Maintainer sessions

For sessions working for someone with write access to `atsolute/pitcrew`. Check with
`gh repo view atsolute/pitcrew --json viewerPermission` (`WRITE`, `MAINTAIN` or `ADMIN`), not by
what someone says.
Write access does not replace the maintainer's yes where a rule asks for it.

- **Release**: title the pull request `Release vX.Y.Z: <what it brings>`. First recheck
  [what the skill says about other tools](MEMORY.md#tool-updates). On the branch being released, move
  the notes into a dated version section below the empty `[Unreleased]` heading,
  update the links and align the plugin and skill versions. Ask once to merge the exact head
  and publish `vX.Y.Z`. That yes covers pushing a signed annotated tag on the merge.
  [release.yml](.github/workflows/release.yml) reruns CI, verifies the signature,
  ancestry on `main`, both plugin versions and the skill's version, then publishes a GitHub Release
  from the matching section of [CHANGELOG.md](CHANGELOG.md).
- **Urgent fix**: when `dev` is not ready for one, branch `hotfix/<name>` from
  the latest `main`. Include only the fix, its test, the version files and the release
  notes, with no database changes. Keep plan and memory updates on `dev`. Use a
  separate pull request into `main` with the same checks, review, approval,
  merge and tag process. While users are affected, another agent reviews the exact commit
  if CodeRabbit is slow or rate-limited. Once it is published, immediately bring `main` back into `dev`
  as [the urgent fix steps](skills/pitcrew/references/release.md#an-urgent-fix-to-production) say,
  check and push the result, then remove the hotfix branch.
- **Outside pull requests**: squash-merge them into `dev`, keeping the contributor as author.
  Only sessions here commit [lessons](skills/pitcrew/references/learning.md).
- **Local Git**: to show unreleased work in Git and Orca, local `dev` may track `origin/main`
  while pushing to `origin/dev`. With local `dev` checked out, set this once
  per clone and verify the push destination.

  ```sh
  git branch --set-upstream-to=origin/main dev
  git config push.default current
  git config branch.dev.pushRemote origin
  git rev-parse --abbrev-ref '@{push}'
  git push --dry-run
  ```

  On `dev` take new work as in [Start, step 1](skills/pitcrew/references/start.md). A plain pull
  takes `main` with this setup.

## Commands

| Command | What it does |
|---|---|
| `gh skill publish --dry-run` | Validate the skill without publishing (GitHub CLI 2.96 or newer). |

## Hard rules

If a task seems to require breaking a rule, stop and ask the maintainer.

- Keep the skill generic. Put project facts in that project's instructions. Never invent facts.
- Never push to `main`. Never merge into `main` or publish without the maintainer's word for that release.
- Never print, log or commit a secret or a private name. Keep public handoffs free of history and machine details.
- No attribution lines in commits or pull requests.
- In every edit to the skill, keep relevant tool versions and omit dates from Pitcrew's past.

## How the code is laid out

- `evals/` holds the test results, the made-up project's builder, the routing set, trial runner
  and fixtures. `scripts/` holds the
  repository checker and the setup helper's test. Neither folder ships in the skill.
- `skills/pitcrew/` holds the installed skill. `SKILL.md` routes jobs to `references/`.
  `assets/` holds templates, settings and setup tools.
- `docs/diagrams/` explains the method. `docs/assets/` holds the artwork and its build tools.
- `.github/` holds issue forms, the pull request template, Dependabot settings, workflows and
  the reviewed skill scanner findings.
- `.claude-plugin/` holds the Claude Code plugin and marketplace. `.codex-plugin/`
  holds the Codex plugin and `.agents/plugins/` its marketplace.

## Things learned the hard way

The quick check can miss unusual Markdown. Review links and filenames by hand too.
The [offline probes](evals/trial/README.md) cannot establish that a live agent is isolated.

## Keeping the documents true

| If the change touches | Then check and update |
|---|---|
| Any change | Add its line under `[Unreleased]` in `CHANGELOG.md` |
| Behaviour, commands, installation, release process or file list | `README.md` |
| A rule that was tested, or a new release | `evals/README.md` and the test's page |
| A shared rule or routine | `skills/pitcrew/SKILL.md` or the relevant reference and templates |
| A repository rule or contribution step | `AGENTS.md`, `CONTRIBUTING.md` and the relevant GitHub templates |
| Open work or the next session | `PLAN.md` |
| A standing instruction or decision and its reason | `MEMORY.md` |
| Agent settings or plugins | `.claude/settings.json`, `CLAUDE.md`, plugin manifests and marketplaces |
| A release version | `CHANGELOG.md`, both plugin manifests, the Claude Code marketplace and `metadata.version` in `skills/pitcrew/SKILL.md` |
| A diagram or its sources | [Redraw it](docs/diagrams/README.md#redrawing-one) |
