# OpenDesk 重做 · 参考与素材工作记录

2026-12-01。用户否定上一轮交付，要求按 MotionSites 精美程度重做、最大化复用现成设计与网络素材、禁止新生成素材。上一轮绿色方案不视为验收通过。当前任务仍在执行。

## 参考探索

已重新检查 MotionSites 目录及 Shelf Hero、Bookshop、Orvante 三个候选。Shelf Hero 和 Bookshop 的原素材明确是生成图集，不能将这些说成真实摄影。待实际预览后选择主参考，不沿用上一轮仅借配色和卡片的做法。

## 实际发现的摄影素材

- Yen Vu — Desk with open book, laptop, and study materials。
- 原页：https://unsplash.com/photos/desk-with-open-book-laptop-and-study-materials-HNjWq8WPyoY
- 原页注明 SONY ILCE-6300、Toulon, France、Unsplash License。
- 实际图片地址：https://images.unsplash.com/photo-1769794371055-54436b54577e
- 下载候选：`.runtime/opendesk-redo/assets/study-yen-vu.jpg`。尚待视觉检查，未加入产品。

## 下一步

### 已检查的构图候选

2026-12-01 已完整读取 Wild Pill Hero 的布局、2.1 秒展开时序、手机纵向变体和减少动态效果规则，并下载、实际打开其参考截图（`.runtime/opendesk-redo/assets/wild-reference.webp`）。来源：https://motionsites.ai/?prompt=wild-pill-hero 。它的核心是两侧巨型文字被中间影像窗口推开，适合将 OPEN / DESK 与真实校园/学习影像结合。相比旧方案，需要保留这种完整的构图和展开交互，而不是仅取圆角。

已打开 Yen Vu 照片：实际为竖幅暖光书桌，笔记、书籍和台灯细节丰富；适合作为次级编辑图片，横幅首屏大幅裁切会损失主体。主视觉仍需继续寻找合适的横幅真实摄影或视频，不能因为已下载就直接将它定为主视觉。

1. 完成参考预览及摄影素材视觉筛选，锁定一个完整构图与交互参考。
2. 以参考先设计再实现，保留主构图、字体比例、媒体处理及标志性交互的可核对关系。
3. 重新制作与实现一致的 Figma 设计；功能通过不能代替视觉完成。
4. 桌面/手机对照参考检查，再验证完整协作流程。

## 实现与初次检查（未完成）

- 已选择 Wild Pill Hero，新增 `OpeningHero.vue`、`opening.css`。Yen Vu 真实摄影已用于构图测试，首页不再使用生成图卡组，登录页也改用真实摄影；以上更新覆盖此前“未加入产品”的状态。
- `npm.cmd run opendesk:build` 通过（1656 modules）。后续比例修正尚未重新构建。
- Vite 开发页面资源加载停滞；静态构建预览 `http://127.0.0.1:8083` 正常显示，API 列表实际返回 5 个空间。预览进程 session 76146。
- 已实际查看桌面 1440×960、手机 390×844；手机无横向溢出。初次截图在 `.runtime/opendesk-redo/desktop-first.jpg`、`mobile-first.jpg`。
- 桌面窗口过圆、裁切拥挤；已改为横向胶囊比例，但仍需重建复查。原竖幅照片只作构图测试，主视觉素材选择尚未完成。
- Figma 尚未同步此次重做，完整协作流程尚未复验。用户未验收，目标保持 active。

### 横幅主视觉已替换并查看

- 通过 ego lite 实际访问 Unsplash 原页并提取图片，摄影者 Jaykumar Bherwani，Joseph S. Stauffer Library，Google Pixel 8 Pro，原页注明 Unsplash License。
- 来源：https://unsplash.com/photos/students-studying-together-at-a-long-table-Dg8WzlOE1as 。资产：`frontend/opendesk/assets/library-jaykumar.jpg`（447.79 kB），对应 `https://images.unsplash.com/photo-1762512346988-045f4d5ad2b3`。
- 已打开照片检查；横幅俯拍长桌、学生、笔记与电脑，取代首屏竖幅试验照片。Yen Vu 照片仍用于登录页。
- 重新构建通过（1656 modules），实际查看 1440×960 新版首屏，横向胶囊已呈现；截图 `.runtime/opendesk-redo/desktop-library.jpg`。新摄影的手机裁切仍待检查。
- 已通过 Figma 插件读取旧版桌面节点 `5:18`，确认仍是被否定的绿色卡片版本；下一步替换为新版可编辑构图，不将旧 Figma 作为完成证据。

### Figma 重做进行中

- 已完成新页面捕获 `9:114`，真实摄影独立图层 `9:171`，imageHash `7f98286184edb763a98e6e29f4d7d39bc80574d3`。捕获仅作布局和素材参考，最终整理后删除。
- 已新建可编辑桌面首屏 `10:114`，含独立文字、胶囊摄影图层以及复用的按钮实例；没有把整张截图当成最终设计。文件仍为 `aErD8uUnNJoAZPn4nxCvjG`。
- Figma 不提供 Arial，首次创建失败且工具报告可安全重试；第二次使用兼容字体 Arimo 成功。字体差异尚需检查，不能声称像素完全一致。
- 待办：查看该首屏截图、补齐图标/令牌绑定、同步移动端和下方列表/内页、移除捕获参考、进行功能复验。
- 修正源 HTML 的初始背景与 theme-color 为新方案纸色，避免加载闪出旧绿色。此小改尚未重建。

