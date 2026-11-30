# ljm_interface.md（接口记录）

> 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

> 说明：本文件为追加写入，不覆盖历史记录。统一响应格式：`{ "code": 0, "msg": "提示信息", "data": {...} }`。

## 2026-11-30 14:23:06

### 健康检查

- 接口路径：`/api/LI_health`
- HTTP 方法：`GET`
- 请求参数：无

  示例请求：

  ```
  GET http://localhost:216/api/LI_health
  ```

- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "服务运行正常",
    "data": {
      "project": "校园二手交易平台",
      "port": 216,
      "time": "2026/11/30 14:22:51"
    }
  }
  ```

- 修改时间：2026-11-30 14:23:06

## 2026-11-30 14:33:12

### 健康检查（字段调整）

- 接口路径：`/api/LI_health`
- HTTP 方法：`GET`
- 请求参数：无
- 响应格式：

  ```json
  {
    "code": 0,
    "msg": "服务运行正常",
    "data": {
      "project": "Apple 官网（模仿）",
      "port": 216,
      "time": "2026/11/30 14:33:12"
    }
  }
  ```

- 修改时间：2026-11-30 14:33:12（项目选题调整为模仿 Apple 官网，`data.project` 字段同步更新）

## 2026-11-30 15:05:00 前台业务接口

> 鉴权方式：登录成功后返回 `token`，受保护接口需在请求头携带 `Authorization: Bearer <token>`。未携带或失效时返回 HTTP 401。

### 分类列表

- 接口路径：`/api/categories`
- HTTP 方法：`GET`
- 请求参数：无
- 响应示例：

  ```json
  { "code": 0, "msg": "操作成功", "data": [ { "id": 1, "name": "iPhone", "slug": "iphone", "image": "images/LI_iphone_17_pro.png", "product_count": 3 } ] }
  ```

### 首页推荐产品

- 接口路径：`/api/products/featured`
- HTTP 方法：`GET`
- 请求参数：无（固定返回 6 条推荐）
- 响应示例：

  ```json
  { "code": 0, "msg": "操作成功", "data": [ { "id": 1, "name": "iPhone 17 Pro", "price": "8999.00", "image": "images/LI_iphone_17_pro.png", "category_name": "iPhone" } ] }
  ```

### 产品列表 / 搜索

- 接口路径：`/api/products`
- HTTP 方法：`GET`
- 请求参数：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | page | Number | 否 | 页码，默认 1 |
  | pageSize | Number | 否 | 每页条数，默认 8，最大 50 |
  | categoryId | Number | 否 | 分类 ID |
  | categorySlug | String | 否 | 分类标识，如 `iphone` |
  | keyword | String | 否 | 搜索关键字（名称 / 副标题 / 标签） |
  | sort | String | 否 | `newest`（默认）/ `sales` / `price_asc` / `price_desc` / `rating` |

  示例：`GET /api/products?categorySlug=iphone&keyword=Pro&page=1&pageSize=8`
- 响应示例：

  ```json
  {
    "code": 0,
    "msg": "操作成功",
    "data": {
      "list": [
        { "id": 1, "name": "iPhone 17 Pro", "subtitle": "钛金属机身，A19 Pro 芯片，专业级三摄系统", "price": "8999.00", "original_price": "9499.00", "image": "images/LI_iphone_17_pro.png", "category_name": "iPhone", "rating": "4.9", "sales": 3680, "stock": 120 }
      ],
      "total": 3,
      "page": 1,
      "pageSize": 8,
      "totalPages": 1
    }
  }
  ```

### 产品详情（三级页面按 URL id 加载）

- 接口路径：`/api/products/:id`
- HTTP 方法：`GET`
- 请求参数：路径参数 `id`，示例 `GET /api/products/1`
- 响应示例：

  ```json
  {
    "code": 0,
    "msg": "操作成功",
    "data": {
      "product": { "id": 1, "name": "iPhone 17 Pro", "price": "8999.00", "description": "iPhone 17 Pro 采用航空级钛金属边框……", "specs": "{\"屏幕\":\"6.3 英寸 Super Retina XDR 显示屏\"}", "gallery": "[\"images/LI_iphone_17_pro.png\"]" },
      "comments": [ { "id": 1, "content": "钛金属手感确实轻……", "rating": 5, "likes": 28, "nickname": "陈曦" } ],
      "related": [ { "id": 2, "name": "iPhone 17" } ]
    }
  }
  ```

### 注册

- 接口路径：`/api/auth/register`
- HTTP 方法：`POST`
- 请求参数（JSON）：`{ "username": "ljm_test01", "password": "123456", "nickname": "测试用户", "phone": "13800001111", "email": "test@apple-demo.cn" }`
- 响应示例：

  ```json
  { "code": 0, "msg": "注册成功", "data": { "token": "eyJhbGciOiJIUzI1NiIs...", "user": { "id": 10, "username": "ljm_test01", "nickname": "测试用户", "role": "user" } } }
  ```

### 登录

- 接口路径：`/api/auth/login`
- HTTP 方法：`POST`
- 请求参数（JSON）：`{ "username": "ljm_chenxi", "password": "123456" }`
- 响应示例：

  ```json
  { "code": 0, "msg": "登录成功", "data": { "token": "eyJhbGciOiJIUzI1NiIs...", "user": { "id": 2, "username": "ljm_chenxi", "nickname": "陈曦", "role": "user" } } }
  ```

### 个人资料

- 接口路径：`/api/auth/profile`
- HTTP 方法：`GET`（获取）/ `PUT`（修改）
- 请求参数：PUT 需携带 `{ "nickname": "陈曦", "phone": "13800000002", "email": "chenxi@apple-demo.cn" }`
- 响应示例：

  ```json
  { "code": 0, "msg": "资料已更新", "data": { "id": 2, "username": "ljm_chenxi", "nickname": "陈曦", "phone": "13800000002", "email": "chenxi@apple-demo.cn", "avatar": "images/LI_avatar.png", "role": "user" } }
  ```

### 发布评论

- 接口路径：`/api/comments`
- HTTP 方法：`POST`（需登录）
- 请求参数（JSON）：`{ "product_id": 1, "content": "体验很好", "rating": 5 }`
- 响应示例：

  ```json
  { "code": 0, "msg": "评论发布成功", "data": [ { "id": 13, "content": "体验很好", "rating": 5, "likes": 0, "nickname": "陈曦" } ] }
  ```

### 评论点赞

- 接口路径：`/api/comments/:id/like`
- HTTP 方法：`POST`
- 请求参数：路径参数 `id`，示例 `POST /api/comments/1/like`
- 响应示例：`{ "code": 0, "msg": "点赞成功", "data": null }`

### 收藏

- 接口路径：`/api/favorites`
- HTTP 方法：`GET`（我的收藏）/ `POST`（添加收藏，参数 `{ "product_id": 1 }`）
- 接口路径：`/api/favorites/:productId`，HTTP 方法：`DELETE`（取消收藏）
- 均需登录。
- 响应示例（列表）：

  ```json
  { "code": 0, "msg": "操作成功", "data": [ { "favorite_id": 1, "id": 1, "name": "iPhone 17 Pro", "price": "8999.00", "image": "images/LI_iphone_17_pro.png" } ] }
  ```

### 订单

- 接口路径：`/api/orders`
- HTTP 方法：`GET`（我的订单）/ `POST`（创建订单）
- POST 请求参数：`{ "product_id": 1, "quantity": 1, "receiver": "陈曦", "phone": "13800000002", "address": "辽宁省大连市甘井子区软件园路 8 号" }`
- 响应示例：`{ "code": 0, "msg": "下单成功", "data": { "id": 12, "order_no": "LI1764480000002" } }`

### 新闻列表 / 详情

- 列表：`GET /api/news?page=1&pageSize=8&keyword=iPhone`，返回结构与产品列表一致（含 `cover`、`views`）。
- 详情：`GET /api/news/:id`，示例响应：

  ```json
  { "code": 0, "msg": "操作成功", "data": { "id": 1, "title": "Apple 发布 iPhone 17 Pro：钛金属机身与 A19 Pro 芯片", "category": "产品", "summary": "全新三摄系统与四棱镜长焦，让专业级影像随手可得。", "content": "Apple 今日发布……", "views": 12861 } }
  ```

### 零售店列表

- 接口路径：`/api/stores`
- HTTP 方法：`GET`
- 请求参数：`keyword`（可选，按门店名 / 城市 / 地址搜索）
- 响应示例：`{ "code": 0, "msg": "操作成功", "data": [ { "id": 1, "name": "Apple 三里屯", "city": "北京", "address": "北京市朝阳区三里屯路 19 号院", "hours": "10:00 - 22:00" } ] }`

## 2026-11-30 15:05:00 后台管理接口

> 除 `/api/admin/login` 外，所有后台接口均需管理员 token，未登录返回 HTTP 401，非管理员返回 HTTP 403。

### 管理员登录

- 接口路径：`/api/admin/login`
- HTTP 方法：`POST`
- 请求参数：`{ "username": "ljm_admin", "password": "admin123" }`
- 响应示例：`{ "code": 0, "msg": "登录成功", "data": { "token": "eyJ...", "user": { "id": 1, "nickname": "李佳明", "role": "admin" } } }`

### 仪表盘

- 接口路径：`/api/admin/dashboard`
- HTTP 方法：`GET`
- 响应示例：

  ```json
  {
    "code": 0,
    "msg": "操作成功",
    "data": {
      "overview": { "userTotal": 9, "productTotal": 14, "orderTotal": 11, "newsTotal": 8, "commentTotal": 12, "salesAmount": "84189.00" },
      "categorySales": [ { "category": "iPhone", "orderCount": 5, "amount": "36795.00" } ],
      "recentOrders": [ { "order_no": "LI20261124011", "amount": "3199.00", "status": "已付款", "nickname": "陈曦", "product_name": "Apple Watch Series 11" } ],
      "orderTrend": [ { "day": "11-03", "count": 1, "amount": "3199.00" } ]
    }
  }
  ```

### 产品管理（增删改查）

| 接口路径 | 方法 | 参数 | 说明 |
| --- | --- | --- | --- |
| `/api/admin/products` | GET | `page`、`pageSize`、`keyword`、`categoryId`、`status`（0/1） | 列表 + 搜索 + 分页 |
| `/api/admin/products/:id` | GET | 路径 `id` | 单条详情 |
| `/api/admin/products` | POST | JSON：`name`、`category_id`、`price`、`subtitle`、`image`、`description`、`specs`、`tags`、`stock`、`rating`、`sales`、`is_featured`、`status` | 新增 |
| `/api/admin/products/:id` | PUT | 同 POST | 修改 |
| `/api/admin/products/:id` | DELETE | 路径 `id` | 删除 |

响应示例（列表）：

```json
{ "code": 0, "msg": "操作成功", "data": { "list": [ { "id": 1, "name": "iPhone 17 Pro", "price": "8999.00", "stock": 120, "status": 1 } ], "total": 14, "page": 1, "pageSize": 8, "totalPages": 2 } }
```

### 订单管理

| 接口路径 | 方法 | 参数 | 说明 |
| --- | --- | --- | --- |
| `/api/admin/orders` | GET | `page`、`pageSize`、`keyword`、`status` | 列表 + 搜索 + 分页 |
| `/api/admin/orders/:id` | PUT | JSON：`{ "status": "已发货" }` | 修改状态（待付款/已付款/已发货/已完成/已取消） |
| `/api/admin/orders/:id` | DELETE | 路径 `id` | 删除 |

响应示例：`{ "code": 0, "msg": "订单状态已更新", "data": null }`

### 用户管理

| 接口路径 | 方法 | 参数 | 说明 |
| --- | --- | --- | --- |
| `/api/admin/users` | GET | `page`、`pageSize`、`keyword` | 列表 + 搜索 + 分页 |
| `/api/admin/users` | POST | JSON：`username`、`password`、`nickname`、`phone`、`email` | 新增 |
| `/api/admin/users/:id` | PUT | JSON：`nickname`、`phone`、`email`、`role` | 修改 |
| `/api/admin/users/:id` | DELETE | 路径 `id` | 删除（不可删除当前登录账号） |

### 评论管理

| 接口路径 | 方法 | 参数 | 说明 |
| --- | --- | --- | --- |
| `/api/admin/comments` | GET | `page`、`pageSize`、`keyword` | 列表 + 搜索 + 分页 |
| `/api/admin/comments/:id` | DELETE | 路径 `id` | 删除评论 |

- 修改时间：2026-11-30 15:05:00

## 2026-11-30 15:20:00 产品列表接口增强

### 产品列表新增价格区间筛选

- 接口路径：`/api/products`
- HTTP 方法：`GET`
- 请求参数（在原参数基础上新增）：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | minPrice | Number | 否 | 价格下限（含），如 `5000` |
  | maxPrice | Number | 否 | 价格上限（含），如 `9000` |

  示例：`GET /api/products?categorySlug=iphone&minPrice=5000&maxPrice=9000&sort=price_asc&page=1&pageSize=8`
- 响应示例（结构不变，list 只包含价格区间内的商品）：

  ```json
  {
    "code": 0,
    "msg": "操作成功",
    "data": {
      "list": [
        { "id": 1, "name": "iPhone 17 Pro", "price": "8999.00", "category_name": "iPhone", "rating": "4.9", "sales": 3680 }
      ],
      "total": 1,
      "page": 1,
      "pageSize": 8,
      "totalPages": 1
    }
  }
  ```
- 修改时间：2026-11-30 15:20:00
