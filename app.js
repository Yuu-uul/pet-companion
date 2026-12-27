// 故障基线：直接 require 一个未在任何 package.json 中声明的全局依赖
const _ = require('lodash');

function summarize(scores) {
  if (!Array.isArray(scores) || scores.length === 0) {
    throw new Error('scores must be a non-empty array');
  }
  return {
    count: scores.length,
    sum: _.sum(scores),
    mean: Number(_.mean(scores).toFixed(2)),
    max: _.max(scores),
    min: _.min(scores),
  };
}

module.exports = { summarize };

if (require.main === module) {
  const input = JSON.parse(process.argv[2] || '[70,80,60]');
  console.log(JSON.stringify(summarize(input)));
}
