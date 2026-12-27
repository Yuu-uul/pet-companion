# 贡献指南

## 环境要求
- 纯前端静态页面，零第三方运行时依赖；
- 验证脚本需要 Node.js 18+ 与 Git 2.30+。

## 提交前检查
1. `node --check script.js`
2. `npm run verify`
3. `bash micro-experiments/w12-blind-test/blind-test.sh`
4. 每条提交只解决一个明确意图（原子提交），提交信息格式：`feat|fix|docs|test|chore: 简明意图`

## 三不原则（当前版本 v1.0）
1. 不做云端账号与跨设备实时同步；
2. 不做第三方付费大模型 API 直连；
3. 不做 3D 渲染与复杂游戏化系统。

## AI 协作要求
- 先读 `AGENTS.md` 再动手；
- 意图先于代码，逐行审查 Diff，单工作区串行写入；
- 严禁将真实密钥、个人敏感数据写入代码库。
