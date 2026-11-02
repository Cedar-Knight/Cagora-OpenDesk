# 当前接口契约（2026-10-05）

以此文档和当前源码为准。历史中英文接口文档保留供追溯。

前端通过同源 `/api` 代理访问 `http://127.0.0.1:8080`。开发端口为 8081。
认证使用服务器 HttpSession 和 HttpOnly、SameSite=Lax cookie；Axios 开启 withCredentials。
浏览器存储中的用户对象、token 或 userId 均不能授予权限。跨源开发仅允许 localhost:8081 / 127.0.0.1:8081。

成功返回 `{code:200,message:"success",data:...}`。业务失败的 HTTP 状态与 code 一致：
400 参数错误或交易条件不满足；401 未登录/错密；403 越权；404 记录不存在；409 重复或数据冲突。

| 方法 | 路径 | 返回/行为 |
|---|---|---|
| POST | /user/register | 创建用户并建立会话 |
| POST | /user/login | 验证密码并建立会话 |
| GET | /user/me | 当前会话用户 |
| POST | /user/logout | 注销服务器会话 |
| PUT | /user/profile/{id} | 仅本人修改 username/email/bio |
| DELETE | /user/delete/{id} | 仅本人删除账号 |
| GET | /post/browse | 帖子数组 |
| GET | /post/{id} | 帖子及评论 |
| POST | /post/publish | 创建帖子 |
| PUT | /post/update/{id} | 作者修改 title/content |
| DELETE | /post/delete/{id} | 作者删除 |
| POST | /post/{id}/like | 每账号一次；重复请求不增加计数 |
| POST | /post/{id}/comment/create | 创建帖子评论 |
| GET | /commodity/browse | 商品数组 |
| GET | /commodity/{id} | 商品及评价 |
| POST | /commodity/create | 创建商品 |
| PUT | /commodity/update/{id} | 卖家修改 name/price/description/stock |
| DELETE | /commodity/delete/{id} | 卖家删除 |
| POST | /commodity/{id}/purchase | 购买一件；返回最新商品 |
| POST | /commodity/{id}/comment/create | 创建商品评价，rating 为 1 至 5 |
| PUT | /comment/update/{id} | 评论作者修改 content；评价可同时修改 rating |
| DELETE | /comment/delete/{id} | 评论作者删除 |

用户字段：id、username、email、bio、user_balance、enrollment_date。密码只接受输入，任何响应均不包含密码。
注册要求 username 去掉首尾空白后为 3–20 字符，且不能包含普通空格 U+0020（当前使用 `name.contains(" ")`）；password 为 6–128 字符、有效 email；简介最多 2000 字符。
资料改名使用同一条 username 规则。
注册余额固定为 0；资料接口忽略 password、余额、注册时间等字段。

帖子字段：id、userId、username、title、content、createdAt、likes、comments。
商品字段：id、userId、username、name、price（JSON 数值）、description、stock、createdAt、reviews。
评论字段：id、userId、username、content、createdAt、rating（帖子评论为空）。
数据库生成 id；创建时间和作者由服务器确定。标题/商品名最多 128 字符，正文/描述/评论最多 15000 字符。
商品价格非负且最多两位小数；库存为非负整数。更新帖子与商品需提供完整可编辑字段。

购买只操作本地测试库内的余额和库存，没有第三方支付。
事务锁定商品及买卖双方账户；校验库存、余额和自购，成功后同时扣库存、扣买家余额、增加卖家余额、写入购买记录。
任何一步失败均回滚；不提供客户端修改余额或充值接口。
