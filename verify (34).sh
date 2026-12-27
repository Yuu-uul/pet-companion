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

echo "=== W09 静默冲突与集成陷阱 $(date '+%F %T') ===" | tee -a "$LOG"
cat > format.js <<'EOF'
function formatAmount(amount, digits = 2) {
  return Number(amount).toFixed(digits);
}
module.exports = { formatAmount };
EOF
cat > app.js <<'EOF'
const { formatAmount } = require('./format');
function render(price) {
  return {
    explicit: formatAmount(price, 2),
    implicit: formatAmount(price), // 依赖默认参数
  };
}
module.exports = { render };
EOF
cat > test.js <<'EOF'
const assert = require('assert');
const { render } = require('./app');
assert.deepStrictEqual(render(12.5), { explicit: '12.50', implicit: '12.50' });
assert.deepStrictEqual(render('8'), { explicit: '8.00', implicit: '8.00' });
console.log('PASS 集成断言全部通过');
EOF
git add . && git commit -q -m "chore: 建立集成基线"

echo "[1] 分支 A：修改默认参数 digits 2 -> 0" | tee -a "$LOG"
git switch -q -c feat/change-default
cat > format.js <<'EOF'
// 性能优化：默认保留 0 位小数
function formatAmount(amount, digits = 0) {
  return Number(amount).toFixed(digits);
}
module.exports = { formatAmount };
EOF
git add format.js && git commit -q -m "perf: 调整默认小数位"

echo "[2] 分支 B：修改调用实参类型（数字 -> 字符串）" | tee -a "$LOG"
git switch -q main
git switch -q -c feat/string-input
cat > app.js <<'EOF'
const { formatAmount } = require('./format');
function render(price) {
  return {
    explicit: formatAmount(String(price), 2),
    implicit: formatAmount(String(price)), // 依赖默认参数
  };
}
module.exports = { render };
EOF
git add app.js && git commit -q -m "refactor: 入参统一转为字符串"

echo "[3] 自动三方合并" | tee -a "$LOG"
git switch -q main
git merge --no-ff -q feat/change-default -m "merge: 合入默认参数调整" 2>&1 | tee -a "$LOG"
git merge --no-ff -q feat/string-input -m "merge: 合入入参类型调整" 2>&1 | tee -a "$LOG"
echo "合并冲突标记检查：$(git diff --name-only --diff-filter=U | wc -l) 个冲突文件" | tee -a "$LOG"

echo "[4] 运行集成测试暴露静默逻辑错误" | tee -a "$LOG"
node -e 'const {render}=require("./app"); console.log("render(12.5) =", JSON.stringify(render(12.5)));' | tee -a "$LOG"
set +e
node test.js > "$WORK/test.out" 2>&1
TEST_EXIT=$?
set -e
cat "$WORK/test.out" | tee -a "$LOG"
echo "test_exit=$TEST_EXIT" | tee -a "$LOG"
if [ "$TEST_EXIT" -eq 0 ]; then echo "FAIL: 未暴露静默集成故障" | tee -a "$LOG"; exit 1; fi

echo "[5] 按 MR 审查清单拦截并修复" | tee -a "$LOG"
cat > format.js <<'EOF'
function formatAmount(amount, digits = 2) {
  return Number(amount).toFixed(digits);
}
module.exports = { formatAmount };
EOF
cat > app.js <<'EOF'
const { formatAmount } = require('./format');
function render(price) {
  const normalized = Number(price);
  return {
    explicit: formatAmount(normalized, 2),
    implicit: formatAmount(normalized),
  };
}
module.exports = { render };
EOF
git add format.js app.js test.js
git commit -q -m "fix: 恢复默认精度并显式归一化入参，修复静默集成错误"
node test.js | tee -a "$LOG"
echo "PASS: MR 评审清单成功拦截自动合并无法发现的逻辑错误" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
