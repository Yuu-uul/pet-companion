# 两小时内可验收的微型里程碑（DoD 拆解）

| 编号 | 里程碑 | 验收命令/条件 | 预计耗时 |
| --- | --- | --- | --- |
| M1 | 补齐 README 起步说明与 LICENSE | `blind-test.sh` 通过 | 20 min |
| M2 | 建立 AGENTS.md 上下文控制面 | 五项必备章节齐全 | 20 min |
| M3 | 完成 W01—W04 基线碰撞实验 | `bash w0{1..4}/verify.sh` 全 PASS | 30 min |
| M4 | 完成 W05—W08 契约与范围实验 | `bash w0{5..8}/verify.sh` 全 PASS | 30 min |
| M5 | 完成 W09—W12 集成与交付实验 | `bash run-all.sh` 全 PASS | 20 min |

**DoD 定义**：代码干净（工作区无未提交改动）、测试通过（验证脚本 PASS）、文档同步（README/证据已更新）三者同时满足才算 Done。
