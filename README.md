# 个人成长系统

手机尺寸优先的 RPG 个人成长网页原型，用任务、经验、等级、称号和技能成长来管理日常成长。

English project name for GitHub: `personal-growth-rpg`

## Quick Start

直接用浏览器打开 `index.html` 即可预览当前版本。

成功标志：

- 页面能显示角色面板、任务列表和奖励反馈。
- 完成任务后经验、技能、弹窗和音效能正常触发。

## Agent Role Entry

本项目使用 `$project-create-rocky-0-1-0` 规则。

新窗口开始前，先读取：

1. `HANDOFF.md`
2. `TASKS.md`
3. `PRD_CURRENT.md`
4. `PROJECT_STRUCTURE.md`
5. 当前职位提示词：`docs/agent-prompts/<role>.md`

职位提示词：

- PM：`docs/agent-prompts/pm.md`
- Architect：`docs/agent-prompts/architect.md`
- Builder：`docs/agent-prompts/builder.md`
- Reviewer：`docs/agent-prompts/reviewer.md`
- QA：`docs/agent-prompts/qa.md`
- Designer：`docs/agent-prompts/designer.md`
- DevOps/GitHub：`docs/agent-prompts/devops-github.md`

角色交接是手动跨窗口交接。每个角色完成后，只写清交接信息，不自动切换到下一角色。

### 一键启动命令

Builder：

```text
使用 $project-create-rocky-0-1-0，进入 Builder 模式。
请读取 README.md，并按 Agent Role Entry 导航读取 Builder 所需文件。
只执行 Builder 职责，完成后写清交接，不要切换到 QA。
```

QA：

```text
使用 $project-create-rocky-0-1-0，进入 QA 模式。
请读取 README.md，并按 Agent Role Entry 导航读取 QA 所需文件。
只执行 QA 职责，完成后写清交接，不要切换到 Builder。
```

Architect：

```text
使用 $project-create-rocky-0-1-0，进入 Architect 模式。
请读取 README.md，并按 Agent Role Entry 导航读取 Architect 所需文件。
只执行 Architect 职责，完成后写清交接，不要切换到 Builder。
```

## Project Docs

- 当前需求：`PRD_CURRENT.md`
- 完整需求摘要：`PRD.md`
- 版本化 PRD：`docs/prd/v0.1.0/`
- 未来候选事项：`BACKLOG.md`
- 任务清单：`TASKS.md`
- 项目结构：`PROJECT_STRUCTURE.md`
- 架构说明：`ARCHITECTURE.md`
- 交接记录：`HANDOFF.md`
- 历史归档：`docs/archive/`
- AI 协作规则：`AI_RULES.md`

## Current Status

- 规模判断：S，小型单页 Web App。
- 推荐流程：PM -> Architect -> Builder -> QA -> DevOps/GitHub。
- 当前阶段：v0.2.0 已收束，准备 GitHub 上传。
- 当前目标：使用英文仓库名 `personal-growth-rpg` 创建 GitHub 仓库。
- 下一建议角色：DevOps/GitHub。
