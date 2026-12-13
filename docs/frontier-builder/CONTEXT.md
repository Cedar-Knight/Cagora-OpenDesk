# Cagora / OpenDesk — Frontier Builder handoff

Imported on 2026-10-04 (Asia/Shanghai) into `D:\HCI_Project\Cagora-fv`.
Current workspace: `D:\PROGRAM\Cagora-fv`, relocated on 2026-10-04. The import path above is historical; use the current workspace for all project operations.
Scope: Cagora / OpenDesk context, their learning workflow, and the latest Cagora session. This is a selective handoff, not a complete cloud-project export.
Evidence and exact excerpts: [SOURCES.md](SOURCES.md).

## Shared foundation now connected

The original roadmap and guide are now available to all local Codex projects through the [shared foundation](C:/Users/AW.000/.codex/frontier-builder/README.md) and the Codex global instructions. This project handoff records local context; the shared originals define the current method and roadmap.

- Canonical sources: `D:/PROGRAM/Frontier_Builder_Roadmap.html` and `D:/PROGRAM/Frontier_Builder_Workflow.docx`.
- Full guide: [Guide.md](C:/Users/AW.000/.codex/frontier-builder/readable/Guide.md), including both original figures.
- Project roadmap: [OpenDesk and Cagora](C:/Users/AW.000/.codex/frontier-builder/readable/projects/opendesk.md), plus shared stages such as F0.
- Complete roadmap model: 27 stages and all 1,696 visual nodes are retained in the shared bundle. Source hashes were verified; the originals were not changed.

## Project direction

- The user explicitly includes **Cagora + OpenDesk (merged)** in the application-period project set.
- Cagora supplies existing full-stack code and engineering experience; OpenDesk supplies a real school problem and product/HCI work. The intended outcome combines these assets.
- An earlier portfolio assessment reported OpenDesk's 50-person survey, information architecture, wireframes and final UI, with engineering still mostly planned. Those original OpenDesk files were not retrieved in this migration; treat that maturity assessment as historical, not currently verified.
- Cagora's local source contains Vue 3, Pinia, Axios, Vue Router and Element Plus, plus Spring Boot, MyBatis, Lombok and MySQL. Existing areas include users, posts, comments and commodities.
- The old OpenDesk architecture proposal (Next.js, LiveKit/WebRTC, NestJS, PostgreSQL, Redis and S3) is background, not a decision to replace this implementation.
- The authoritative roadmap specifies reusing the existing stack and shipping one student collaboration flow, selected in O0. O0 proposes a November build, O1 a December pilot, and O2 reliable deployment/handoff in January–February. These are planning estimates, not current progress or a mandate to build a broad feature list.

## Learning agreement

The user wants reusable skills and solution patterns, and reported that having AI make every decision and perform every operation produced little learning.
Their stated starting point is a fast-learning beginner with scattered knowledge and little independent implementation ability.
Their earlier budget was 10–15 hours/week after SAT, reduced to 3–5 hours during exams, **across Frontier Builder**, not allocated wholly to this project.

Use **Frame → Choose → Build → Check → Transfer** for learning sessions:

1. Define one concrete project result and one learning result.
2. Explain unfamiliar methods; ask the learner to choose or predict the key behavior.
3. Let the learner perform the central edit/judgment; AI can handle supporting work.
4. Compare evidence before and after, and let the learner explain the result.
5. Record the method's trigger, principle, steps, boundary and evidence; try a small variation.

The original guide defines three scales of pattern: Technique (a local method), System (how components cooperate), and Decision (when to choose a method). These are planning categories, not qualification levels.
Gradually reduce help: demonstration → complete missing steps → hints → independent attempt with review.
Understanding an explanation is not proof of independent execution or transfer. Follow the user's current request when they explicitly ask for direct completion.

## Historical cloud session: 2026-10-04

Source chat: **Plan Frontier Builder Session**, 2026-10-04.
The earlier session started at 20:23 with a 2.5-hour window; its end time, 22:53, was that session's budget, not a new deadline.

