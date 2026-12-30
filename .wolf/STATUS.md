---
description: session handoff, regenerate with /handoff when a quest finishes
budget_tokens: 1000
---
# STATUS — ICMS_Prototype

> Single source of truth for resuming work. Read this FIRST when starting a session.
> Update this file at the end of every work phase so the next `/clear` resumes in 1 read.
> Last updated: 2026-12-30

---

## ✅ Done

- Redesigned UX for **Approver**, **Editor**, and **Entity Admin** dashboards in `js/dashboard.js` (leaving Requestor dashboard untouched):
  - **Approver (`dashApprover`):** Added KPI icons, separated `Needs your approval` / `Final approval` / `All pending` segmented tabs so actionable items come first, added `Item` column with title/`+N more`, added SLA target context (`Target: ≤ 3 days`) in `Time to decide`, and included return reason in `Returned, waiting for requestor`.
  - **Editor (`dashEditor`):** Replaced the repurposed view-only Approver view with a dedicated Editor dashboard focused on editing generated/reserved item lines (`Ready to edit`, `Lines needing details`, `In approval (upcoming)`, `Created in BC`), segmented tabs (`Needs details`, `All editable`, `Complete`), `Lines complete` progress bar, `Fields missing most often`, and `Upcoming from approval`. Removed the misleading `View only` chip for Editor.
  - **Entity Admin (`dashEntity`):** Added KPI icons and consistent action buttons, surfaced a disconnected BC alert banner when any BC is offline, added filter tabs (`All to fix`, `Failed`, `Conflict`, `Skipped`) + item descriptions + `dashMore` pagination in `Fix these first`, and added a `New codes` action column in `Your BCs`.
- Verified all `js/*.js` files with `node --check` (all passed).

---

## 🚀 Next phase

**Goal:** Open `NPD-ICMS.html` in a browser and visually verify all 6 roles (`Requestor`, `Approver`, `BC Admin`, `System Admin`, `Editor`, `Entity Admin`) via the Demo view dock (browser subagent could not connect because Chrome remote debugging was not enabled).

---

## 📁 Active architecture

- **Stack:** Static HTML/CSS/JS prototype (`NPD-ICMS.html`), no build step.
- **Dashboard:** `js/dashboard.js` + `css/dashboard.css` using `css/tokens.css`.
