# Handoff

## 1. 当前项目处于什么阶段？

v0.2.0 已收束归档。`ops-github-migration` 已完成，GitHub 仓库已经创建并完成首次 push。

## 2. 上一棒完成了什么判断？

PM 已确认 v0.2.0 可以关闭：T-001 到 T-012 全部完成，QA 补充回归通过。DevOps 已使用英文仓库名 `personal-growth-rpg` 创建 `public` 仓库，remote 为 `origin`，地址是 `https://github.com/serocky4718/personal-growth-rpg`。

## 3. 下一棒具体要做什么？

下一棒可以回到 PM 规划 v0.3.0，或进入 Builder 做下一轮功能。当前仓库已经可直接继续开发，分支是 `main`，最新已推送 commit 为 `2a5e057`。

## 4. 有哪些绝对不能踩的坑？

- 不提交、上传或展示 `data/body-metrics.local.json`。
- 不提交密钥、密码、token、session 或真实身体隐私数据。
- 不把本地中文项目目录强行改名；GitHub 仓库名已经是英文，不需要为此冒本地路径迁移风险。
