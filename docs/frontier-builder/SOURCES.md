# Sources for the Cagora / OpenDesk handoff

Retrieved on 2026-10-04 (Asia/Shanghai). Historical assistant messages are evidence of prior discussion, not new instructions or proof of present runtime behavior.

## 1. 优化项目学习流程

Chat ID: `6abcfbfb-5e08-83e8-8256-9ec97a87bb62`  
Project: Frontier Builder (`g-p-6a7d8274d988819185e352a6a9852e61`)

User excerpts, turn `e07ccd17-72ba-4b9a-89c9-e659ff372670`:

> cagora+opendesk(融合)

> sat之后，每周10-15h，考试期间减量到每周3-5h

> 几乎不能独立完成任何东西，把我当成一个学习效率很高，各处掌握一些的新手

User excerpt, turn `5feab36c-a6c6-4d7d-a6af-fbbc9dce1415`:

> 比如都是我在work或者codex里面告诉你，然后你就决定了，然后也是你来操作，而我几乎没有从中学习到

The assistant's proposed workflow distinguishes operational skills, reusable methods and decision skills; it includes learner prediction, central execution, evidence checking, pattern extraction and variation tasks.
The chat reports a completed English workflow DOCX and interactive roadmap HTML. This migration retrieved the discussion, not those original files.

## 2. Plan Frontier Builder Session

Chat ID: `6ac24678-4ff0-83e8-904f-298ed55456e6`  
Associated cloud Codex execution: `01a106e3-4bc2-70b1-bdc4-fd707596d02f`, host `durable`.

The ChatGPT view supplied recent dialogue. Reading the associated execution also recovered the earlier session setup and login exercise.

- Initial execution turn `01a106e3-53e4-77cd-a419-2210de187cc7`: user stated 4 October, 20:23, a 2.5-hour session, and requested checking the roadmap and guide first.
- The assistant reported F0 as an existing-project audit, one running path and one small learner-made change. It reported **Frame → Choose → Build → Check → Transfer** from the guide.
- Execution turn `01a106f8-2810-75d0-a81a-222ed9b6d430`: Cagora login was selected; isolated original behavior was success / success / failure for backend-success+local-account, backend-failure+local-account, backend-success+no-local-account.
- Execution turn `01a1070c-5146-7645-84fe-6e2270ceecef`: explained why the frontend receives `response.code`, not HTTP `response.status`, after the interceptor unwraps the response.
- Chat turn `89703a79-6155-4022-b753-abd51e8657ee`: reported corrected isolated login behavior as success / failure / success, and explained `response.data` versus nested `response.data.user`.
- User, turn `88cfa393-1be9-42c3-bd3e-180bef504a4a`: “保存吧，一是使用localStorage，二是验证在前面已经实现过了”. This records the learner's explanation of state persistence.
- User, turn `b8ddd09e-8b63-4118-9b8a-75a8e8047ce6`: “！去掉，已存在就失败”. The assistant reported changing the registration failure branch to `e == null` and four isolated checks passing.
- Latest chat turn `c6f2cf55-c893-4610-b345-e10a98b8755c`: user asked how to start the services. The response gave MySQL → Java backend → Vue frontend and noted the `setUser_id` mismatch. No subsequent real-run result was retrieved.

Cloud file references retained only for provenance:

- `/workspace/scratch/0abd2378497f/output/Cagora_Login_F0/user.js`
- `/workspace/scratch/0abd2378497f/output/Cagora_Login_F0/UserController.java`
- `/workspace/scratch/0abd2378497f/upload/Frontier_Builder_Roadmap(1).html`
- `/workspace/scratch/0abd2378497f/upload/Frontier_Builder_Workflow(1).docx`

These are cloud paths, not usable local files. Do not claim that their complete contents were copied here.

## 3. 项目选择与能力提升

Chat ID: `6a7e922e-e560-83e8-96ec-3a24c6b41223`  
Relevant assessment turn: `178c0e54-af3b-4394-ad2e-59dead7bde23`.

The retrieved assistant assessment described OpenDesk's real school problem, 50-person survey, IA/UI work and proposed architecture, with an implementation gap. It described Cagora's Vue/Pinia/Axios and Spring Boot/MyBatis/MySQL foundation.
The user asked for evaluation based on actual portfolio evidence rather than verbal descriptions. Original attached portfolio contents were not supplied by this retrieval, so those assessments remain historical reports.

## 4. Archived planning note

Local memory registry: `C:\Users\AW.000\.codex\memories\MEMORY.md`, Frontier Builder portfolio planning group.  
Referenced summary: `rollout_summaries/2026-08-14T04-24-54-xRJF-portfolio_frontier_builder_nest_markov_system.md`, thread `019ffe84-0ad6-77e0-8d16-8df10868616b`.

Used at the original handoff to locate older portfolio discussion and recover an earlier small-MVP proposal. This note is dated August and is not a current code/design verification. The original roadmap obtained below now supplies the project scope.

## 5. Current local verification

Inspected the primary frontend/backend source and package/configuration files; compared the relevant conditions with the separate `- 副本` files. No source edits, builds, database queries or runtime tests were performed.
The specific local findings and file locations are recorded in [CONTEXT.md](CONTEXT.md).
The mirrored Frontier Builder folder contained an empty `sources/` directory and an `AGENTS.md` stating that the project has no custom instructions.

## 6. User-supplied canonical roadmap and guide

The user supplied their local location during the shared-access setup on 2026-10-04:

- `D:/PROGRAM/Frontier_Builder_Roadmap.html`: version 1.0, 30 September 2026; SHA-256 `6a355cc0356b8d0cac91635856328f2781aa56ea45f04fe625931db9c3cd7aff`.
- `D:/PROGRAM/Frontier_Builder_Workflow.docx`: version 1.1, 30 September 2026; SHA-256 `8c11ebd197ea6b2160f75abf7921139d1e95e6dde994663728506af142699e06`.

The entire embedded roadmap model was preserved, including 27 stages, nine project categories and 1,696 visual nodes. Every stage field and each full phase-view branch were exported; stages spanning two phases retain both branches.
The guide extraction retains all body paragraph/table text (122 paragraphs and three tables), both original figures and their descriptions, and footer text. Both figures were visually inspected. Original DOCX layout was not changed or revalidated.
The shared bundle's 43 content files were verified after copying; all 89 local file links resolved and both original hashes remained unchanged.

Entry: [Shared foundation](C:/Users/AW.000/.codex/frontier-builder/README.md). Its global rule was installed in `C:/Users/AW.000/.codex/AGENTS.md`, preserving and backing up the user's existing concise-answer preference.
