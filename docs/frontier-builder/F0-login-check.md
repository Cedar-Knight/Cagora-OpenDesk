# F0 登录真实运行记录

日期：2026-10-04 至 2026-10-05（Asia/Shanghai）。本次完成登录链路检查，F0 整体仍待学习与迁移验证。

## 任务与分工

- 项目结果：让 Vue → Spring Boot → MyBatis → MySQL 的登录路径真实运行，检查成功及两种失败。
- 学习目标：沿数据流找到决定结果的条件，依据方法的返回约定解释 `null`。
- 用户在提示后亲自将 `UserController.login` 的 `e = null` 改为 `e != null`，保存后由 AI 读回核对。
- AI 处理环境、配套方法名、登录 SQL 映射和执行检查；这些操作不算用户独立实现的证据。

## 修改与运行边界

- `backend/pom.xml` 使用本机 Java 21；`profile` 的 setter 改为 `setId`。后端完整主源码编译通过。
- 实际首次登录报错：`There is no getter for property named 'user_name' in 'class com.entity.Users'`。
- 登录 SQL 的参数改用 Java 属性 `username/password`，数据库列仍是 `user_name/user_password`；查询结果显式映射 `user_id → id`、`user_name → username`，不查询存储密码作为返回字段。
- 官方 MySQL 8.4.11 ZIP 放在忽略的 `.runtime/`。新实例只监听 `127.0.0.1:3306`，使用新建的 `Cagora_F0`，没有恢复原数据库或旧账户。
- 用户表由现有实体与 Mapper 推导，仅服务本次检查。表结构和种子见 [f0-login-schema.sql](../../backend/scripts/f0-login-schema.sql)。
- 后端使用 `f0` 配置，监听 `127.0.0.1:8080`；前端为 `http://127.0.0.1:8081`。
- 数据库凭据由脚本生成并保存在忽略的 `.runtime/f0-db.json`；记录中不包含这些凭据。

## 真实检查

| 输入 | 接口 JSON | 浏览器结果 |
| --- | --- | --- |
| `f0_student` / `LoginCheck26`（专用测试账号） | `code: 200`，`id: 1`，`username: f0_student` | 登录成功，页面显示用户名 |
| 同一账号 / `WrongCheck26` | `code: 400`，`data: null` | 显示账号或密码错误，保持未登录 |
| `f0_no_such_user` / `LoginCheck26` | `code: 400`，`data: null` | 显示账号或密码错误，保持未登录 |

成功登录后刷新，用户名和用户资料仍显示；退出后页面回到登录页。数据库启动脚本重复执行成功，保留测试账户。接口检查、浏览器检查和状态刷新均已实际执行。

启动和重启命令见 [README](../../README.md)。本机运行日志在 `.runtime/backend.log`、`.runtime/frontend.log`、`.runtime/mysql-server.log`；成功画面在 `.runtime/f0-login-success.jpg`。

## 可复用方法：按返回约定追踪结果

触发：界面结果与接口或数据库结果不一致，或多个方法对 `null` 的解释容易混淆。

机制：先写出输入与预期输出，再逐层检查 UI → Pinia → Axios → Controller → Service → Mapper → 数据库。分清请求字段、Java 属性、数据库列名，检查方法返回对象还是 `null`，最后找到成功/失败分支。修正后用真实成功与失败输入验证。

本次证据：登录查询匹配时返回用户对象；没有匹配时返回 `null`。Controller 的成功分支使用 `e != null`。前端收到解包后的后端 JSON，按 `code` 和 `data` 更新用户状态。

边界：浏览器保存用户状态的证据只支持刷新后保持界面状态；本次未验证服务端会话或访问控制。注册方法对 `null` 的约定不同，不能直接照搬登录条件。

## 学习检查与下一步

用户已完成提示后的关键修改；独立解释整条链路及判断一个变化案例仍待本人完成。下一步检查注册失败分支：阅读 `UserServiceImpl.register` 的返回约定，预测条件、亲自修改，再验证。完整 F0 还需要在第二个项目追踪另一条路径，不能据本次演示宣告完成。

注册、资料更新、帖子和商品仍有原有问题，未纳入本次验收。

## 本次五行记录

Changed：用户改登录条件；AI 补环境、配套方法名和登录 SQL 映射。

Evidence：编译通过；真实接口与浏览器三案通过；刷新保持用户状态。

What I can now do：用户在提示后完成并保存一次核心条件修改；独立解释待检查。

Still dependent on AI：环境配置、字段映射修复与运行验证由 AI 完成。

Next task：用户检查注册方法的失败条件，预测并验证一个变化案例。

## 安装包来源

[官方 ZIP](https://cdn.mysql.com/Downloads/MySQL-8.4/mysql-8.4.11-winx64.zip)，281,191,914 字节。下载后 MD5 与官方 CDN ETag 的内容哈希一致；本机 SHA-256 为 `a492371d687d2bab088b0062581144a0044b8964baefdf4faa579292b423d25c`。准备方式依据 [MySQL Windows 手动配置](https://dev.mysql.com/doc/refman/8.4/en/windows-install-archive.html) 和 [数据目录初始化](https://dev.mysql.com/doc/refman/8.4/en/data-directory-initialization.html)。
