---
markmap:
  initialExpandLevel: 2
---
# Cagora / OpenDesk project plan

## Current baseline
- Planning task `20261130-opendesk-prototype` [Verified source · 2026-11-30].
- User selected the OpenDesk student collaboration flow and all-Cloudflare Vue + Workers + D1 deployment.
- [Detailed scope, UI/API/schema, time boxes, acceptance and planning log](prototype-plan-2026-11-30.md).
- Current Cagora Vue/Spring/MyBatis source was inspected; runtime checks were not repeated today.
- Reuse the Vue base and behavior contracts; add the OpenDesk Worker under `backend/worker/`; retain the Java implementation.
- Original production database and original OpenDesk design assets remain unrecovered; use new synthetic prototype data and replaceable UI references.
- Architecture choice is user-confirmed; detailed default rules are proposed. Graphical Markmap preview remains unverified.
- Latest implementation preference: reuse mature layouts, templates and architecture; keep the prototype simple. Complex idempotency and recovery drills are deferred; retain essential auth, permissions and persistence checks.
- Delivery mode; independent learning/transfer status remains not_assessed.

## Source publication [Verified · 2026-11-02]
- Review current frontend/backend, context and exclusions.
- Build frontend and package backend; report limits of database-dependent tests.
- Publish a private repository and compare local/remote commit hashes.
- [Publication evidence](github-sync-2026-11-02.md).

## O0: one student collaboration flow [Delivered · 2026-12-01]
- Product and deployment direction [Verified user decision · 2026-11-30].
  - Publish a learning need → join → discuss and complete tasks → record the outcome.
  - Borrow mature UI structure; use Vue + Cloudflare Workers + D1.
- Environment and local feasibility [Verified · 2026-11-30].
  - 20–30 minutes: inspect account/runtime access and validate Worker/D1/auth compatibility.
  - Local Worker and D1 read/write passed. Cloudflare CLI reported no authenticated account.
- UI and contracts [Verified locally · 2026-11-30].
  - 45–60 minutes: five page types, shared components, responsive states, API/data fields.
- First persisted slice [Verified locally · 2026-11-30].
  - 45–60 minutes: migrations, authentication, seeds, publish and reload.
- Collaboration slice [Verified locally · 2026-11-30].
  - 60–90 minutes: membership, discussion, task checklist and owner-only completion.
  - Verify duplicate/concurrent joining, capacity, member visibility and completed-state writes.
- Preview release [Hosted Worker and D1 verified · 2026-12-01].
  - 30–45 minutes: build/type checks, remote migrations, Worker static assets and same-origin API.
  - Quick Tunnel verified from the browser and HTTPS API using an isolated local D1. The link stays available while the machine and tunnel run.
  - Hosted D1 has both migrations and the demo seed. Cloudflare assigned 100% traffic to deployment `44145f71-4904-4ec2-aa8e-f2983751100a`. See [deployment verification](opendesk-build-2026-11-30.md).
- Acceptance and handoff [Verified · 2026-12-01].
  - 45–60 minutes: two accounts, third-account denial, mobile layout and deployment persistence.
  - Deliver link, demo steps, code, migration/deployment commands, screenshots, evidence and limitations.
  - Cloudflare-origin smoke and persistence passed on the hosted domain. Browser screenshots are from the temporary HTTPS demo. The classroom network reset the hosted domain's TLS connection.
  - No O0 learning completion claim from AI implementation.
  - [Build evidence and next action](opendesk-build-2026-11-30.md).
