# Cagora

校园社区项目：Vue 前端 + Spring Boot 后端。

OpenDesk 学生协作 prototype 使用 Vue、Cloudflare Workers 和 D1。[OpenDesk 启动与部署说明](docs/api/opendesk.md)包含演示流程和接口。

## 目录

```text
frontend/             当前前端，应用、依赖和启动入口集中在这一层
backend/              当前后端，包含 Maven 配置、源码和启动脚本
docs/api/             原有中英文接口文档
docs/frontier-builder/ Cagora / OpenDesk 的项目上下文与来源
assets/presentation/  汇报 PPT 和视频
archive/              历史副本、原始压缩包及旧目录配置
```

后续开发以 `frontend/` 和 `backend/` 为准。归档中的副本有内容差异，保留供对照，不作为当前启动入口。

## 前端

在项目根目录打开 PowerShell：

```powershell
Set-Location .\frontend
npm run dev
```

默认地址：`http://localhost:8081`。前端通过同源 `/api` 代理访问 `http://127.0.0.1:8080`。
首次重新安装依赖使用 `npm ci`；生产构建使用 `npm run build`。
目录整理前后均通过生产构建，合并依赖未升级锁定版本。

## 后端

当前 F0 使用 Java 21 和项目内 MySQL 8.4.11。在项目根目录执行：

```powershell
& 'C:/Users/AW.000/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/powershell/pwsh.exe' -NoProfile -File ./backend/scripts/start-f0-db.ps1
& 'C:/Users/AW.000/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/powershell/pwsh.exe' -NoProfile -File ./backend/scripts/start-f0-apps.ps1
```

后端使用 `f0` 配置，地址 `http://127.0.0.1:8080`；前端登录页为 `http://127.0.0.1:8081/login`；数据库只监听 `127.0.0.1:3306`。修改后端代码后重启：

```powershell
& 'C:/Users/AW.000/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/powershell/pwsh.exe' -NoProfile -File ./backend/scripts/start-f0-apps.ps1 -RestartBackend
```

数据库使用官方 ZIP 和独立 `Cagora_F0` 测试库；users、posts、commodities、comments、post_likes、userscommodities 六张表根据当前代码建立，未恢复旧数据。专用测试账号：`f0_student` / `LoginCheck26`。数据库凭据由脚本读取忽略的 `.runtime/f0-db.json`，不要打印或提交。

2026-10-05 已修复本轮查出的注册、会话、资料、帖子、评论、商品和购买问题。15 项后端测试、前端生产构建和主要浏览器流程已通过。当前接口见 [接口契约](docs/api/current.md)，结果与边界见 [修复验证记录](docs/frontier-builder/bugfix-check.md)。F0 的学习者独立实现与迁移证据仍需完成。

运行回归测试（需先启动测试数据库）：

```powershell
& 'C:/Users/AW.000/.cache/codex-runtimes/codex-primary-runtime/dependencies/native/powershell/pwsh.exe' -NoProfile -File ./backend/scripts/test-f0.ps1
```

同时重启前后端可在启动脚本后加 `-RestartBackend -RestartFrontend`。非 f0 配置从 `CAGORA_DB_USERNAME` 和 `CAGORA_DB_PASSWORD` 读取数据库账户。

## 项目基础

项目工作按 [AGENTS.md](AGENTS.md) 执行，先读取共享纲领 `C:/Users/AW.000/.codex/frontier-builder/README.md`，再参考 [本项目上下文](docs/frontier-builder/CONTEXT.md)。
共享思维导图和 guide 继续集中存放，目录整理记录见 [project-structure.md](docs/project-structure.md)。

## GitHub source snapshot — 2026-11-02

Task `20261102-github-sync`. This repository preserves the current Cagora implementation and OpenDesk integration context. The OpenDesk student collaboration flow remains planned; original OpenDesk design assets were not available in this workspace. See [publication record](docs/frontier-builder/github-sync-2026-11-02.md).

The local duplicate archive and 1.43 GB demonstration video are excluded from Git. The presentation PPT is included. Runtime databases, dependencies and credentials must be created locally; `.runtime/` is never committed.
