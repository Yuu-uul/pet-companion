'use strict';
// 零依赖 JSON Schema 子集校验器（支持 type / required / properties / pattern / enum / additionalProperties）
function validate(instance, schema, path = '$') {
  const errors = [];
  if (schema.type === 'object') {
    if (typeof instance !== 'object' || instance === null || Array.isArray(instance)) {
      return [`${path}: 期望 object`];
    }
    for (const key of schema.required || []) {
      if (!(key in instance)) errors.push(`${path}.${key}: 缺少必填字段`);
    }
    for (const [key, value] of Object.entries(instance)) {
      const prop = (schema.properties || {})[key];
      if (!prop) {
        if (schema.additionalProperties === false) errors.push(`${path}.${key}: 未声明字段`);
        continue;
      }
      errors.push(...validate(value, prop, `${path}.${key}`));
    }
  } else if (schema.type === 'string') {
    if (typeof instance !== 'string') errors.push(`${path}: 期望 string`);
    else if (schema.pattern && !new RegExp(schema.pattern).test(instance)) errors.push(`${path}: 不匹配模式 ${schema.pattern}`);
    else if (schema.enum && !schema.enum.includes(instance)) errors.push(`${path}: 不在允许值 ${schema.enum.join('/')} 内`);
  }
  return errors;
}
module.exports = { validate };
