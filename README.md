# 校园二手交易平台

- 姓名：李佳明
- 学号：24001010216
- 项目类别：自选
- 技术栈：原生 HTML / CSS / JavaScript + Node.js + Express + MySQL

面向校园场景的闲置物品交易平台，支持闲置发布、商品浏览、站内沟通等能力。

## 目录结构

```
.
├── frontend/           前端（原生 HTML / CSS / JS，禁止第三方库与 CDN）
│   ├── index.html      首页：项目信息与页面导航
│   ├── css/            样式文件（LI_ 前缀）
│   ├── js/             脚本文件（LI_ 前缀）
│   ├── fonts/          iconfont 图标文件
│   └── images/         图片资源
├── backend/            后端（Node.js + Express，RESTful + MVC）
│   ├── app.js          服务入口，托管 frontend 并提供 /api 接口
│   ├── config/         数据库连接配置
│   ├── routes/         路由层
│   ├── controllers/    控制器层
│   ├── models/         数据模型层
│   ├── .env            数据库凭据（不提交仓库）
│   ├── ljm_interface.md  接口记录
│   └── ljm_database.md   数据库记录
├── ljm_prompt.md       开发指令记录
└── AGENTS.md           项目开发规则
```

## 运行方式

1. 进入 backend 目录安装依赖（优先 cnpm，失败时改用 npm）：

   ```bash
   cnpm i
   ```

2. 按 `backend/.env` 中的变量名配置本地数据库连接信息（`DB_HOST`、`DB_USER`、`DB_PASSWORD`、`DB_NAME`）。

3. 启动服务：

   ```bash
   npm start
   ```

4. 浏览器访问 <http://localhost:216>，接口统一以 `/api/` 为前缀。

## 开发约定

详见 [AGENTS.md](./AGENTS.md)。
