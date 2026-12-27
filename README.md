# 小狐狸陪伴 · pet-companion

一个零第三方运行时依赖的纯前端互动电子宠物应用：宠物状态展示、食物拍照/上传与预览、今日饮食记录、同步动作与环境信息。

## 快速起步

无需安装任何依赖，直接用浏览器打开 `index.html` 即可运行：

```bash
# 方式一：直接打开
# 在浏览器中打开 ./index.html

# 方式二：本地静态服务（可选）
python3 -m http.server 8000
# 浏览器访问 http://localhost:8000
```

前端脚本语法检查（Node.js 18+）：

```bash
node --check script.js
```

## 文件说明

| 文件 | 作用 |
| --- | --- |
| `index.html` | 页面结构与交互入口 |
| `script.js` | 宠物状态、饮食记录与交互逻辑 |
| `style.css` | 页面样式 |
| `prototypes/AI-Pet/index.html` | 早期原型页面（保留） |
| `AGENTS.md` | AI 协作与接手约束（上下文控制面） |
| `CONTRIBUTING.md` | 贡献与提交约定 |
| `micro-experiments/` | 高职课程 12 个终端微实验成果与验证证据 |
| `docs/` | 过程规则、交接资料与工程决策 |

`prototypes/AI-Pet/` 仅作为早期原型归档，当前应用入口仍是根目录的 `index.html`。

## 工程验证

```bash
bash micro-experiments/run-all.sh
```

详见 [微实验成果索引](micro-experiments/README.md)。每个实验目录使用 `notes.md` 保存说明，避免重复的 README 文件。

## 许可证

MIT，见 [LICENSE](LICENSE)。本项目无第三方运行时依赖。
