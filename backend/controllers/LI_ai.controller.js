/**
 * 姓名：李佳明 | 学号：24001010216 | 时间：2026-12-07 | 大模型：Kimi-K3.1-Pro
 * AI 支持助手：后端持有密钥，调用 OpenAI 兼容大模型接口并注入真实商品上下文
 */
const LI_productModel = require('../models/LI_product.model');
const { LI_ok, LI_fail } = require('../utils/LI_response');

const LI_SYSTEM_PROMPT = [
  '你是 Apple 官网课程模仿项目的 AI 支持助手，不是 Apple 官方客服。',
  '请用简洁、准确的中文回答选购、订单、配送、退换货、保修和以旧换新问题。',
  '选购建议必须以系统提供的本站真实商品数据为依据，不得编造未提供的型号、价格或库存。',
  '无法查询用户的实时订单或维修进度时，应引导其登录账户或前往零售店，不要虚构查询结果。',
  '回答控制在 300 字以内；选购对比最多列出 3 个简短要点，不使用大型表格。',
  '一般退货规则为收货后 14 天内申请；具体售后以检测和项目页面说明为准。'
].join('\n');

function LI_cleanHistory(history) {
  if (!Array.isArray(history)) return [];
  return history.slice(-6).filter(function (item) {
    return item && (item.role === 'user' || item.role === 'assistant') && typeof item.content === 'string';
  }).map(function (item) {
    return { role: item.role, content: item.content.trim().slice(0, 1000) };
  }).filter(function (item) {
    return item.content;
  });
}

async function LI_support(req, res) {
  const LI_message = String((req.body && req.body.message) || '').trim();
  if (!LI_message) {
    return LI_fail(res, '请输入需要咨询的问题', 400, 400);
  }
  if (LI_message.length > 500) {
    return LI_fail(res, '问题不能超过 500 个字符', 400, 400);
  }

  const LI_apiKey = process.env.LLM_API_KEY;
  if (!LI_apiKey) {
    return LI_fail(res, 'AI 助手尚未配置 LLM_API_KEY，请先完成服务端配置', 503, 503);
  }

  const LI_baseUrl = (process.env.LLM_BASE_URL || 'https://api.siliconflow.cn/v1').replace(/\/+$/, '');
  const LI_model = process.env.LLM_MODEL || 'deepseek-ai/DeepSeek-V4-Flash';

  try {
    const LI_products = await LI_productModel.LI_listProducts({
      keyword: '', sort: 'sales', offset: 0, pageSize: 8, onlyOnSale: true
    });
    const LI_productContext = LI_products.list.map(function (item) {
      return {
        id: item.id,
        name: item.name,
        category: item.category_name,
        subtitle: item.subtitle,
        price: Number(item.price),
        rating: Number(item.rating)
      };
    });
    const LI_messages = [
      {
        role: 'system',
        content: LI_SYSTEM_PROMPT + '\n本站商品数据（JSON）：\n' + JSON.stringify(LI_productContext)
      }
    ].concat(LI_cleanHistory(req.body.history), [{ role: 'user', content: LI_message }]);

    const LI_response = await fetch(LI_baseUrl + '/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: 'Bearer ' + LI_apiKey
      },
      body: JSON.stringify({
        model: LI_model,
        messages: LI_messages,
        temperature: 0.3,
        max_tokens: 500,
        stream: false
      }),
      signal: AbortSignal.timeout(60000)
    });
    const LI_result = await LI_response.json();
    if (!LI_response.ok) {
      console.error('[LI_ai] 大模型服务返回错误：', LI_response.status, LI_result.error || LI_result.msg || '未知错误');
      return LI_fail(res, '大模型服务暂时不可用，请稍后重试', 502, 502);
    }

    const LI_answer = String(LI_result.choices && LI_result.choices[0] && LI_result.choices[0].message && LI_result.choices[0].message.content || '').trim();
    if (!LI_answer) {
      return LI_fail(res, '大模型未返回有效回答，请重试', 502, 502);
    }
    LI_ok(res, { answer: LI_answer, model: LI_model }, 'AI 回答成功');
  } catch (LI_err) {
    console.error('[LI_ai] 调用失败：', LI_err.message);
    const LI_messageText = LI_err.name === 'TimeoutError' ? 'AI 响应超时，请稍后重试' : '暂时无法连接 AI 服务，请检查网络或服务配置';
    LI_fail(res, LI_messageText, 502, 502);
  }
}

module.exports = { LI_support };
