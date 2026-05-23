# Handoff

## 1. 当前项目处于什么阶段？

v0.2.0 已收束归档。当前阶段是 `ops-github-migration`：准备使用英文仓库名上传 GitHub。

## 2. 上一棒完成了什么判断？

PM 已确认 v0.2.0 可以关闭：T-001 到 T-012 全部完成，QA 补充回归通过。推荐英文仓库名为 `personal-growth-rpg`，含义是“个人成长 RPG”，比中文目录名更适合 GitHub。

## 3. 下一棒具体要做什么？

进入 DevOps/GitHub：先只问用户仓库要 `public` 还是 `private`，然后检查敏感文件，创建 GitHub 仓库，设置 remote，commit 并 push。候选仓库名：`personal-growth-rpg`。

## 4. 有哪些绝对不能踩的坑？

- 未确认 public/private 前，不创建 GitHub 仓库。
- 未检查敏感文件前，不 push。
- 不提交、上传或展示 `data/body-metrics.local.json`。
- 不提交密钥、密码、token、session 或真实身体隐私数据。
- 不把本地中文项目目录强行改名；GitHub 仓库名可以先用英文，避免路径迁移风险。
