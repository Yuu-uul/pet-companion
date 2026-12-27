#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
PASS=0
FAIL=0
FAILED_LIST=""
mapfile -t EXPERIMENTS < <(find . -mindepth 1 -maxdepth 1 -type d -name 'w[0-9][0-9]-*' | sort)
if [ "${#EXPERIMENTS[@]}" -ne 12 ]; then
  echo "微实验目录数量错误: 期望 12，实际 ${#EXPERIMENTS[@]}"
  exit 1
fi
for d in "${EXPERIMENTS[@]}"; do
  [ -f "$d/verify.sh" ] || { echo "缺少验证脚本: $d/verify.sh"; exit 1; }
  printf '>>> %s ... ' "$d"
  log_file="$(mktemp)"
  if bash "$d/verify.sh" > "$log_file" 2>&1; then
    echo "PASS"; PASS=$((PASS+1))
  else
    echo "FAIL"; FAIL=$((FAIL+1)); FAILED_LIST="$FAILED_LIST $d"
    tail -20 "$log_file"
  fi
  rm -f "$log_file"
done
echo "=========================================="
echo "微实验总验证: PASS=$PASS FAIL=$FAIL"
if [ "$FAIL" -gt 0 ]; then echo "失败项:$FAILED_LIST"; exit 1; fi
