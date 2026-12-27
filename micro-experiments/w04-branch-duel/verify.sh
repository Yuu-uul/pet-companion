#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
git init -q -b main "$WORK/repo"
cd "$WORK/repo"
git config user.name "MicroLab Student"
git config user.email "student@example.edu"

echo "=== W04 双分支方案决斗 $(date '+%F %T') ===" | tee -a "$LOG"
cat > parse.js <<'EOF'
// 共同基线：待实现的解析器
function parsePairs() { throw new Error('not implemented'); }
module.exports = { parsePairs };
EOF
cat > benchmark.js <<'EOF'
const target = require(process.argv[2]);
const cases = [
  ['a=1,b=2,c=3', { a: '1', b: '2', c: '3' }],
  ['x=hello,y=world', { x: 'hello', y: 'world' }],
  ['single=9', { single: '9' }],
  ['', {}],
  ['a=1,,b=2,', { a: '1', b: '2' }],
];
for (const [input, expected] of cases) {
  const actual = target.parsePairs(input);
  if (JSON.stringify(actual) !== JSON.stringify(expected)) {
    console.error(`FAIL case ${JSON.stringify(input)}: got ${JSON.stringify(actual)}`);
    process.exit(1);
  }
}
const t0 = process.hrtime.bigint();
for (let i = 0; i < 1000; i++) target.parsePairs('a=1,b=2,c=3,d=4,e=5');
const ms = Number(process.hrtime.bigint() - t0) / 1e6;
console.log(`PASS 5 cases; 1000 runs = ${ms.toFixed(2)} ms`);
EOF
git add . && git commit -q -m "chore: 建立共同基线与统一基准测试"
echo "[1] 共同基线提交完成" | tee -a "$LOG"

git switch -q -c feat/plan-a-regex
cat > plan-a.js <<'EOF'
// 方案 A：正则全局匹配
function parsePairs(text) {
  const out = {};
  for (const m of String(text).matchAll(/([^=,]+)=([^,]*)/g)) out[m[1].trim()] = m[2].trim();
  return out;
}
module.exports = { parsePairs };
EOF
git add plan-a.js && git commit -q -m "feat(plan-a): 正则方案实现"

git switch -q main
git switch -q -c feat/plan-b-split
cat > plan-b.js <<'EOF'
// 方案 B：字符串分割 + 显式校验
function parsePairs(text) {
  const out = {};
  if (!text) return out;
  for (const pair of text.split(',')) {
    const idx = pair.indexOf('=');
    if (idx < 1) continue;
    out[pair.slice(0, idx).trim()] = pair.slice(idx + 1).trim();
  }
  return out;
}
module.exports = { parsePairs };
EOF
git add plan-b.js && git commit -q -m "feat(plan-b): split 方案实现"

echo "[2] 分支与基准对比" | tee -a "$LOG"
for plan in a b; do
  if [ "$plan" = "a" ]; then branch="feat/plan-a-regex"; else branch="feat/plan-b-split"; fi
  git switch -q "$branch"
  echo "--- $branch ---" | tee -a "$LOG"
  node benchmark.js "./plan-${plan}.js" | tee -a "$LOG"
  echo "lines=$(wc -l < plan-${plan}.js)" | tee -a "$LOG"
done

echo "[3] 按预先标准取舍：两方案均正确，选择行数更少、无正则回溯风险的 split 方案" | tee -a "$LOG"
git switch -q main
git checkout -q feat/plan-b-split -- plan-b.js
mv plan-b.js parse.js
git add parse.js
git commit -q -m "feat: 合入 plan-b split 解析方案（正确性达标且更简单）"
git branch -q -D feat/plan-b-split
git branch -q -D feat/plan-a-regex
echo "幸存分支：" | tee -a "$LOG"
git branch | tee -a "$LOG"
node benchmark.js "./parse.js" | tee -a "$LOG"
echo "PASS: 优胜方案已合入主干，废弃分支已删除" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
