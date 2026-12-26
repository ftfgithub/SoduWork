'use strict';

// Only stable reason codes cross the history boundary. Never persist provider error text.
const unfinished = '模型未能完成本轮请求，已停止自动重试。已有内容和工具结果已保留，可以检查原因后重试。';
const messages = {
  'reasoning-limit': '模型的单次输出上限已被思考内容用完，尚未生成答复。请检查模型管理中的最大输出量；也可降低模型支持的思考强度或选择其他模型后继续。部分模型不支持关闭思考。已有内容和工具结果已保留，不会自动重复执行。',
  'context-full': '会话上下文已超过模型窗口，自动压缩后仍未恢复。这个会话在新窗口模型下才能继续；请新建会话接着做，或在模型管理里检查该模型的上下文窗口配置。',
  'missing-html': '本轮未能核实所需的 HTML 文件。请检查会话成果中的网页文件。',
  'missing-image': '本轮未能确认生成了可打开的本地图片。请检查会话成果和图片生成工具。',
  'action-handoff': unfinished,
  'output-loop': unfinished,
  'missing-answer': unfinished,
  length: '回复达到单轮输出长度上限，自动续写后仍未完整。已有内容已保留，可以直接发送“继续”。',
};
function text(reason) {
  return typeof reason === 'string' && Object.hasOwn(messages, reason) ? messages[reason] : '';
}

module.exports = { text };
