# Architecture

## Goals

- 用最低门槛实现一个可玩的手机网页原型。
- 让开发新手能看懂文件分工。
- 先验证产品体验，再决定是否升级为框架项目或 iOS App。
- v0.2.0 新增身体数据记录时，保持个人隐私数据和业务代码分离。
- 通过固定 JSON 文件和 CLI 命令给 Agent 一个安全入口，避免 Agent 随意修改业务代码。

## Tech Stack

- HTML：页面结构。
- CSS：手机尺寸布局和 RPG 风格。
- JavaScript：状态、任务、奖励、弹窗、音效、本地保存。
- localStorage：浏览器本地数据保存。
- JSON：保存可被 Agent 和 CLI 读取的配置、身体指标和本地记录文件。
- Node.js 单文件脚本：`tools/growth-cli.mjs`，只使用 Node 内置模块，当前阶段不引入依赖。

## Module Boundaries

- `index.html` 只负责页面结构和元素容器。
- `styles.css` 只负责视觉和布局。
- `app.js` 负责数据、交互、计算和保存。
- `docs/prd/` 负责需求和版本规划。
- 根目录规则文档负责角色协作和交接。
- `data/growth-config.json` 保存公开配置，例如默认身体指标定义、单位、排序和启用状态。这个文件可以提交。
- `data/body-metrics.local.json` 保存个人身体记录和本机私有数据。这个文件不应提交到远程仓库。
- `tools/growth-cli.mjs` 是 Agent/CLI 操作数据文件的唯一入口。Agent 优先运行 CLI 命令，不直接手改业务代码。
- v0.2.0 不把 CLI 和浏览器 localStorage 做自动双向同步。浏览器继续用 localStorage，CLI 先只保证 JSON 文件可校验、可维护。

## Data Flow

```text
用户操作
-> app.js 读取任务和玩家状态
-> 更新经验、技能、等级、称号、连续完成数据
-> 保存到 localStorage
-> 更新 DOM
-> 显示奖励弹窗和音效
```

v0.2.0 身体数据页面流：

```text
打开 index.html
-> app.js 从 localStorage 读取 bodyMetricsState
-> 如果没有本地数据，使用内置默认指标初始化
-> 用户新增/编辑/停用指标或记录数值
-> app.js 校验数值、日期和指标 ID
-> 保存到 localStorage
-> 刷新身体面板和最近记录列表
```

v0.2.0 CLI/Agent 文件流：

```text
Agent 或用户运行 node tools/growth-cli.mjs <command>
-> growth-cli.mjs 读取 data/growth-config.json
-> 必要时读取 data/body-metrics.local.json
-> 校验 JSON 结构、指标 ID、数值、日期
-> 只写回允许修改的数据文件
-> 输出成功或错误信息
```

## v0.2.0 Data Model

### `data/growth-config.json`

用途：公开配置。适合保存默认指标、单位和显示顺序，不保存用户真实身体记录。

建议结构：

```json
{
  "version": "0.2.0",
  "bodyMetrics": [
    {
      "id": "weight",
      "name": "体重",
      "unit": "kg",
      "enabled": true,
      "order": 10,
      "targetValue": null
    }
  ]
}
```

字段规则：

- `id` 使用英文、数字和短横线，作为稳定标识，例如 `weight`、`waist`。
- `name` 是页面显示名，可以是中文。
- `unit` 是单位，例如 `kg`、`cm`、`%`。
- `enabled=false` 表示停用，不等于删除历史记录。
- `targetValue` 可以为空，用户设置目标后再写入数字。

### `data/body-metrics.local.json`

用途：本地个人隐私数据。适合保存真实记录，不适合提交、上传或部署。

建议结构：

```json
{
  "version": "0.2.0",
  "records": [
    {
      "id": "rec_20260523_weight",
      "metricId": "weight",
      "date": "2026-05-23",
      "value": 72.5,
      "note": ""
    }
  ]
}
```

字段规则：

- `metricId` 必须能在配置或 localStorage 指标列表中找到。
- `date` 使用 `YYYY-MM-DD`，避免不同地区日期格式混乱。
- `value` 必须是数字，不能保存诸如 `72kg` 这种带单位字符串。
- `note` 可选，不能用于保存密码、token 或医疗诊断结论。

### Browser localStorage

建议新增 localStorage key：

```text
personalGrowth.bodyMetrics.v1
```

保存内容可以包含：

```json
{
  "metrics": [],
  "records": [],
  "updatedAt": "2026-05-23T00:00:00.000Z"
}
```

兼容规则：

- 不能破坏现有任务、角色、经验、技能等 localStorage 数据。
- 如果旧 key 不存在，就初始化身体指标默认值。
- 如果身体数据解析失败，页面应保留旧数据并提示用户，不应清空全部成长数据。
- 后续如要升级 schema，使用 `version` 或新 key 做迁移。

## Page Modules

v0.2.0 建议在现有单页中新增以下页面模块，不拆框架：

- 身体指标面板：展示启用指标、当前值、目标值和差距。
- 身体记录表单：选择指标、输入日期、数值和备注。
- 最近记录列表：展示最近记录，支持编辑和删除误填记录。
- 指标管理入口：新增、编辑、停用、删除自定义指标。

实现时可以继续放在 `app.js`，但建议 Builder 按区域组织函数，例如：

- `loadBodyMetricsState`
- `saveBodyMetricsState`
- `renderBodyMetrics`
- `renderBodyRecords`
- `handleMetricFormSubmit`
- `handleRecordFormSubmit`
- `validateMetric`
- `validateRecord`

## Risks and Tradeoffs

- 原生 JavaScript 对新手友好，但项目变大后维护成本会上升。
- localStorage 方便原型验证，但不能跨设备同步。
- 手机优先设计适合未来 App 方向，但桌面体验主要作为预览。
- 直接打开 `index.html` 时，浏览器可能无法稳定读取本地 JSON 文件，所以 v0.2.0 页面默认以 localStorage 为主，JSON 文件主要服务 CLI/Agent。
- CLI 写 JSON 文件不会自动同步到已经打开的浏览器页面，这是当前阶段的取舍。
- 身体数据属于隐私数据，任何 Git、部署或分享前都必须检查 `.local.json` 是否被排除。
- 本系统只做个人记录和趋势展示，不输出医疗建议、诊断或健康风险判断。

## Builder Implementation Notes

- 新增 `data/growth-config.json`，写入默认身体指标：体重、腰围、臀围、胸围、肩宽、大腿围、小腿围、体脂率。
- 新增 `data/body-metrics.local.example.json` 作为空模板；真实的 `data/body-metrics.local.json` 由用户或 CLI 本地生成。
- 新增或更新 `.gitignore`，排除 `data/*.local.json`。
- 新增 `tools/growth-cli.mjs`，至少支持 `metric:list`、`metric:add`、`metric:record`、`validate`。
- 页面实现时不要把用户真实体重、腰围、臀围等值写死到 `app.js`。
- CLI 错误信息要简单直接，方便开发新手知道哪里错了。
