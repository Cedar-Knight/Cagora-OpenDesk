# Cagora API接口文档

> 历史接口说明。以 [当前接口契约](current.md) 为准；认证已改为服务器会话与 cookie。

## 基础信息

- 基础URL: `http://localhost:8080`
- 请求头: Content-Type: application/json
- 认证方式: Bearer Token (在请求头中添加 `Authorization: Bearer {token}`)

## 用户管理接口

### 1. 用户登录
- **请求参数**:
```json
{
  "username": "string",
  "password": "string"
}
```
- **错误提示**:
  - 401: "用户名或密码错误"
  - 401: "用户未认证"

### 2. 用户注册
- **请求参数**:
```json
{
  "username": "string",
  "password": "string",
  "email": "string"
}
```
- **响应示例**:

```json
{
  "code": 200,
  "message": "注册成功",
  "data": {
    "id": "string",
    "username": "string",
    "email": "string",
    "createdAt": "string"
  }
}
```

### 3. 更新用户资料

- **URL**: `/user/profile/{userId}`
- **方法**: PUT
- **请求参数**:

```json
{
  "username": "string", // 可选，用户名
  "email": "string",    // 可选，邮箱
  // 其他可更新的用户信息字段
}
```

- **响应示例**:

```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": "string",
    "username": "string",
    "email": "string",
    "updatedAt": "string"
  }
}
```

## 帖子管理接口

### 1. 获取帖子列表

- **URL**: `/post/browse`
- **方法**: GET
- **请求参数**: 无
- **响应示例**:

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "string",
      "title": "string",
      "content": "string",
      "userId": "string",
      "username": "string",
      "likes": 0,
      "comments": [],
      "createdAt": "string"
    }
  ]
}
```

### 2. 发布帖子

- **URL**: `/post/publish`
- **方法**: POST
- **请求参数**:

```json
{
  "title": "string",   // 帖子标题
  "content": "string"  // 帖子内容
  // 其他帖子相关字段
}
```

- **响应示例**:

```json
{
  "code": 200,
  "message": "发布成功",
  "data": {
    "id": "string",
    "title": "string",
    "content": "string",
    "userId": "string",
    "username": "string",
    "likes": 0,
    "comments": [],
    "createdAt": "string"
  }
}
```

### 3. 评论帖子

- **URL**: `/post/{postId}/comment/create`
- **方法**: POST
- **请求参数**:

```json
{
  "content": "string"  // 评论内容
}
```

- **响应示例**:

```json
{
  "code": 200,
  "message": "评论成功",
  "data": {
    "id": "string",
    "content": "string",
    "userId": "string",
    "username": "string",
    "createdAt": "string"
  }
}
```

### 4. 删除帖子

- **URL**: `/post/delete/{postId}`
- **方法**: DELETE
- **请求参数**: 无
- **响应示例**:

```json
{
  "code": 200,
  "message": "删除成功"
}
```

## 商品管理接口

### 1. 创建商品
- **URL**: `/product/create`
- **方法**: POST
- **请求头**:
  `Authorization: Bearer {token}`
- **请求参数**:
```json
{
  "name": "string",
  "description": "string",
  "price": "number (0-10000)",
  "stock": "number"
}
```
- **错误提示**:
  - 400: "价格必须在0到10000元之间"
  - 401: "用户未登录"
  - 403: "权限不足"

### 3. 商品评论
- **URL**: `/product/{productId}/review`
- **方法**: POST
- **请求参数**:
```json
{
  "content": "string",
  "rating": "number (1-5)"
}
```
- **响应字段**:
  - userId
  - username
  - createdAt

- **响应示例**:

```json
{
  "code": 200,
  "message": "创建成功",
  "data": {
    "id": "string",
    "name": "string",
    "description": "string",
    "price": 0,
    "image": "string",
    "stock": 0,
    "userId": "string",
    "username": "string",
    "reviews": [],
    "createdAt": "string"
  }
}
```

### 3. 评价商品

- **URL**: `/commodity/{productId}/comment/create`
- **方法**: POST
- **请求参数**:

```json
{
  "content": "string",  // 评价内容
  "rating": 5          // 评分(1-5)
}
```

- **响应示例**:

```json
{
  "code": 200,
  "message": "评价成功",
  "data": {
    "isDeleted": false,
    "id": "string",
    "content": "string",
    "rating": 5,
    "userId": "string",
    "username": "string",
    "createdAt": "string"
  }
}
```

### 4. 删除商品

- **URL**: `/commodity/delete/{productId}`
- **方法**: DELETE
- **请求参数**: 无
- **响应示例**:

```json
{
  "code": 200,
  "message": "删除成功"
}
```

### 5. 更新商品

- **URL**: `/product/update/{productId}`
- **方法**: PUT
- **请求头**:
  `Authorization: Bearer {token}`
- **请求参数**:
```json
{
  "name": "string",
  "description": "string",
  "price": "number (0-10000)",
  "stock": "number"
}
```
- **错误提示**:
  - 400: "价格必须在0到10000元之间"
  - 401: "用户未登录"
  - 403: "权限不足"

### 4. 删除商品
- **URL**: `/product/delete/{productId}`
- **方法**: DELETE
- **请求头**:
  `Authorization: Bearer {token}`
- **响应示例**:
```json
{
  "code": 200,
  "message": "删除成功",
  "data": {
    "isDeleted": true
  }
}
```
- **错误提示**:
  - 401: "用户未登录"
  - 403: "无权删除该商品"
  - 404: "商品不存在"

## 错误码说明

| 错误码 | 说明 |
| ----- | ---- |
| 200 | 成功 |
| 400 | 请求参数错误 |
| 401 | 未授权或登录失效 |
| 403 | 权限不足 |
| 404 | 资源不存在 |
| 500 | 服务器内部错误 |

## 注意事项

1. 所有需要用户认证的接口，请在请求头中添加 `Authorization: Bearer {token}`
2. 创建、更新和删除操作只能由资源所有者执行
3. 日期格式统一使用ISO 8601标准: `YYYY-MM-DDTHH:mm:ss.sssZ`
