# 项目：Apple 官网（模仿）

- 姓名：李佳明
- 学号：24001010216
- 项目类别：模仿（Apple 中国官网 PC 端）
- 技术栈：原生 HTML / CSS / JavaScript + Node.js + Express + MySQL
- 后台方向：路径 A（真实后端 + 真实数据库，提供接口文档与数据库文档）

## 目录结构

```
.
├── frontend/                前端（原生 HTML / CSS / JS，禁止第三方库与 CDN）
│   ├── index.html           首页（一级页面）
│   ├── css/                 样式文件（LI_ 前缀）
│   ├── js/                  脚本文件（LI_ 前缀）
│   ├── fonts/               iconfont 字体文件
│   └── images/              本地图片与图标资源
├── backend/                 后端（Node.js + Express，RESTful + MVC）
│   ├── app.js               服务入口，托管 frontend 并提供 /api 接口
│   ├── config/              数据库连接配置
│   ├── routes/              路由层
│   ├── controllers/         控制器层
│   ├── models/              数据模型层
│   ├── .env                 数据库凭据（不提交仓库）
│   ├── ljm_interface.md     接口文档
│   └── ljm_database.md      数据库文档（含建表与测试数据 SQL）
├── ljm_prompt.md            开发提示词记录
├── README.md                项目说明
└── AGENTS.md                项目开发规则
```

## 本地运行步骤

1. 安装后端依赖（优先 cnpm，失败时使用 npm）：

   ```bash
   cd backend
   cnpm i
   ```

2. 在 `backend/.env` 中配置数据库连接（变量名：`DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`、`PORT`）。

3. 初始化数据库：按 `backend/ljm_database.md` 中的 SQL 顺序执行即可完整重建数据库与测试数据。

4. 启动服务：

   ```bash
   npm start
   ```

5. 浏览器访问 <http://localhost:216>，所有接口以 `/api/` 为前缀。

## 演示账号

- 管理员（后台）：`ljm_admin` / `admin123` —— 登录后进入管理后台 `/admin/index.html`
- 前台用户：`ljm_chenxi` / `123456`（前台测试账号统一密码为 `123456`）

## 功能概览

- 前台页面（≥8）：首页、产品列表、产品详情、登录、注册、我的账户、新闻室、新闻详情、技术支持、零售店、以旧换新；首页底部 sitemap 收录全部页面入口。
- 后台管理：仪表盘（统计卡片 + Canvas 柱状/折线图 + 最近订单）、商品 / 订单 / 用户 / 评论的增删改查，含关键字搜索、状态筛选与分页；未登录访问后台任意页面均自动跳转登录页。
- 接口：统一前缀 `/api`，统一响应格式 `{ "code": 0, "msg": "...", "data": {...} }`，详见 `backend/ljm_interface.md`；数据库一键重建见 `backend/ljm_database.md`。
- 动画与交互：首页 Canvas 背景、推荐位轮播、滚动显现（reveal）、后台卡片与模态框 `LI_rise` 动画等。

## 说明

- 前端仅使用原生 HTML/CSS/JavaScript，所有图片、图标、字体均为本地资源，不引用任何 CDN。
- 管理后台入口：`/admin/login.html`，演示账号见 `backend/ljm_database.md`。
- 开发约定详见 [AGENTS.md](./AGENTS.md)。
