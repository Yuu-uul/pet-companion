// 采集模块：自行决定输出嵌套结构，未与处理模块约定契约
function collect() {
  return {
    user: { id: 'u_1001' },
    createdAt: '2026-09-20T10:00:00Z',
    kind: 'feed',
  };
}
module.exports = { collect };
