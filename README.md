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

## 说明

- 前端仅使用原生 HTML/CSS/JavaScript，所有图片、图标、字体均为本地资源，不引用任何 CDN。
- 管理后台入口：`/admin/login.html`，演示账号见 `backend/ljm_database.md`。
- 开发约定详见 [AGENTS.md](./AGENTS.md)。
