# OpenDesk 本地版本

- d488b91 保存本次恢复之前的应用代码。
- opendesk-photo-restored（4cc031b）按历史对话 01a231b2-efb4-7800-9a7a-1e55a9ddbc7b 中 OpeningHero.vue、opening.css 的新增与修订补丁还原摄影展开效果。原版没有拖动控件。
- opendesk-seed-v1 在还原版之上提供 100% 至 200% 的原生缩放滑块。首页 Jaykumar Bherwani，登录及注册 Yen Vu。复用项目已有照片。

在仓库根目录执行 git worktree add --detach ../OpenDesk-photo opendesk-photo-restored 可在独立目录查看原版，不会覆盖现有工作区。版本仅在本地 Git，数据库、密钥、依赖和运行目录不随提交保存。

唯一输入 7K#mQ9$xL2@vR8!pN5&zW4^tY6*B3jF 见 frontend/opendesk/theme.mjs。按路由和参数名做整数哈希，固定映射到色相、字号、边距、字距、圆角、布局比例、栏数、图文顺序、裁切和过渡时间。档案状态顺序、初始缩放同源。程序允许的取值范围、原有业务流程、响应式边界和可访问性约束固定。运行 node --test frontend/opendesk/theme.test.mjs 复核。切换种子需同步更新测试预期。

Ego 本地预览测试。restored.png 为恢复版，home.png 为种子版，pages.png 为内页缩略图，mobile.png 为七个 390px 视口。320px 和 390px 均未发现水平溢出。End 键验证 scale(2)，个人档案进行中 2 项，跳转结果为 2 张进行中卡片。只读验证，不发布、不写入账号数据。
