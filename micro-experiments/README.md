# 高职《人机协同编程与工作流基础》微实验成果集

- **课程标准来源**：https://ai.openkub.com/courses/human-ai-programming/ （2026.09.20-r1 · 高职 2026 级课程组审阅稿）
- **承载仓库**：https://github.com/Yuu-uul/pet-companion
- **双层架构**：共同微实验（课堂基准，本目录 W01—W12）＋自选作品持续迭代（仓库原有电子宠物应用）

## 一键运行全部微实验

```bash
bash micro-experiments/run-all.sh
```

每个实验目录内的 `verify.sh` 均可单独运行，并把真实执行输出写入该目录的 `evidence.txt`。实验说明统一使用 `notes.md`，不再为每个实验创建 README。

## 网站考核标准与微实验对照表

| 周次 | 单元 | 终端微实验（课堂基准） | 对应考核作业 | 本仓库目录 | 状态 |
| --- | --- | --- | --- | --- | --- |
| 1 | U1 | 运行崩溃实验（依赖缺失与验收契约） | A1 / 8分 | `w01-run-crash` | 已完成 |
| 2 | U1 | 覆盖灾难与安全恢复（`git diff` / 原子提交 / `git restore --worktree`） | A2 / 8分 | `w02-safe-restore` | 已完成 |
| 3 | U2 | 并发推送冲突碰撞（`non-fast-forward`）＋三不原则 | A3 证据 | `w03-push-collision` | 已完成 |
| 4 | U2 | 双分支方案决斗（`feat/plan-a-regex` vs `feat/plan-b-split`） | A3 / 8分 | `w04-branch-duel` | 已完成 |
| 5 | U3 | Schema 契约断裂惨剧（TypeError 与 JSON Schema） | A4 证据 | `w05-schema-contract` | 已完成 |
| 6 | U3 | 多智能体并发污染灾难（串行审查对比） | A4 证据 | `w06-multi-agent-pollution` | 已完成 |
| 7 | U3 | 盲人摸象交接实验（`AGENTS.md` + 交接卡） | A4 / 8分 | `w07-blind-handoff` | 已完成 |
| 8 | U4 | 需求狂欢节裁剪（三不原则 + Issue + 技术拒绝函） | A5 证据 | `w08-scope-cut` | 已完成 |
| 9 | U4 | 静默冲突与集成陷阱（自动合并成功但逻辑错误 + MR 评审） | A5 证据 | `w09-silent-merge` | 已完成 |
| 10 | U4 | 虚假修复与回归狙击（回归测试套件） | A5 / 8分 | `w10-regression-sniper` | 已完成 |
| 11 | U5 | 虚实进度对比（原子提交树 + DoD 微里程碑） | A6 证据 | `w11-progress-audit` | 已完成 |
| 12 | U5 | 跨环境盲测复现（README 起步 + 许可证合规） | A6 / 8分 | `w12-blind-test` | 已完成 |

**第 13 周（非终端微实验）**：重构早期代码、清偿技术债务、AI 协同效能复盘 → A7（6 分）、A8（6 分）。
**第 14 周（非终端微实验）**：90 分钟期末现场综合实操考核（40 分）。

## 考核结构核对（课程标准第六节）

- 过程性考核：A1—A8 共 60 分（A1/A2/A3/A4/A5/A6 各 8 分，A7/A8 各 6 分）；
- 期末现场综合实操：40 分（任务分解与契约 8 分、人机协同与差异审查 20 分、回归验证与无损交付 12 分）。

## 目录清理说明

目录整理后，应用入口保留在仓库根目录，早期原型位于 `prototypes/AI-Pet/`，12 个微实验位于本目录下。根目录只保留项目级 README，实验总索引使用本文件。
