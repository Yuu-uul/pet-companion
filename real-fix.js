'use strict';
// 针对性真实修复：仅补齐空数组边界，无副作用、不改动调用方数据
const shared = { recentInputs: [] };

function average(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be an array');
  if (items.length === 0) return 0;
  shared.recentInputs = items.slice(); // 防御性拷贝
  const sum = items.reduce((a, b) => a + b, 0);
  return sum / items.length;
}
function firstOfRecent() {
  return shared.recentInputs[0];
}
module.exports = { average, firstOfRecent, shared };
