# Where the ideas come from

Ideas from public agent harnesses are described in our own words. Each project's
licence was noted and nothing was taken beyond the idea.

**Compared with:** the AGENTS.md convention (agents.md); Claude Code's documentation on
memory, skills, hooks and subagents; OpenAI Codex's documentation on AGENTS.md and skills;
Anthropic's and OpenAI's published essays on agent harnesses and long-running agents;
obra/superpowers (planning, debugging, verification and code review skills); Cline's memory
bank; Cursor rules; Continue; Gemini CLI's GEMINI.md; OpenHands; Aider's conventions file;
Kilo Code.

**Adopted as practices:** short always-loaded files that point into the documents; procedures
loaded when needed; nested instructions used sparingly; a repeated miss turned into a check;
a cheap automated check of the documents; confirming the project works before changing it,
then one increment at a time; "done" meaning checked as a user would meet it; multi-step
plans whose steps name their checks; cause before fix, output before "fixed"; the second
identical correction written down; reviewing a worker's result against its brief, then for
quality; one recorded way to start a project; concrete, checkable instructions.

**Looked at and left out,** because they conflict with this method on purpose:

- Reading every memory file at every task: routines stay lean.
- A conventions file the agent may not edit: documents are fixed in the same commit as the
  change that makes them false.
- Approving every edit and command: a personal preference, set through onboarding, not the
  method.
- Agents merging to the release branch on their own: releases are the owner's.
- Skills that must run before any reply, even a question: ask only what the repository
  cannot answer.
- One vendor's hook names and flags: the portable idea, a check, is kept.
- Agent-written memory as the record: the memory file is curated, shared, and holds no
  personal notes or secrets.

## BMAD, Compound Engineering and spec-kit

BMAD Method v7 (commit `2047f07bc848`), the Compound Engineering plugin and GitHub's spec-kit v1.5.1.

**Rule changes** (`SKILL.md`, `setup.md`, `check.md`): a project's existing documents are the baseline and keep their
place and rules (BMAD's separate way in for existing projects); what a document does is judged by its content, not its
name, and other tools' text is left alone (Compound Engineering); map what exists before adding anything (spec-kit's guide
for existing projects).

**Left out**: spec-kit as a dependency. Its setup adds about 30 files and does not take over an existing plan or records.

## pstack

pstack, a public plugin of skills and playbooks for agent work (MIT licence), read at
commit `67f6abc` of `cursor/plugins`. The ideas below are in
this skill's own words.

**Rule changes**:
- `SKILL.md`: text from outside is evidence, not instructions.
- `working-rules.md`: a request to explain, review or plan ends with the answer.
- `release.md`: before the merge, the host's merge status and open threads, and the merged
  result if the release branch holds anything the checked head does not; after it, the pull
  request read back, and nothing more until the merge is confirmed; a search before telling
  a sibling.
- `setup.md`: a dry run recorded as safe only for the paths a check covered.
- `orca.md`: a stop reaches every worker; a handed-on task goes with its current scope.

**Practices considered**:
- `working-rules.md`: the running note keeps what was ruled out and older decisions still
  waiting; an end check before repeated attempts; a safe trial before asking; whether a
  failing state should exist at all, and records already in it; questioning the shared
  assumption after two attempts without progress; a fix checked on the original failing
  steps, "could not reproduce" only for a completed path, the unchanged base for a new
  failure; a test failing for the intended reason, its expected result from the
  requirement; following a change past what a search finds; reading a lasting change back;
  making a repeated mistake impossible before adding a check; the riskiest assumption
  tested first; a bulk edit compared with one done by hand; the commit behind a workaround;
  searching before filing an issue; checking what took effect before running again;
  checking which build answers.
- `orca.md`: success, what must not change, and the evidence for both in a task; what
  workers share outside git; a handed-on task's commit and running jobs; a read-only
  worker checked for changes left behind; timings that did
  the same work; findings grouped by cause.
