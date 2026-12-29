---
description: session handoff, regenerate with /handoff when a quest finishes
budget_tokens: 1000
---
# STATUS — ICMS_Prototype

> Single source of truth for resuming work. Read this FIRST when starting a session.
> Update this file at the end of every work phase so the next `/clear` resumes in 1 read.
> Last updated: 2026-12-28

---

## ✅ Done

- Aligned role dashboards (`js/dashboard.js`, `css/dashboard.css`) with **ICMS Role Dashboards: Technical Requirements (v1.0)** PDF and MD:
  - Replaced modular widget grid / edit mode / inspector drawer with the exact role-specific layouts from the spec:
    - Top scope & date filter bar (`.dash-bar`) with role-specific scope chips, multi-site/multi-BC dropdowns, System Admin `View dashboard as [role] at [site/person/entity]` bar, and custom range two-month calendar.
    - **Requestor:** 4 stat cards (`Needs your action`, `Waiting for approval`, `Code generated, not in BC yet`, `Created in BC`), `Where my requests are` with 5-step tracker, `Finish these`, `Search before you request`, and `Recently created in BC`.
    - **Approver & Editor:** 4 stat cards, `Approval queue` (`Review` vs `View`), Editor `View only` tag + `Lines you can edit` info banner, and 3-column bottom row (`Your decisions` / `Decisions by site approvers`, `Your time to decide` / `Time to decide`, `Returned, waiting for requestor`).
    - **BC Admin:** 5-step pipeline (`In approval`, `Returned`, `Item code generated`, `BC issues`, `Created in BC`), `Fill in and create in BC` with 4 tabs, `Why BC refused`, `Fields missing most often`, and `Requests and item codes` chart.
    - **Entity Admin:** 4 stat cards (`Registrations to fix`, `In sync`, `Codes you can register`, `BC connections`), `Fix these first`, `Your BCs`, `Fields skipped most often`, and `New codes not in your BCs yet`.
- Verified all `js/*.js` files with `node --check` (`ALL JS OK`) and confirmed zero raw hex colors in `css/dashboard.css`.

---

## 🚀 Next phase

**Goal:** Open `NPD-ICMS.html` in a browser and visually verify all 6 roles (`Requestor`, `Approver`, `BC Admin`, `System Admin`, `Editor`, `Entity Admin`) via the Demo view dock (browser subagent could not connect because Chrome remote debugging was not enabled).

---

## 📁 Active architecture

- **Stack:** Static HTML/CSS/JS prototype (`NPD-ICMS.html`), no build step.
- **Dashboard:** `js/dashboard.js` + `css/dashboard.css` using `css/tokens.css`.
