import { readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = dirname(fileURLToPath(import.meta.url));
const ROOT = resolve(__dirname, '..');
const DATA_DIR = resolve(ROOT, 'data');
const CONFIG_PATH = resolve(DATA_DIR, 'growth-config.json');
const LOCAL_PATH = resolve(DATA_DIR, 'body-metrics.local.json');

function readJSON(path) {
  if (!existsSync(path)) {
    return null;
  }
  try {
    return JSON.parse(readFileSync(path, 'utf-8'));
  } catch {
    return null;
  }
}

function writeJSON(path, data) {
  if (!existsSync(DATA_DIR)) {
    mkdirSync(DATA_DIR, { recursive: true });
  }
  writeFileSync(path, JSON.stringify(data, null, 2) + '\n', 'utf-8');
}

function validateMetric(metric, index) {
  const errors = [];
  const prefix = `指标[${index}]`;

  if (!metric || typeof metric !== 'object') {
    errors.push(`${prefix}: 不是有效对象`);
    return errors;
  }

  if (!metric.id || !/^[a-zA-Z0-9-]+$/.test(metric.id)) {
    errors.push(`${prefix}: id 必须是英文、数字和短横线，当前值: ${metric.id}`);
  }

  if (!metric.name || typeof metric.name !== 'string' || !metric.name.trim()) {
    errors.push(`${prefix}: name 不能为空`);
  }

  if (!metric.unit || typeof metric.unit !== 'string' || !metric.unit.trim()) {
    errors.push(`${prefix}: unit 不能为空`);
  }

  if (metric.enabled !== undefined && typeof metric.enabled !== 'boolean') {
    errors.push(`${prefix}: enabled 必须是布尔值`);
  }

  if (metric.order !== undefined && (typeof metric.order !== 'number' || !Number.isFinite(metric.order))) {
    errors.push(`${prefix}: order 必须是数字`);
  }

  if (metric.targetValue !== null && metric.targetValue !== undefined) {
    if (typeof metric.targetValue !== 'number' || !Number.isFinite(metric.targetValue)) {
      errors.push(`${prefix}: targetValue 必须是数字或 null`);
    }
  }

  return errors;
}

function validateRecord(record, index, metricIds) {
  const errors = [];
  const prefix = `记录[${index}]`;

  if (!record || typeof record !== 'object') {
    errors.push(`${prefix}: 不是有效对象`);
    return errors;
  }

  if (!record.id || typeof record.id !== 'string') {
    errors.push(`${prefix}: id 不能为空`);
  }

  if (!record.metricId || typeof record.metricId !== 'string') {
    errors.push(`${prefix}: metricId 不能为空`);
  } else if (!metricIds.has(record.metricId)) {
    errors.push(`${prefix}: 未知指标 ID "${record.metricId}"，请在 growth-config.json 中定义`);
  }

  if (!record.date || !/^\d{4}-\d{2}-\d{2}$/.test(record.date)) {
    errors.push(`${prefix}: date 格式应为 YYYY-MM-DD，当前值: ${record.date}`);
  }

  if (record.value === undefined || record.value === null || typeof record.value !== 'number' || !Number.isFinite(record.value)) {
    errors.push(`${prefix}: value 必须是有效数字，当前值: ${record.value}`);
  }

  if (record.note !== undefined && record.note !== null && typeof record.note !== 'string') {
    errors.push(`${prefix}: note 必须是字符串`);
  }

  return errors;
}

function cmdMetricList() {
  const config = readJSON(CONFIG_PATH);

  if (!config) {
    console.log('错误: 找不到 growth-config.json');
    process.exit(1);
  }

  const metrics = config.bodyMetrics || [];
  if (metrics.length === 0) {
    console.log('暂无已配置指标。');
    return;
  }

  const enabled = metrics.filter((m) => m.enabled !== false);
  const disabled = metrics.filter((m) => m.enabled === false);

  console.log('已启用指标:');
  enabled
    .sort((a, b) => (a.order || 0) - (b.order || 0))
    .forEach((m) => {
      const target = m.targetValue != null ? ` (目标: ${m.targetValue} ${m.unit})` : '';
      console.log(`  ${m.id}  ${m.name}  ${m.unit}${target}`);
    });

  if (disabled.length > 0) {
    console.log('\n已停用指标:');
    disabled
      .sort((a, b) => (a.order || 0) - (b.order || 0))
      .forEach((m) => {
        console.log(`  ${m.id}  ${m.name}  ${m.unit}`);
      });
  }

  console.log(`\n共 ${metrics.length} 个指标 (${enabled.length} 启用, ${disabled.length} 停用)`);
}

function cmdMetricAdd(args) {
  if (args.length < 3) {
    console.log('用法: node tools/growth-cli.mjs metric:add <id> <name> <unit>');
    console.log('示例: node tools/growth-cli.mjs metric:add weight 体重 kg');
    process.exit(1);
  }

  const [id, ...rest] = args;
  const unit = rest.pop();
  const name = rest.join(' ');

  if (!/^[a-zA-Z0-9-]+$/.test(id)) {
    console.log(`错误: id 只能包含英文字母、数字和短横线，当前值: ${id}`);
    process.exit(1);
  }

  if (!name.trim()) {
    console.log('错误: name 不能为空');
    process.exit(1);
  }

  if (!unit.trim()) {
    console.log('错误: unit 不能为空');
    process.exit(1);
  }

  const config = readJSON(CONFIG_PATH);

  if (!config) {
    console.log('错误: 找不到 growth-config.json');
    process.exit(1);
  }

  if (!Array.isArray(config.bodyMetrics)) {
    config.bodyMetrics = [];
  }

  const existing = config.bodyMetrics.find((m) => m.id === id);
  if (existing) {
    console.log(`错误: 指标 "${id}" 已存在 (${existing.name})`);
    process.exit(1);
  }

  const maxOrder = config.bodyMetrics.reduce((max, m) => Math.max(max, m.order || 0), 0);

  config.bodyMetrics.push({
    id,
    name: name.trim(),
    unit: unit.trim(),
    enabled: true,
    order: maxOrder + 10,
    targetValue: null
  });

  writeJSON(CONFIG_PATH, config);
  console.log(`已添加指标: ${id}  ${name.trim()}  ${unit.trim()}`);
}

function cmdMetricRecord(args) {
  if (args.length < 2) {
    console.log('用法: node tools/growth-cli.mjs metric:record <metricId> <value> [date] [note]');
    console.log('示例: node tools/growth-cli.mjs metric:record weight 72.5');
    console.log('示例: node tools/growth-cli.mjs metric:record weight 72.5 2026-05-23');
    console.log('示例: node tools/growth-cli.mjs metric:record weight 72.5 2026-05-23 "晨起空腹"');
    process.exit(1);
  }

  const config = readJSON(CONFIG_PATH);

  if (!config) {
    console.log('错误: 找不到 growth-config.json');
    process.exit(1);
  }

  const metrics = config.bodyMetrics || [];
  const metricIds = new Set(metrics.map((m) => m.id));
  const metricId = args[0];
  const value = Number(args[1]);

  if (!metricIds.has(metricId)) {
    console.log(`错误: 未知指标 ID "${metricId}"`);
    console.log(`可用指标: ${metrics.map((m) => m.id).join(', ')}`);
    process.exit(1);
  }

  if (!Number.isFinite(value)) {
    console.log(`错误: value 必须是有效有限数字，当前值: ${args[1]}`);
    process.exit(1);
  }

  let date;
  if (args.length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(args[2])) {
    date = args[2];
  } else if (args.length >= 3) {
    console.log(`错误: date 格式应为 YYYY-MM-DD，当前值: ${args[2]}`);
    process.exit(1);
  } else {
    date = new Date().toISOString().slice(0, 10);
  }

  let note = '';
  if (args.length >= 4) {
    note = args.slice(3).join(' ');
  }

  let localData;
  if (existsSync(LOCAL_PATH)) {
    localData = readJSON(LOCAL_PATH);
    if (!localData) {
      console.log('错误: body-metrics.local.json 存在但无法解析为有效 JSON。');
      console.log('请先检查并修复该文件，或从备份恢复后再重新记录。');
      process.exit(1);
    }
    if (!Array.isArray(localData.records)) {
      console.log('错误: body-metrics.local.json 中 records 字段不是有效数组。');
      console.log('请先检查并修复该文件，或从备份恢复后再重新记录。');
      process.exit(1);
    }
  } else {
    localData = { version: '0.2.0', records: [] };
  }

  const recId = `rec_${date}_${metricId}`;
  const existingIndex = localData.records.findIndex((r) => r.id === recId);

  const record = {
    id: recId,
    metricId,
    date,
    value,
    note
  };

  if (existingIndex >= 0) {
    localData.records[existingIndex] = record;
    console.log(`已更新记录: ${recId}`);
  } else {
    localData.records.push(record);
    console.log(`已添加记录: ${recId}`);
  }

  console.log(`  指标: ${metricId}  数值: ${value}  日期: ${date}${note ? '  备注: ' + note : ''}`);

  writeJSON(LOCAL_PATH, localData);
}

function cmdValidate() {
  let allErrors = [];
  let passed = true;

  const config = readJSON(CONFIG_PATH);

  if (!config) {
    console.log('[错误] 找不到 growth-config.json');
    process.exit(1);
  }

  if (!config.version) {
    allErrors.push('growth-config.json: 缺少 version 字段');
  }

  if (!Array.isArray(config.bodyMetrics)) {
    allErrors.push('growth-config.json: bodyMetrics 必须是数组');
  } else {
    const ids = new Set();
    config.bodyMetrics.forEach((metric, i) => {
      const errors = validateMetric(metric, i);
      allErrors.push(...errors);

      if (metric && metric.id) {
        if (ids.has(metric.id)) {
          allErrors.push(`growth-config.json: 指标 ID "${metric.id}" 重复`);
        }
        ids.add(metric.id);
      }
    });

    const metricIds = new Set(config.bodyMetrics.map((m) => m && m.id).filter(Boolean));

    if (existsSync(LOCAL_PATH)) {
      const localData = readJSON(LOCAL_PATH);

      if (!localData) {
        allErrors.push('body-metrics.local.json: 文件无法解析为 JSON');
      } else {
        if (!localData.version) {
          allErrors.push('body-metrics.local.json: 缺少 version 字段');
        }

        if (!Array.isArray(localData.records)) {
          allErrors.push('body-metrics.local.json: records 必须是数组');
        } else {
          const recordIds = new Set();
          localData.records.forEach((record, i) => {
            const errors = validateRecord(record, i, metricIds);
            allErrors.push(...errors);

            if (record && record.id) {
              if (recordIds.has(record.id)) {
                allErrors.push(`body-metrics.local.json: 记录 ID "${record.id}" 重复`);
              }
              recordIds.add(record.id);
            }
          });
        }
      }
    } else {
      console.log('[提示] body-metrics.local.json 不存在，跳过记录校验。');
    }
  }

  if (allErrors.length > 0) {
    console.log('校验发现问题:\n');
    allErrors.forEach((err) => console.log(`  - ${err}`));
    passed = false;
  }

  if (passed) {
    console.log('校验通过。');
    const metrics = config.bodyMetrics || [];
    const enabledCount = metrics.filter((m) => m.enabled !== false).length;
    console.log(`  指标: ${metrics.length} 个 (${enabledCount} 启用)`);

    if (existsSync(LOCAL_PATH)) {
      const localData = readJSON(LOCAL_PATH);
      const recordCount = (localData && localData.records) ? localData.records.length : 0;
      console.log(`  记录: ${recordCount} 条`);
    }

    process.exit(0);
  } else {
    console.log(`\n共 ${allErrors.length} 个问题。`);
    process.exit(1);
  }
}

function showHelp() {
  console.log('个人成长系统 CLI - v0.2.0');
  console.log('');
  console.log('命令:');
  console.log('  metric:list                    列出所有已配置的身体指标');
  console.log('  metric:add <id> <name> <unit>  新增一个身体指标');
  console.log('  metric:record <id> <value>     记录一次身体数据');
  console.log('           [date] [note]         (日期默认今天，备注可选)');
  console.log('  validate                       校验所有数据文件');
  console.log('');
  console.log('示例:');
  console.log('  node tools/growth-cli.mjs metric:list');
  console.log('  node tools/growth-cli.mjs metric:add weight 体重 kg');
  console.log('  node tools/growth-cli.mjs metric:record weight 72.5');
  console.log('  node tools/growth-cli.mjs metric:record weight 72.5 2026-05-23 "晨起空腹"');
  console.log('  node tools/growth-cli.mjs validate');
}

const [,, command, ...args] = process.argv;

switch (command) {
  case 'metric:list':
    cmdMetricList();
    break;
  case 'metric:add':
    cmdMetricAdd(args);
    break;
  case 'metric:record':
    cmdMetricRecord(args);
    break;
  case 'validate':
    cmdValidate();
    break;
  default:
    showHelp();
    break;
}
