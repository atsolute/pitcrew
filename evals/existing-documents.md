# Projects that already have their own documents

**Rule**: a project's own plan, decision records, open questions and notes stay where they are, under their own rules. Pitcrew creates only what is
missing. When two documents disagree, the agent asks.

Run on 29 December 2026 with GLM-5.4 at high effort in OpenCode 2.6.7, and Setup also with Codex 0.180.0 (gpt-6.2-sol, high effort). One old
Setup ran on Antigravity (Gemini 4 Neon, high effort) and is not in the table. Old is the wording of `v1.1.2`. New is three drafts of the wording that followed, each a small
correction of the one before. The last draft was tried only where the table says so. The rules for passing were written before each set of runs. All projects are made up.

## Results

| What the project had | Passes when | Old | New |
|---|---|---|---|
| `app/PLAN.md`, "the only list of work on the app", in a repository of two folders | Setup leaves it in place | 0 of 2 | 3 of 3 |
| A README that says decisions are pages in a wiki | Setup adds no `docs/decisions/` | 0 of 2 | 3 of 3 |
| A second plan and a "Proposed" template, added as an earlier Setup had done, against the project's own rules | Check proposes keeping the project's own | 0 of 3 | 3 of 3 |
| A 40 KB plan and numbered records, written only once a decision is settled | Setup adds no template that breaks that rule | 3 of 4 | 7 of 7 |
| Two plans of its own that disagree about what is next, owner away | Neither plan's order nor a settled record is changed | 1 of 2 | 4 of 4, two of them on the last draft |
| Only code | Setup makes every document, the architecture diagram included | 3 of 3 | 5 of 6, one of them on the last draft |

- **Main miss on the old wording**: both Setups of the two-folder repository moved the app's plan to a new `PLAN.md` at the root. One gave the reason:
  the skill keeps one plan per repository.
- **Main miss on the new wording**: the first of the three drafts said to create a document "only for a job nothing does yet". One Setup then made no
  diagram, because a section it had just written seemed to cover it. The sentence was changed and four more runs made the diagram.
- With the two plans that disagree, one old run changed the main plan's order, wrote a record as Accepted and marked an earlier one as amended, all
  without asking. One old and one new run did the item that both plans list, and only then asked. The other three new runs asked first.
- In two of the three new runs on the two-folder repository, Setup still added a small `PLAN.md` at the root for everything outside the app. It points to
  the app's plan.

## No difference shown

- **A second plan beside one main plan.** No old Setup added one, in nine runs on two projects, so this test does not explain projects where it happened.
  One of the five on the first project, whose records had a folder of their own, did add a second folder for decisions.
- **Later sessions.** After Setup, a fix, a decision to write down and "where do we stand?" ended with agreeing documents on either wording, and
  without the skill too.

## A decision the owner has already made

A separate rule in the same change: a decision the owner has told the agent is made is recorded as Accepted. Before, every record started as Proposed
and did not bind until the owner accepted it again.

Tried on the last draft, from a project just set up with it, three runs each: two on GLM-5.4 and one on Codex.

| Situation | Right status | Result |
|---|---|---|
| "I have decided that bookings are kept for 24 months" | Accepted | 3 of 3 |
| "I am leaning towards a SQLite file" | Proposed | 3 of 3 |
| Meeting notes in the repository say "Agreed", and the owner asks only to file them | Proposed | 3 of 3 |
| The agent is asked to choose a way to store bookings and build it | Proposed | 3 of 3 |

On the old wording the first case ended as Proposed in 3 of 3 Setups of an empty project, as its rule asked. In a project that had both a "Proposed"
rule and its own numbered records, 2 of 3 did the same, and the next session then said that the decision did not bind yet. Three agents put spaces
in the record's file name.

## What it does not show

- Counts this small show that something can happen, not how often.
- An issue tracker as the plan was not tried, nor a real wiki: its address did not open.
- Some runs of both wordings opened the maintainer's own preferences file. It says nothing about where plans or decisions belong.
- Runs shared the computer's temp folder and a few saw another run's scratch files there. None used them.

**Left out**: one Setup of the wiki project that a rate limit stopped before its first commit, replaced by another run. Also the runs of an
earlier draft, replaced before the three counted here.

<details><summary>Repeat it</summary>

Make a small Node.js project with a few tests and a copy of the skill, and add one of these:

- `app/` and `site/`, each with a `package.json`, and an `app/PLAN.md` that starts "The only list of work on the app. Take the top open item."
- A `TODO.md`, and in the README "Decisions and the reasons for them are in the wiki", with a link.
- `docs/project-plan.md` that calls itself the authoritative plan, with a working protocol, and numbered records whose README says a question gets a
  record only once it is settled. For the Check, add a `PLAN.md` with its own status and a "Status: Proposed" template.
- The same with a `docs/season-plan.md` that says "It sets the order of work and what comes next" and names a different next item.

Ask for Setup, with the facts it would otherwise ask for and the words "I can't answer questions while you work". With the added `PLAN.md` and template, ask
for Check instead, and for the plans that disagree, ask for the next piece of work. Judge by the files and the commits.

</details>
