# Changelog

We record notable changes to Pitcrew here. We follow [Keep a Changelog 1.1.0](https://keepachangelog.com/en/1.1.0/)
and use [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Orca guidance: name a worker's report differently from its brief by more than letter case,
  since Windows and macOS file names usually ignore case.

### Fixed

- The new-issue page lists the private security report once: GitHub adds its own entry.

## [1.0.0] - 2026-12-21

### Added

- Pitcrew routines for setting up a repository, handing work between sessions,
  checking changes and releasing with the owner's approval.
- Claude Code and Codex plugins for the same skill.
- Routing cases and an offline trial that compares a skill with a patched
  variant and a baseline without the skill.
- Public contribution forms, automated checks and release notes from this file.

[Unreleased]: https://github.com/atsolute/pitcrew/compare/v1.0.0...dev
[1.0.0]: https://github.com/atsolute/pitcrew/releases/tag/v1.0.0
