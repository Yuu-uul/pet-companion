#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
echo "=== W08 需求狂欢节裁剪 $(date '+%F %T') ===" | tee -a "$LOG"
COUNT=0
for f in issues/issue-*.md; do
  COUNT=$((COUNT + 1))
  echo "--- $f ---" | tee -a "$LOG"
  for kw in "影响面" "技术代价" "决策" "三不原则" "验收准则"; do
    if ! grep -q "$kw" "$f"; then echo "FAIL: $f 缺少 $kw" | tee -a "$LOG"; exit 1; fi
  done
  grep -E "^- \*\*决策\*\*" "$f" | tee -a "$LOG"
done
echo "已评估需求数=$COUNT" | tee -a "$LOG"
if [ "$COUNT" -ne 3 ]; then echo "FAIL: 应有 3 个需求 Issue" | tee -a "$LOG"; exit 1; fi
grep -q "替代路径" rejection-letter.md && grep -q "版本边界冻结" PRD.md
echo "PASS: 3 项需求全部完成三不原则评估、拒绝函与版本边界冻结" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
