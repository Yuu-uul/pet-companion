'use strict';
const DISCOUNT = 20;
const THRESHOLD = 100;

function finalPrice(price) {
  if (typeof price !== 'number' || !Number.isFinite(price)) {
    throw new TypeError('price must be a finite number');
  }
  if (price <= 0) return 0;
  return price >= THRESHOLD ? Math.max(0, price - DISCOUNT) : price;
}

module.exports = { finalPrice };

if (require.main === module) {
  console.log(finalPrice(100), finalPrice(120), finalPrice(0));
}
