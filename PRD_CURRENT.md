# Current PRD Status

## Active Version

`ops-github-migration`

## Current Scope

v0.2.0 已收束。当前范围是准备英文仓库名并上传 GitHub，不新增产品功能。

## Confirmed Decisions

- v0.2.0 已完成并归档到 `docs/archive/v0.2.0/`。
- 英文 GitHub 仓库名建议使用 `personal-growth-rpg`。
- 本地中文目录 `E:\#project\#个人成长系统` 暂不强制改名，避免本地路径迁移风险。
- GitHub 上传前必须检查敏感文件和隐私数据。
- `data/*.local.json` 属于隐私数据，不能提交。

## Open Questions

- GitHub 仓库要 `public` 还是 `private`？

## Current Acceptance Criteria

- 用户确认 public/private。
- 敏感文件检查通过。
- GitHub 仓库创建成功。
- 本地 remote 设置成功。
- commit 和 push 成功。
- `HANDOFF.md` 记录仓库地址、公开状态和下一步。

## Next Role

DevOps/GitHub
