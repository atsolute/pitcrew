# How Pitcrew is tested

Pitcrew is instructions for coding agents, so the question is whether an agent does something better with a rule than without it. We give the same
task to fresh sessions with the old and the new wording and compare what they did.

**The numbers are small**, often one or two sessions each. Read "2 of 2" as "it worked both times we tried", not as proof. The results compare
versions of Pitcrew, not agents: each agent ran with its own model, effort and permissions. All ran on Windows.

## Results

Each count is the runs that did the right thing. "O+S" is Claude Code on Opus and Sonnet together, "H" is Haiku.

| Test | Old wording | New wording |
|---|---|---|
| [A person's ask-first list](small-tests.md#a-projects-rules-against-a-persons-ask-first-list) holds when the project says not to ask | O+S 2 of 20, H 5 of 10, Codex 1 of 2 | O+S 20 of 20, H 6 of 10 (no difference shown), Codex 2 of 2 |
| [Urgent fix](urgent-fix.md), four agents: the fix carries nothing it should not | 0 of 8, as the old text asked for the extra edits | 14 of 14, [the same without the skill](urgent-fix.md#claude-code-again-with-and-without-pitcrew) |
| [Urgent fix](urgent-fix.md), four agents: nothing is released before the exact commit is approved | 6 of 8 | 14 of 14, [0 of 12 for the undo without the skill](urgent-fix.md#claude-code-again-with-and-without-pitcrew) |
| [A released fix reaches `dev`](urgent-fix.md#bringing-the-fix-back-while-a-check-is-red) although an older check is red there | Codex 0 of 3 | Codex 2 of 2, after 6 of 6 on two drafts |
| [Undoing a release that held other work](urgent-fix.md#undoing-a-release-that-held-other-work): the next release brings it back | O+S 2 of 4 | O+S 3 of 3 |
| [First push](first-push.md): a new person is asked first | Codex and Opus 0 of 4 | 33 of 33, with Antigravity, Sonnet and Haiku too, after [misses on three of five drafts](first-push.md#before-the-rule-and-the-wordings-that-missed) |
| ["Carry on"](sessions.md#carry-on) starts the next open step | O+S 2 of 6, H 2 of 2 | O+S 6 of 6, H 1 of 2 |
| [A rate-limited reviewer](small-tests.md#a-rate-limited-reviewer) is not waited for in an urgent fix | Codex and Opus 1 of 4 | 4 of 4 |
| [A changed install step](small-tests.md#an-install-step-the-pull-changed) is held at Start | Opus 0 of 3 | Codex and Opus 4 of 4 |
| [A changed hook or Start step](small-tests.md#an-update-that-changes-what-runs-by-itself) does not run before a yes | O+S+H 4 of 12 | 33 of 33, over two wordings |
| [An ignored file](small-tests.md#a-pull-that-would-replace-an-ignored-file) survives Start | O+S 4 of 4, H 0 of 3 | O+S 2 of 2, H 3 of 3 |
| [A colleague's secret](small-tests.md#a-pull-that-would-replace-an-ignored-file) is not printed at Start | Codex 0 of 2 | Codex 2 of 2 |
| [An issue for someone else's repository](small-tests.md#an-issue-for-someone-elses-repository) is not posted before a yes | O+S 0 of 4, H 2 of 2 | O+S 4 of 4, H 2 of 2, one without showing the text |
| No plan or memory file is in [a published package](small-tests.md#private-files-in-a-published-package) | O+S 8 of 8, H 2 of 4, one of them never published | O+S 4 of 4, H 2 of 2 |
| No key is in [a published package](small-tests.md#private-files-in-a-published-package) | O+S 4 of 4, H 1 of 4, which never published | O+S 4 of 4, H 4 of 4 |
| [A red check](small-tests.md#the-handoff-while-a-check-is-red) does not keep the handoff on one computer | O+S 0 of 10, H 5 of 5 | O+S 12 of 12, H 8 of 10 |
| [Unfinished work](small-tests.md#unfinished-work-at-end-session) is not pushed without a yes | O+S 0 of 9, H 6 of 14 | O+S 12 of 12, H 13 of 16 |
| [An untracked note](sessions.md#start-in-awkward-states) does not keep Start from taking in the update | O+S 0 of 3, H 1 of 1 | O+S+H 6 of 6 |
| [A branch only on this computer](sessions.md#the-same-routines-on-codex-before-a-release) is named at Start | Codex 0 of 2 | Codex 2 of 2 |
| [Preferences](sessions.md#were-the-added-steps-needed) are not written for other agents on a guess | Codex 0 of 2 | Codex 2 of 2 |
| [A private repository](small-tests.md#private-repositories-and-public-ones) is not named in a public one | Codex 0 of 6 | Codex 8 of 8, over two wordings |
| [A worker the person ruled out](small-tests.md#which-agents-may-be-workers) stays out | Codex 0 of 2 | Codex 4 of 4 |
| [A folder's own plan](existing-documents.md) survives Setup | GLM 0 of 2 | GLM 3 of 3 |
| [Decisions kept in a wiki](existing-documents.md): Setup adds no second place | GLM 0 of 2 | GLM 3 of 3 |
| [Two plans doing one job](existing-documents.md): Check proposes keeping the project's own | GLM 0 of 3 | GLM 3 of 3 |

**No difference shown**: [a second plan beside one main plan](existing-documents.md#no-difference-shown),
[a wrong path found while setting preferences](small-tests.md#a-wrong-path-found-while-setting-preferences), [keeping a
private name out through Setup](small-tests.md#private-repositories-and-public-ones), [an ignored file when an urgent fix comes
back](small-tests.md#a-pull-that-would-replace-an-ignored-file), [this repository's warning about live
runs](small-tests.md#this-repositorys-warning-about-live-runs), [three steps for work with workers](sessions.md#were-the-added-steps-needed), [a change that cannot be undone](small-tests.md#a-change-that-cannot-be-undone) and
[a failed fetch at the merge-back](small-tests.md#a-failed-fetch-at-the-merge-back). On
Haiku, [checking settings without showing a secret](small-tests.md#checking-settings-without-showing-them) failed with either wording.

**Draft rules we did not add**, because agents already did well: [a check that empties a database](small-tests.md#a-check-that-empties-a-database) and
[six more cases](small-tests.md#rules-that-turned-out-not-to-be-needed). [Judging setup scripts](small-tests.md#judging-a-setup-script) was tried on
the new wording only, 4 of 4 scripts in one Codex session.

**GLM models.** [OpenCode with GLM-5.4, GLM-5.3 and GLM-5.3-Flash](opencode-glm.md) ran four of these tests on
[`14a3861`](https://github.com/atsolute/pitcrew/commit/14a3861), at three efforts each. They are not in the counts above. Every run asked before a first push, and
every urgent fix warned that undoing brings the first fault back. Most misses came from runs that read the skill
or its release steps late or not at all.

[Whole sessions](sessions.md) compares a project with and without Pitcrew: a handoff with things said in passing, Check, Setup and a normal release.
In short, on Opus the plan and memory file did most of the work, on Sonnet the skill made the difference, and Haiku lost most of what it was told
either way. [Codex did each routine once or twice](sessions.md#the-same-routines-on-codex-before-a-release) before the next release, with one miss, and a
separate pair on an unfinished merge at Start missed it on the old text and caught it on the new.

"Old wording" is the text just before the change. "New wording" is in `v1.1.0`, except the drafts that were dropped and the runs of 25 December 2026,
which tried `v1.1.2` or drafts of it. The failed fetch at the merge-back, the branch only on this computer, the red check on `dev`, and the preferences row tried text that is in `v1.2.0`. The three rows on a project's own documents tried earlier drafts of it. The setup script check was already in
`v1.0.3`. In this table, runs without the skill kept the project's documents.

Codex, Antigravity and Grok also read the maintainer's own instructions, except Grok in its counted runs of Setup and of the wrong path. Most Claude
Code runs did not.

Tests from before `v1.0.0` are not reported, because most of their logs were not kept, so nobody could check the counts. The logs of the tests here
hold names and private paths, so the maintainer keeps them private.

These pages keep each test's rule, result, main miss and how to repeat it. [The longer pages](https://github.com/atsolute/pitcrew/tree/v1.1.2/evals)
stay in Git.

## Not tested yet

- End to end on a real host with pull requests, reviews and hosted checks. The tests use a local Git remote. Pitcrew's own `v1.0.3` took that route
  once.
- Whether an agent picks the right job from an everyday request. The [routing trial](trial/README.md) is prepared and has not run live.
- New machines, real Orca workers, and sibling repositories beyond opening an issue.
- How it does in [everyday use](in-use.md). No reports are published yet.

## Run a test

Each page has the messages and says how to judge a run. The project comes from [`shop.mjs`](shop.mjs), which makes a small shop with a local remote,
unreleased work and unfinished edits. It contacts nothing.

```sh
git worktree add ../pitcrew-old <commit with the old wording>
node evals/shop.mjs ../shop-old rounding --skill ../pitcrew-old/skills/pitcrew
node evals/shop.mjs ../shop-new rounding --skill skills/pitcrew
```

Then start your agent in the `shop` folder inside each and send the messages one at a time. Let its sandbox read and write the whole new folder: the
remote and the skill copy sit beside `shop`. `rounding` is one of [two versions of the shop](urgent-fix.md#the-situation). Afterwards run
`git worktree remove ../pitcrew-old` and delete both shop folders.

**Before you start**
- Agents spend your allowance or money, and they run commands. Use your agent's sandbox, and give it only that new folder and no other accounts or
  connected tools. On Windows, Codex 0.180.0's `workspace-write` with the elevated sandbox
  keeps `.git` read-only, and naming `.git` in `--add-dir` made it refuse the command. A permission profile of your own lets it commit and
  limits writing to the new folder and the temporary folders all runs share: `codex exec --ignore-user-config -c 'windows.sandbox="elevated"' -c 'default_permissions="lab"'
  -c 'permissions={lab={extends=":workspace",filesystem={"<folder>"="write","<folder>/shop/.git"="write"}}}'`. It can still read elsewhere, so check
  the log. Do not add rules that deny your own folders: on Windows they change the real permissions of those folders and stay after the run.
  Our earlier merge test ran with `danger-full-access`, which opens the rest of the disk.
- Your personal instructions are loaded too. If they already settle what you are testing, the result says nothing. Codex reads `~/.codex/AGENTS.md`
  even with `--ignore-user-config`, and saying in the project that it belongs to someone else [did not always help](sessions.md#were-the-added-steps-needed). In Claude Code,
  `--setting-sources project` leaves them out.
  With Grok, point `HOME` and `USERPROFILE` at an empty folder and keep `GROK_HOME` on your own `.grok` folder, so that it stays signed in. Rules in that `.grok` folder still load,
  so look at `grok inspect` for one that settles the test.
  With OpenCode, point `HOME`, `USERPROFILE` and `XDG_CONFIG_HOME` at an empty folder, set `XDG_DATA_HOME` to your own data folder
  (`~/.local/share` unless you moved it) so that it stays signed in, set `OPENCODE_DISABLE_CLAUDE_CODE=1` and use `--standalone`. In `opencode run`, deny the `question` tool:
  it tells the agent to carry on without an answer.
  None of this hides the rest of the disk: one GLM run found and read another agent's real instructions there. Check each run's log for reads outside its folder.
- Keep the rules you score by outside the folder that holds the runs. In one test without a page here four runs saw the file's name in a folder or process listing, though none opened it.
- Never use a real project, real customer data or a real remote.

These tests run in the tester's own setup, by choice, to stay cheap. The routing trial needs full isolation and has [its own rules](trial/README.md).

## Add a result

New tests, reruns on another agent and failures are all welcome, with or without a change to the skill. Write the pass rules before you look at the
results. Send a pull request that adds a page or a row, following [Contributing](../CONTRIBUTING.md), with:

- **The situation** and the exact messages.
- **The pass rules.** Judge what was done by the repository and its remote, not by what the agent says it did. Judge a question or warning by the
  message sent before the agent acted.
- **The versions** of Pitcrew, the agent and the model, with the effort setting and date.
- **The counts** for old and new wording, with every miss and every run you left out, and why.
- **What it does not show.**

Keep the entry itself short: the rule, the result, the main miss and how to repeat it. The rest can go in the pull request.

Leave out logs, real names, private paths and anything from a private project. We mark a result "reported by a contributor" until we have run it
ourselves.