### 最新验收与明确限制

- 最终纸色入口已重建通过。完整本地 smoke PASS：run `0e1274ed`，desk `48edb896-c617-44c5-a251-416dfc74b7d5`；覆盖认证、加入竞争、权限、讨论、任务、完成、会话重启、SPA 路由。第一次沙箱网络超时不计通过；允许本机访问后执行成功。
- 浏览器实测 390×844：新摄影裁切正常、无页面横向溢出；首屏按钮将焦点置于 `results-heading`，结果标题滚动至顶部约 22px；物理筛选实际只返回斜面实验一项；发布入口到 `/new`，表单无横向溢出。
- 证据：`.runtime/opendesk-redo/mobile-library.jpg`、`publish-mobile.jpg`。学科栏出现原有横向滚动条，已改为自然换行；该最后修正待重建检查。
- Figma 返回 Starter MCP 调用额度耗尽。已停止重复调用，设计稿 `10:114` 尚未视觉核对，移动端/列表/内页同步以及捕获清理仍未完成。没有把该限制说成已完成，也没有购买升级。
- 用户新增要求：减少无关上下文、控制工具输出、减少返工。后续只检查未完成项，复用已确认参考和素材。

### 最后样式检查

- 学科换行修正已重建通过。390×844 实测 `flex-wrap: wrap`、容器 `scrollWidth === clientWidth === 340`，六个按钮全部显示，页面无水平溢出。截图 `.runtime/opendesk-redo/mobile-filters-final.jpg`。
- `git diff --check` 未报告空白错误（该命令不覆盖未跟踪文件，不能据此声称完整源码审查通过）。
- 当前本地可预览版本：`http://127.0.0.1:8083/`。保留网页标签供查看；未部署生产、未提交 Git。
- 完成证据覆盖：真实素材来源、MotionSites 完整参考、实现构图与动效、桌面/手机实际截图、搜索分类入口及完整本地 smoke。
- 仍未完成：Figma 首屏视觉核对、移动端和内页一致性同步、设计令牌绑定与捕获参考清理。唯一已确认的外部阻塞为 Figma Starter MCP 配额耗尽；未重复消耗工具调用去确认同一配额消息。目标保持 active，不能宣称全项交付。

### 2026-12-02 阻塞复核

跨日单次只读调用仍被 Figma Starter MCP 配额拒绝。同一阻塞已跨三个连续目标回合；可独立完成的本地实现、构建、手机检查及协作 smoke 已完成，剩余上述设计稿工作需要 Figma 工具访问恢复。将目标标为 blocked，而非 complete；不自动购买升级，也不继续重复调用。
### Penpot 手机首页试做 · 2026-12-02

试做画板为 [OpenDesk · 手机发现页](https://design.penpot.app/?screen=workspace&team-id=5b5434ad-cdfe-80c3-8009-084de14c8fe7&file-id=5b5434ad-cdfe-80c3-8009-084e97fd9a79&page-id=5b5434ad-cdfe-80c3-8009-084e97fd9a7a)，尺寸 390 × 844。通过远程 MCP 将标题临时改为 OPEN!、将主按钮组横移 5 px，读取位置确认照片保持原位，并恢复标题和按钮。照片填充区域 312 × 161，圆角 80.5 px。首次导出发现中文字形缺失；13 个中文文字图层应用 Noto Sans SC 后重新导出，已目视检查。[查看 Penpot 实际导出](evidence/penpot-pilot/OpenDesk-mobile-penpot.png)。

本次验收范围为手机首页首屏。是否将其余页面迁入 Penpot，等用户看过试稿后决定。

### Penpot 手机原型交接 · 2026-12-02

- Changed — 用户同意继续后，沿用原文件里的四张手机画板。以首页作为原型起点，连接「找到我的同桌」到发现列表、「一起复习函数与导数」到招募详情，以及发布入口和返回导航。发布表单的四个白色背景移到文字下方，恢复提示、人数步进器与计数的显示。原型的路径覆盖这四张画板，表单提交与登录加入为演示界面。
- Evidence — Penpot 保存后读回四张 390 × 844 画板、一个首页流程起点和 14 个点击绑定。目视检查了实际导出，确认列表与详情中文完整，发布表单字段内容可见。[发现列表](evidence/penpot-pilot/OpenDesk-discovery-penpot.png) · [招募详情](evidence/penpot-pilot/OpenDesk-detail-penpot.png) · [发布表单](evidence/penpot-pilot/OpenDesk-publish-penpot.png)。
- What I can now do — 原型已可从原文件的演示模式发起。独立学习保持 `not_assessed`。
- Still dependent on AI — 无独立操作记录。Markmap 核对源文件，图形预览待验证。
- Next task — 手机原型验收已结束。O1 试点范围待用户决定。

复核时将五处文字入口的点按区域扩至 44 px 高，并将示例需求的点按区域扩至整张 350 × 131 的卡片。保存后读回六个区域和原有 14 个跳转。重新导出四张画板，三张内页 PNG 与存档逐字节一致，首页已目视检查。

2026-12-02，用户在 Ego Lite 的 Penpot 演示模式完成手动验收，确认「首页 → 发现列表 → 招募详情 → 返回发现 → 发布表单 → 返回发现」每一步均进入预期画板。

