// 并行 AI 会话 A：性能优化补丁（自行新增 format / total，未感知会话 B）
let total = 0;
function format(n) { return '¥' + Number(n).toFixed(2); }
function calcTotal(items) {
  total = items.reduce((acc, it) => acc + it.price * it.qty, 0);
  return total;
}
module.exports = { calcTotal, format };
