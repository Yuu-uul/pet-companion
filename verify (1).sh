#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

git_init() {
  git init -q -b main "$1"
  git -C "$1" config user.name "MicroLab Student"
  git -C "$1" config user.email "student@example.edu"
}

echo "=== W02 覆盖灾难与安全恢复 $(date '+%F %T') ===" | tee -a "$LOG"
git_init "$WORK/repo"
cd "$WORK/repo"

cat > core.js <<'EOF'
function computeTotal(items) {
  return items.reduce((sum, x) => sum + x.price * x.qty, 0);
}
module.exports = { computeTotal };
EOF
cat > .gitignore <<'EOF'
node_modules/
*.log
EOF
git add core.js
git commit -q -m "feat: 建立价格计算基线"
echo "[1] 基线提交完成" | tee -a "$LOG"
git log --oneline | tee -a "$LOG"

echo "[2] 模拟多份手动保存造成的文件混乱" | tee -a "$LOG"
echo "TODO: 临时调价" > "最终版_v1.js"
echo "TODO: 再调一次" > "最终版_v2_真的最终版.js"
cp core.js "最终版_v3_最终确认.js"
echo "NOTE: 旧拷贝，勿用" > core.js
echo "NOTE: 旧拷贝，勿用" > "最终版_v2_真的最终版.js"
ls -1 | tee -a "$LOG"

echo "[3] git status / git diff 观察未暂存变化" | tee -a "$LOG"
git status --short | tee -a "$LOG"
git diff -- core.js | tee -a "$LOG"

echo "[4] 执行有目的的原子提交（仅提交 .gitignore，排除混乱的临时副本）" | tee -a "$LOG"
git add .gitignore
git commit -q -m "chore: 忽略日志与依赖目录"
rm -f "最终版_v1.js" "最终版_v2_真的最终版.js" "最终版_v3_最终确认.js"
git restore --worktree core.js
BEFORE="$(node -e 'console.log(require("./core.js").computeTotal([{price:12,qty:2},{price:5,qty:3}]))')"
echo "恢复基线后输出=$BEFORE" | tee -a "$LOG"

echo "[5] 模拟核心函数被误删并原子提交一次合法小改动" | tee -a "$LOG"
cat > core.js <<'EOF'
module.exports = { computeTotal: null };
EOF
cat > notes.md <<'EOF'
# 说明
价格计算模块待修复。
EOF
git add notes.md
git commit -q -m "docs: 补充价格模块说明"
echo "误删后运行输出：" | tee -a "$LOG"
set +e
node -e 'console.log(require("./core.js").computeTotal([{price:12,qty:2}]))' 2>&1 | tee -a "$LOG"
set -e

echo "[6] 使用 git restore --worktree 精确恢复被误改文件" | tee -a "$LOG"
git restore --worktree core.js
AFTER="$(node -e 'console.log(require("./core.js").computeTotal([{price:12,qty:2},{price:5,qty:3}]))')"
echo "恢复后输出=$AFTER" | tee -a "$LOG"
echo "notes.md 保留状态=$(git status --short notes.md)" | tee -a "$LOG"
if [ "$BEFORE" != "$AFTER" ] || [ "$AFTER" != "39" ]; then
  echo "FAIL: 恢复前后不一致" | tee -a "$LOG"; exit 1
fi
echo "PASS: core.js 已精确恢复，其他文件未受影响" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
