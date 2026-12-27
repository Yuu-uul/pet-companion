// 采集模块：按 schema.json 契约输出规范化事件
function collect() {
  return {
    userId: 'u_1001',
    timestamp: '2026-09-20T10:00:00Z',
    action: 'feed',
  };
}
module.exports = { collect };