- Prototype UI/UX redesign [Released and verified · 2026-12-01].
  - Subject cards filter live discovery results. Discovery defaults to recruiting; account, publish, workspace and outcomes share the redesigned interface.
  - Desktop and mobile browser collaboration passed with two accounts. Production HTTPS assets and D1 read checks passed from Cloudflare on `e1402ba8-a9df-492d-bff5-4fd663e91503`.
  - [Redesign evidence](opendesk-build-2026-11-30.md#2026-12-01-uiux-改版). Next Ready step is selecting the O1 pilot scope.

## MotionSites / Figma refinement [Locally verified · 2026-12-01]
- User requested reference-led UI/UX design using MotionSites, Figma and ego lite.
- Reelmark-inspired discovery, remaining seats, publish guidance and workspace stages implemented in the existing Vue app.
- Editable desktop/mobile discovery plus publish/workspace design frames and variable-bound reusable components saved in Figma.
- Build, ego interactions, 1440/390/320 responsive checks and existing API smoke passed. ego screenshots timed out; application-browser screenshots were inspected instead.
- Pinterest requests failed with connection resets. Existing project imagery reused; no new imagery generated.
- [Sources, design decisions, screenshots and limitations](opendesk-design-2026-12-01.md).
- Production is unchanged. Next Ready: user visual review and release choice. Learning remains not_assessed; O1 pilot scope is still pending.

## Penpot mobile prototype [Verified · 2026-12-02]
- Editable home, discovery list, recruitment detail and publish form [Verified exports].
- Home-start flow and navigation between the four boards [Verified by Penpot readback and user click-through in Ego Lite presentation mode].
- [Prototype record and screenshots](opendesk-redo-research.md#penpot-手机原型交接--2026-12-02). Independent learning remains `not_assessed`.

## O1: bounded pilot [Planned]
- Requires a verified O0 slice and user approval of pilot scope.
- Choose participants, metrics and feedback process; protect user data.
- Record actual results and revise the slice from observed failures.

## O2: reliable deployment and handoff [Planned]
- Requires deployment environment, authentication, backup and recovery decisions.
- Verify a clean setup and the selected flow; hand off code, evidence and limitations.
- Defer broad migration and real-time media without a demonstrated need.

## Ownership, budget and stop rules
- The user started implementation on 2026-11-30. Local implementation is ready for remote deployment after login.
- User owns product/hosting choices; AI delivery covers implementation and verification. No independent-learning gate is added.
- Proposed prototype window: about 5–7 hours including correction buffer; not a guarantee or a change to portfolio budgets.
- Cut visual polish and optional filters first; preserve persistence, authorization and online acceptance.
- If cloud access is unavailable, finish the local package/configuration and leave online release incomplete.
- If runtime/auth compatibility or database invariants fail, repair the affected slice before release; no silent stack change.
- Product, runtime and learning acceptance remain separate.
- Product/stack choices are reviewed; full detailed-rule review remains separate from source verification.
- Update this map and CONTEXT after every completed part; record evidence in the prototype plan or its linked build log.

Source publication for `20261102-github-sync` verified on 2026-11-02: https://github.com/Cedar-Knight/Cagora-OpenDesk, source snapshot `21ffa69198ba948fa728d1098e245a0ed952407c`. Final closeout records are committed separately; existing engineering and learning tasks retain their prior status.

- 2026-12-07 · Desktop HiFi except Library → frontend/hifi/index.html. Ready for visual review. Learning unassessed. Map source checked only.
- 2026-12-12 · Dark HiFi and Landing → [Vue preview and evidence](../../frontend/opendesk/dark/README.md). Build and local Chrome checks passed. Desktop review ready. Library excluded. Learning unassessed. Map source checked only.
- 2026-12-12 · Dark interaction review → [Checks and handoff](CONTEXT.md#2026-12-12--opendesk-dark-interaction-review). Native scrolling, distinct search destinations, reply history, gallery and draft restoration verified in Chrome. All 120 layout checks passed. Offline preview ready for user review. Learning unassessed. Map source checked only.
- 2026-12-12 · Dark Git history → [Version comparison](../../frontend/opendesk/dark/README.md#git-history). Both local versions reproduced their original builds. User review ready on `codex/opendesk-dark`. Learning unassessed. Map source checked only.
- 2026-12-13 · Dark vote and sidebar feedback verified in Chrome. [Interaction evidence](CONTEXT.md#2026-12-13--dark-interaction-feedback). Ready for visual review. Learning unassessed. Map source checked only.
- 2026-12-13 · [English Library HiFi](CONTEXT.md#2026-12-13--library-canvas) → four Figma states reviewed. Ready for design review. Learning unassessed. Map source only.
