# Cagora 模型车网站 API 接口文档

> 历史接口说明。以 [当前接口契约](current.md) 为准；认证已改为服务器会话与 cookie。

## 基础信息

- 基础URL: `http://localhost:8080`
- 请求头: Content-Type: application/json
- 认证方式: Bearer Token (在请求头中添加 `Authorization: Bearer {token}`)

## 通用响应格式

所有API接口返回统一的JSON格式：

```json
{
  "code": 200,       // 响应码，200表示成功
  "message": "success", // 响应信息
  "data": {}      // 返回的主要数据
}
```

## 用户管理接口

### 1. 用户登录

- **URL**: `/user/login`
- **方法**: POST
- **描述**: 用户登录接口

**请求参数**:

```json
{
  "username": "string", 
  "password": "string"
}
```

**成功响应**:

```json
{
  "code": 200,
  "message": "登录成功",
  "data": {
    "id": "string",
    "username": "string",
    "token": "string",
    "enrollment_date": "string"
  }
}
```

### 2. 用户注册

- **URL**: `/user/register`
- **方法**: POST
- **描述**: 用户注册接口

**请求参数**:

```json
{
  "username": "string",
  "password": "string",
  "email": "string"
}
```

**成功响应**:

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
- **描述**: 更新用户个人资料

**请求参数**:

```json
{
  "username": "string",
  "email": "string"
}
```

**成功响应**:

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
- **描述**: 获取帖子列表

**请求参数**: 无

**成功响应**:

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
- **描述**: 发布新帖子

**请求参数**:

```json
{
  "title": "string",
  "content": "string"
}
```

**成功响应**:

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
- **描述**: 在帖子下发表评论

**请求参数**:

```json
{
  "content": "string"
}
```

**成功响应**:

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
- **描述**: 删除已发布的帖子

**请求参数**: 无

**成功响应**:

```json
{
  "code": 200,
  "message": "删除成功"
}
```

## 商品管理接口

### 1. 获取商品列表

- **URL**: `/commodity/browse`
- **方法**: GET
- **描述**: 获取商品列表

**请求参数**: 无

**成功响应**:

```json
{
  "code": 200,
  "message": "获取成功",
  "data": [
    {
      "id": "string",
      "name": "string",
      "description": "string",
      "price": 0,
      "userId": "string",
      "username": "string",
      "reviews": [],
      "createdAt": "string"
    }
  ]
}
```

### 2. 创建商品

- **URL**: `/commodity/create`
- **方法**: POST
- **描述**: 发布新商品

**请求参数**:

```json
{
  "name": "string",
  "description": "string",
  "price": 0,
  "image": "string"
}
```

**成功响应**:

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
- **描述**: 在商品下发表评价

**请求参数**:

```json
{
  "content": "string",
  "rating": 5
}
```

**成功响应**:

```json
{
  "code": 200,
  "message": "评价成功",
  "data": {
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
- **描述**: 删除已发布的商品

**请求参数**: 无

**成功响应**:

```json
{
  "code": 200,
  "message": "删除成功"
}
```

### 5. 更新商品

- **URL**: `/commodity/update/{productId}`
- **方法**: PUT
- **描述**: 更新商品信息

**请求参数**:

```json
{
  "name": "string",
  "description": "string",
  "price": 0,
  "image": "string"
}
```

**成功响应**:

```json
{
  "code": 200,
  "message": "更新成功",
  "data": {
    "id": "string",
    "name": "string",
    "description": "string",
    "price": 0,
    "image": "string",
    "userId": "string",
    "username": "string",
    "updatedAt": "string"
  }
}
```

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
