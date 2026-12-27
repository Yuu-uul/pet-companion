#!/usr/bin/env bash
set -euo pipefail
HERE="$(cd "$(dirname "$0")" && pwd)"
cd "$HERE"
LOG="$HERE/evidence.txt"
: > "$LOG"
WORK="$(mktemp -d)"
trap 'rm -rf "$WORK"' EXIT
cfg() { git -C "$1" config user.name "$2"; git -C "$1" config user.email "$2@example.edu"; }

echo "=== W03 并发推送冲突碰撞 $(date '+%F %T') ===" | tee -a "$LOG"
git init -q --bare -b main "$WORK/origin.git"
git clone -q "$WORK/origin.git" "$WORK/dev-a"
cfg "$WORK/dev-a" "dev-a"
cd "$WORK/dev-a"
echo '{"owner":"dev-a","version":"0.1.0"}' > meta.json
git add meta.json && git commit -q -m "chore: 初始化项目元数据"
git push -q -u origin main
echo "[1] 远程基线已建立" | tee -a "$LOG"

git clone -q "$WORK/origin.git" "$WORK/dev-b"
cfg "$WORK/dev-b" "dev-b"
cd "$WORK/dev-a"
echo '{"owner":"dev-a","version":"0.1.0","reviewer":"dev-a"}' > meta.json
git add meta.json && git commit -q -m "chore: A 声明评审人"
git push -q origin main
echo "[2] dev-a 推送成功" | tee -a "$LOG"

cd "$WORK/dev-b"
echo '{"owner":"dev-b","version":"0.1.0","contact":"dev-b"}' > meta.json
git add meta.json && git commit -q -m "chore: B 更新负责人元数据"
set +e
git push origin main > "$WORK/push-b.out" 2>&1
PUSH_EXIT=$?
set -e
cat "$WORK/push-b.out" | tee -a "$LOG"
echo "push_exit=$PUSH_EXIT" | tee -a "$LOG"
if [ "$PUSH_EXIT" -eq 0 ] || ! grep -qiE "non-fast-forward|rejected" "$WORK/push-b.out"; then
  echo "FAIL: 未复现预期的拒推报错" | tee -a "$LOG"; exit 1
fi

echo "[3] 核查远程状态与分支指针" | tee -a "$LOG"
git fetch -q origin
git log --oneline --graph --all --decorate | tee -a "$LOG"
echo "[4] 三不原则声明检查" | tee -a "$LOG"
grep -c '^[1-3]\. \*\*不做' "$HERE/PRD.md" | xargs -I{} echo "PRD 中三不原则条数={}" | tee -a "$LOG"
echo "PASS: 已复现并发拒推并完成远程状态排查" | tee -a "$LOG"
echo "=== RESULT: PASS ===" | tee -a "$LOG"
