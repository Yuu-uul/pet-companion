#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "=== W06 多智能体并发污染灾难 $(date '+%F %T') ===" | tee -a "$LOG"
echo "[1] 将两份并行 AI 补丁直接合入同一文件" | tee -a "$LOG"
cat patches/a-perf.js patches/b-error.js > "$WORK/polluted.js"
set +e
node --check "$WORK/polluted.js" > "$WORK/polluted.out" 2>&1
POLLUTED_EXIT=$?
set -e
cat "$WORK/polluted.out" | tee -a "$LOG"
echo "并发合并语法检查退出码=$POLLUTED_EXIT" | tee -a "$LOG"
CONFLICTS="$(grep -cE "Identifier '(format|total)' has already been declared" "$WORK/polluted.out" || true)"
echo "并发重名冲突数=$CONFLICTS" | tee -a "$LOG"
if [ "$POLLUTED_EXIT" -eq 0 ]; then echo "FAIL: 未复现并发污染冲突" | tee -a "$LOG"; exit 1; fi

echo "[2] 串行任务拆解 + 单点审查版本" | tee -a "$LOG"
node serial/test.js | tee -a "$LOG"

echo "[3] 演示 git checkout -- <file> 丢弃脏修改" | tee -a "$LOG"
git init -q -b main "$WORK/repo"
cd "$WORK/repo"
git config user.name "MicroLab Student"
git config user.email "student@example.edu"
cp "$HERE/base/cart.js" cart.js
git add cart.js && git commit -q -m "feat: 已验证基线"
cp "$HERE/patches/a-perf.js" cart.js
cat "$HERE/patches/b-error.js" >> cart.js
echo "污染后状态：$(git status --short)"
git checkout -- cart.js
echo "丢弃脏修改后与基线差异：$(git diff --stat)"
if [ -n "$(git status --short)" ]; then echo "FAIL: 工作区未恢复干净" | tee -a "$LOG"; exit 1; fi

echo "[4] 对比结论" | tee -a "$LOG"
echo "并发：语法检查失败，重名冲突 ${CONFLICTS} 处，需人工拆解返工" | tee -a "$LOG"
echo "串行：2 次范围锁定小任务 + 逐项审查，4/4 用例通过，零返工" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
