'use strict';
const schema = require('../schema.json');
const { validate } = require('./validator');
const { collect } = require('./collector');

function processEvent(event) {
  const errors = validate(event, schema);
  if (errors.length) throw new Error(`契约校验失败:\n- ${errors.join('\n- ')}`);
  return `${event.userId.toUpperCase()}@${event.timestamp.slice(0, 10)}:${event.action}`;
}

if (require.main === module) console.log(processEvent(collect()));
module.exports = { processEvent };
