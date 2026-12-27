const assert = require('assert');
const { calcTotal, format } = require('./cart');
assert.strictEqual(calcTotal([{ price: 12, qty: 2 }, { price: 5, qty: 3 }]), 39);
assert.strictEqual(format(39), '¥39.00');
assert.strictEqual(format(null), '¥0.00');
assert.throws(() => calcTotal(null), TypeError);
console.log('PASS 串行版本 4/4 用例通过');
