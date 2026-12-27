// 折扣计算：满 100 减 20（边界 >100 写错，且缺少非负校验）
const DISCOUNT = 20;
function finalPrice(price) {
  if (price > 100) return price - DISCOUNT;
  return price;
}
module.exports = { finalPrice };