**F0:** audit one existing project, run one path, and make one small change that the learner can explain and verify. Cagora login was selected after inspecting available code.
The original roadmap allocates six planned hours to F0 on 5–11 October; the session began a day early. The complete roadmap is now accessible through the shared foundation.

The selected pattern is **trace the data flow and find the condition that actually decides the result**.
Path: UI → Pinia action → Axios request → Controller → Service → Mapper/database → response → UI state.

Cloud-session progress:

- The original frontend contacted the backend but then judged login using a browser-local account list.
- It was changed to check `response.code` and obtain the user from `response.data`. The Axios interceptor already unwraps the HTTP response to the backend JSON.
- `localStorage.setItem('user', ...)` persists the accepted client state; it does not establish server-side authentication.
- The learner distinguished successful-login state persistence from account verification, and corrected the reversed backend registration condition.
- Registration service contract: existing account → `null`; successful insertion → user object. The Controller's failure branch should therefore use `e == null`.
- Cloud records report three isolated login cases and four registration-method checks passing. They used simulated API replies / an in-memory database substitute. They do **not** establish a running local frontend, full backend build, or real MySQL connection.

The last pending step was to start MySQL, the Java backend and the Vue frontend, then verify the real path. None of those runtime checks were performed during this migration.

## Historical migration snapshot: verified on 2026-10-04

The following records the migration-time state. The current evidence below supersedes its startup blockers and runtime unknowns.

Primary paths inspected:

| Part | Path / configuration |
|---|---|
| Backend project | `backend/` (`pom.xml`) |
| Backend entry | `src/main/java/com/CagoraBackEndApplication.java` |
| Database setting | MySQL at `localhost:3306`, database `Cagora` |
| Java target | `pom.xml` specifies Java 23; current PATH Java is 21 |
| Frontend app | `frontend/` |
| Frontend port | Vite is configured for 8081 |
| API base | Axios is configured for `http://localhost:8080` |

The two frontend dependency manifests were consolidated into `frontend/package.json` and its lock file without upgrading locked versions. Production builds passed before and after the directory reorganization; this does not verify real backend requests or browser account flows.
The original primary frontend and backend remain the current development versions. The differing `- 副本` copies are preserved in `archive/snapshots/`, original ZIP packages in `archive/source-packages/`, and old wrapper directories and dependency manifests in `archive/previous-layout/`. Presentation files are in `assets/presentation/`. No business source was merged from the copies. See `docs/project-structure.md` for the migration map.

At migration, the primary source differed from the cloud-session outcome:

| Observation | Local evidence | Implication |
|---|---|---|
| Login action checks backend results | frontend `src/stores/user.js:23,28` has `response.code !== 200` and `const user = response.data` | The cloud-described frontend login change is present in substance. |
| Backend login condition is `if (e = null)` | backend `src/main/java/com/controller/UserController.java:21` | Assignment of a `Users` value is not a Java boolean condition; this is a visible compilation blocker. |
| Registration failure branch is still `if (e != null)` | same Controller, line 45 | The cloud-described registration fix is not present in this primary local file. |
| Profile calls `user.setUser_id(user_id)` | same Controller, line 54; `Users.java:16` defines `id` | The setter does not match the entity field; another visible compilation blocker. |
| Frontend registration/profile still use a local `users` list after an API call | frontend `src/stores/user.js` | Only the login path has been aligned; broader account flows remain pending. |
| No `.sql` file found in the workspace search | local file inventory, excluding dependency/build folders | Database/table existence remains unknown; do not infer that MySQL is ready. |

These are source observations, not results from building or running the system. Business code was not changed by this migration.

## Current local evidence: verified on 2026-10-05

The real login path now runs. The learner personally changed the Controller's success condition to `e != null`. Supporting fixes set the Maven Java target to 21, replaced the profile setter with `setId`, and aligned login Mapper parameters with `username` / `password`. The first real MyBatis request exposed the missing `user_name` getter; the query now aliases database columns to `id` / `username` and does not select the stored password.

