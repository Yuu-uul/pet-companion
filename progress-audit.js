'use strict';
const fs = require('fs');
const path = require('path');
const { execFileSync } = require('child_process');

const repo = path.resolve(__dirname, '../..');
function git(...args) {
  try { return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8' }).trim(); }
  catch { return ''; }
}

const commits = git('log', '--format=%h %s').split('\n').filter(Boolean);
const atomic = commits.filter(line => {
  const hash = line.split(' ')[0];
  const files = git('show', '--pretty=', '--name-only', hash).split('\n').filter(Boolean);
  return files.length <= 3;
});
const checks = [
  ['README 文档', fs.existsSync(path.join(repo, 'README.md'))],
  ['开源许可证', fs.existsSync(path.join(repo, 'LICENSE'))],
  ['贡献指南', fs.existsSync(path.join(repo, 'CONTRIBUTING.md'))],
  ['上下文控制面 AGENTS.md', fs.existsSync(path.join(repo, 'AGENTS.md'))],
  ['微实验索引', fs.existsSync(path.join(repo, 'micro-experiments', 'README.md'))],
  ['一键总验证脚本', fs.existsSync(path.join(repo, 'micro-experiments', 'run-all.sh'))],
];
const passed = checks.filter(([, ok]) => ok).length;
console.log('=== 客观进度审计（基于真实仓库状态）===');
console.log(`提交总数: ${commits.length}`);
console.log(`原子提交数(<=3文件): ${atomic.length} (${commits.length ? (atomic.length / commits.length * 100).toFixed(1) : 0}%)`);
for (const [name, ok] of checks) console.log(`  ${ok ? '[x]' : '[ ]'} ${name}`);
console.log(`DoD 文档/资产达成率: ${passed}/${checks.length}`);
console.log('判定依据: git log --oneline + 文件存在性 + 一键验证能力');
