# ljm_database.md（数据库文档）

> 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash

> 说明：本文件按执行顺序追加记录 SQL，仅凭本文件即可在新机器上完整重建数据库与测试数据。数据库名：`LI_apple_web`；字符集：`utf8mb4`。

## 2026-11-30 14:34:55 初始化数据库与数据表

### 1. 建库与建表

```sql
CREATE DATABASE IF NOT EXISTS LI_apple_web DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE LI_apple_web;

DROP TABLE IF EXISTS LI_favorite;
DROP TABLE IF EXISTS LI_comment;
DROP TABLE IF EXISTS LI_order;
DROP TABLE IF EXISTS LI_product;
DROP TABLE IF EXISTS LI_category;
DROP TABLE IF EXISTS LI_news;
DROP TABLE IF EXISTS LI_store;
DROP TABLE IF EXISTS LI_user;

-- 用户表
CREATE TABLE LI_user (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '用户ID',
  username VARCHAR(50) NOT NULL COMMENT '登录账号',
  password VARCHAR(100) NOT NULL COMMENT '密码（bcrypt 哈希）',
  nickname VARCHAR(50) NOT NULL COMMENT '昵称',
  phone VARCHAR(20) DEFAULT NULL COMMENT '手机号',
  email VARCHAR(100) DEFAULT NULL COMMENT '邮箱',
  avatar VARCHAR(255) DEFAULT NULL COMMENT '头像地址',
  role ENUM('user','admin') NOT NULL DEFAULT 'user' COMMENT '角色',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '注册时间',
  UNIQUE KEY LI_uk_user_username (username)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户表';

-- 分类表
CREATE TABLE LI_category (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '分类ID',
  name VARCHAR(50) NOT NULL COMMENT '分类名称',
  slug VARCHAR(50) NOT NULL COMMENT '分类标识',
  image VARCHAR(255) DEFAULT NULL COMMENT '分类图片',
  sort_order INT NOT NULL DEFAULT 0 COMMENT '排序值',
  UNIQUE KEY LI_uk_category_slug (slug)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='产品分类表';

-- 产品表
CREATE TABLE LI_product (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '产品ID',
  category_id INT UNSIGNED NOT NULL COMMENT '分类ID',
  name VARCHAR(100) NOT NULL COMMENT '产品名称',
  subtitle VARCHAR(200) DEFAULT NULL COMMENT '产品副标题',
  price DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '售价',
  original_price DECIMAL(10,2) DEFAULT NULL COMMENT '原价',
  image VARCHAR(255) DEFAULT NULL COMMENT '主图',
  gallery TEXT COMMENT '图集（JSON 数组）',
  description TEXT COMMENT '产品描述',
  specs TEXT COMMENT '规格参数（JSON）',
  tags VARCHAR(120) DEFAULT NULL COMMENT '标签，逗号分隔',
  stock INT NOT NULL DEFAULT 0 COMMENT '库存',
  rating DECIMAL(2,1) NOT NULL DEFAULT 5.0 COMMENT '评分',
  sales INT NOT NULL DEFAULT 0 COMMENT '销量',
  is_featured TINYINT(1) NOT NULL DEFAULT 0 COMMENT '是否首页推荐',
  status TINYINT(1) NOT NULL DEFAULT 1 COMMENT '状态：1上架 0下架',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间',
  KEY LI_idx_product_category (category_id),
  CONSTRAINT LI_fk_product_category FOREIGN KEY (category_id) REFERENCES LI_category (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='产品表';

-- 评论表
CREATE TABLE LI_comment (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '评论ID',
  product_id INT UNSIGNED NOT NULL COMMENT '产品ID',
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  content VARCHAR(500) NOT NULL COMMENT '评论内容',
  rating TINYINT NOT NULL DEFAULT 5 COMMENT '评分 1-5',
  likes INT NOT NULL DEFAULT 0 COMMENT '点赞数',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '评论时间',
  KEY LI_idx_comment_product (product_id),
  KEY LI_idx_comment_user (user_id),
  CONSTRAINT LI_fk_comment_product FOREIGN KEY (product_id) REFERENCES LI_product (id) ON DELETE CASCADE,
  CONSTRAINT LI_fk_comment_user FOREIGN KEY (user_id) REFERENCES LI_user (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='产品评论表';

-- 收藏表
CREATE TABLE LI_favorite (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '收藏ID',
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  product_id INT UNSIGNED NOT NULL COMMENT '产品ID',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '收藏时间',
  UNIQUE KEY LI_uk_favorite (user_id, product_id),
  CONSTRAINT LI_fk_favorite_user FOREIGN KEY (user_id) REFERENCES LI_user (id) ON DELETE CASCADE,
  CONSTRAINT LI_fk_favorite_product FOREIGN KEY (product_id) REFERENCES LI_product (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='用户收藏表';

-- 订单表
CREATE TABLE LI_order (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '订单ID',
  order_no VARCHAR(32) NOT NULL COMMENT '订单号',
  user_id INT UNSIGNED NOT NULL COMMENT '用户ID',
  product_id INT UNSIGNED NOT NULL COMMENT '产品ID',
  quantity INT NOT NULL DEFAULT 1 COMMENT '数量',
  amount DECIMAL(10,2) NOT NULL DEFAULT 0 COMMENT '订单金额',
  status ENUM('待付款','已付款','已发货','已完成','已取消') NOT NULL DEFAULT '待付款' COMMENT '订单状态',
  receiver VARCHAR(50) NOT NULL COMMENT '收货人',
  phone VARCHAR(20) NOT NULL COMMENT '联系电话',
  address VARCHAR(255) NOT NULL COMMENT '收货地址',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '下单时间',
  UNIQUE KEY LI_uk_order_no (order_no),
  KEY LI_idx_order_user (user_id),
  CONSTRAINT LI_fk_order_user FOREIGN KEY (user_id) REFERENCES LI_user (id),
  CONSTRAINT LI_fk_order_product FOREIGN KEY (product_id) REFERENCES LI_product (id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='订单表';

-- 新闻表
CREATE TABLE LI_news (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '新闻ID',
  title VARCHAR(150) NOT NULL COMMENT '标题',
  category VARCHAR(50) NOT NULL COMMENT '栏目',
  summary VARCHAR(255) DEFAULT NULL COMMENT '摘要',
  cover VARCHAR(255) DEFAULT NULL COMMENT '封面图',
  content TEXT COMMENT '正文',
  author VARCHAR(50) DEFAULT NULL COMMENT '作者',
  views INT NOT NULL DEFAULT 0 COMMENT '阅读量',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '发布时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='新闻表';

-- 零售店表
CREATE TABLE LI_store (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY COMMENT '门店ID',
  name VARCHAR(100) NOT NULL COMMENT '门店名称',
  city VARCHAR(50) NOT NULL COMMENT '城市',
  address VARCHAR(200) NOT NULL COMMENT '门店地址',
  phone VARCHAR(30) DEFAULT NULL COMMENT '联系电话',
  hours VARCHAR(100) DEFAULT NULL COMMENT '营业时间',
  image VARCHAR(255) DEFAULT NULL COMMENT '门店图片',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP COMMENT '创建时间'
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COMMENT='Apple Store 零售店表';
```

