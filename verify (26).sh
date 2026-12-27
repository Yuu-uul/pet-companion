#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
echo "=== W12 跨环境盲测复现 $(date '+%F %T') ===" | tee -a "$LOG"
bash blind-test.sh | tee -a "$LOG"
echo "[文档修复记录]" | tee -a "$LOG"
grep -E '^\| B[0-9]' blind-test-report.md | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
