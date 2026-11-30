/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-11-30 | 大模型：DeepSeek-V4.1-Flash
 * 健康检查控制器
 */
const LI_getHealth = (req, res) => {
  res.json({
    code: 0,
    msg: '服务运行正常',
    data: {
      project: 'Apple 官网（模仿）',
      port: Number(process.env.PORT) || 216,
      time: new Date().toLocaleString('zh-CN', { hour12: false })
    }
  });
};

module.exports = { LI_getHealth };