### 2. 测试数据（分类、用户、产品）

> 演示账号：管理后台 `ljm_admin / admin123`；前台用户统一密码 `123456`（如 `ljm_chenxi`）。

```sql
INSERT INTO LI_category (id, name, slug, image, sort_order) VALUES
(1, 'iPhone', 'iphone', 'images/LI_iphone_17_pro.png', 1),
(2, 'Mac', 'mac', 'images/LI_macbook_pro.png', 2),
(3, 'iPad', 'ipad', 'images/LI_ipad_pro.png', 3),
(4, 'Apple Watch', 'watch', 'images/LI_watch_s11.png', 4),
(5, 'AirPods', 'airpods', 'images/LI_airpods_pro3.png', 5),
(6, '配件', 'accessories', 'images/LI_magsafe.png', 6),
(7, 'Vision', 'vision', 'images/LI_vision_pro.png', 7);

INSERT INTO LI_user (id, username, password, nickname, phone, email, avatar, role, created_at) VALUES
(1, 'ljm_admin', '$2b$10$MICTWdHKcoMnhWcf5oMGfuK1Z8LFLfhebacff2/YOc.u95kD5dfKm', '李佳明', '13800000001', 'ljm_admin@apple-demo.cn', 'images/LI_avatar.png', 'admin', '2026-09-01 09:00:00'),
(2, 'ljm_chenxi', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '陈曦', '13800000002', 'chenxi@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-09-03 10:12:00'),
(3, 'ljm_wangyu', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '王宇', '13800000003', 'wangyu@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-09-08 11:30:00'),
(4, 'ljm_liuyang', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '刘洋', '13800000004', 'liuyang@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-09-15 14:05:00'),
(5, 'ljm_zhaomin', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '赵敏', '13800000005', 'zhaomin@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-09-21 16:40:00'),
(6, 'ljm_sunhao', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '孙浩', '13800000006', 'sunhao@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-10-02 09:28:00'),
(7, 'ljm_zhoujie', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '周杰', '13800000007', 'zhoujie@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-10-11 20:15:00'),
(8, 'ljm_zhangqian', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '张倩', '13800000008', 'zhangqian@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-10-19 13:47:00'),
(9, 'ljm_luyao', '$2b$10$br5JrodmLvfkSJSkCAoINehKvOmJv15ks5Xs.Sn2y4yzMBkuK2L/K', '陆遥', '13800000009', 'luyao@apple-demo.cn', 'images/LI_avatar.png', 'user', '2026-11-01 08:55:00');

INSERT INTO LI_product (id, category_id, name, subtitle, price, original_price, image, gallery, description, specs, tags, stock, rating, sales, is_featured, status, created_at) VALUES
(1, 1, 'iPhone 17 Pro', '钛金属机身，A19 Pro 芯片，专业级三摄系统', 8999.00, 9499.00, 'images/LI_iphone_17_pro.png', '["images/LI_iphone_17_pro.png"]', 'iPhone 17 Pro 采用航空级钛金属边框，搭载 A19 Pro 芯片，配合全新的三摄系统与四棱镜长焦镜头，在弱光环境下也能拍出细节丰富的照片。全天候电池续航与 USB-C 高速传输，让创作和办公都更加从容。', '{"屏幕":"6.3 英寸 Super Retina XDR 显示屏","芯片":"A19 Pro 仿生芯片","摄像头":"4800 万像素三摄系统","续航":"最长 33 小时视频播放","机身":"钛金属边框"}', '热销,新品', 120, 4.9, 3680, 1, 1, '2026-09-12 10:00:00'),
(2, 1, 'iPhone 17', '轻盈多彩，A19 芯片带来全天顺畅体验', 5999.00, 6499.00, 'images/LI_iphone_17.png', '["images/LI_iphone_17.png"]', 'iPhone 17 以轻盈的铝合金机身与五款清新配色登场，A19 芯片带来出色的能效表现，4800 万像素双摄系统支持 2 倍光学品质变焦，日常拍摄轻松出片。', '{"屏幕":"6.1 英寸 Super Retina XDR 显示屏","芯片":"A19 仿生芯片","摄像头":"4800 万像素双摄系统","续航":"最长 27 小时视频播放","机身":"铝合金边框"}', '热销', 200, 4.8, 5120, 1, 1, '2026-09-12 10:10:00'),
(3, 1, 'iPhone Air', '史上最薄的 iPhone，薄至 5.6 毫米', 7999.00, 8299.00, 'images/LI_iphone_air.png', '["images/LI_iphone_air.png"]', 'iPhone Air 用极致轻薄的机身重新定义手感，钛金属中框兼顾强度与重量，A19 Pro 芯片与全天候续航让轻薄不再意味着妥协。', '{"屏幕":"6.5 英寸 Super Retina XDR 显示屏","芯片":"A19 Pro 仿生芯片","厚度":"5.6 毫米","续航":"最长 27 小时视频播放","机身":"钛金属中框"}', '新品,轻薄', 90, 4.7, 1260, 1, 1, '2026-09-19 10:20:00'),
(4, 2, 'MacBook Pro 14 英寸', 'M5 Pro 芯片，为专业创作而生', 14999.00, 15999.00, 'images/LI_macbook_pro.png', '["images/LI_macbook_pro.png"]', '14 英寸 MacBook Pro 搭载 M5 Pro 芯片，配备 Liquid 视网膜 XDR 显示屏，最高 22 小时电池续航，视频剪辑、3D 渲染与代码编译都能轻松应对。', '{"芯片":"Apple M5 Pro","屏幕":"14.2 英寸 Liquid 视网膜 XDR","内存":"24GB 统一内存","存储":"512GB 固态硬盘","续航":"最长 22 小时"}', '专业,高性能', 60, 4.9, 890, 1, 1, '2026-10-20 10:00:00'),
(5, 2, 'MacBook Air 13 英寸', 'M5 芯片，轻至 1.24 千克', 7999.00, 8499.00, 'images/LI_macbook_air.png', '["images/LI_macbook_air.png"]', '13 英寸 MacBook Air 采用无风扇设计，运行时安静无声；M5 芯片带来强劲性能与能效，1.24 千克的机身可轻松放进背包，随时随地开始工作。', '{"芯片":"Apple M5","屏幕":"13.6 英寸 Liquid 视网膜","内存":"16GB 统一内存","存储":"256GB 固态硬盘","续航":"最长 18 小时"}', '轻薄,学生推荐', 150, 4.8, 2130, 1, 1, '2026-10-20 10:15:00'),
(6, 2, 'iMac 24 英寸', '七色缤纷，一体式桌面电脑', 9999.00, 10499.00, 'images/LI_imac.png', '["images/LI_imac.png"]', '24 英寸 iMac 以 11.5 毫米纤薄机身与七种鲜明配色点亮桌面，4.5K 视网膜显示屏搭配 M5 芯片，一体式设计只需一根电源线即可开始使用。', '{"芯片":"Apple M5","屏幕":"24 英寸 4.5K 视网膜显示屏","内存":"16GB 统一内存","存储":"256GB 固态硬盘","配色":"蓝、绿、粉、银、黄、橙、紫"}', '一体机,多彩', 40, 4.7, 320, 0, 1, '2026-10-21 10:30:00'),
(7, 3, 'iPad Pro 13 英寸', 'M5 芯片与超精视网膜 XDR 显示屏', 10999.00, 11499.00, 'images/LI_ipad_pro.png', '["images/LI_ipad_pro.png"]', '13 英寸 iPad Pro 搭载 M5 芯片，超精视网膜 XDR 显示屏支持 120Hz 自适应刷新率，配合 Apple Pencil Pro 与妙控键盘，绘画、剪辑与办公一机搞定。', '{"芯片":"Apple M5","屏幕":"13 英寸超精视网膜 XDR","存储":"256GB","厚度":"5.1 毫米","配件":"支持 Apple Pencil Pro"}', '创作,高性能', 75, 4.9, 760, 1, 1, '2026-10-28 10:00:00'),
(8, 3, 'iPad Air 11 英寸', 'M4 芯片，轻巧全能', 4799.00, 4999.00, 'images/LI_ipad_air.png', '["images/LI_ipad_air.png"]', '11 英寸 iPad Air 搭载 M4 芯片，460 克的机身便于随身携带，支持 Apple Pencil Pro 与妙控键盘，学习、追剧与轻办公都十分顺手。', '{"芯片":"Apple M4","屏幕":"11 英寸 Liquid 视网膜","存储":"128GB","重量":"460 克","配件":"支持 Apple Pencil Pro"}', '轻薄,学生推荐', 180, 4.8, 1980, 1, 1, '2026-10-28 10:20:00'),
(9, 4, 'Apple Watch Series 11', '健康监测再升级', 3199.00, 3499.00, 'images/LI_watch_s11.png', '["images/LI_watch_s11.png"]', 'Apple Watch Series 11 带来更精准的心率与睡眠监测，新增血压趋势提醒与睡眠呼吸暂停通知，全天候视网膜显示屏在阳光下依然清晰可见。', '{"表壳":"42 毫米 / 46 毫米铝金属","芯片":"S11 SiP","健康":"心率、血氧、睡眠、血压趋势","续航":"最长 24 小时","防水":"50 米防水"}', '健康,热销', 220, 4.8, 2450, 1, 1, '2026-09-19 10:30:00'),
(10, 4, 'Apple Watch Ultra 3', '为极限运动打造', 6499.00, 6999.00, 'images/LI_watch_ultra3.png', '["images/LI_watch_ultra3.png"]', 'Apple Watch Ultra 3 采用 49 毫米钛金属表壳与蓝宝石玻璃表镜，支持双频 GPS 与 100 米防水，最长 42 小时电池续航，陪你完成潜水、越野与长途徒步。', '{"表壳":"49 毫米钛金属","芯片":"S11 SiP","定位":"双频 GPS","续航":"最长 42 小时","防水":"100 米防水"}', '户外,专业', 55, 4.9, 430, 0, 1, '2026-09-19 10:40:00'),
(11, 5, 'AirPods Pro 3', '主动降噪，入耳即静', 1899.00, 1999.00, 'images/LI_airpods_pro3.png', '["images/LI_airpods_pro3.png"]', 'AirPods Pro 3 采用全新声学架构，主动降噪能力进一步提升，支持自适应通透模式与个性化空间音频，配合心率检测功能，运动时也能了解身体状态。', '{"芯片":"H3","降噪":"主动降噪 / 自适应通透","续航":"单次 6 小时，配合充电盒 30 小时","防护":"IP57 防尘防水","充电":"USB-C / MagSafe"}', '降噪,热销', 300, 4.8, 6320, 1, 1, '2026-09-12 11:00:00'),
(12, 5, 'AirPods Max', '头戴式高保真音质', 3999.00, 4299.00, 'images/LI_airpods_max.png', '["images/LI_airpods_max.png"]', 'AirPods Max 采用透气织物穹网与不锈钢框架，40 毫米动圈驱动单元带来细腻的高保真音质，主动降噪与空间音频让沉浸感更进一步。', '{"单元":"40 毫米动圈驱动单元","降噪":"主动降噪 / 通透模式","续航":"最长 20 小时","接口":"USB-C","重量":"386 克"}', '头戴式,音质', 65, 4.7, 540, 0, 1, '2026-09-12 11:20:00'),
(13, 7, 'Apple Vision Pro', '空间计算，由此开启', 27999.00, 29999.00, 'images/LI_vision_pro.png', '["images/LI_vision_pro.png"]', 'Apple Vision Pro 将数字世界与真实空间无缝融合，micro-OLED 显示屏带来超过 2300 万像素的清晰画面，眼动追踪与手势操作让交互自然直观。', '{"芯片":"M5 + R1","显示":"micro-OLED 2300 万像素","存储":"512GB","交互":"眼动追踪 / 手势 / 语音","续航":"外接电池最长 2.5 小时"}', '空间计算,新品', 20, 4.9, 96, 1, 1, '2026-11-05 10:00:00'),
(14, 6, 'MagSafe 充电器', '一贴即合，快速充电', 329.00, 399.00, 'images/LI_magsafe.png', '["images/LI_magsafe.png"]', 'MagSafe 充电器通过磁力精准对齐，支持最高 25W 无线快充，线缆长度 1 米，居家、办公与出行都能随手充电。', '{"功率":"最高 25W","线缆长度":"1 米","接口":"USB-C","兼容":"iPhone 12 及后续机型"}', '配件,便携', 500, 4.6, 4300, 0, 1, '2026-08-15 09:30:00');
```

