# OpenDesk prototype

OpenDesk 的 Vue 页面入口在 `frontend/opendesk/`。TypeScript/Hono API、认证和 SQL 迁移在 `backend/worker/`。Cloudflare Worker 同时提供页面和同源 `/api`。

[正式 OpenDesk 演示](https://opendesk-prototype.scrollingtennis.workers.dev/)使用 Cloudflare Workers 和托管 D1。教室电脑直连该域名时出现过连接重置。在 Cloudflare 网络内，正式域名通过了功能和持久化验收。

2026-12-01 开通 [临时 HTTPS 网页测试入口](https://finishing-lancaster-soccer-activated.trycloudflare.com/)，使用新版前端、合成演示账号和独立的本地 D1。该地址在本机预览和隧道进程运行时有效。演示记录保存在本地预览库。

## 本地运行

从仓库根目录运行，使用 Node.js 22.14 或更新版本。

```powershell
npm.cmd ci --prefix frontend
npm.cmd ci --prefix backend/worker
npm.cmd run opendesk:build --prefix frontend
Set-Location backend/worker
$opendeskLocalSecret = node -e "console.log(require('node:crypto').randomBytes(32).toString('hex'))"
if (-not (Test-Path .dev.vars)) { "BETTER_AUTH_SECRET=$opendeskLocalSecret" | Set-Content .dev.vars -Encoding ascii }
npm.cmd run db:local
npm.cmd run seed:local
npm.cmd run dev
```

浏览器打开 `http://127.0.0.1:8787/`。改页面时可在 `frontend` 另开终端运行 `npm.cmd run opendesk:dev`，使用 `http://127.0.0.1:8082/` 联调。

演示账号由 seed 脚本生成，凭据保存在忽略的 `backend/worker/.wrangler/opendesk-demo/accounts.json`。普通本地模式也可以注册。线上演示模式只允许预置账号登录。

## 三分钟演示

1. 用学生 1 登录，发布一个带标题、学科和目标的学习需求。
2. 用另一个浏览器会话登录学生 2，从发现页搜索并加入。
3. 学生 1 刷新空间并开始协作。学生 2 发送留言，添加一项任务。
4. 学生 1 刷新后勾选任务，填写成果并结束。学生 2 刷新或从「我的协作」重新打开，确认记录都在。

## Cloudflare 部署

授权机器后，从仓库根目录构建页面，再进入 Worker 目录发布。

```powershell
npm.cmd run opendesk:build --prefix frontend
Set-Location backend/worker
npm.cmd exec -- wrangler login --scopes account:read user:read workers:write workers_scripts:write d1:write
npm.cmd run deploy
```

部署脚本使用名为 `opendesk-prototype` 的 Worker 和 D1。没有同名 D1 时会创建，随后应用迁移、填充合成演示数据，并使用本机生成的密钥发布。沿用该库可保留之前的演示数据。

完成后用 Wrangler 输出的 HTTPS 地址检查发现、双账号操作和直达空间。可在 Worker 目录运行如下接口验收。

```powershell
$env:OPENDESK_TEST_URL = 'https://你的部署地址'
$env:OPENDESK_TEST_ACCOUNTS = Get-Content .wrangler/opendesk-demo/accounts.json -Raw
npm.cmd run smoke
```

复制测试输出中的 `deskId`。再次发布后核对同一个空间的成员、留言、任务、成果和访问权限。

```powershell
npm.cmd run deploy
$env:OPENDESK_TEST_DESK_ID = '<第一次 smoke 输出的 deskId>'
npm.cmd run smoke
Remove-Item Env:OPENDESK_TEST_URL, Env:OPENDESK_TEST_ACCOUNTS, Env:OPENDESK_TEST_DESK_ID
```

将迁移和 Worker 版本分别管理。

```powershell
npm.cmd exec -- wrangler d1 export opendesk-prototype --remote --config .deploy.json --output .wrangler/opendesk-demo/backup.sql
npm.cmd exec -- wrangler deployments list --config .deploy.json
npm.cmd exec -- wrangler rollback <VERSION_ID> --config .deploy.json
```

部署预检可用 `npm.cmd exec -- wrangler deploy --dry-run --outdir .wrangler/dry-run`。借鉴 Cloudflare 的 [SPA 发布](https://developers.cloudflare.com/workers/static-assets/routing/single-page-application/)和 [Hono/D1 示例](https://developers.cloudflare.com/d1/examples/d1-and-hono/)，认证采用 [Better Auth 官方 Cloudflare 接入](https://better-auth.com/docs/guides/cloudflare)。

## 接口与权限

业务响应为 `{ code, message, data }`。Better Auth 保持自己的响应格式。身份由同源 HttpOnly 会话 Cookie 确定，API 响应使用 `Cache-Control: no-store`。

| 方法 | 路径 | 行为 |
| --- | --- | --- |
| GET | `/api/health`、`/api/settings` | D1 可用状态及注册开关 |
| GET / POST | `/api/auth/*` | 注册、登录、会话与退出 |
| GET | `/api/desks?q=&subject=&status=&page=1` | 搜索和分页浏览公开需求摘要 |
| GET | `/api/me/desks` | 当前账号发起及加入的空间 |
| POST | `/api/desks` | 创建需求及发起人成员记录 |
| GET | `/api/desks/:id` | 空间摘要或成员可见的完整信息 |
| POST | `/api/desks/:id/join`、`/leave` | 招募期间加入或退出 |
| GET / POST | `/api/desks/:id/messages` | 成员读取留言，协作期间可发送 |
| POST | `/api/desks/:id/tasks` | 协作期间添加待办 |
| PATCH | `/api/desks/:id/tasks/:taskId` | 协作期间勾选或恢复待办 |
| PATCH | `/api/desks/:id/status` | 发起人开始协作或填写成果结束 |

开始需要至少两名成员。结束需要至少一项任务、所有任务已完成和一条成果摘要。完成后的讨论、任务和成果对成员可读，写入全部拒绝。重复加入只在招募中返回已加入状态。

发布校验失败会保留表单内容。若会话失效，当前标签页可在同一账号重新登录后恢复未提交草稿。
