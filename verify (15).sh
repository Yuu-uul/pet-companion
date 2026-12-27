#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
echo "=== W10 虚假修复与回归狙击 $(date '+%F %T') ===" | tee -a "$LOG"

echo "[1] 基线：暴露空数组边界 Bug" | tee -a "$LOG"
set +e
node tests/regression.test.js ../src/calculator | tee -a "$LOG" || true
set -e

echo "[2] 虚假修复：通过新边界用例但破坏核心回归" | tee -a "$LOG"
set +e
node tests/regression.test.js ../patches/fake-ai-fix | tee -a "$LOG"
FAKE_EXIT=$?
set -e
echo "fake_exit=$FAKE_EXIT" | tee -a "$LOG"
if [ "$FAKE_EXIT" -eq 0 ]; then echo "FAIL: 回归套件应拦截虚假修复" | tee -a "$LOG"; exit 1; fi

echo "[3] 真实修复：全量回归变绿" | tee -a "$LOG"
node tests/regression.test.js ../patches/real-fix | tee -a "$LOG"

echo "[4] 撤销语义说明" | tee -a "$LOG"
echo "git restore --worktree <file> : 丢弃未提交的工作区改动，不产生新提交" | tee -a "$LOG"
echo "git revert <commit>          : 生成一个反向提交，保留完整历史与审计证据" | tee -a "$LOG"
echo "PASS: 回归测试成功戳破虚假修复，真实修复全绿" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
