# Current PRD Status Archive: v0.2.0

## Active Version

`v0.2.0`

## Final Scope

身体数据记录与 CLI/Agent 文件接口。

## Final Decisions

- 默认身体指标：体重、腰围、臀围、胸围、肩宽、大腿围、小腿围、体脂率。
- 指标支持增加、减少、编辑和停用。
- 个人真实身体数据与业务代码分离。
- `data/*.local.json` 已被 `.gitignore` 排除。
- CLI 支持 `metric:list`、`metric:add`、`metric:record`、`validate`。
- CLI JSON 与浏览器 localStorage 独立，不做自动同步。

## Final Acceptance

全部通过 QA。
