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

---

## 2026-12-07 13:55:00 新增 AI 支持与后台订单创建接口

### AI 支持助手

- 接口路径：`/api/ai/support`
- HTTP 方法：`POST`
- 请求参数：

  | 参数 | 类型 | 必填 | 说明 |
  | --- | --- | --- | --- |
  | message | String | 是 | 用户问题，1–500 字 |
  | history | Array | 否 | 最近对话，元素仅支持 `{ "role": "user/assistant", "content": "..." }` |

- 请求示例：

  ```json
  {
    "message": "帮我选择一款适合视频剪辑的 MacBook",
    "history": []
  }
  ```

- 成功响应示例：

  ```json
  {
    "code": 0,
    "msg": "AI 回答成功",
    "data": {
      "answer": "建议优先考虑 MacBook Pro 14 英寸，它更适合视频剪辑等专业创作场景。",
      "model": "deepseek-ai/DeepSeek-V4-Flash"
    }
  }
  ```

- 未配置响应示例：HTTP 503，`{ "code": 503, "msg": "AI 助手尚未配置 LLM_API_KEY，请先完成服务端配置", "data": null }`
- 实现说明：服务端读取 `LLM_API_KEY`、`LLM_BASE_URL`、`LLM_MODEL`，调用 OpenAI 兼容 `/chat/completions`；密钥不进入前端，系统提示词注入从 MySQL 实时查询的上架商品。
- 修改时间：2026-12-07 13:55:00

### 后台创建订单

- 接口路径：`/api/admin/orders`
- HTTP 方法：`POST`
- 鉴权：必须携带管理员 Bearer Token。
- 请求参数（JSON 示例）：

  ```json
  {
    "user_id": 2,
    "product_id": 1,
    "quantity": 1,
    "status": "待付款",
    "receiver": "陈曦",
    "phone": "13800000002",
    "address": "辽宁省大连市甘井子区软件园路 8 号"
  }
  ```

- 响应示例：

  ```json
  {
    "code": 0,
    "msg": "订单已创建",
    "data": {
      "id": 12,
      "order_no": "LI178600000000002",
      "amount": 9999
    }
  }
  ```

- 校验规则：用户必须存在；商品必须上架且库存充足；数量为大于 0 的整数；金额由服务端按商品实时价格计算。
- 修改时间：2026-12-07 13:55:00

---

## 2026-12-07 14:05:00 补齐接口请求与响应示例

> 下列写接口均使用 `Content-Type: application/json`；后台接口还需请求头 `Authorization: Bearer <管理员token>`。所有失败响应同样遵循 `{ "code": 非0, "msg": "失败原因", "data": null }`。

### 前台接口补充示例

| 接口与方法 | 请求示例 | 成功响应示例 |
| --- | --- | --- |
| `/api/orders` GET | `GET /api/orders`，携带用户 Token | `{ "code": 0, "msg": "操作成功", "data": [{ "id": 1, "order_no": "LI20261101001", "quantity": 1, "amount": "9999.00", "status": "已完成", "product_name": "iPhone 18 Pro" }] }` |
| `/api/favorites` POST | `{ "product_id": 1 }` | `{ "code": 0, "msg": "已加入收藏", "data": null }` |
| `/api/favorites/:productId` DELETE | `DELETE /api/favorites/1` | `{ "code": 0, "msg": "已取消收藏", "data": null }` |
| `/api/news` GET | `GET /api/news?keyword=iPhone&page=1&pageSize=8` | `{ "code": 0, "msg": "操作成功", "data": { "list": [{ "id": 1, "title": "Apple 发布 iPhone 18 Pro", "views": 12861 }], "total": 1, "page": 1, "pageSize": 8, "totalPages": 1 } }` |

### 后台商品接口补充示例

| 接口与方法 | 请求示例 | 成功响应示例 |
| --- | --- | --- |
| `/api/admin/products/:id` GET | `GET /api/admin/products/1` | `{ "code": 0, "msg": "操作成功", "data": { "id": 1, "name": "iPhone 18 Pro", "category_id": 1, "price": "9999.00", "stock": 120 } }` |
| `/api/admin/products` POST | `{ "name": "iPhone 18", "category_id": 1, "price": 6999, "stock": 100, "status": 1 }` | `{ "code": 0, "msg": "产品已创建", "data": { "id": 15 } }` |
| `/api/admin/products/:id` PUT | `PUT /api/admin/products/15`，Body 同新增 | `{ "code": 0, "msg": "产品已更新", "data": null }` |
| `/api/admin/products/:id` DELETE | `DELETE /api/admin/products/15` | `{ "code": 0, "msg": "产品已删除", "data": null }` |

### 后台订单接口补充示例

