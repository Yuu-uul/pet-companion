# AGENTS.md — pet-companion 上下文控制面

## 1. 项目意图
纯前端零依赖电子宠物陪伴应用，交付目标是「可运行、可复现、可交接」的小型作品，同时承载高职课程 12 个终端微实验证据链。

## 2. 三不原则
1. 不做云端账号与跨设备实时同步；
2. 不做第三方付费大模型 API 直连，严禁真实密钥入库；
3. 不做 3D 渲染与复杂游戏化系统。

## 3. 接口与契约规范
- 前端状态持久化键：`petState`、`dietRecords`（localStorage）；
- 微实验统一入口：每个 `micro-experiments/wXX-*/verify.sh`，输出 `evidence.txt`；
- 总验证命令：`bash micro-experiments/run-all.sh`。

## 4. 关键文件说明
- `index.html` / `script.js` / `style.css`：应用主体，保持零第三方运行时依赖；
- `prototypes/AI-Pet/index.html`：早期原型，勿删除；
- `micro-experiments/`：12 个课程微实验，各目录独立可运行，不修改应用主体代码。

## 5. 运行与测试指令
```bash
node --check script.js
bash micro-experiments/run-all.sh
bash micro-experiments/w12-blind-test/blind-test.sh
```