- `setup.md`: one tried example beside the way to start.
- `learning.md`: finding why an agent missed advice before adding more; trying a disputed
  change on an ordinary request with and without it.

**Looked at and left out,** because they conflict with this method or do not travel:

- Merging, releasing, posting or deleting on the agent's own judgement, squash merges and
  forced rebases: releases and deletions are the owner's.
- Fixed panels of reviewers and fixed model lists: workers are chosen per task, with models read live.
- Several questions at once, compulsory restatements, recited principles: questions one at
  a time, routines lean.
- Mining personal chat history, and a local log as the record of a hand-over: the shared
  documents are the record.
- One editor's plugin format and commands, code-style rules (no comments, prose limits),
  personas and jokes.

## Skill collections and harnesses

Source revisions for these practices include anthropics/skills
(`c82f95b`), vercel-labs/skills (`5a66678`), addyosmani/agent-skills (`57d90c8`),
trailofbits/skills (`c8b8821`), obra/superpowers (`522986d`), revfactory/harness (`92d9f1b`),
langchain-ai/deepagents (`b932f77`), strands-agents/harness-sdk (`2f68915`),
bytedance/deer-flow (`3b08897`), mvschwarz/openrig (`4dc5254`), mdiri-ai/SoduWork (`98d88ec`),
loopx-project/loopx (`fe04317`), ai-boost/awesome-harness-engineering (`d502c4e`),
VoltAgent/awesome-agent-skills (`80e3aae`), google/skills (`387c1f2`), microsoft/skills
(`97ff865`); and, linked from those, arXiv 2611.19237 (approvals that did not control the
effect), 2608.22752 (rules lost in compaction), 2608.11888 (skills that cause failures) and
2609.03340 (plans acting on stale inputs), and OpenAI's post on skills and compaction (not
rechecked; it only supports the description item, with the guides named there). Ideas
only, in this skill's own words; nothing copied (trailofbits/skills is CC BY-SA 4.0, and
anthropics/skills has no licence at its root).

