// 并行 AI 会话 B：错误捕获补丁（同样自行新增 format / total，与 A 冲突）
let total = 0;
function format(n) { if (typeof n !== 'number') return '¥0.00'; return `¥${n.toFixed(2)}`; }
function calcTotal(items) {
  if (!Array.isArray(items)) throw new TypeError('items must be array');
  total = 0;
  for (const it of items) total += it.price * it.qty;
  return total;
}
module.exports = { calcTotal, format };
