# Tasks

## Current Version

- Version: `ops-github-migration`
- Goal: 准备英文仓库名并上传 GitHub
- Status: `planning`

## Legend

- Status: `todo` / `doing` / `blocked` / `done`
- Priority: `P0` 必须 / `P1` 重要 / `P2` 可后置
- Owner: `PM` / `Architect` / `Builder` / `QA` / `Reviewer` / `Designer` / `DevOps`

## Current Tasks

| ID | Status | Priority | Owner | Task | Acceptance | Depends On |
|---|---|---|---|---|---|---|
| T-001 | done | P0 | PM | 判断 v0.2.0 是否可以收束 | v0.2.0 已归档，根目录任务切到 GitHub 迁移准备 | - |
| T-002 | done | P0 | PM | 准备英文仓库名 | 推荐仓库名 `personal-growth-rpg` 已写入交接 | T-001 |
| T-003 | done | P0 | DevOps | 确认 GitHub 仓库公开状态 | 用户已确认 `public` | T-002 |
| T-004 | done | P0 | DevOps | 检查敏感文件和隐私数据 | 未提交密钥、token、session、`data/*.local.json` | T-003 |
| T-005 | done | P0 | DevOps | 创建 GitHub 仓库并登记 remote | GitHub 仓库地址明确，本地 remote 已设置 | T-004 |
| T-006 | done | P0 | DevOps | commit 并 push 初始化项目 | commit hash 明确，push 成功 | T-005 |
| T-007 | done | P1 | DevOps | 更新交接记录 | `HANDOFF.md` 已记录仓库地址、公开状态、remote 和下一步 | T-006 |

## Blocked In Current Version

暂无。

## Done In Current Version

- PM 已确认 v0.2.0 可以收束。
- PM 已归档 v0.2.0。
- PM 已建议英文仓库名：`personal-growth-rpg`。
- DevOps 已创建公开仓库并完成首次 push。
