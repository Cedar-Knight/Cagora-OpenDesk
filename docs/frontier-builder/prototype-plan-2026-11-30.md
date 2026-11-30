# OpenDesk prototype 建设方案 · 2026-11-30

状态：规划完成，尚未实现或部署。模式：AI 交付；学习能力不作评定。
本文件说明产品、接口与验收细节；执行阶段和节点状态以 [项目 Markmap](Cagora-OpenDesk-plan.md) 为准。
以上状态为制定计划时的快照。当前交付状态和外网验证见 [建设记录](opendesk-build-2026-11-30.md)。

## 1. 已确认的方向与本轮边界

用户本轮确认：
- 核心产品为 **OpenDesk 学生协作流程**。
- UI/UX 可以借鉴成熟产品，后续会替换。
- 部署选择 **全 Cloudflare：Vue + Workers + D1**。
- 本轮只做规划；实际建设等今晚的执行指令。
- 后续补充：架构、页面、认证和部署尽量复用成熟实现及可复用开源模板，保持简单，减少过度防御和额外流程。

实施取舍：优先组合现成方案，保留来源与必要许可证说明；采用直接的路由、业务函数和 SQL。检查集中在真实协作、登录权限、必要输入约束和数据保存。复杂全局幂等、通用重试/降级框架、恢复演练不作为今晚 prototype 的交付门槛。

建议的最小完整体验：学生 A 发布学习需求 → 学生 B 找到并加入 → 两人在协作页留言、完成任务 → A 填写成果并结束协作 → 重新打开仍能看到记录。

默认产品细节属于本方案建议：直接加入、无审批；初版以异步文字和任务清单协作；简体中文；桌面优先，同时支持手机。若今晚改变这些规则，先调整相应接口与验收，不默认扩展全部功能。

本版交付五类页面：登录/注册、发现、发布需求、协作空间、我的协作。音视频、共享白板、多人文档编辑、AI 匹配、私信、邮件通知、文件上传和商品交易留待后续。成果先支持纯文本与外部链接。

## 2. 当前基础与复用范围

2026-11-30 已检查当前源码、依赖、接口记录和数据库脚本；本轮没有启动旧应用或重新运行功能测试。

| 当前内容 | 本次处理 |
| --- | --- |
| Vue 3、Pinia、Router、Axios、Element Plus | 复用工程与组件基础，调整 OpenDesk 导航、页面和数据层 |
| 服务器确认登录、资源归属校验、统一错误处理 | 复用行为契约与测试思路，在 Worker 中重新实现 |
| Spring Boot/MyBatis/MySQL | 保留原工程；本次上线不依赖它，也不迁移旧账号、密码和交易数据 |
| 原 OpenDesk 设计稿 | 当前工作区未恢复；按下列参考建立可替换界面 |
| 历史验证 | 2026-11-02 前端构建及后端打包通过；数据库测试当时未重跑，不能作为新 Worker 的证据 |

源码与历史文档存在一个已观察差异：当前 `UserServiceImpl.username()` 使用 `Character::isWhitespace`，而旧接口文档写普通空格检查。本次记录差异，不恢复已经停止的 F0 学习练习。

拟议文件边界：`frontend/` 承载新界面；`backend/worker/` 新建 TypeScript API、测试、SQL migrations 和 Wrangler 配置；`backend/src/` 保留原 Java 实现。实施时同步更新根 README、项目入口说明与当前接口文档。

## 3. UI/UX：采用成熟结构，集中管理样式

