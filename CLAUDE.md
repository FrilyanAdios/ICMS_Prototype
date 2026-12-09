# OpenWolf

This project uses OpenWolf for context management. The always-on rules live in `.claude/rules/openwolf.md`; the hooks handle bookkeeping (anatomy index, memory log, read tracking) automatically.

For the full operating protocol (session handoff, memory discipline, bug logging), load the `openwolf` skill, or read `.wolf/OPENWOLF.md`. Regenerate the session handoff with `/handoff`.


# Project instructions

@AGENTS.md

Claude Code: the `icms-design` skill is registered at `.claude/skills/icms-design/`, which
points to the shared copy in `.agents/skills/icms-design/` (the single source of truth —
edit only that one).
