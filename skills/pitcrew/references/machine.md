# A new machine

When the owner starts working on a machine for the first time, or after a reinstall, get it
to where any session can run Start. Work through the list, report what is done and what
needs the person (sign-ins, keys and approvals are always theirs), and record the machine in
the repository's "Project specifics" and memory file ("Machines"). **In a public repository**
([End session](end-session.md), step 5) record it only in the person's own instructions
("This machine", [`onboarding.md`](onboarding.md)).

Nothing here is copied from another machine's files: keys, tokens and sign-ins are made
afresh on each machine by the person.

Ask which repositories to clone. Never search the machine for them.

## The list

1. **Which machine this is**: its name (`$env:COMPUTERNAME`, `scutil --get ComputerName`,
   `hostname`) and the operating system and shell. Note what is missing that other machines
   have (containers, a database, a GPU, a browser).
2. **Git**: installed; the person's name and email for commits on this machine
   (`git config --global user.name` and `git config --global user.email`, their choice,
   asked not assumed); line endings left to each repository's `.gitattributes`. If the
   identity is picked by a rule (`includeIf` by folder or by remote), a repository the rule
   does not match (one with no remote yet, say) may commit under another identity: before its first commit, check what git will use there
   (`git var GIT_AUTHOR_IDENT` and `git var GIT_COMMITTER_IDENT`, name and email both).
   Changing a remote can switch it too: keep the remote in the form the rule
   matches (the host alias, say, not an `https` address) and check `git config user.email`
   before the next commit.
   Where a repository must take one identity only, set it in the repository itself
   (`git config --local user.name` and `user.email`), so no rule decides it, and, if the
   person wants a guard, a `pre-commit` hook (in the folder `git rev-parse --git-path hooks` names) that refuses the identity that must not
   commit there.
3. **GitHub**: `gh auth status`; if not signed in, the person runs `gh auth login`. SSH keys:
   the person makes a new key on this machine and adds it to their GitHub account; if their
   other machines use a host alias in `~/.ssh/config` for one account (`git@<alias>:org/repo`),
   set the same alias here so remotes work unchanged. A push refused with "Permission denied
   (publickey)" usually means the remote uses `github.com` where this machine needs the alias.
4. **Runtimes**: the versions the repositories need (`.nvmrc`, `engines`, a toolchain file),
   ideally through a version manager.
5. **The agents**: each agent's CLI installed and signed in by the person (Claude Code,
   Codex, and the others they use).
6. **The skills**: follow [Toolbox](toolbox.md) for machine-wide skills. Check for an
   existing Pitcrew install before choosing one route per agent. Project skills come
   with step 9.
7. **The person's preferences**: [`onboarding.md`](onboarding.md), which writes their
   personal layer for each agent on this machine.
8. **Orca**, if used: installed and signed in. For model availability and bot reuse see
   [`orca.md`](orca.md), "Choosing the agent and the model" and "The Orca bot".
9. **Each repository** — Clone next to its siblings as "Project specifics" expects.
   On a fresh clone select the existing working branch, tracking its remote copy if
   needed. If missing, stop and report it. Run [Start](start.md) once. After its branch checks
   pass, before its environment checks, create only missing local `.env` files from
   examples and let the person enter secrets. Leave dependency installation and project
   skill restoration to Start. Honour its stop conditions on existing checkouts too.

## What differs between machines

Record each difference where sessions will see it: in the repository's memory file,
"Machines" (one entry per fact, dated), or for a public repository in the person's own
instructions as above. Typical ones: no containers, so a throwaway database
is run another way; a different shell (zsh does not split a variable into words); a
browser extension that drives a browser on another machine; background commands that stop
at a time limit.
