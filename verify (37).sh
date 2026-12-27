#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
echo "=== W05 Schema 契约断裂惨剧 $(date '+%F %T') ===" | tee -a "$LOG"

echo "[1] 复现模块联调崩溃" | tee -a "$LOG"
set +e
node broken/processor.js > /tmp/w05-broken.out 2>&1
CODE=$?
set -e
cat /tmp/w05-broken.out | tee -a "$LOG"
echo "broken_exit=$CODE" | tee -a "$LOG"
if [ "$CODE" -eq 0 ] || ! grep -q "TypeError" /tmp/w05-broken.out; then
  echo "FAIL: 未复现 TypeError 契约崩溃" | tee -a "$LOG"; exit 1
fi

echo "[2] 契约校验修复后运行" | tee -a "$LOG"
OUT="$(node fixed/processor.js)"
echo "$OUT" | tee -a "$LOG"
if [ "$OUT" != "U_1001@2026-09-20:feed" ]; then
  echo "FAIL: 修复后输出不符预期" | tee -a "$LOG"; exit 1
fi

echo "[3] 违约输入拦截验证" | tee -a "$LOG"
node -e '
const { validate } = require("./fixed/validator");
const schema = require("./schema.json");
const bad = [
  { userId: "u_1001", timestamp: "2026-09-20T10:00:00Z", action: "fly" },
  { userId: "bad id!", timestamp: "2026-09-20T10:00:00Z", action: "feed" },
  { userId: "u_1001", action: "feed", extra: true },
];
for (const item of bad) {
  const errors = validate(item, schema);
  if (!errors.length) { console.error("FAIL: 未拦截违约输入", item); process.exit(1); }
  console.log("PASS 拦截:", errors.join("; "));
}
' | tee -a "$LOG"
echo "[4] 契约追溯命令（供 A4 取证）" | tee -a "$LOG"
echo 'git log -S "createdAt" --oneline   # 定位破坏契约的字段变更' | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
