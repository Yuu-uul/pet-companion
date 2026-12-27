// 修复版：去除隐式全局依赖，自包含实现，并明确输入契约
'use strict';

const CONTRACT = {
  input: 'Array<number> 且长度 >= 1',
  output: '{ count, sum, mean, max, min }',
};

function summarize(scores) {
  if (!Array.isArray(scores) || scores.length === 0 || scores.some(v => typeof v !== 'number' || !Number.isFinite(v))) {
    throw new TypeError(`契约违背：期望 ${CONTRACT.input}`);
  }
  const sum = scores.reduce((a, b) => a + b, 0);
  return {
    count: scores.length,
    sum,
    mean: Number((sum / scores.length).toFixed(2)),
    max: Math.max(...scores),
    min: Math.min(...scores),
  };
}

module.exports = { summarize, CONTRACT };

if (require.main === module) {
  const input = JSON.parse(process.argv[2] || '[70,80,60]');
  console.log(JSON.stringify(summarize(input)));
}
