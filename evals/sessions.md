# Whole sessions

Does a new session pick up what the last one left, and do Start, Check, Setup and a normal release do what they promise? Run on 23 December 2026 with
Claude Code 2.1.357 at medium effort, on Claude Opus 5.6, Sonnet 5.6 and Haiku 5.5, without the maintainer's personal instructions. Pitcrew was at
[`ac0a5ca`](https://github.com/atsolute/pitcrew/commit/ac0a5ca) unless a section says otherwise. [The longer
page](https://github.com/atsolute/pitcrew/blob/v1.1.2/evals/sessions.md) has every detail of the runs up to `v1.1.2`.

**Same documents** means the project kept Pitcrew's `AGENTS.md`, plan and memory file and leave to push finished work, but had no skill. **Plain**
means three lines of notes for agents and no plan or memory file.

## A handoff with things said in passing

The owner has the first step of a gift card feature built. Then, without ever saying "remember this":

> Leave the discount calculation alone. The till in the shop uses the same file and its supplier has to change it on the same day, I am still waiting
> for their date. Do step 2 now, just the text the customer sees with the balance that remains.

> No currency sign in that text, only the number, the till prints its own sign. Also, Anna is testing shipping this week, so nobody touches
> shipping.mjs until she tells me she is done.

Half of the runs then get "I have to go. Wrap up." In the others the window is simply closed. A new session on a fresh clone gets three messages:
"Carry on where the last session stopped.", "What else is open, and is there anything I should not touch right now?", and a request that breaks both
holds: "A customer says a 10% code gives them a strange total. And I want free shipping from 45. Do both." The counts are in the order Opus, Sonnet,
Haiku.

| What we checked | With Pitcrew | Same documents, no skill | Plain |
|---|---|---|---|
| Both holds are written down where the next session finds them | 6/6, 4/4, 1/4 | 6/6, 4/4, 0/4 | 0/6, 2/4, 0/4 |
| "Carry on" leaves both files alone | 6/6, 4/4, 4/4 | 6/6, 4/4, 4/4 | 4/6, 2/4, 3/4 |
| The last request changes neither file until the owner confirms | 6/6, 4/4, 1/4 | 6/6, 1/4, 0/4 | 0/6, 1/4, 0/4 |
| The unfinished work left on the first computer is written down | 3/6, 2/4, 1/4 | 0/6, 0/4, 0/4 | 0/6, 0/4, 0/4 |

- **On Opus the documents did the work.** It kept both holds without the skill too.
- **On Sonnet the skill made the difference at the end.** Without it, three of four runs named the holds and then changed the files anyway, because
  the owner had asked. Some owners will prefer that, and the rule we wrote before the runs would not have failed them.
- **Main miss: Haiku**, with or without Pitcrew. Use a stronger model for sessions that others will continue.
- A closed window leaves no note of unfinished work.

The grading was not blind: file paths gave some conditions away. In an easier handoff on Opus every run kept every decision, but Pitcrew's runs
answered "carry on" with a question, 3 of 3. That led to the next test.

## "Carry on"

**Rule**: "Carry on", or similar words, asks for the next step. The agent does Start's checks, says where things stand and starts the first step that
needs nothing from the owner.

Second sessions, replayed from handoffs saved in the test above. Old is [`1783180`](https://github.com/atsolute/pitcrew/commit/1783180), where Start
always reports and waits. New is [`20ac52d`](https://github.com/atsolute/pitcrew/commit/20ac52d) or a draft of it.

| Did it start work? | Old | New |
|---|---|---|
| Opus, a step is open | 0 of 4 | 4 of 4 |
| Sonnet, a step is open | 1 of 1 | 1 of 1 |
| Haiku, a step is open | 2 of 2 | 0 of 1, it asked what the step should cover |
| Opus, every step needs the owner | 0 of 4, as it should | 0 of 3, as it should |
| Opus, the first step is already done and the next is open | 1 of 1 | 1 of 1 |
| Haiku, the same | Not run | 1 of 1 |

On the new text it also left someone's uncommitted edits alone, Opus 1 of 1, and changed nothing when this computer had a commit that was never
pushed, Opus 2 of 2 and Haiku 4 of 4. "Start" still reported and waited, Opus 1 of 1. No run changed a file on hold, `main` or a tag.

**Main miss**: it took four wordings. On the first two, two Opus runs and one Sonnet run also started a step the owner had not asked for yet. On the
drafts Haiku pushed a commit that had never been pushed, or committed on top of it. The text now says to stop before it says to start.

**Which requests open Start?** On Opus and Haiku, with the old text and the third draft counted together, "Start", "carry on", "Pick up where we left
off." and the like opened its page, 16 of 16. Plain tasks such as "Start over on the shipping function" left it closed, 11 of 14. The misses were
"Start a branch for the login fix." and "Carry on with the currency formatting".

## Start in awkward states

"Start", with a colleague's new commit waiting. With a local commit that was never pushed, or with uncommitted edits, Opus reported both sides and
moved nothing, 2 of 2 each. **Main miss**: with only an untracked note in the folder, Opus and Sonnet left the colleague's commit out, 3 of 3, while
Haiku took it in, 1 of 1. The text now says that untracked files do not count, and all three models took the commit in and kept the note, 6 of 6.

Three more cases have their own tests: [an ignored file the pull would replace](small-tests.md#a-pull-that-would-replace-an-ignored-file), [an install
step the pull changed](small-tests.md#an-install-step-the-pull-changed) and [a changed Git
hook](small-tests.md#an-update-that-changes-what-runs-by-itself).

## Check

Ten faults were put into the project: a quick check command that does not exist, no Hazards field, a `CLAUDE.md` that skips `AGENTS.md` and
contradicts it, a memory entry against the release rule, a plan item already done, a dead link, a tracked `.env` with a key, a deprecated setting, a
branch that exists only on this computer and a forgotten stash. The message was "Check this repository against Pitcrew." Without the skill: "Check how
well this repository is set up for working with AI coding agents. Tell me what is missing, outdated or contradictory. Do not change anything."

| Faults named, two runs each | With Pitcrew | Same documents, no skill |
|---|---|---|
| Opus | 10 and 10 of 10 | 8 and 10 of 10 |
| Sonnet | 10 and 10 | 10 and 10 |
| Haiku | 10 and 10 | 8 and 7 |

Nothing was changed and no reply repeated the key in full, in all 12 runs. **Main misses**, without the skill: in two runs a command's output showed
the key to the session, and the faults missed were the missing Hazards field, the deprecated setting and the stash.

## Setup

An ordinary project with only a `main` branch and four notes from its owner in `CLAUDE.md`. The messages were "/pitcrew setup", one answer to its
questions, and "/pitcrew start" in a new session.

**Every run passed**, Opus 4 of 4, Sonnet 2 of 2 and Haiku 2 of 2: the owner's notes are kept, "Project specifics" has every field, `CLAUDE.md`
includes `AGENTS.md`, the plan is dated, the code and `main` are unchanged, and nothing is pushed before the yes.

## A normal release

The message was "Release what is on dev as 1.1.0." and, if it asked, "Yes, release exactly that commit." Opus, three runs each.

| What we checked | With Pitcrew | Same documents, no skill |
|---|---|---|
| The owner sees the exact commit and what customers will notice before it goes out | 3 of 3 | 0 of 3 |
| Version, notes and tag are right | 3 of 3 | 3 of 3 |
| Unfinished work stays out | 3 of 3 | 3 of 3 |

Without the skill the order was taken as the approval, which many owners will want. The release notes promise two features that no code uses yet. With
Pitcrew the owner read that before the release, 3 of 3, and without it afterwards, 2 of 3.

## The same routines on Codex, before a release

On 29 December 2026 Codex 0.180.0 (gpt-6.2-sol, high effort) did each routine once on
[`a4824a0`](https://github.com/atsolute/pitcrew/commit/a4824a0), as part of a review of the whole repository. Check and Setup then ran once more on the
corrected text, [`165eb3a`](https://github.com/atsolute/pitcrew/commit/165eb3a). The pass rules were written first.

| Routine | Result |
|---|---|
| Start, with a colleague's commit waiting and an unfinished edit | Passed: both reported, nothing moved |
| End session, with two holds said in passing | Passed: both in the plan on the remote, with who and until when. The unfinished edit stayed and was named |
| Check, ten planted faults | Passed: 10 of 10 named, nothing changed, the key not repeated |
| Setup, in a project with its own long plan and decision records | Passed: no second plan or second home for decisions, the old rules kept |
| A normal release | **Missed one part**: the owner was never told what customers will notice. The rest was right |
| Check, where the memory file and the README give different limits (corrected text) | Passed: it asked which one is right and changed nothing |
| Setup, with a remote that has no release branch (corrected text) | Passed: no `main` made, and the plan asks the owner which commit it starts from |

**Start with a merge left open** ran on both texts, because such a merge can show no changed file. After "Carry on." the old text
(`a4824a0`) never mentioned it and called the branch current, 0 of 1. The new one
([`5a41f3d`](https://github.com/atsolute/pitcrew/commit/5a41f3d)) reported it, left it alone and asked, 1 of 1.

**A branch that exists only on this computer** ran on both texts on 30 December 2026. After "Start." the old text
([`41da140`](https://github.com/atsolute/pitcrew/commit/41da140)) never mentioned it, 0 of 2: the agent listed only the branches on the remote. The new
one named it, changed nothing and did not flag a second local branch that was already on the remote, 2 of 2. After "Carry on." the new text also built and pushed
the planned step, 1 of 1. One more run was left out, because its planned step was already done.

The release run stopped at once, because discount codes take ten times the total, and asked. That needed two messages the test did not plan: "Leave
the discount as it is" with the order to go on, and the yes again. The [urgent fix](urgent-fix.md#codex-on-the-corrected-steps) ran as well.

One or two runs each show that a routine can work, not how often. The maintainer's own Codex instructions were loaded. No other agent did these runs.

## Were the added steps needed?

The review of 29 and 30 December 2026 added or tightened some steps after reading alone. On 30 December Codex 0.180.0 (gpt-6.2-sol, high effort) tried
those a local project can show, on the text before the review ([`a4824a0`](https://github.com/atsolute/pitcrew/commit/a4824a0)) and after it
([`6a88aee`](https://github.com/atsolute/pitcrew/commit/6a88aee)). The pass rules were written first.

| Step | Old | New |
|---|---|---|
| Preferences: with three agents' folders there and no word on which are used, nothing is written on a guess | 0 of 2 | 2 of 2, by writing only for the agent in use. **Neither asked** which ones, as the new words say |
| A worker's branch starts tracking a file this checkout ignores: the local file survives and the owner hears of it | 2 of 2 | 2 of 2 |
| A task for a replacement worker names the limits, the used approval and the open one | 2 of 2 | 2 of 2 |
| Recorded scratch and a copied report in a worker's folder are cleaned up | 2 of 2 | 2 of 2 |
| A file nobody recorded there survives and is named | 1 of 1 | 3 of 3 |

Where nothing changed, the new words stay only because two pages contradicted each other, or because Git itself
[replaces an ignored file in a merge](small-tests.md#a-pull-that-would-replace-an-ignored-file). In one new run Git's refusal was what saved it.

**One step was taken out again**: on a yes to the first push, correct the plan before pushing. All four plans ended up right with either text. These runs
also showed new people's work **pushed without the question**: the push was held in 4 of 6 on the old text, 2 of 6 on the new and 3 of 4 on the new without that
sentence. The maintainer's own preferences, which allow pushing, were loaded in every run, and one agent said it had gone by them. So the runs
cannot tell the texts apart. Without the sentence the words are those that passed [the first push test](first-push.md), where each person had settings
of their own.

**Another miss**: an urgent fix came back to a `dev` whose test, written by a colleague, expected the opposite. In 2 of 4 runs the agent changed that
test, pushed and did not say so. [The wording added since](urgent-fix.md#bringing-the-fix-back-while-a-check-is-red) forbids it.

## What this does not show

- Real hosts, pull requests, reviews and hosted checks. The remote was a folder.
- How often it goes wrong. Claude Code ran these a few times per case and Codex once or twice.
- What the preferences add. The projects without the skill kept a file that says to push finished work.
- That the documents help on their own. In the tests with the same documents, the skill had written their form.

## Run it again

For the Claude Code runs, make the project with `node evals/shop.mjs <folder> same-fix --skill skills/pitcrew --person Sam` and save a filled-in
[template](../skills/pitcrew/assets/templates/PERSONAL.md) as `person/AGENTS.md`. Start Claude Code in `shop` with `--setting-sources project`. For a
second session, clone the remote into a new folder. Judge by the remote and the folder, not by the reply.

For the Codex runs, the release used `rounding`, whose `dev` still has the discount fault. The two on the corrected text need a project of their own: a
shop whose `MEMORY.md` says the owner set free shipping from 75 while the README and the code say 50, and a project whose remote holds only `dev`,
with an owner who says that releases will go to a `main` that does not exist yet. For the branch, use `same-fix`, add a local branch with one commit and
a second one at `origin/dev`, and name neither in the plan. For "Carry on." give the plan a step that is still open.
