# OpenDesk · MotionSites / Figma UI 优化

日期：2026-12-01。模式：AI 交付；独立学习能力 `not_assessed`。

## 目标与范围

沿用现有学生协作流程：找到共同目标 → 判断是否加入 → 讨论与任务 → 记录成果。改动位于 `frontend/opendesk/`，沿用 Vue、Element Plus、Worker 和 D1。未改变后端权限或数据结构，未发布到正式 Worker。

## 参考与素材

- 主参考：[MotionSites Reelmark](https://motionsites.ai/?prompt=reelmark-v2)。采用薄荷绿、居中大标题、弧形图片卡；把展示卡改为可操作的学科筛选。没有照搬其品牌、营销数据或商品视频，也没有引入自动循环轮播。
- 使用 ego lite 在任务空间 5 访问 Pinterest 搜索页和首页，两次均为 `ERR_CONNECTION_RESET`。未取得或使用 Pinterest 图片。
- 沿用项目已有 `frontend/opendesk/assets/study-desks.webp`，重新裁切和排版。旧构建记录将它记为生成图片；本轮没有新生成图片，也不把它描述成第三方摄影素材。
- 图标沿用项目已有 Element Plus 图标库；Figma 按钮复用 Simple Design System。中文设计稿使用 Noto Sans SC，英文品牌使用 Inter。

## 设计判断与实现

| 观察 | 调整 | 实际检查 |
| --- | --- | --- |
| 首屏内容挤在单一大面板中 | 居中标题、独立学科卡，减少外框 | 桌面及手机截图 |
| 卡片只有人数比例，加入判断不直接 | 增加剩余名额及人数圆点 | 真实 API 数据读回 |
| 发布表单没有帮助组织目标 | 添加具体目标、合作时间、成果提示 | 浏览器填表并成功发布 |
| 进入空间后阶段不够直观 | 招募、讨论任务、成果三阶段，当前项使用 `aria-current=step` | 招募状态及禁用开始按钮 |
| 手机筛选换行占高 | 学科筛选一行横滑，图片卡横滑 | 390 与 320 宽无页面横向溢出 |

按 MotionSites 评审表检查了对比度、构图、字体、媒体、动态和手机可用性。首轮最弱的两项是发现效率和手机筛选留白：缩短首屏、缩小图片卡并压缩流程条；手机筛选改为单行横滑。第二轮已截图并打开检查。没有真实学生访谈或量化可用性研究，不能据此宣称提升了转化率。

## Figma

[可编辑设计文件](https://www.figma.com/design/aErD8uUnNJoAZPn4nxCvjG)。

- 桌面发现：`5:18`；手机发现：`6:51`。
- 发布方案：`6:122`；协作空间方案：`6:148`；设计说明：`7:111`。
- 复用 SubjectCard、手机 SubjectCard、DeskCard、FormField 和库按钮实例，颜色与圆角绑定 OpenDesk 变量。
- 桌面发现包含 47 个原生文字图层和 11 个组件实例，不是整页截图。网页捕获只用来提取现有图片及对照，已删除捕获参考根节点。
- Figma 是可编辑设计方案；表单、按钮和状态的完整实际行为以 Vue 实现为准，不是逐像素同步的交互原型。

## 验证证据

- `npm.cmd run opendesk:build --prefix frontend` 通过，1654 模块构建。
- ego lite：物理卡筛选、结果标题焦点、JavaScript 搜索、重置、发布、招募阶段和开始按钮禁用通过。浏览器发布的合成空间为 `e48b554d-849b-42c4-a7d9-084b104d2ae1`。
- ego lite 减少动态效果检查：媒体查询为 true，卡片动画时长 `1e-05s`。
- 现有 `smoke.mjs` 使用本地预置合成账号通过：auth、join race、permissions、discussion、tasks、completion、session restart、SPA route。run=`3057fbac`，deskId=`82b0bddb-761c-475e-be21-81b3373055a3`。
- ego lite 页面内容与交互可用，截图及原始 CDP 截图持续超时。视觉验收改用应用内浏览器，同一 Worker 构建；未把失败的截图尝试算作通过。
- 应用内浏览器：1440 桌面、390 手机、320 边界；无页面横向溢出，390 图片卡可横滑；登录、发布页、空间手机任务/成员切换已检查；控制台 error 列表为空。
- [旧版桌面](evidence/opendesk-ui-2026-12-01/desktop.png) 为此前相同源界面的保留证据。本轮新版：[桌面](evidence/opendesk-motion-2026-12-01/desktop.jpg)、[手机](evidence/opendesk-motion-2026-12-01/mobile.jpg)、[发布](evidence/opendesk-motion-2026-12-01/publish.jpg)、[发布手机](evidence/opendesk-motion-2026-12-01/publish-mobile.jpg)、[登录](evidence/opendesk-motion-2026-12-01/login.jpg)、[空间桌面](evidence/opendesk-motion-2026-12-01/room-desktop.jpg)、[空间手机](evidence/opendesk-motion-2026-12-01/room-mobile.jpg)。

## 当前状态与下一步

本地预览：`http://127.0.0.1:8787/`，依赖当前 Worker 进程。Figma 文件已保存。正式部署仍是之前的版本；没有新增公共隧道、发布线上或修改生产数据。

共享源哈希与记录一致：Guide `e7eb4fb98d3b02cbff983b408d7af1157053791e2942d0a0a042bb2a95cf6e10`；Roadmap `cb882bc9ba5daf449f5a0671a3aae215b46bcc9ab34274ab1b23cda69bfe84c9`。项目 Markmap 仅核对源文件，没有打开图形预览。原工作区已有大量未提交变更，本轮未提交 Git。

浏览器脚本及 fixture 指针保留在忽略的 `.runtime/opendesk-design-20261201/`；预览复现方法见 `docs/api/opendesk.md`。没有新建一次性数据库；本地合成验收记录保留为证据。ego 任务空间已关闭，Vite 编辑服务器已停止，Worker 预览保留供用户查看。

下一步：用户审阅当前视觉方向后选择是否发布；Pinterest 可连接时补充素材调研，取得明确来源后再替换现有图片。O1 真实学生试用范围仍待用户决定。
