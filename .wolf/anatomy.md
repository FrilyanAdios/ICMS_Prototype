# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-12-05T03:28:58.682Z
> Files: 37 tracked | Anatomy hits: 0 | Misses: 0

> Project structure index. Auto-maintained by OpenWolf hooks and daemon.
> Run `openwolf scan` to generate, or wait for the first Claude Code session.
> Status: Pending initial scan

## ./

- `AGENTS.md` — Agent instructions — NPD-ICMS (~455 tok)
- `CLAUDE.md` — OpenWolf (~161 tok)
- `GEMINI.md` — Project instructions (Gemini CLI / Antigravity) (~91 tok)
- `NPD-ICMS.html` — ESCO Micro — Item Code System (~1638 tok)

## css/

- `admin.css` — Styles: 98 rules (~4592 tok)
- `bc-integration.css` — Styles: 75 rules, 1 media queries (~2707 tok)
- `bc-modal.css` — Styles: 55 rules, 2 media queries (~1829 tok)
- `components.css` — Styles: 99 rules (~7943 tok)
- `layout.css` — Styles: 70 rules, 2 media queries (~4424 tok)
- `modal.css` — Styles: 81 rules, 3 media queries, 1 animations (~3094 tok)
- `pages.css` — Styles: 91 rules (~6567 tok)
- `tokens.css` — Styles: 1 rules, 137 vars, 1 media queries (~1429 tok)

## js/

- `approval.js` — reqEditorName: editorStepHTML, hierRows, hierCard + 11 more (~2877 tok)
- `archive.js` — ARCHIVE_ROLES: canArchive, archToday, archWho + 13 more (~3037 tok)
- `bc-integration.js` — bcIntegrationPanelHTML: bcRetryConfirm, bcRetryFailed (~2176 tok)
- `bc-precheck.js` — bcRequiredFields: bcFieldValue, bcAudit, bcPlural + 4 more (~2371 tok)
- `categories.js` — renderCategories: catsView, openCatForm, catPreview, saveCat, deleteCat (~2363 tok)
- `dashboard.js` — dataset: dashScope, dashRangeLabel, renderDashboard + 11 more (~3227 tok)
- `data.js` — ME: flatFields, seriesCatsFor, seriesCatKind, reqTypeOptions (~11278 tok)
- `email.js` — EMAIL_VARS: fillVars, renderEmail, openEmailForm, saveEmail (~1848 tok)
- `filter-bar.js` — typeChips: bulkPill, typeCell, FB_RENDER + 6 more (~969 tok)
- `icons.js` — P: ic, infoTip, gripIcon (~2532 tok)
- `item-detail.js` — fieldHTML: secCardHTML, lineFieldHTML, closeSideRef + 10 more (~3620 tok)
- `main.js` — Declares savedPage (~91 tok)
- `modal.js` — openModal: closeModal, openModal2, closeModal2 (~325 tok)
- `nav.js` — ROLE_INFO: buildNav, setRole, queueReset_state + 7 more (~1908 tok)
- `notifications.js` — NOTIFS: updateBell, toggleNotif, closeNotif, renderNotif (~1173 tok)
- `queue.js` — QBANNER: queueAction, roNote, queueReset + 7 more (~3962 tok)
- `request-detail.js` — detailHeaderHTML: itemDetailCard, renderItemDetail, setDetailTab (~588 tok)
- `request-new.js` — SITES: siteById, flowFor, seriesByGroup + 32 more (~11638 tok)
- `requests-my.js` — MY_PAGE_SIZES: myReset, mySiteName, myTypeCell + 9 more (~2616 tok)
- `router.js` — TITLES: go, renderNotifPage, navActivate, setView, toast (~875 tok)
- `select.js` — copyLayoutClasses: closeDSelect, positionPop, openDSelect + 6 more (~2591 tok)
- `series.js` — seriesView: defaultFields, openSeriesForm, pickFormMode + 10 more (~4801 tok)
- `timeline.js` — changesHTML: activityHTML, actToggle (~540 tok)
- `users.js` — ALL_ROLES: renderUsers, usersRolesView, setUserRole + 10 more (~6921 tok)
- `utils.js` — esc: block, blockTip, kv, regFootHTML (~868 tok)
