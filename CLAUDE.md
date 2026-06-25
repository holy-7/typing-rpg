# 全局语言约束
1. 所有自然语言回答、需求分析、故障说明、流程描述必须使用简体中文；
2. 仅代码、命令、变量、专业术语保留英文，禁止大段英文说明；
3. 执行各类skill时，输出的解读、规划、结论统一为中文。
## Agent skills

### Issue tracker

Issues live in GitHub Issues on `holy-7/typing-rpg`. PRs are not treated as a triage surface. See `docs/agents/issue-tracker.md`.

### Triage labels

Default vocabulary: `needs-triage`, `needs-info`, `ready-for-agent`, `ready-for-human`, `wontfix`. See `docs/agents/triage-labels.md`.

### Domain docs

Single-context layout — one `CONTEXT.md` + `docs/adr/` at the repo root. See `docs/agents/domain.md`.
