## OpenDesk 界面验收 · 2026-12-03

本地 Worker，未部署。桌面见 desktop.png，390×844 见 mobile.png，内部四个移动视口见 flows.png。before.png 是原版，intermediate-photo.png 和 preview.png 是过程稿，以 desktop.png 为准。

| 范围 | 专业参考与实现 |
| --- | --- |
| 首页 | [MotionSites Reelmark](https://motionsites.ai/?prompt=reelmark-v2) 本地示例 Reelmark v2 的标题、薄荷徽标、纸白、墨黑、森林绿、双按钮、15 单位圆角、曲面卡组。reelLayout.mjs 直接实现 Curve 中 196 间距、706 归一化、170 + 48d² 宽度、280 + 92q^2.6 边高、687 − 12d² 中心高度。五个现有学科对应中间五张卡，按容器等比缩放。此前的随机倾角已撤销。 |
| 生成图案 | 依用户要求用 HTML/CSS 替代照片与视频。StudyPattern.vue 的 LCG 从 20261203 + 槽号 × 997 开始，按序抽取底色、圆角组合、非底色填充和四分之一圈旋转。四列对应四种原稿色，行数按原稿素材比例计算。登录和注册共用第六槽。生成结果不属于原设计师作品。 |
| 我的协作 | [GitHub Primer CounterLabel](https://primer.style/product/components/counter-label/) 角色计数跟随状态筛选，数量与显示卡片来自同一组数据。 |
| 发布与账户 | [GOV.UK 错误摘要](https://design-system.service.gov.uk/components/error-summary/)、[字段错误](https://design-system.service.gov.uk/components/error-message/)、[输入提示](https://design-system.service.gov.uk/components/text-input/)、[字数提示](https://design-system.service.gov.uk/components/character-count/)。标题与目标常显说明，提交错误聚焦摘要并链接字段。注册密码长度来自现有校验。 |
| 协作 | [IBM Carbon 步骤指示器](https://carbondesignsystem.com/components/progress-indicator/usage/) 区分已完成、当前和未来步骤。讨论、成果复用现有 Element Plus 字数显示。 |

保留原项目路由、业务文案语义、字段上限、响应式框架和基础控件。以上为模式与参数出处，不代表设计师审阅了 OpenDesk。未使用模型生成媒体。截图仅供验收。

Ego 本地实测五个入口均选中对应学科、聚焦 results-heading。首页 img/video 数量为零。角色分组 12 = 10 + 2，选择参与后 2 张卡。空发布有 3 个错误，点击学科链接后 activeElement.id 为 publish-subject。见 invalid.png、membership.png、room.png。已检查完成态和注册表单，未创建账号或写入协作数据。生产构建通过。
