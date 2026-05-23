# AI Rules

## 项目协作规则

本项目遵循 `$project-create-rocky-0-1-0`。

项目当前规模为 S：小型单页 Web App。默认角色流程为：

```text
PM -> Architect -> Builder -> QA
```

v0.2.0 涉及身体隐私数据和 CLI/Agent 文件接口，因此 Architect 是当前版本的必要角色。

Designer、Reviewer、DevOps/GitHub 为可选角色，仅在要设计大改、评审、上 GitHub 或部署时进入。

## 新手说明要求

用户是开发新手。修改文件、运行命令、访问外部账号、处理 Git 或部署前，必须先说明：

```text
我要做什么
为什么要这样做
会改哪些文件或运行哪些命令
有什么风险
成功标志是什么
```

教程类内容必须写成可以照着做的步骤，并标注成功标志。

## 安全规则

- 不随意删除文件。
- 不使用 `git reset --hard`、`git clean -fd` 等高风险命令，除非用户明确要求。
- 不覆盖用户已有改动。
- 不把 API Key、密码、token、session 写进代码。
- 未经用户允许不部署到公网。
- 未经用户确认 public/private 前不创建 GitHub 仓库。
- 不把真实体重、腰围、臀围、备注等个人身体数据写死进业务代码或报告。
- 不把 `data/body-metrics.local.json` 上传、提交或部署到公网。
- Agent 修改身体指标或身体记录时，优先通过 `tools/growth-cli.mjs` 和 `data/*.json`，不要直接改 `app.js`。
- 涉及健康和身体数据时，只做记录和展示，不给医疗诊断或健康建议。

## 文件修改边界

- PM 默认维护：`PRD.md`、`PRD_CURRENT.md`、`TASKS.md`、`HANDOFF.md`、`CHANGELOG.md`、`docs/prd/`。
- Builder 默认维护：`index.html`、`styles.css`、`app.js`、实现报告、`HANDOFF.md`。
- QA 默认维护：`docs/reports/qa/`、`HANDOFF.md`。
- Architect 默认维护：`AI_RULES.md`、`ARCHITECTURE.md`、`PROJECT_STRUCTURE.md`、架构报告、`HANDOFF.md`。
- DevOps/GitHub 默认维护：`.gitignore`、Git/GitHub/CI/部署相关文件和报告。

越界修改前必须说明原因和风险。

## v0.2.0 Agent 数据操作规则

Agent 可以操作：

- `data/growth-config.json`：公开配置。
- `data/body-metrics.local.example.json`：示例模板。
- `data/body-metrics.local.json`：仅在用户明确要求处理本机真实数据时操作。
- `tools/growth-cli.mjs`：固定命令入口。

Agent 不应操作：

- 未经说明就修改 `app.js` 中的业务逻辑。
- 未经确认就读取、展示、提交或上传真实身体数据。
- 为了测试而编造并写入用户真实身体数值。

推荐流程：

```text
先说明目的和风险
-> 运行 CLI validate 检查
-> 用 CLI 添加指标或记录
-> 再运行 validate
-> 向用户说明结果
```
