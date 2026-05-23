# Project Structure

## Root Files

- `README.md`：项目入口和角色导航。
- `AI_RULES.md`：AI 协作、安全和角色边界规则。
- `PRD.md`：当前产品需求摘要。
- `PRD_CURRENT.md`：当前执行范围和下一角色。
- `TASKS.md`：任务清单。
- `BACKLOG.md`：未来候选事项，不放当前版本任务。
- `HANDOFF.md`：跨窗口交接记录。
- `PROJECT_STRUCTURE.md`：项目结构说明。
- `ARCHITECTURE.md`：架构说明。
- `CHANGELOG.md`：变更记录。
- `index.html`：页面入口。
- `styles.css`：页面样式。
- `app.js`：业务逻辑。
- `.gitignore`：建议 v0.2.0 新增，用于排除本地隐私数据，例如 `data/*.local.json`。

## Source Code

当前无 `src/` 目录。v0.1.0 使用根目录三件套：

- `index.html`
- `styles.css`
- `app.js`

v0.2.0 继续保持小型单页结构，不引入框架。Builder 可在 `app.js` 内按身体指标相关函数分区组织代码，避免新手过早面对复杂目录。

## Data

v0.2.0 计划新增：

- `data/growth-config.json`：公开配置，保存默认身体指标定义、单位、排序、启用状态和目标值。
- `data/body-metrics.local.example.json`：本地身体记录模板，不包含真实个人数据，可以提交。
- `data/body-metrics.local.json`：本地真实身体记录，只保存在用户电脑，不应提交。

数据边界：

- 可以提交：默认指标配置、空模板、说明文档。
- 不应提交：真实体重、腰围、臀围、备注等个人身体记录。
- 页面本地数据继续保存在浏览器 localStorage。

## Tools

v0.2.0 计划新增：

- `tools/growth-cli.mjs`：Agent/CLI 的安全操作入口。

建议命令：

```powershell
node tools/growth-cli.mjs metric:list
node tools/growth-cli.mjs metric:add weight 体重 kg
node tools/growth-cli.mjs metric:record weight 72.5
node tools/growth-cli.mjs validate
```

成功标志：

- `metric:list` 能列出已配置指标。
- `metric:add` 能新增一个指标并写入配置文件。
- `metric:record` 能新增一条本地记录。
- `validate` 能发现缺字段、错误数值、未知指标 ID 等问题。

## Docs

- `docs/prd/`：版本化 PRD 文档。
- `docs/archive/`：旧版本任务、交接和状态快照。
- `docs/agent-prompts/`：角色提示词。
- `docs/reports/`：角色交付报告。

## Reports

- `docs/reports/architecture/`
- `docs/reports/implementation/`
- `docs/reports/qa/`
- `docs/reports/review/`
- `docs/reports/devops/`

## Assets

当前未设置独立资源目录。音效由现有前端代码负责。

## Private Data

当前无 `.env`、密钥或外部账号配置。

v0.2.0 起，`data/body-metrics.local.json` 视为个人隐私数据。它不是密钥，但包含真实身体记录，处理时按隐私文件对待：

- 不写死进 `app.js`。
- 不上传到公网。
- 不提交到远程仓库。
- 不在报告中展示真实数值。

## Ownership

- PM：需求、任务、交接。
- Builder：业务代码实现。
- QA：功能验收和复现报告。
- Architect：架构文档和边界。
- DevOps/GitHub：仅在需要建库、提交、部署时进入。

## Validation Commands

当前项目无需安装依赖。

```powershell
# 查看项目文件
Get-ChildItem

# 浏览器打开 index.html 后手动验收
```

成功标志：

- 浏览器能打开页面。
- 完成任务后页面有奖励反馈。
- 刷新后本地数据仍保留。

v0.2.0 建议 Builder 完成后增加以下验证：

```powershell
# 查看新增数据和工具文件
Get-ChildItem data, tools

# 校验 CLI 数据结构
node tools/growth-cli.mjs validate

# 查看 CLI 是否能读取指标
node tools/growth-cli.mjs metric:list

# 人工打开 index.html 验收身体数据页面
```

成功标志：

- `data/growth-config.json` 存在，默认身体指标完整。
- `data/body-metrics.local.example.json` 存在，且不包含真实身体数据。
- `node tools/growth-cli.mjs validate` 输出通过。
- 打开 `index.html` 后可以录入、编辑、删除身体记录，刷新后仍保留。