### 3. 测试数据（评论、收藏、订单、新闻、门店）

```sql
INSERT INTO LI_comment (id, product_id, user_id, content, rating, likes, created_at) VALUES
(1, 1, 2, '钛金属手感确实轻，长焦拍演唱会效果很惊喜，续航也够用一整天。', 5, 28, '2026-10-02 20:15:00'),
(2, 1, 3, '从 14 Pro 升级过来，发热控制好了很多，拍照色彩更自然。', 5, 19, '2026-10-05 09:42:00'),
(3, 1, 5, '性能强劲，就是价格偏高，建议等教育优惠再入手。', 4, 12, '2026-10-18 21:03:00'),
(4, 2, 4, '颜色很好看，重量比想象中轻，日常使用完全够用。', 5, 33, '2026-10-08 18:26:00'),
(5, 2, 6, '拍照直出观感不错，屏幕亮度在户外也看得清。', 5, 15, '2026-10-22 12:11:00'),
(6, 4, 2, '剪辑 4K 视频非常流畅，风扇声音也很小，专业需求完全满足。', 5, 41, '2026-10-28 10:55:00'),
(7, 5, 7, '学生党入手很合适，轻便安静，续航能撑一整天课。', 5, 26, '2026-11-02 19:34:00'),
(8, 7, 3, '配合手写笔做笔记体验一流，屏幕素质没得说。', 5, 22, '2026-11-06 15:20:00'),
(9, 9, 8, '睡眠监测数据很直观，运动记录也够全面，戴着很舒服。', 4, 9, '2026-11-10 08:47:00'),
(10, 11, 5, '降噪比上一代更强，地铁里几乎听不到噪音。', 5, 37, '2026-11-12 17:08:00'),
(11, 11, 9, '戴久了耳朵不闷，通透模式很自然。', 5, 11, '2026-11-16 11:42:00'),
(12, 13, 6, '空间视频的效果很震撼，期待更多应用适配。', 4, 18, '2026-11-20 14:26:00');

INSERT INTO LI_favorite (id, user_id, product_id, created_at) VALUES
(1, 2, 1, '2026-10-02 20:20:00'),
(2, 2, 7, '2026-10-06 10:05:00'),
(3, 3, 4, '2026-10-09 16:38:00'),
(4, 3, 11, '2026-10-15 09:14:00'),
(5, 4, 2, '2026-10-12 21:07:00'),
(6, 5, 9, '2026-10-25 08:30:00'),
(7, 5, 13, '2026-11-08 19:52:00'),
(8, 6, 5, '2026-11-03 12:44:00'),
(9, 7, 10, '2026-11-09 07:18:00'),
(10, 8, 12, '2026-11-14 22:36:00'),
(11, 9, 3, '2026-11-18 10:02:00'),
(12, 2, 14, '2026-11-21 15:49:00');

INSERT INTO LI_order (id, order_no, user_id, product_id, quantity, amount, status, receiver, phone, address, created_at) VALUES
(1, 'LI20261002001', 2, 1, 1, 8999.00, '已完成', '陈曦', '13800000002', '辽宁省大连市甘井子区软件园路 8 号', '2026-10-02 20:30:00'),
(2, 'LI20261006002', 2, 11, 2, 3798.00, '已完成', '陈曦', '13800000002', '辽宁省大连市甘井子区软件园路 8 号', '2026-10-06 10:12:00'),
(3, 'LI20261010003', 3, 7, 1, 10999.00, '已完成', '王宇', '13800000003', '辽宁省沈阳市和平区三好街 12 号', '2026-10-10 11:05:00'),
(4, 'LI20261016004', 4, 2, 1, 5999.00, '已发货', '刘洋', '13800000004', '北京市海淀区中关村大街 27 号', '2026-10-16 09:40:00'),
(5, 'LI20261028005', 6, 5, 1, 7999.00, '已付款', '孙浩', '13800000006', '上海市浦东新区张江路 88 号', '2026-10-28 14:22:00'),
(6, 'LI20261103006', 7, 9, 1, 3199.00, '已发货', '周杰', '13800000007', '广东省广州市天河区天河路 208 号', '2026-11-03 18:05:00'),
(7, 'LI20261107007', 5, 13, 1, 27999.00, '待付款', '赵敏', '13800000005', '浙江省杭州市西湖区文三路 100 号', '2026-11-07 10:18:00'),
(8, 'LI20261112008', 8, 12, 1, 3999.00, '已付款', '张倩', '13800000008', '江苏省南京市玄武区中山路 18 号', '2026-11-12 16:30:00'),
(9, 'LI20261115009', 9, 3, 1, 7999.00, '待付款', '陆遥', '13800000009', '四川省成都市武侯区天府大道 66 号', '2026-11-15 21:12:00'),
(10, 'LI20261120010', 4, 14, 3, 987.00, '已取消', '刘洋', '13800000004', '北京市海淀区中关村大街 27 号', '2026-11-20 12:46:00'),
(11, 'LI20261124011', 2, 9, 1, 3199.00, '已付款', '陈曦', '13800000002', '辽宁省大连市甘井子区软件园路 8 号', '2026-11-24 09:05:00');

INSERT INTO LI_news (id, title, category, summary, cover, content, author, views, created_at) VALUES
(1, 'Apple 发布 iPhone 17 Pro：钛金属机身与 A19 Pro 芯片', '产品', '全新三摄系统与四棱镜长焦，让专业级影像随手可得。', 'images/LI_iphone_17_pro.png', 'Apple 今日发布 iPhone 17 Pro 与 iPhone 17 Pro Max，采用航空级钛金属边框与 A19 Pro 芯片。全新的 4800 万像素三摄系统配合四棱镜长焦镜头，支持 5 倍光学变焦，在弱光环境下也能保留丰富细节。iPhone 17 Pro 系列还支持 USB-C 高速数据传输与新一代 MagSafe 无线充电。', 'Apple 新闻室', 12860, '2026-09-12 10:00:00'),
(2, 'MacBook Pro 迎来 M5 Pro 芯片，性能再进一步', '产品', '14 英寸与 16 英寸机型同步更新，续航最长 22 小时。', 'images/LI_macbook_pro.png', '搭载 M5 Pro 与 M5 Max 芯片的新款 MacBook Pro 正式亮相。新一代芯片在视频渲染与代码编译场景中带来显著提升，同时保持出色的能效表现。Liquid 视网膜 XDR 显示屏支持 1600 尼特峰值亮度，创作者在户外也能看清画面细节。', 'Apple 新闻室', 9430, '2026-10-20 10:00:00'),
(3, 'Apple Watch Series 11 新增血压趋势提醒', '健康', '更全面的健康监测能力，帮助用户更早发现身体变化。', 'images/LI_watch_s11.png', 'Apple Watch Series 11 在心率、血氧与睡眠监测的基础上，新增血压趋势提醒与睡眠呼吸暂停通知。全新传感器与算法可在后台持续采样，并在出现异常趋势时提醒用户及时就医。', 'Apple 健康团队', 7620, '2026-09-19 10:30:00'),
(4, 'AirPods Pro 3 发布：主动降噪能力大幅提升', '产品', '全新声学架构与 H3 芯片，带来更沉浸的聆听体验。', 'images/LI_airpods_pro3.png', 'AirPods Pro 3 采用全新声学架构与 H3 芯片，主动降噪能力较上一代提升明显，同时新增心率检测功能。个性化空间音频可根据用户耳形实时调整声场，让音乐与影视内容更具临场感。', 'Apple 新闻室', 6880, '2026-09-12 11:00:00'),
(5, 'Apple Vision Pro 空间计算体验全面升级', '产品', 'visionOS 新版本带来更自然的手势交互与更多沉浸式应用。', 'images/LI_vision_pro.png', 'Apple Vision Pro 迎来 visionOS 重大更新，眼动追踪与手势识别更加精准，新增多窗口空间布局与沉浸式观影模式。开发者也可以借助全新 API，将空间计算能力融入更多行业应用。', 'Apple 新闻室', 5120, '2026-11-05 10:00:00'),
(6, 'Apple Store 零售店登陆更多城市', '零售', '全新门店设计融合在地文化，提供个性化购物与技术支持。', 'images/LI_store.png', 'Apple 宣布在中国多座城市开设全新零售店。新门店采用可持续材料打造，设置 Today at Apple 专属区域，用户可预约一对一技术支持与创意课程，获得更完整的线下体验。', 'Apple 零售团队', 4360, '2026-10-08 09:00:00'),
(7, '以旧换新服务升级：旧设备抵扣更透明', '服务', '在线估价、门店回收与环保拆解全流程可查询。', 'images/LI_macbook_air.png', 'Apple 以旧换新服务全面升级，用户可在官网完成设备估价并预约门店回收。符合条件的设备将获得抵扣金额，无法继续使用的设备则由 Apple 的回收合作伙伴进行环保拆解。', 'Apple 服务团队', 3980, '2026-10-26 14:00:00'),
(8, '教育优惠开启：学生与教师购机更划算', '活动', '指定 Mac 与 iPad 机型享受教育优惠价格与配件折扣。', 'images/LI_ipad_air.png', 'Apple 教育优惠现已开启，在校学生、教师及教职员工购买指定 Mac 与 iPad 机型可享受专属价格，并可在购买指定产品时获得配件优惠。活动仅限符合资格的 Apple 教育商店用户参与。', 'Apple 教育团队', 8720, '2026-11-10 09:00:00');

INSERT INTO LI_store (id, name, city, address, phone, hours, image, created_at) VALUES
(1, 'Apple 三里屯', '北京', '北京市朝阳区三里屯路 19 号院', '010-6419-8800', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(2, 'Apple 南京东路', '上海', '上海市黄浦区南京东路 300 号', '021-6321-6600', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(3, 'Apple 天环广场', '广州', '广东省广州市天河区天河路 218 号', '020-3868-7700', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(4, 'Apple 万象城', '深圳', '广东省深圳市罗湖区宝安南路 1881 号', '0755-8266-8800', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(5, 'Apple 太古里', '成都', '四川省成都市锦江区中纱帽街 8 号', '028-6595-6600', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(6, 'Apple 湖滨银泰', '杭州', '浙江省杭州市上城区延安路 385 号', '0571-8790-6600', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(7, 'Apple 德基广场', '南京', '江苏省南京市玄武区中山路 18 号', '025-8476-7700', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(8, 'Apple 大连恒隆广场', '大连', '辽宁省大连市西岗区五四路 66 号', '0411-3986-7700', '10:00 - 21:30', 'images/LI_store.png', '2026-09-01 09:00:00'),
(9, 'Apple 武汉楚河汉街', '武汉', '湖北省武汉市武昌区水果湖街东湖路 138 号', '027-8712-8800', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00'),
(10, 'Apple 重庆解放碑', '重庆', '重庆市渝中区民权路 28 号', '023-6388-7700', '10:00 - 22:00', 'images/LI_store.png', '2026-09-01 09:00:00');
```

