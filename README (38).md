# W05 Schema 契约断裂惨剧

- **对应课程**：高职《人机协同编程与工作流基础》第 5 周 · U3
- **考核落点**：A4 系统契约、AI 上下文与无损交接（8 分）
- **工程命题**：《概念完整性》——接口契约必须先于独立实现

## 实验目标

采集模块输出嵌套 JSON，处理模块按平面键取值导致 `TypeError` 崩溃；通过制定并强制执行严格的 JSON Schema 契约与字段适配，消除集成故障。

## 运行方式

```bash
cd micro-experiments/w05-schema-contract
bash verify.sh
```

## 验收标准

1. 复现 `broken/` 联调崩溃；
2. `schema.json` 明确字段路径、类型、必填项与格式约束；
3. `fixed/validator.js` 在运行时执行契约校验，违约输入给出清晰报错；
4. 契约一致时全流程输出正确，并记录 `git log -S` 追溯方法。
