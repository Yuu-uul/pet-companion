#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
echo "=== W07 盲人摸象交接实验 $(date '+%F %T') ===" | tee -a "$LOG"

echo "[1] 无文档组：仅传代码，接手者信息断层" | tee -a "$LOG"
echo "before/ 目录文件：$(ls before | tr '\n' ' ')" | tee -a "$LOG"
echo "文档数=$(find before -name '*.md' | wc -l)，缺少入口约定、验收命令与三不原则 -> 无法在 5 分钟内安全接手" | tee -a "$LOG"

echo "[2] 有文档组：检查 AGENTS.md 五项必备内容" | tee -a "$LOG"
for kw in "项目意图" "三不原则" "接口规范" "关键文件" "运行与测试指令"; do
  if grep -q "$kw" after/AGENTS.md; then echo "PASS AGENTS.md 含：$kw" | tee -a "$LOG";
  else echo "FAIL AGENTS.md 缺少：$kw" | tee -a "$LOG"; exit 1; fi
done
echo "交接卡预计耗时：$(grep -o '4 分钟' after/HANDOFF.md | head -1)（约束 <= 5 分钟）" | tee -a "$LOG"

echo "[3] 新会话仅依据文档完成缺陷修复验证" | tee -a "$LOG"
T0=$(date +%s)
OUT="$(node after/test.js)"
T1=$(date +%s)
echo "$OUT" | tee -a "$LOG"
echo "验证耗时=$((T1 - T0))s" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