MySQL 8.4.11 was prepared from the official ZIP inside the ignored `.runtime/` directory. `Cagora_F0` contains a new seven-column `users` test table inferred from the code and the synthetic account `f0_student` / `LoginCheck26`; no original DDL or account data was recovered. The backend runs with the `f0` profile on `127.0.0.1:8080`, frontend on `127.0.0.1:8081`, and database on `127.0.0.1:3306`.

| Real login case | API evidence | Browser evidence |
|---|---|---|
| Valid test account | `code: 200`, `id: 1`, `username: f0_student` | Login succeeds; the username remains after refresh. |
| Wrong password | `code: 400`, `data: null` | Login is rejected. |
| Nonexistent account | `code: 400`, `data: null` | Login is rejected. |

Restart instructions are in the root [README](../../README.md). Scripts automatically read database credentials from ignored `.runtime/f0-db.json`; do not print or commit them. Detailed session evidence is recorded in [F0-login-check.md](F0-login-check.md).

This verifies the local login slice and refresh persistence. Registration, profile behavior, posts and commodities remain unfinished; neither full F0 completion nor whole-site readiness is established.

## Direct repair: verified on 2026-10-05

The user requested direct repair of existing bugs. Account, session, profile, post, comment, product and purchase flows now use MySQL and server sessions. Fifteen backend tests, the frontend production build and the principal browser flows passed. Details and limits: [bugfix-check.md](bugfix-check.md). The local schema now includes six tables; it remains a new synthetic database, with no recovered original data. This work supersedes the feature blockers above, but does not establish independent learner execution or complete F0 learning evidence.

## Next session

Continue F0's learning check: have the learner explain the deciding login condition and the request-to-database field mapping, then predict and verify a small variation. Complete the pattern record and the roadmap's remaining ownership/transfer evidence before claiming F0 complete or expanding toward the merged OpenDesk product.

2026-10-05 continuation: shared-source hashes were rechecked; the local database and apps were restarted; login success/failure and session recovery/logout were reproduced through the frontend proxy. The current condition uses Service exceptions rather than the historical Controller null branch. The learner's prediction and core edit remain pending; see [F0-ownership-check.md](F0-ownership-check.md).

The learner requested a faster pace after the condition prompt. The learner saved an AI-demonstrated registration variation: trim the username boundaries and reject remaining Java whitespace. Before this edit, an internal-space username was accepted (200); after restart, 7 real registration cases and 1 profile case passed, including database counts and session checks. All temporary exercise accounts were deleted using their own sessions. The existing 15 backend tests passed again. Independent reasoning, undo/reapply, and second-project transfer remain pending; this is guided implementation evidence, not F0 completion.

Current state after the learner explicitly requested AI undo: the three-line internal-whitespace guard has been removed, while boundary trimming and username length limits remain. After backend restart, internal-space registration returned 200, boundary-space registration returned a trimmed username with 200, and too-short registration remained 400 without login identity. The two dedicated accounts were deleted. AI performed this undo and targeted verification; the guard has not been reapplied.

Latest reapply attempt: the learner saved `name.contains(" ")`, which rejects only ordinary spaces. After restart, ordinary-space registration returned 400 without a row or login identity; internal Tab and U+3000 each returned 200 with a row and session. Both dedicated accounts were deleted. The original whitespace coverage is not yet restored; the learner should correct the predicate, then rerun these cases. AI preserved the learner's code and did not replace the core edit.

Latest learning direction supersedes the suggested retest: the learner explicitly requested no more retesting and continued with read-only post/comment tracing. The learner located several methods; AI corrected Controller → Service → Mapper order, URL record ID versus Session actor ID, ownership comparison, exception-before-write, setter versus SQL, and same-named methods on different objects. This is guided practice within Cagora. Next, let the learner choose a second existing project for an independent input-to-output trace; do not count the same-project exercises as F0's second-project transfer or claim F0 complete.

