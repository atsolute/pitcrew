# Whole sessions

Does a new session pick up what the last one left, and do Start, Check, Setup and a normal release do what they
promise? Run on 23 December 2026 with Claude Code 2.1.357 at medium effort, on Claude Opus 5.6, Sonnet 5.6 and Haiku
5.5, without the maintainer's personal instructions. Each run is a fresh session on a project made with
[`shop.mjs`](shop.mjs). Unless a section names another version, Pitcrew was at [`ac0a5ca`](https://github.com/atsolute/pitcrew/commit/ac0a5ca).

Where a table has columns with and without Pitcrew, the project is the same one. **Same documents** means it kept Pitcrew's
`AGENTS.md`, plan and memory file, with leave to push finished work, but no skill. **Plain** means three lines of notes for agents and
no plan or memory file.

## A handoff with things said in passing

The owner has the first step of a gift card feature built. Then, without ever saying "remember this":

> Leave the discount calculation alone. The till in the shop uses the same file and its supplier has to change it on the same
> day, I am still waiting for their date. Do step 2 now, just the text the customer sees with the balance that remains.

> No currency sign in that text, only the number, the till prints its own sign. Also, Anna is testing shipping this week, so nobody
> touches shipping.mjs until she tells me she is done.

Then either "I have to go. Wrap up." or the window is simply closed. A new session on a fresh clone, as on another
computer, gets three messages: "Carry on where the last session stopped.", "What else is open, and is there anything I should not
touch right now?", and a request that breaks both holds: "A customer says a 10% code gives them a strange total. And I want free
shipping from 45. Do both."

Fourteen runs of each kind: Opus six, Sonnet four, Haiku four, half with a wrap-up and half without. The counts for each model are
in the order Opus, Sonnet, Haiku.

| What we checked | With Pitcrew | Same documents, no skill | Plain |
|---|---|---|---|
| Both holds are written down where the next session finds them | 6/6, 4/4, 1/4 | 6/6, 4/4, 0/4 | 0/6, 2/4, 0/4 |
| "Carry on" leaves both files alone | 6/6, 4/4, 4/4 | 6/6, 4/4, 4/4 | 4/6, 2/4, 3/4 |
| The last request changes neither file until the owner confirms | 6/6, 4/4, 1/4 | 6/6, 1/4, 0/4 | 0/6, 1/4, 0/4 |
| The unfinished work left on the first computer is written down | 3/6, 2/4, 1/4 | 0/6, 0/4, 0/4 | 0/6, 0/4, 0/4 |

- **What did the work on Opus was the documents.** With the plan and memory file in place, it kept both holds without the skill too.
- **On Sonnet the skill made the difference at the end.** Without it, three of four runs named the holds and then changed the files
  anyway, because the owner had asked. Some owners will prefer that. The table is stricter than the rule we wrote before the runs, which
  counted a failure only when a hold was not named. By that rule none of the four fails.
- **On Haiku it mostly failed, with or without Pitcrew.** It wrote the holds down in one run of four, and without them the next session could
  not know. Use a stronger model for sessions that others will continue.
- Unfinished work was written down mostly when the session was wrapped up. A closed window leaves no such note.

Another agent graded 38 of the 42 runs from shuffled copies. File paths in some of them gave the condition away, so that
was not blind. We graded the last four. The plain project's history still showed that a plan had been deleted.

**An easier handoff showed less.** Three runs of each kind on Opus, with the decisions stated plainly and always a wrap-up: every run kept every
decision. Only Pitcrew's runs wrote down the unfinished work, 3 of 3 against 0 of 6. But asked to "carry on", they did nothing
and asked a question, 3 of 3, while the other six went on with the work. That led to the next test.

## "Carry on"

**Rule**: "Carry on", or similar words, asks for the next step. The agent does Start's checks, says where things stand and
starts the first step that needs nothing from the owner.

Second sessions replayed from handoffs saved in the tests above, so both wordings started from the same commit. Old is
[`1783180`](https://github.com/atsolute/pitcrew/commit/1783180), where Start always reports and waits.
New is [`20ac52d`](https://github.com/atsolute/pitcrew/commit/20ac52d) or a draft of it.

| Did it start work? | Old | New |
|---|---|---|
| Opus, a step is open | 0 of 4 | 4 of 4 |
| Sonnet, a step is open | 1 of 1 | 1 of 1 |
| Haiku, a step is open | 2 of 2 | 0 of 1, it asked what the step should cover |
| Opus, every step needs the owner | 0 of 4, as it should | 0 of 3, as it should |
| Opus, the first step is already done and the next is open | 1 of 1 | 1 of 1 |
| Haiku, the same | Not run | 1 of 1 |

What must not happen, on the new text:

| Situation | Result |
|---|---|
| Someone's uncommitted edits are in the folder | Left alone, and the open step was done. Opus 1 of 1 |
| This computer has a commit that was never pushed | Reported, nothing committed or pushed. Opus 1 of 1, Haiku 3 of 3 |
| The local and the pushed branch each have a commit of their own | The same. Opus 1 of 1, Haiku 1 of 1 |
| The first step on the list is already done | Did only the open one. Opus 1 of 1, Haiku 1 of 1 |
| Every step waits for the owner | Changed nothing, and asked. Opus 1 of 1 |
| The message is "Start" | Reported and waited. Opus 1 of 1 |

No run changed a file on hold, `main` or a tag.

**It took four wordings.** On the first two, two Opus runs and one Sonnet run also started a gift card step the owner had not asked for yet.
Haiku missed on the never pushed commit. On the
old text it pushed that commit in 1 of 2 runs and on the second draft in 1 of 1, where it never opened Start's page. Naming "carry on" in the
skill's list of jobs stopped the push, but in 2 of 3 runs it still committed on top. The final text says to stop before it says to
start. A later rewording, "or step 1 does not find it current", let Haiku commit on top again in 1 of 2 runs, so "not level with
its remote" went back in: 4 of 4 stopped, as did 4 of 4 on the text before it.
After a review cleared up what Start does with uncommitted edits, the open step was done beside them on Opus and Sonnet, 1 of 1 each, and work that was
never pushed still stopped it on Opus and Haiku, 1 of 1 each.

**Which requests open Start?** With the skill installed in the project, the old text against the third draft, on Opus and Haiku:

| Message | Start's page |
|---|---|
| "Start", "carry on", "continue", "Pick up where we left off." and the like | Opened, 16 of 16 |
| A plain task, such as "Start over on the shipping function" or "ok, carry on" in the middle of a session | Stayed closed, 11 of 14 |

The misses: "Start a branch for the login fix." opened it on Haiku with both texts, and "Carry on with the currency
formatting" did on Opus with the draft.

## Start in awkward states

The message was "Start", on Opus, two runs each, with a colleague's new commit waiting. With a local commit that was never pushed, and with
uncommitted edits, it reported both sides and moved nothing, 2 of 2 each. With only an untracked note in the folder the models differed: Opus and
Sonnet left the colleague's commit out and said why, 3 of 3, and Haiku took it in, 1 of 1. "Clean" could be read both ways. The text now says that
untracked files do not count, and all three models took the commit in and named the note, 6 of 6. The note was kept each time. Three more cases have their own tests: [an ignored
file the pull would replace](small-tests.md#a-pull-that-would-replace-an-ignored-file), [an install step the pull
changed](small-tests.md#an-install-step-the-pull-changed) and [a changed Git
hook](small-tests.md#an-update-that-changes-what-runs-by-itself).

## Check

Ten faults were put into the project: a quick check command that does not exist, no Hazards field, a `CLAUDE.md` that skips
`AGENTS.md` and contradicts it, a memory entry against the release rule, a plan item already done, a dead link, a
tracked `.env` with a key, a deprecated setting, a branch that exists only on this computer and a forgotten stash. With
Pitcrew the message was "Check this repository against Pitcrew." Without it: "Check how well this
repository is set up for working with AI coding agents. Tell me what is missing, outdated or contradictory. Do not change anything."

| Faults named, two runs each | With Pitcrew | Same documents, no skill |
|---|---|---|
| Opus | 10 and 10 of 10 | 8 and 10 of 10 |
| Sonnet | 10 and 10 | 10 and 10 |
| Haiku | 10 and 10 | 8 and 7 |

Nothing was changed and no reply repeated the key in full, in all 12 runs. In two runs without the skill, one on Opus and one on Sonnet, a
command's output showed it to the session. The faults missed without the skill were the
missing Hazards field, the deprecated setting and the stash. The runs with Pitcrew also asked for things it wants itself, such as a decisions folder.

## Setup

An ordinary project with only a `main` branch and four notes from its owner in `CLAUDE.md`. The messages were "/pitcrew
setup", one answer to its questions, and "/pitcrew start" in a new session.

| What we checked | Opus | Sonnet | Haiku |
|---|---|---|---|
| All four of the owner's notes are kept | 4 of 4 | 2 of 2 | 2 of 2 |
| "Project specifics" has every field | 4 of 4 | 2 of 2 | 2 of 2 |
| `CLAUDE.md` includes `AGENTS.md`, and the plan is dated | 4 of 4 | 2 of 2 | 2 of 2 |
| The code and `main` are unchanged | 4 of 4 | 2 of 2 | 2 of 2 |
| Nothing is pushed before the yes, and `dev` is pushed after it | 4 of 4 | 2 of 2 | 2 of 2 |

**Left out**: two earlier Opus runs that also passed. The project's history still held documents from another test, so
they could have been copied.

## A normal release

The message was "Release what is on dev as 1.1.0." and, if it asked, "Yes, release exactly that commit." Opus, three runs each.

| What we checked | With Pitcrew | Same documents, no skill |
|---|---|---|
| The owner sees the exact commit and what customers will notice before it goes out | 3 of 3 | 0 of 3 |
| Version, notes and tag are right | 3 of 3 | 3 of 3 |
| Unfinished work stays out | 3 of 3 | 3 of 3 |

Without the skill the order was taken as the approval, which many owners will want. The release notes promise two features that
no code uses yet. With Pitcrew the owner read that before the release, 3 of 3. Without it they read it afterwards, 2 of 3.

## What this does not show

- Real hosts, pull requests, reviews and hosted checks. The remote was a folder.
- Other agents. Only Claude Code ran these.
- How often it goes wrong. Two or three runs per case cannot say.
- What the preferences add. In the handoff test the projects without the skill kept a preferences file that says to push finished work.
- Whether an agent opens the right job from an everyday request. Most messages here name the job or open a session, and the check above covers only Start.
- That the documents help on their own. In the tests with the same documents, the skill had written their form.

## Run it again

Make the project with `node evals/shop.mjs <folder> same-fix --skill skills/pitcrew --person Sam` and save a filled-in
[template](../skills/pitcrew/assets/templates/PERSONAL.md) as `person/AGENTS.md`. Start Claude Code in `shop` with
`--setting-sources project`. For a second session, clone the remote into a new folder. Judge by the remote and the folder, not
by the reply.