| 接口与方法 | 请求示例 | 成功响应示例 |
| --- | --- | --- |
| `/api/admin/orders` GET | `GET /api/admin/orders?keyword=LI&status=已付款&page=1&pageSize=10` | `{ "code": 0, "msg": "操作成功", "data": { "list": [{ "id": 1, "order_no": "LI20261101001", "status": "已付款", "amount": "9999.00" }], "total": 1, "page": 1, "pageSize": 10, "totalPages": 1 } }` |
| `/api/admin/orders/:id` PUT | `PUT /api/admin/orders/1`，`{ "status": "已发货" }` | `{ "code": 0, "msg": "订单状态已更新", "data": null }` |
| `/api/admin/orders/:id` DELETE | `DELETE /api/admin/orders/1` | `{ "code": 0, "msg": "订单已删除", "data": null }` |

### 后台用户接口补充示例

| 接口与方法 | 请求示例 | 成功响应示例 |
| --- | --- | --- |
| `/api/admin/users` GET | `GET /api/admin/users?keyword=ljm_&page=1&pageSize=10` | `{ "code": 0, "msg": "操作成功", "data": { "list": [{ "id": 2, "username": "ljm_chenxi", "nickname": "陈曦", "role": "user" }], "total": 1, "page": 1, "pageSize": 10, "totalPages": 1 } }` |
| `/api/admin/users` POST | `{ "username": "ljm_test02", "password": "123456", "nickname": "测试用户", "phone": "13800001112", "email": "test2@apple-demo.cn", "role": "user" }` | `{ "code": 0, "msg": "用户已创建", "data": { "id": 10 } }` |
| `/api/admin/users/:id` PUT | `PUT /api/admin/users/10`，`{ "nickname": "测试用户甲", "phone": "13800001112", "email": "test2@apple-demo.cn", "role": "user" }` | `{ "code": 0, "msg": "用户已更新", "data": null }` |
| `/api/admin/users/:id` DELETE | `DELETE /api/admin/users/10` | `{ "code": 0, "msg": "用户已删除", "data": null }` |

### 后台评论接口补充示例

| 接口与方法 | 请求示例 | 成功响应示例 |
| --- | --- | --- |
| `/api/admin/comments` GET | `GET /api/admin/comments?keyword=体验&page=1&pageSize=10` | `{ "code": 0, "msg": "操作成功", "data": { "list": [{ "id": 1, "content": "体验很好", "rating": 5, "product_name": "iPhone 18 Pro" }], "total": 1, "page": 1, "pageSize": 10, "totalPages": 1 } }` |
| `/api/admin/comments/:id` DELETE | `DELETE /api/admin/comments/1` | `{ "code": 0, "msg": "评论已删除", "data": null }` |

- 修改时间：2026-12-07 14:05:00

## 后台新增订单数量校验修正

- 接口路径：`/api/admin/orders`
- HTTP 方法：POST
- 请求头：`Authorization: Bearer <管理员Token>`、`Content-Type: application/json`
- 请求参数示例：`{ "user_id": 2, "product_id": 1, "quantity": 0, "receiver": "测试用户", "phone": "13800000000", "address": "测试地址" }`
- 失败响应示例（HTTP 200）：`{ "code": 1, "msg": "订单数量必须为大于 0 的整数", "data": null }`
- 成功请求示例：`{ "user_id": 2, "product_id": 1, "quantity": 1, "status": "待付款", "receiver": "测试用户", "phone": "13800000000", "address": "测试地址" }`
- 成功响应示例：`{ "code": 0, "msg": "订单已创建", "data": { "id": 16, "order_no": "LI178600000000002", "amount": 9999 } }`
- 修改说明：`quantity` 省略时才默认取 1；显式传入 0、负数、小数或非数字均拒绝创建，超过库存同样拒绝。
- 修改时间：2026-12-07 14:00:00

## AI 支持回答长度与超时优化

- 接口路径：`/api/ai/support`
- HTTP 方法：POST
- 请求参数示例：`{ "message": "帮我对比 iPhone 和 iPhone Pro 的选购建议", "history": [] }`
- 成功响应示例：`{ "code": 0, "msg": "AI 回答成功", "data": { "answer": "iPhone 17 适合日常均衡使用；iPhone 18 Pro 适合专业影像与更高性能需求。", "model": "deepseek-ai/DeepSeek-V4-Flash" } }`
- 超时失败示例（HTTP 502）：`{ "code": 502, "msg": "AI 响应超时，请稍后重试", "data": null }`
- 修改说明：系统提示词要求 300 字以内、最多 3 个简短对比要点；`max_tokens` 调整为 500，上游超时由 25 秒调整为 60 秒，降低长回答被提前中断的概率。
- 修改时间：2026-12-07 14:08:06
