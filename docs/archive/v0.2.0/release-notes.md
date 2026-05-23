# v0.2.0 Release Notes

## Summary

v0.2.0 为个人成长系统加入真实身体数据记录能力，并建立 CLI/Agent 文件接口。

## Added

- 身体指标配置与记录数据结构。
- 默认身体指标：体重、腰围、臀围、胸围、肩宽、大腿围、小腿围、体脂率。
- 页面端身体指标录入、编辑、停用和删除相关能力。
- `data/growth-config.json` 配置入口。
- `tools/growth-cli.mjs` CLI 工具。
- `.gitignore` 排除 `data/*.local.json`。

## Fixed

- `metric:record` 不再静默覆盖损坏 JSON。
- `metric:record` 不再接受 Infinity、-Infinity、NaN 或非数字值。
- `metric:record` 在 `records` 非数组时停止写入并保留原文件。

## QA

补充回归通过。报告见 `docs/reports/qa/v0.2.0-cli-boundary-regression.md`。

## Privacy

真实身体数据属于隐私数据，不应提交、上传或写入公开报告。
