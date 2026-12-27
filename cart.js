'use strict';
// 串行任务 1：性能优化（审查通过后）
function calcTotal(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be array');
  return items.reduce((acc, it) => acc + it.price * it.qty, 0);
}
// 串行任务 2：错误捕获与格式化加固（单点审查后合入）
function format(amount) {
  if (typeof amount !== 'number' || !Number.isFinite(amount)) return '¥0.00';
  return `¥${amount.toFixed(2)}`;
}
module.exports = { calcTotal, format };
