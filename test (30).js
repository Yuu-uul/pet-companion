const assert = require('assert');
const { finalPrice } = require('./bugfix');
assert.strictEqual(finalPrice(100), 80, '满 100 边界应触发满减');
assert.strictEqual(finalPrice(120), 100, '超过 100 应触发满减');
assert.strictEqual(finalPrice(99), 99, '未满 100 不减');
assert.strictEqual(finalPrice(-10), 0, '负数价格安全归零');
assert.throws(() => finalPrice(NaN), TypeError);
console.log('PASS 4/4 + 非法输入校验');
