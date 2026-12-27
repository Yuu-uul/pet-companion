#!/usr/bin/env bash
set -u
cd "$(dirname "$0")"
PASS=0
FAIL=0
FAILED_LIST=""
for d in w[0-9][0-9]-*; do
  [ -f "$d/verify.sh" ] || continue
  printf '>>> %s ... ' "$d"
  if bash "$d/verify.sh" > "/tmp/$d.all.log" 2>&1; then
    echo "PASS"; PASS=$((PASS+1))
  else
    echo "FAIL"; FAIL=$((FAIL+1)); FAILED_LIST="$FAILED_LIST $d"
    tail -20 "/tmp/$d.all.log"
  fi
done
echo "=========================================="
echo "微实验总验证: PASS=$PASS FAIL=$FAIL"
if [ "$FAIL" -gt 0 ]; then echo "失败项:$FAILED_LIST"; exit 1; fi
