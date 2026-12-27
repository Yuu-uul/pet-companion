# W03 并发推送冲突碰撞

- **对应课程**：高职《人机协同编程与工作流基础》第 3 周 · U2
- **考核落点**：A3 两套方案探索与分支取舍（8 分）的前置证据
- **工程命题**：Git 诞生史与分布式协作哲学；“三不原则”界定边界

## 实验目标

两人结对克隆同一远程仓库，分别修改同一文件元数据并先后推送到 `main`，后推送者亲历 `[rejected] ... (non-fast-forward)` 拒推报错；通过 `git fetch` / `git log --graph` 核查远程状态与分支指针，并用三不原则声明项目边界。

## 运行方式

```bash
cd micro-experiments/w03-push-collision
bash verify.sh
```

## 验收标准

1. 第二个推送者必须收到 `non-fast-forward` 拒推；
2. 能解释“本地 HEAD 不是远程 main 的后代”这一根因；
3. `PRD.md` 中明确声明本项目当前绝不做的三件事。
