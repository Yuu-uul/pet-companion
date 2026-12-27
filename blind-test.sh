#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
REPO="$(cd ../.. && pwd)"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT

echo "=== 纯净环境盲测：严格依据 README 起步 ==="
echo "源仓库=$REPO"
echo "干净目录=$WORK"
# 只复制公开文件，排除 .git 与历史，模拟同伴拿到源码包
cp "$REPO"/index.html "$REPO"/script.js "$REPO"/style.css "$WORK"/ 2>/dev/null || true
cp "$REPO"/README.md "$REPO"/LICENSE "$REPO"/CONTRIBUTING.md "$REPO"/AGENTS.md "$WORK"/ 2>/dev/null || true
mkdir -p "$WORK/micro-experiments"
cp "$REPO"/micro-experiments/README.md "$REPO"/micro-experiments/run-all.sh "$WORK/micro-experiments"/ 2>/dev/null || true
cd "$WORK"

BLOCKERS=0
echo "[步骤1] 检查 README 起步说明"
if [ ! -f README.md ]; then echo "卡点: 缺少 README.md"; BLOCKERS=$((BLOCKERS+1));
elif ! grep -q "快速起步" README.md; then echo "卡点: README 缺少『快速起步』章节"; BLOCKERS=$((BLOCKERS+1));
else echo "PASS: README 含快速起步"; fi

echo "[步骤2] 检查前端入口文件与脚本语法"
for f in index.html script.js style.css; do
  if [ -f "$f" ]; then echo "PASS: $f 存在"; else echo "卡点: 缺少 $f"; BLOCKERS=$((BLOCKERS+1)); fi
done
env -i PATH="$PATH" node --check script.js && echo "PASS: script.js 语法校验通过"

echo "[步骤3] 检查开源合规与贡献文档"
for f in LICENSE CONTRIBUTING.md AGENTS.md; do
  if [ -f "$f" ]; then echo "PASS: $f 存在"; else echo "卡点: 缺少 $f"; BLOCKERS=$((BLOCKERS+1)); fi
done

echo "[步骤4] 按 README 执行微实验抽样验证（避免与总入口递归）"
if [ -x "$REPO/micro-experiments/run-all.sh" ] && [ -x "$REPO/micro-experiments/w01-run-crash/verify.sh" ]; then
  cp -r "$REPO/micro-experiments/w01-run-crash" "$WORK/micro-experiments/"
  cp -r "$REPO/micro-experiments/w10-regression-sniper" "$WORK/micro-experiments/"
  env -i PATH="$PATH" HOME="$WORK" bash micro-experiments/w01-run-crash/verify.sh > "$WORK/w01.log" 2>&1
  env -i PATH="$PATH" HOME="$WORK" bash micro-experiments/w10-regression-sniper/verify.sh > "$WORK/w10.log" 2>&1
  echo "PASS: 纯净环境抽样验证退出码=0"
  tail -2 "$WORK/w01.log"
  tail -2 "$WORK/w10.log"
else
  echo "卡点: 缺少可执行的总验证脚本或实验脚本"; BLOCKERS=$((BLOCKERS+1))
fi
echo "盲测卡点数=$BLOCKERS"
[ "$BLOCKERS" -eq 0 ]