## Coverage limits

Imported here: retrievable Cagora / OpenDesk planning, F0 progress, local source observations and source references. Connected globally: the user's original DOCX/HTML, full guide text/tables/figures, all roadmap stage fields, and the complete visual-node model.
Still not retrieved: original OpenDesk portfolio/design files, cloud code output files as binaries, or a complete cloud project/chat archive. The original Frontier Builder mirror's `sources/` directory was empty at the initial inspection; global access now uses the user's files in `D:/PROGRAM`.

## Source publication — 2026-11-02

Task `20261102-github-sync`: current Cagora code and OpenDesk context prepared as one private repository. [Publication evidence](github-sync-2026-11-02.md) records exclusions, checks and shared-source hashes. O0 integration is not completed by uploading this snapshot.

Source publication for `20261102-github-sync` verified on 2026-11-02: https://github.com/Cedar-Knight/Cagora-OpenDesk, source snapshot `21ffa69198ba948fa728d1098e245a0ed952407c`. Final closeout records are committed separately; existing engineering and learning tasks retain their prior status.

## 2026-12-12 · OpenDesk Dark
- Changed — added a separate Vue entry in frontend/opendesk/dark using the dark desktop frames and the phone-book landing. Original app and deployment unchanged.
- Evidence — [implementation and checks](../../frontend/opendesk/dark/README.md). Production build and Chrome check.cjs passed locally. At 1440 px, feed width 448, expanded x 524, collapsed x 496. Mobile width and reduced motion checked at 390 px. Static preview archive in D:/Resources/Design/OpenDesk-Dark-Preview.zip.
- What I can now do — review the landing through search, community, profile and editor in one local preview.
- Still dependent on AI — AI delivery, learning not assessed. Authentication, matching and data use local examples. Library excluded.
- Next task — review dark desktop fidelity. No backend migration or production release authorized.

## 2026-12-12 · OpenDesk Dark interaction review
- Changed — kept the separate dark entry. Restored native landing scroll, linked tree topics, distinguished answers from posts, corrected quote counts, and added per-visit scroll restoration, image navigation and rich draft recovery.
- Evidence — [Build and Chrome checks](../../frontend/opendesk/dark/README.md#browser-checks). Verified 120 views at eight sizes. Delaying images in the development preview exposed a 248 px layout shift. After the fix all 14 feed items kept their heights across six widths. The 52 files in D:/Resources/Design/OpenDesk-Dark-Polished.zip matched the build byte for byte. Both interaction suites passed after extraction. The earlier ZIP is preserved.
- What I can now do — review search, source discussions, nested replies and saved drafts offline. The previous storage format passed an isolated compatibility test.
- Still dependent on AI — AI delivery. Learning unassessed. Browser emulation covers mobile layouts. Sample matching, login and data remain local. Library is excluded.
- Next task — ready for user review of the dark preview. Production entry points and backend are unchanged.

## 2026-12-12 · OpenDesk Dark version history
- Changed — used the existing repository and created the local branch `codex/opendesk-dark`. Annotated tags `opendesk-dark-v1` and `opendesk-dark-v2` identify the saved initial sources and the polished preview. The previous branch stays at `d50cb83`.
- Evidence — [Version and comparison commands](../../frontend/opendesk/dark/README.md#git-history). Built both snapshots from their Git indexes. All 45 initial and 52 polished files matched the respective ZIP contents byte for byte. Both Chrome smoke checks and the polished interaction suite passed. A transition timing failure in the layout test was resolved by waiting for the departing search panel. Two consecutive runs passed all 120 views.
- What I can now do — compare both source versions and rebuild either local preview. Dependencies, archives, local testing data and generated builds remain outside the commits.
- Still dependent on AI — delivery only. Independent Git skills remain unassessed. The tags and branch are local, with no remote push or deployment.
- Next task — review the polished preview and keep subsequent changes scoped to the dark entry.
