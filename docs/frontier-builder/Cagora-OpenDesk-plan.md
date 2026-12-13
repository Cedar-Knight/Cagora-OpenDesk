---
markmap:
  initialExpandLevel: 2
---
# Cagora / OpenDesk project plan

## Current baseline
- Task `20261102-github-sync`; this publication backfills the plan from current records, without approving a new feature scope.
- Cagora Vue/Spring/MyBatis code and local F0 evidence retained.
- Original production database and original OpenDesk design assets not recovered.
- Guided learning evidence does not establish independent mastery.

## Source publication [Verified · 2026-11-02]
- Review current frontend/backend, context and exclusions.
- Build frontend and package backend; report limits of database-dependent tests.
- Publish a private repository and compare local/remote commit hashes.
- [Publication evidence](github-sync-2026-11-02.md).

## O0: one student collaboration flow [Planned]
- User chooses one school need and reviews the end-to-end baseline before feature implementation.
- Recover or explicitly replace missing OpenDesk designs; map keep/adapt/remove onto Cagora.
- Define success and failure behavior; implement one UI/API/storage slice.
- Check persistence, ownership/session boundaries and a failure case.
- Learning mode reserves the core judgment/change and changed-case evidence; delivery records not_assessed.

## O1: bounded pilot [Planned]
- Requires a verified O0 slice and user approval of pilot scope.
- Choose participants, metrics and feedback process; protect user data.
- Record actual results and revise the slice from observed failures.

## O2: reliable deployment and handoff [Planned]
- Requires deployment environment, authentication, backup and recovery decisions.
- Verify a clean setup and the selected flow; hand off code, evidence and limitations.
- Defer broad migration and real-time media without a demonstrated need.

## Ownership, budget and stop rules
- Publication is AI delivery, limited to 60 minutes before reassessing blockers.
- Existing O0/O1/O2 budgets remain planning estimates; no new schedule approved.
- Stop affected publication on secrets, remote conflicts or failed acceptance; retain local originals.
- Product, runtime and learning acceptance remain separate.
- Plan readiness requires user review; this task checks Markdown source only.

Source publication for `20261102-github-sync` verified on 2026-11-02: https://github.com/Cedar-Knight/Cagora-OpenDesk, source snapshot `21ffa69198ba948fa728d1098e245a0ed952407c`. Final closeout records are committed separately; existing engineering and learning tasks retain their prior status.

- 2026-12-12 · Dark HiFi and Landing → [Vue preview and evidence](../../frontend/opendesk/dark/README.md). Build and local Chrome checks passed. Desktop review ready. Library excluded. Learning unassessed. Map source checked only.
- 2026-12-12 · Dark interaction review → [Checks and handoff](CONTEXT.md#2026-12-12--opendesk-dark-interaction-review). Native scrolling, distinct search destinations, reply history, gallery and draft restoration verified in Chrome. All 120 layout checks passed. Offline preview ready for user review. Learning unassessed. Map source checked only.
- 2026-12-12 · Dark Git history → [Version comparison](../../frontend/opendesk/dark/README.md#git-history). Both local versions reproduced their original builds. User review ready on `codex/opendesk-dark`. Learning unassessed. Map source checked only.
