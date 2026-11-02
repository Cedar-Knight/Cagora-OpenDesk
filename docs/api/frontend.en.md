# Cagora API Interface Documentation

> Historical interface notes. The [current contract](current.md) supersedes these examples; authentication uses server sessions and cookies.

## Basic Information

- Base URL: `http://localhost:8080`
- Request Header: Content-Type: application/json
- Authentication Method: Bearer Token (Add `Authorization: Bearer {token}` in the request header)

## User Management Interfaces

### 1. User Login

- **URL**: `/user/login`
- **Method**: POST
- **Request Parameters**:

```json
{
  "username": "string", // Username
  "password": "string"  // Password
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Login successful",
  "data": {
    "id": "string",
    "username": "string",
    "token": "string",
    "createdAt": "string"
  }
}
```

### 2. User Registration

- **URL**: `/user/register`
- **Method**: POST
- **Request Parameters**:

```json
{
  "username": "string", // Username
  "password": "string", // Password
  "email": "string",    // Email
  // Other user information fields
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Registration successful",
  "data": {
    "id": "string",
    "username": "string",
    "email": "string",
    "createdAt": "string"
  }
}
```

### 3. Update User Profile

- **URL**: `/user/profile/{userId}`
- **Method**: PUT
- **Request Parameters**:

```json
{
  "username": "string", // Optional, username
  "email": "string",    // Optional, email
  // Other updatable user information fields
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Update successful",
  "data": {
    "id": "string",
    "username": "string",
    "email": "string",
    "updatedAt": "string"
  }
}
```

## Post Management Interfaces

### 1. Get Post List

- **URL**: `/post/browse`
- **Method**: GET
- **Request Parameters**: None
- **Response Example**:

```json
{
  "code": 200,
  "message": "Retrieved successfully",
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

### 2. Publish Post

- **URL**: `/post/publish`
- **Method**: POST
- **Request Parameters**:

```json
{
  "title": "string",   // Post title
  "content": "string"  // Post content
  // Other post-related fields
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Published successfully",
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

### 3. Comment on Post

- **URL**: `/post/{postId}/comment/create`
- **Method**: POST
- **Request Parameters**:

```json
{
  "content": "string"  // Comment content
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Comment successful",
  "data": {
    "id": "string",
    "content": "string",
    "userId": "string",
    "username": "string",
    "createdAt": "string"
  }
}
```

### 4. Delete Post

- **URL**: `/post/delete/{postId}`
- **Method**: DELETE
- **Request Parameters**: None
- **Response Example**:

```json
{
  "code": 200,
  "message": "Deleted successfully"
}
```

## Product Management Interfaces

### 1. Get Product List

- **URL**: `/commodity/browse`
- **Method**: GET
- **Request Parameters**: None
- **Response Example**:

```json
{
  "code": 200,
  "message": "Retrieved successfully",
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

### 2. Create Product

- **URL**: `/commodity/create`
- **Method**: POST
- **Request Parameters**:

```json
{
  "name": "string",        // Product name
  "description": "string", // Product description
  "price": 0,              // Product price
  "image": "string"        // Product image URL
  // Other product-related fields
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Created successfully",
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

### 3. Review Product

- **URL**: `/commodity/{productId}/comment/create`
- **Method**: POST
- **Request Parameters**:

```json
{
  "content": "string",  // Review content
  "rating": 5          // Rating (1-5)
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Review successful",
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

### 4. Delete Product

- **URL**: `/commodity/delete/{productId}`
- **Method**: DELETE
- **Request Parameters**: None
- **Response Example**:

```json
{
  "code": 200,
  "message": "Deleted successfully"
}
```

### 5. Update Product

- **URL**: `/commodity/update/{productId}`
- **Method**: PUT
- **Request Parameters**:

```json
{
  "name": "string",        // Optional, product name
  "description": "string", // Optional, product description
  "price": 0,              // Optional, product price
  "image": "string"        // Optional, product image URL
  // Other updatable product fields
}
```

- **Response Example**:

```json
{
  "code": 200,
  "message": "Update successful",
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

## Error Code Description

| Error Code | Description |
| ----- | ---- |
| 200 | Success |
| 400 | Request parameter error |
| 401 | Unauthorized or login expired |
| 403 | Insufficient permissions |
| 404 | Resource not found |
| 500 | Internal server error |

## Notes

1. For all interfaces requiring user authentication, please add `Authorization: Bearer {token}` in the request header
2. Create, update, and delete operations can only be performed by the resource owner
3. Date format uniformly uses ISO 8601 standard: `YYYY-MM-DDTHH:mm:ss.sssZ`
