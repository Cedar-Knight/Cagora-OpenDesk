# 目录整理记录

整理日期：2026-10-04。

| 原位置 | 当前位置 |
|---|---|
| `Cagora-Frontend_fv/cagora-frontend/` | `frontend/` |
| `Cagora-Backend_fv/java_connection/` | `backend/` |
| 前端外层运行依赖 | 合并到 `frontend/package.json` 和锁文件，保留原锁定版本 |
| 前后端接口文档 | `docs/api/`，保留不同来源的原文 |
| 两个「副本」目录 | `archive/snapshots/` |
| 原始 ZIP | `archive/source-packages/` |
| 旧外层目录、IDE 配置、示例程序 | `archive/previous-layout/` |
| 汇报 PPT、视频 | `assets/presentation/` |

选择原主目录作为当前开发版本，没有用副本覆盖主版的业务源码。前端应用与依赖原本分在两层，已集中到一个可独立安装、启动和构建的目录。

整理前的业务源码、文档、配置和原始展示文件均记录在 `archive/structure-migration/file-map.json`，共 233 个文件，并按 SHA-256 核对保留内容。生成目录 `node_modules`、`target`、`dist` 与 Git 内部文件不计入这份清单；旧 Git 目录随外层目录保留。

验证结果：233 个原文件的 SHA-256 全部一致；前端 9 项直接依赖检查通过，210 项锁定依赖版本保持一致，整理前后的生产构建均通过。构建仍有原有的大体积资源提示。

后端仅核验路径可搬移，未执行构建或数据库连接测试；原有编译与数据库问题见根目录 README。共享 Frontier Builder 原件及全局配置未因本次整理而变更。

## 工作目录迁移

2026-10-04，项目整体从 `D:\HCI_Project\Cagora-fv` 移至 `D:\PROGRAM\Cagora-fv`。项目上下文已补充当前位置；原导入位置及归档 IDE 路径作为历史记录保留。

新位置核验：233 个原文件的校验全部通过，9 项前端直接依赖正常，生产构建通过；临时启动前端后，首页、`src/main.js` 和 `src/App.vue` 均返回 HTTP 200，测试服务已关闭。当前前后端配置未依赖旧绝对路径，共享纲领与两个原件仍可读取，原件校验值未变。

以上验证不包含真实后端请求或数据库连接；后端已有编译问题仍需后续处理。
