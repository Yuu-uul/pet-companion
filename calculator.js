'use strict';
// 基线实现：average 对空数组返回 NaN（边界 Bug）
const shared = { recentInputs: [] };

function average(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  shared.recentInputs = items;
  const sum = items.reduce((a, b) => a + b, 0);
  return sum / items.length; // 空数组 -> NaN
}
function firstOfRecent() {
  return shared.recentInputs[0];
}
module.exports = { average, firstOfRecent, shared };
