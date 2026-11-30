/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 登录鉴权中间件：解析 JWT，未登录访问受保护接口直接拦截
 */
const jwt = require('jsonwebtoken');
const { LI_fail } = require('../utils/LI_response');

const LI_SECRET = process.env.JWT_SECRET || 'LI_apple_web_default_secret';

function LI_signToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    LI_SECRET,
    { expiresIn: '7d' }
  );
}

// 必须登录
function LI_auth(req, res, next) {
  const LI_header = req.headers.authorization || '';
  const LI_token = LI_header.startsWith('Bearer ') ? LI_header.slice(7) : '';
  if (!LI_token) {
    return LI_fail(res, '请先登录后再操作', 401, 401);
  }
  try {
    req.LI_user = jwt.verify(LI_token, LI_SECRET);
    next();
  } catch (err) {
    return LI_fail(res, '登录状态已失效，请重新登录', 401, 401);
  }
}

// 必须是管理员
function LI_adminAuth(req, res, next) {
  LI_auth(req, res, () => {
    if (!req.LI_user || req.LI_user.role !== 'admin') {
      return LI_fail(res, '无管理员权限，访问被拦截', 403, 403);
    }
    next();
  });
}

module.exports = { LI_signToken, LI_auth, LI_adminAuth };
