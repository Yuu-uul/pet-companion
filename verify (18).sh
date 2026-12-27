#!/usr/bin/env bash
set -u
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"

echo "=== W01 运行崩溃实验验证 $(date '+%F %T') ===" | tee -a "$LOG"
echo "[1] 干净环境复现未声明依赖崩溃" | tee -a "$LOG"
set +e
env -i PATH="$PATH" node broken/app.js > /tmp/w01-broken.out 2>&1
BROKEN_EXIT=$?
set -e
cat /tmp/w01-broken.out | tee -a "$LOG"
echo "broken_exit=$BROKEN_EXIT" | tee -a "$LOG"
if [ "$BROKEN_EXIT" -eq 0 ] || ! grep -q "MODULE_NOT_FOUND" /tmp/w01-broken.out; then
  echo "FAIL: 未复现预期的 MODULE_NOT_FOUND 崩溃" | tee -a "$LOG"; exit 1
fi

echo "[2] 零 node_modules 环境运行修复版并与验收契约比对" | tee -a "$LOG"
env -i PATH="$PATH" node fixed/app.js "$(node -e "console.log(JSON.stringify(require('./fixed/acceptance.json').input))")" > /tmp/w01-fixed.out
cat /tmp/w01-fixed.out | tee -a "$LOG"
node -e '
const fs = require("fs");
const a = require("./fixed/acceptance.json");
const actual = JSON.parse(fs.readFileSync("/tmp/w01-fixed.out", "utf8"));
const ok = Object.keys(a.expected).every(k => JSON.stringify(actual[k]) === JSON.stringify(a.expected[k]));
if (!ok) { console.error("FAIL: 输出与最小验收契约不一致"); process.exit(1); }
console.log("PASS: 输出与最小验收契约一致");
' | tee -a "$LOG"

echo "[3] 验证非法输入被契约校验拦截" | tee -a "$LOG"
node -e '
const { summarize } = require("./fixed/app.js");
const bad = require("./fixed/acceptance.json").invalidInputs;
for (const item of bad) {
  let threw = false;
  try { summarize(item); } catch (e) { threw = e instanceof TypeError; }
  if (!threw) { console.error("FAIL: 非法输入未被拦截", JSON.stringify(item)); process.exit(1); }
  console.log("PASS: 拦截非法输入", JSON.stringify(item));
}
' | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
