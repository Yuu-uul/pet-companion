'use strict';
function calcTotal(items) {
  let total = 0;
  for (const it of items) total += it.price * it.qty;
  return total;
}
function format(total) { return `¥${total.toFixed(2)}`; }
module.exports = { calcTotal, format };