---

## 2026-12-03 商品与新闻文案对齐 apple.com.cn 现有产品线（按执行顺序）

> 说明：仅执行 UPDATE / INSERT，不涉及表结构变更；执行后商品与新闻文案与官网当前产品线保持一致。

```sql
-- 1. 商品名称、副标题、价格、描述与规格对齐官网现有产品线
UPDATE LI_product SET name = 'iPhone 18 Pro', subtitle = 'Pro 再超前', price = 9999.00,
  description = 'iPhone 实力巅峰，性能与摄像头表现满级，电池续航大进化。',
  specs = '{"芯片":"A20 Pro","配色":"勃艮第酒红色 / 冰川蓝色 / 银色 / 黑色","存储":"256GB / 512GB / 1TB","分期":"RMB 417/月 (24 期)"}'
WHERE id = 1;

UPDATE LI_product SET name = 'iPhone 17', subtitle = '好本领，好耐用，好感度拉满。', price = 6799.00,
  description = '好本领，好耐用，好感度拉满。',
  specs = '{"配色":"薰衣草紫色 / 鼠尾草绿色 / 青雾蓝色 / 白色 / 黑色","存储":"256GB / 512GB","分期":"RMB 284/月 (24 期)"}'
WHERE id = 2;

UPDATE LI_product SET name = 'iPhone Air', subtitle = '超轻超薄，Pro 级性能表现。', price = 8799.00,
  description = '超轻超薄，Pro 级性能表现。',
  specs = '{"配色":"天蓝色 / 浅金色 / 云白色 / 深空黑色","存储":"256GB / 512GB / 1TB","分期":"RMB 367/月 (24 期)"}'
WHERE id = 3;

UPDATE LI_product SET name = 'MacBook Air 13 英寸', subtitle = '强势动力现来自 M5', price = 7999.00,
  description = '强势动力现来自 M5。',
  specs = '{"芯片":"Apple M5","屏幕":"13.6 英寸 Liquid 视网膜显示屏","续航":"最长 18 小时","重量":"1.24 千克"}'
WHERE id = 5;

UPDATE LI_product SET name = 'Apple Watch Series 12', subtitle = '拥有 Apple Watch 迄今最先进的心率感测技术', price = 3299.00,
  description = '拥有 Apple Watch 迄今最先进的心率感测技术。',
  specs = '{"心率感测":"全新光学心率传感器","健康":"心率通知 / 心电图 app / 睡眠跟踪","防水":"50 米防水"}'
WHERE id = 9;

-- 2. 新增官网首页主推的 iPhone Duo
INSERT INTO LI_product
  (category_id, name, subtitle, price, original_price, image, gallery, description, specs, tags, stock, rating, sales, is_featured, status)
VALUES
  (1, 'iPhone Duo', 'Hello，hello。', 15999.00, 15999.00, 'images/LI_hero_iphone.jpg',
   '["images/LI_hero_iphone.jpg"]',
   '显示屏尺寸最大的 iPhone，可折叠、灵活摆、超坚固。',
   '{"配色":"星光白色 / 夜空色","形态":"可折叠","分期":"RMB 667/月 (24 期)"}',
   '新品,iPhone', 20, 4.9, 0, 1, 1);

-- 3. 新闻标题对齐现有产品线
UPDATE LI_news SET title = 'Apple 发布 iPhone 18 Pro：实力巅峰，摄像头表现满级' WHERE id = 1;
UPDATE LI_news SET title = 'Apple Watch Series 12 搭载迄今最先进的心率感测技术' WHERE id = 3;
```

---

## 2026-12-07 13:50:00 补齐分类测试数据

```sql
USE LI_apple_web;

-- 分类表补齐至 8 条有业务意义的数据；重复执行不会产生重复记录
INSERT INTO LI_category (id, name, slug, image, sort_order)
VALUES (8, 'Music', 'music', 'images/LI_airpods_max.png', 8)
ON DUPLICATE KEY UPDATE name = VALUES(name), image = VALUES(image), sort_order = VALUES(sort_order);
```