参考 [Linear 的项目视图](https://linear.app/docs/projects) 的导航、状态标签及信息层次；参考 [GitHub Discussions](https://docs.github.com/en/discussions/managing-discussions-for-your-community/managing-categories-for-discussions) 的分类与讨论组织方式。使用当前已有的 Element Plus [Card](https://element-plus.org/en-US/component/card.html)、[Form](https://element-plus.org/en-US/component/form.html)、[Dialog](https://element-plus.org/en-US/component/dialog.html) 实现。

| 页面 | 具体布局与交互 | 验收 |
| --- | --- | --- |
| 登录/注册 | 邮箱、密码、显示名；登录后返回原目标页面 | 错密有明确提示；刷新恢复服务器会话 |
| 发现 | 左侧导航；顶部搜索和学科筛选；中间需求列表；每项显示目标、状态、成员数和进入按钮 | 搜索/筛选改变真实结果，空结果可重新发布或清除筛选 |
| 发布需求 | 标题、学科、目标描述、人数上限；提交前就地校验 | 成功跳入新空间；失败保留输入；提交中禁用按钮 |
| 协作空间 | 顶部目标与状态；主区讨论；右侧成员和任务清单；发起人开始/完成按钮 | 两个账号可共同操作；成员与非成员看到对应权限 |
| 我的协作 | 我发起的 / 我参与的；按招募中、进行中、已完成筛选 | 数据来自当前会话；退出登录后不残留上一人的私有数据 |

视觉基线：浅灰背景、白色内容区、单一强调色、统一留白与字体层次；不投入原创插画或复杂动画。用 `AppShell`、`DeskCard`、`MemberList`、`TaskList`、`DiscussionThread` 和集中样式变量隔离表现层。更换视觉时主要改组件和样式，业务状态留在 API/store 中。

同时设计加载、空白、失败、无权限、满员、已完成状态；表单支持键盘操作、可见焦点和错误定位。约 390px 手机宽度改为单栏，任务/讨论通过页签切换；桌面约 1440px 使用主区加侧栏。

## 4. 技术架构与后端行为

```mermaid
flowchart LR
    A[浏览器：Vue + Pinia + Element Plus] --> B[Cloudflare Workers 单一 HTTPS 入口]
    B --> C[Static Assets：前端构建文件]
    B --> D[Hono：业务 API 与权限校验]
    B --> E[Better Auth：登录与会话]
    D --> F[(Cloudflare D1)]
    E --> F
```

采用 Workers Static Assets 同时发布 SPA 与 API。[Cloudflare 官方 SPA 配置](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)支持 Vue 等前端产物；[D1](https://developers.cloudflare.com/d1/)使用 SQLite SQL 语义。本方案据此为新流程设计 D1 schema，不直接运行 MySQL 脚本。

API 使用 Hono + TypeScript，业务 SQL 使用 D1 prepared statements，暂不增加 ORM。Cloudflare 有 [Hono/D1 官方示例](https://developers.cloudflare.com/d1/examples/d1-and-hono/)。认证首选 Better Auth 的官方 D1 支持，按 [Cloudflare 配置指南](https://better-auth.com/docs/guides/cloudflare)接入；开工先验证所锁定版本的真实注册、登录、会话、密码散列成本与 D1 migrations。

认证响应由 Better Auth 客户端处理；业务响应可沿用 `{code, message, data}`，避免现有 Axios 拦截器把认证库响应误判为失败。Vite 开发代理改为保留 `/api` 前缀并转发 Worker，不沿用当前 Java 代理删除 `/api` 的规则。

拟议业务 API：

| 动作 | 路径 | 规则 |
| --- | --- | --- |
| 注册、登录、当前会话、退出 | `/api/auth/*` | 交给认证库，D1 保存会话；不以浏览器存储授予权限 |
| 发现需求 | `GET /api/desks` | 关键字、学科、状态筛选和分页；只返回公开摘要 |
| 创建需求 | `POST /api/desks` | 当前用户成为 owner，并原子创建 owner 的成员记录 |
| 查看空间 | `GET /api/desks/:id` | 非成员只看需求摘要；讨论、任务、成员详情仅对成员开放 |
| 加入、退出 | `POST /api/desks/:id/join`、`POST /api/desks/:id/leave` | 只在招募中操作；owner 不退出；加入幂等且不能超员 |
| 当前用户的协作 | `GET /api/me/desks` | 按服务器会话查询发起/参与记录 |
| 讨论 | `GET/POST /api/desks/:id/messages` | 成员可读；进行中可发言；游标加载增量，页面可见时约 10 秒刷新 |
| 任务 | `POST /api/desks/:id/tasks`、`PATCH /api/desks/:id/tasks/:taskId` | 进行中成员创建、勾选任务；校验 task 确实属于该空间；初版不做复杂分配 |
| 开始/完成 | `PATCH /api/desks/:id/status` | 只有 owner；合法状态流转；完成时保存成果摘要 |

建议状态规则：`recruiting → active → completed`。owner 占一个名额；至少两名成员才能开始；开始后停止招募；完成需要至少一个已完成任务、全部现有任务完成，以及非空成果摘要。已完成空间只读。初版不做重新开启和删除空间。

服务端校验 actor、成员资格、资源归属和状态；身份、作者、时间由服务器写入。错误区分 400 参数、401 未登录、403 无权限、404 不存在、409 满员/状态冲突。加入使用简单的数据库条件写入及唯一约束保持人数正确。创建和发消息先采用提交中禁用按钮、失败保留输入，不建设通用幂等或自动重试机制。

采用认证库现成的安全 Cookie、可信 Origin/CSRF、密码散列与限流配置，业务正文按纯文本渲染；不重复搭建自定义安全框架。测试账号及种子全部为合成数据；账号恢复、邮件验证和开放注册的扩展在后续试点阶段处理。

## 5. Database：认证表 + 四张协作表

| 表 | 核心字段/用途 | 关键约束 |
| --- | --- | --- |
| 认证库配套表 | 用户、账户凭据、session、verification 等 | 用锁定版本生成的 schema；不手写不兼容的认证表 |
| `desks` | id、owner_id、title、subject、description、capacity、status、outcome、created_at、updated_at | owner 外键；capacity 2–8；状态 CHECK |
| `desk_members` | desk_id、user_id、joined_at | `(desk_id,user_id)` 唯一；外键；owner 创建时自动加入 |
| `desk_messages` | id、desk_id、author_id、content、created_at | 成员写入检查；按 desk_id/id 建索引 |
| `desk_tasks` | id、desk_id、created_by、title、status、updated_at | 状态仅 todo/done；按 desk_id 建索引；变更时检查成员及空间状态 |

ID 采用应用生成的字符串 ID，便于一次批处理引用新记录；日期统一 UTC，界面本地化显示。列表按状态、学科及创建时间建立合适索引；小规模关键词搜索先用受限 LIKE 与分页。

所有表结构进入版本化 SQL migrations。创建空间与 owner 成员关系使用原子操作；D1 的 [batch()](https://developers.cloudflare.com/d1/worker-api/d1-database/)提供整批失败回滚。跨请求竞争仍需条件写入/唯一约束，并通过并发测试验证；不能把 batch 当作跨网络交互事务。

先使用本地 D1 和一个独立线上 prototype 库。种子包含约 6–10 条合成需求、不同状态示例和两个独立测试账号。保留简单的迁移、填充种子和导出命令；只清理本次测试标记的数据。额外预发布环境及完整恢复演练放到 O2。

## 6. 部署与今晚执行顺序

默认用 Workers 提供的预览域名交付，已有自定义域名可后接入。一个 Worker 版本包含前端产物及后端代码，D1 独立持久化。`/api/*` 明确进入 Worker，业务/认证响应不走静态缓存；SPA 深链接刷新和 API 的 JSON 404 都要实测。

| 顺序 | 工作与交付物 | 建议时间盒 |
| --- | --- | --- |
| 0 | 环境/账号检查；最小 Worker + D1 读写；认证兼容性冒烟；有部署访问时尽早验证预览 URL | 20–30 分钟 |
| 1 | 冻结字段与接口；完成页面骨架、样式变量和全部状态；页面组件与数据层分开 | 45–60 分钟 |
| 2 | 认证、D1 migrations、种子；打通“登录 → 发布 → 刷新读回”第一条真实链路 | 45–60 分钟 |
| 3 | 加入/退出、成员权限、讨论、任务、状态流转；再接发现和我的协作 | 60–90 分钟 |
| 4 | 前端构建、Worker 类型/运行检查；预览部署、远端迁移、Cookie 与路由核查 | 30–45 分钟 |
| 5 | 双账号浏览器验证、必要权限及人数检查、手机布局、重新部署后持久化、交付记录 | 45–60 分钟 |

加 30–60 分钟修正余量，建议预留约 **5–7 小时执行窗口**；这是规划时间盒，不是已测得的完成时间。第 0 步尽早揭示部署依赖，最终上线和完整验收放在联调以后。发现失败后定位最早不成立的假设，避免反复整体重写。

账号与计费状态当前未检查。Workers 有免费额度；密码散列等操作可能受 CPU 额度影响，不能预先保证免费运行。费用以实施时的 [Cloudflare 定价](https://developers.cloudflare.com/workers/platform/pricing/)和账号实测为准。需要用户登录时只在相应步骤交接；本次不创建云资源、不购买套餐、不收取密钥。

执行时的裁剪顺序：先减少视觉细节和高级筛选，再减少非必要资料编辑；保留双账号协作、真实持久化、权限校验与线上读写验收。若账号访问未就绪，继续完成本地可运行包及部署配置，线上节点保持待完成；若认证运行时或数据库原子性验证失败，先修复再开放写入。

## 7. 完成标准与交付清单

必须以实际运行验证：
1. 两个隔离浏览器会话分别登录 A/B；A 发布，B 找到并加入；刷新后成员仍在。
2. A 开始协作，A/B 留言并完成任务，A 填写成果结束；双方都能重新打开记录。
3. 第三账号 C 不能读取成员讨论、修改任务或结束别人的空间；未登录写入返回 401。
4. 同账号重复加入不增加人数；两个账号争抢最后一个名额，只允许一个成功。
5. 失败提交保留输入；过期会话提示重新登录；完成后所有写入均被服务端拒绝。
6. 线上深链接刷新正常；未知 API 返回 JSON 404；不存在把用户 A 数据缓存给 B 的情况。
7. 重新部署 Worker 后协作数据仍在；空数据库可以按 migrations 初始化。
8. 约 390px 和 1440px 两种宽度可完成主要操作，没有遮挡、横向溢出或无法操作的按钮。

交付：线上链接、受控演示账号、三分钟演示步骤、代码和锁文件、schema/migrations、启动及部署说明、测试结果、关键截图、简单导出/版本回退说明和已知限制。初版采用增量迁移；Worker 版本回退不会自动回退 D1 数据库。

后续 O1 才安排真实学生的小范围试用；O2 再扩大恢复、监控、维护和交接验证。本次可部署 prototype 不等于完成全部历史 O0/O1/O2 或学习迁移考核。

## 8. 本轮规划记录

- 共享 Guide/roadmap 的 SHA-256 与 2026-11-02 已记录读入值及 manifest 一致；按条件读取了规划、任务边界、记录规则及 O0/O2 路线。
- 工作边界：一个可评审的端到端建设方案。AI 负责方案、后续实现与验证；用户已选择核心体验与部署栈，具体产品默认值在本方案中明示。
- 模型/effort：本轮由 Codex 执行，具体运行设置未测量；未委派子代理。人的耗时未记录。
- Markmap 状态：源文件已更新；未验证图形预览；用户确认了产品与技术路线，尚未逐项确认本方案全部细则。
- Changed：形成 OpenDesk 全 Cloudflare prototype 方案，并同步项目执行图与当前上下文。
- Evidence：检查本地源码/记录、比对共享源哈希、核对官方平台文档；没有声称运行或上线通过。
- What I can now do：已有从页面到数据库、部署和验收的可执行顺序；不构成独立学习能力证据。
- Still dependent on AI：实现、联调、部署与证据收集尚未开展。
- Next task：今晚收到建设指令后，从 Worker/D1/认证最小冒烟开始。
- 后续偏好更新：用户要求大层面尽量借鉴成熟方案并减少复杂、防御性操作；已移除 prototype 的通用幂等设计与恢复演练门槛，保留闭环所需检查。模型建议为 GPT-6.2-Sol / High，遇到持续跨层问题再考虑 GPT-6.2-Astra / High；这是建议，未切换实际模型。
