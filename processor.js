// 处理模块：按平面字典键名直接取值（与采集模块静默不一致）
const { collect } = require('./collector');

function processEvent(event) {
  const label = event.userId.toUpperCase();          // 字段缺失 -> TypeError
  const day = event.timestamp.slice(0, 10);           // 字段缺失 -> TypeError
  return `${label}@${day}:${event.action}`;
}

if (require.main === module) console.log(processEvent(collect()));
