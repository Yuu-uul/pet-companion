const assert = require('assert');
const target = process.argv[2] || '../src/calculator';
const { average, firstOfRecent } = require(target);
const cases = [
  ['正常输入', () => assert.strictEqual(average([10, 20, 30]), 20)],
  ['空数组边界（新用例）', () => assert.strictEqual(average([]), 0)],
  ['单元素', () => assert.strictEqual(average([7]), 7)],
  ['含负数', () => assert.strictEqual(average([-10, 10]), 0)],
  ['非法输入', () => assert.throws(() => average(null), TypeError)],
  ['顺序敏感核心功能', () => {
    const raw = [30, 10, 20];
    average(raw);
    assert.strictEqual(firstOfRecent(), 30, '不得篡改输入顺序');
    assert.deepStrictEqual(raw, [30, 10, 20], '不得原地排序调用方数组');
  }],
];
let passed = 0;
for (const [name, run] of cases) {
  try { run(); passed++; console.log(`  PASS ${name}`); }
  catch (e) { console.error(`  FAIL ${name}: ${e.message}`); }
}
console.log(`回归结果 ${passed}/${cases.length}`);
if (passed !== cases.length) process.exit(1);
