/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 用户认证与个人资料控制器
 */
const bcrypt = require('bcryptjs');
const LI_userModel = require('../models/LI_user.model');
const { LI_signToken } = require('../middleware/LI_auth');
const { LI_ok, LI_fail } = require('../utils/LI_response');

// 注册
const LI_register = async (req, res) => {
  const { username, password, nickname, phone, email } = req.body || {};
  if (!username || !password || !nickname) {
    return LI_fail(res, '账号、密码和昵称为必填项');
  }
  if (String(username).trim().length < 3) {
    return LI_fail(res, '账号长度不能少于 3 个字符');
  }
  if (String(password).length < 6) {
    return LI_fail(res, '密码长度不能少于 6 位');
  }
  const LI_exist = await LI_userModel.LI_findByUsername(String(username).trim());
  if (LI_exist) {
    return LI_fail(res, '该账号已被注册');
  }
  const LI_hash = await bcrypt.hash(String(password), 10);
  const LI_id = await LI_userModel.LI_createUser({
    username: String(username).trim(),
    password: LI_hash,
    nickname: String(nickname).trim(),
    phone: phone || null,
    email: email || null
  });
  const LI_user = await LI_userModel.LI_findById(LI_id);
  LI_ok(res, { token: LI_signToken(LI_user), user: LI_user }, '注册成功');
};

// 登录
const LI_login = async (req, res) => {
  const { username, password } = req.body || {};
  if (!username || !password) {
    return LI_fail(res, '请输入账号和密码');
  }
  const LI_user = await LI_userModel.LI_findByUsername(String(username).trim());
  if (!LI_user) {
    return LI_fail(res, '账号或密码错误');
  }
  const LI_match = await bcrypt.compare(String(password), LI_user.password);
  if (!LI_match) {
    return LI_fail(res, '账号或密码错误');
  }
  const LI_profile = await LI_userModel.LI_findById(LI_user.id);
  LI_ok(res, { token: LI_signToken(LI_user), user: LI_profile }, '登录成功');
};

// 获取个人信息
const LI_getProfile = async (req, res) => {
  const LI_user = await LI_userModel.LI_findById(req.LI_user.id);
  if (!LI_user) {
    return LI_fail(res, '用户不存在', 404, 404);
  }
  LI_ok(res, LI_user);
};

// 修改个人信息
const LI_updateProfile = async (req, res) => {
  const { nickname, phone, email } = req.body || {};
  if (!nickname) {
    return LI_fail(res, '昵称不能为空');
  }
  await LI_userModel.LI_updateProfile(req.LI_user.id, { nickname, phone, email });
  const LI_user = await LI_userModel.LI_findById(req.LI_user.id);
  LI_ok(res, LI_user, '资料已更新');
};

module.exports = { LI_register, LI_login, LI_getProfile, LI_updateProfile };