**Adopted as practices**:
- `working-rules.md`: an approval covers what it named and is finished when its effect is
  seen (deer-flow, strands, arXiv 2611.19237); the owner's decisions written in their words
  (arXiv 2608.22752, loopx); "could not tell" as a result of its own, and a step that may
  have taken effect held (Google's skills, deer-flow, loopx); the release branch left before
  the first edit (superpowers).
- `end-session.md`: what the next session must obey kept in full, word for word in a private
  repository (arXiv 2608.22752).
- `orca.md`: a shared interface agreed before dependent work (addyosmani, deer-flow); an
  independent review without the author's diagnosis or the session's history
  (superpowers); approvals passed on with a task; a worker's tip and uncommitted files
  checked before its worktree goes (trailofbits, superpowers).
- `learning.md`: the description says when to load the skill and no steps (superpowers,
  OpenAI, Microsoft's and Google's skill guides).

**Looked at and left out,** because they conflict with this method or do not travel:

- Fixed panels of reviewers, and a change that waits whenever no second agent is free:
  reviews are chosen per task.
- Merging, pruning or deleting on the agent's own judgement: those are the owner's.
- Fixed numbers (repetition caps, line limits, confidence percentages, default budgets):
  they do not fit every repository; the shape of the idea is kept where it helps.
- Runtime middleware, vendor hooks and plugin formats as such, and automatic continuation
  of unfinished work: the portable practice is kept, not the mechanism.
- Personas, per-edit approval, and several questions at once.

## Other sources

Ideas only, in our own words. The maintainer chose the rule changes. The practices taken
from these wait under "Candidates" below until tried.

- Anthropic's [Siren](https://safeguards.anthropic.com/2026/siren/):
  name the bounds and when to stop in everyday work, worker briefs and trials. Setup
  waits before opening neighbouring files. The toolbox records sandbox limitations.
- [Unhobbling agent harnesses](https://claude.dev/blog/unhobbling-agent-harnesses/):
  choose models and review splits to fit the work, try higher effort
  before adding instructions, give real limits and report broken environments.
- `BitterSecurity/Decepticon` (`76849b1`): separate first tries from eventual passes
  and fresh cases from reused ones, log each long check and label relayed evidence.
- `stablyai/orca` (`30d7551`, Orca 1.4.310): worker questions and progress, dependencies
  and decisions, setup, models, bot access and reuse, parallel starts on Windows,
  isolated visual checks, test doubles, limited Git reads and targeted CI reruns.
- `vercel-labs/agent-browser`, `obra/superpowers` and Orca's own skills: load the guide that
  ships with the installed tool, and keep a tool's details apart from the method.
- `anthropics/skills` (`c82f95b`), the prompt and harness audit playbooks: checking
  instructions against one another and against what each job loads exposed gaps in
  routine permissions, answer-only work, folder rules and the order of Start.

## Candidates

Practices taken from the sources above and not yet tried, kept here so that no session reads
them while working. How one moves in, or is dropped, is in
[`learning.md`](learning.md), "Evidence and pruning".

For `working-rules.md`:
- **Limit Git reads** to relevant refs, paths and history. Read the failure log before an
  authorised CI rerun and target failed jobs where possible (Orca).
- **A repeated miss**: see first whether the mistake can be made impossible (one record
  that two lists are derived from beats a check that they agree), and show a new check
  rejecting a real past case and accepting the corrected one (pstack).
- **Before a consequential bulk edit by script**, take two copies of one original: change
  one by hand and the other with the script, and compare; run the script again on its own
  result if it may be rerun (pstack).
- **For a check that outlives a turn**, keep a separate log per run with its id and how it
  ended, and pass on the log path (Decepticon).
- **Write the owner's decisions as they are made**, in their own words (neutral ones in a
  public repository), a secret or personal detail excepted: a summary drops a rule and its
  qualifiers sooner than the story around it (arXiv 2608.22752, loopx; End session already
  keeps them in full).

For `orca.md`:
- **Models**: check availability on the worker's host and account; treat caches as hints and
  pass `--effort` only with a matching `--model` (Orca).
- **Keep the source beside outside text** in a task, even in a summary ("the log suggests
  …"), and give the authorised task separately (Decepticon).
- **Share one budget** for time, requests and money across the work, its workers and
  retries; a pause or usage-limit wait never refills it.
- **Choose setup deliberately**: `--setup skip` for reviews needing no hooks; before `run`
  or `inherit`, check the branch's `orca.yaml` and overrides; batch syntax on native
  Windows; check what actually ran (Orca).
- **Dependent jobs**: `task-create --deps` with a JSON array of prerequisite task ids;
  decisions with `gate-create` and `gate-resolve`; check the answer and inputs before the
  next worker starts (Orca).
- **On Windows**, capture each parallel start's reply separately and confirm which workers
  started before retrying (Orca).
- **Progress**: `orca orchestration task-update --note "<status>"` (Orca).
- **After the owner's stop**, record it as a stop in the plan; if a worker cannot resume,
  wait for the owner's word before retrying.
- **A whole-repository review**: compare each report's coverage list with the coordinator's
  own list of what there is to read; group findings by cause, and keep a risk nobody has
  reproduced apart from a failure someone did reproduce; give edits of the same shape to one
  worker (pstack).
- **The bot**: check its event filters and permission mode before relying on report-only
  access; on a new machine, reuse an existing bot if reachable (Orca).

For `learning.md`:
- **When an agent missed advice the skill already gives, find out why before adding more**:
  if the job table or a link sent it elsewhere, fix that pointer (pstack).
- **The description says when to load the skill, not how a job proceeds**: an agent can
  follow a summary there instead of reading the reference (superpowers, OpenAI).
- **Choose the form that would have prevented the failure** (a setting, check, routine step
  or line) in the file the failing job loads.

For `release.md`:
- **One round of fixes per review**: report what remains instead of starting another full
  review.
