# Tasks Archive: v0.2.0

## Version

- Version: `v0.2.0`
- Goal: 身体数据记录与 CLI/Agent 文件接口
- Final Status: `done`

## Completed Tasks

| ID | Status | Priority | Owner | Task | Acceptance |
|---|---|---|---|---|
| T-001 | done | P0 | PM | 明确 v0.2.0 方向 | 身体数据、可增减维度、CLI/Agent 接口已进入 PRD |
| T-002 | done | P0 | Architect | 设计身体数据与 Agent 文件接口结构 | 明确 `data/`、`tools/`、localStorage 和页面模块边界 |
| T-003 | done | P0 | Builder | 实现身体指标配置和记录数据结构 | 默认指标可加载，记录可保存，刷新后保留 |
| T-004 | done | P0 | Builder | 实现身体指标页面和编辑入口 | 用户可录入体重、腰围、臀围，可新增/删除指标 |
| T-005 | done | P1 | Builder | 实现 `tools/growth-cli.mjs` 基础命令 | 支持 metric:list、metric:add、metric:record、validate |
| T-006 | done | P1 | QA | 验证身体数据闭环 | 新增指标、记录数值、刷新保留、删除误填记录均正常 |
| T-007 | done | P1 | QA | 验证 CLI/Agent 接口 | CLI 命令可运行，错误数据能被 validate 拦截 |
| T-008 | done | P1 | Reviewer | 代码/文档评审 | 发现 2 个 P1 CLI 边界问题，报告已写 |
| T-009 | done | P1 | Builder | 修复 metric:record 静默覆盖损坏 JSON | 损坏文件被保留，CLI 停止并提示修复 |
| T-010 | done | P1 | Builder | 修复 metric:record 接受 Infinity/NaN | 非有限值被拒绝，页面端同步 |
| T-011 | done | P1 | QA | 补充回归 CLI 边界场景 | 坏 JSON、records 非数组、非有限值、正常记录回归通过 |
| T-012 | done | P1 | Builder | 修复 metric:record 在 records 非数组时覆盖文件 | records 非数组时停止写入并提示修复，保留原文件 |

## Archive Reason

`HANDOFF.md` 明确建议 PM 关闭 v0.2.0。T-001 到 T-012 均已完成，QA 补充回归通过。
