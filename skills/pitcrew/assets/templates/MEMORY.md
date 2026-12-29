# Memory

What an agent working here needs to remember between sessions and between machines, that
the code, the README, the plan, `AGENTS.md` and `CLAUDE.md` do not already say: the owner's
standing instructions, decisions and the reasons for them, and lessons learned. It is
shared by every agent and travels with the repository, so it is the same on every machine.

**Reading it.** At "Start", read this file before the plan's next-session list.

**Keeping it.** At "End session", and whenever the owner gives a lasting instruction or
something is learned that a later session needs:

- One entry per fact, under the heading it belongs to, with the date it was given or found
  (and "owner" if the owner said it).
- Say why, when the reason is not obvious: a rule is easier to apply well when its reason
  is known.
- When an entry turns out wrong or is overtaken, change or remove it; the history has the
  old one. Do not keep two entries that disagree.
- Rules, decisions and lessons only: nothing personal about the owner or anyone else, and
  no secrets, ever.
- Do not copy what another document already says; point to it. Work to do belongs in the
  plan, how the project works in the README, rules every change must follow in `AGENTS.md`.

## How the owner wants the work done

- <instruction> (owner, <date>).

## Decisions

With product code keep only process decisions here. Architectural decisions go in
<`docs/decisions/`, one ADR per decision, named by title, or the project's own place and form>. Only the owner accepts them.
Without product code keep all decisions here.

- <decision, and why> (<date>).

## Machines

<Remove this section unless the repository is confirmed private.>

- <what one machine needs that the others do not> (<date>).

## Lessons

- <what happened, what it cost, what to do instead> (<date>).
