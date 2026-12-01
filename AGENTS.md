# Agent instructions — NPD-ICMS

NPD-ICMS (ESCO Item Code Management System) is a static HTML/CSS/JS prototype. Open
`NPD-ICMS.html` directly in a browser; there is no build step. All scripts are plain global
scripts (inline `onclick` handlers depend on that); `js/main.js` boots the app and loads last.

The UI follows the same design language as SMS_Prototype (FSM/CSM): same shell, tokens, and
components.

## Before any UI change

Before creating or changing any user interface — HTML, CSS, or UI-producing JS — load the
`icms-design` skill and follow its procedure:

- Skill: [`.agents/skills/icms-design/SKILL.md`](./.agents/skills/icms-design/SKILL.md)
- Steps: prior-art search → short spec → implement with shared tokens/classes → review gate.
- References: `tokens.md`, `component-map.md`, `ux-rules.md`, `review-gate.md` in its `references/`.

If your tool does not load skills automatically, read that `SKILL.md` file yourself first.

## Hard rules (summary — the skill has the full text)

- Tokens from `css/tokens.css` only: no raw hex, px radius, control height, or ad-hoc shadow.
- Font Noto Sans via `var(--font)`; icons via `ic(name, size)` from `js/icons.js`; no emoji.
- One filled primary button per region. Sections use `block(title, icon, body, opts)` from
  `js/utils.js`; list pages use the `.reg-*` register (reference: `js/requests-my.js`).
- Status = `.badge` + `b-*` family, never colour alone. Essential text ≥ 11.5px.
- Never remove business information to look cleaner — regroup or disclose instead.

## Verify before reporting done

```bash
for f in js/*.js; do node --check "$f" || echo "FAIL $f"; done
```

Then open `NPD-ICMS.html` in a browser, switch roles with the "Demo view" dock, and check the
screens you touched. Report failures honestly.
