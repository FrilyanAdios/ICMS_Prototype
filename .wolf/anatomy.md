# anatomy.md

> Auto-maintained by OpenWolf. Last scanned: 2026-12-18T02:34:30.520Z
> Files: 48 tracked | Anatomy hits: 0 | Misses: 0

> Project structure index. Auto-maintained by OpenWolf hooks and daemon.
> Run `openwolf scan` to generate, or wait for the first Claude Code session.
> Status: Pending initial scan

## ./

- `AGENTS.md` — Agent instructions — NPD-ICMS (~446 tok)
- `CLAUDE.md` — OpenWolf (~159 tok)
- `GEMINI.md` — Project instructions (Gemini CLI / Antigravity) (~91 tok)
- `NPD-ICMS.html` — ESCO Micro — Item Code System (~1654 tok)

## css/

- `admin.css` — Styles: 105 rules (~4343 tok)
- `bc-code-panel.css` — Styles: 78 rules, 1 media queries (~2414 tok)
- `bc-integration.css` — Styles: 75 rules, 1 media queries (~2558 tok)
- `bc-modal.css` — Styles: 55 rules, 2 media queries (~1808 tok)
- `components.css` — Styles: 104 rules (~7799 tok)
- `layout.css` — Styles: 74 rules, 2 media queries (~4300 tok)
- `modal.css` — Styles: 115 rules, 1 animations (~4597 tok)
- `pages.css` — Styles: 95 rules, 1 media queries (~10969 tok)
- `phase3-bc.css` — Styles: 102 rules, 20 vars (~29036 tok)
- `tokens.css` — Styles: 1 rules, 137 vars, 1 media queries (~1561 tok)

## docs/

- `icms-phase3-v4.html` — ICMS Phase 3 Multi-Entity BC v4 (~68091 tok)
- `icms-phase3-v5.html` — ICMS Phase 3 Multi-Entity BC v5 (~88511 tok)
- `phase3-multi-entity-bc-workflows-v3.md` — ICMS Phase 3: Multi-entity BC registration workflows (v3) (~8504 tok)
- `phase3-multi-entity-bc-workflows-v4.md` — ICMS Phase 3: Multi-entity BC registration workflows (v4) (~11881 tok)
- `phase3-multi-entity-bc-workflows-v5.md` — ICMS Phase 3: Multi-entity BC registration workflows (v5) (~20371 tok)

## js/

- `approval.js` — reqEditorName: editorStepHTML, hierRows, hierCard + 11 more (~3112 tok)
- `archive.js` — ARCHIVE_ROLES: canArchive, archToday, archWho + 25 more (~4950 tok)
- `bc-code-panel.js` — BCP_TAB: bcpState, bcpName, bcpSeries + 3 more (~11735 tok)
- `bc-integration.js` — bcIntegrationPanelHTML: bcRetryConfirm, bcRetryFailed (~2160 tok)
- `bc-precheck.js` — bcRequiredFields: bcFieldValue, bcAudit, bcPlural + 4 more (~2364 tok)
- `categories.js` — renderCategories: catsView, openCatForm, catPreview, saveCat, deleteCat (~2450 tok)
- `dashboard.js` — dataset: dashScope, dashRangeLabel, renderDashboard + 11 more (~3215 tok)
- `data.js` — ME: flatFields (~30284 tok)
- `email.js` — EMAIL_VARS: fillVars, renderEmail, openEmailForm, saveEmail (~1815 tok)
- `filter-bar.js` — typeChips: bulkPill, typeCell, FB_RENDER + 14 more (~2716 tok)
- `icons.js` — P: ic, infoTip (~3614 tok)
- `item-detail.js` — seriesForType: hasHtmlContent, seriesFieldMatch, fieldHTML + 12 more (~6799 tok)
- `main.js` — Declares savedPage (~206 tok)
- `modal.js` — openModal: closeModal, openModal2, closeModal2 (~391 tok)
- `nav.js` — PERMS_CATALOG: isPermLocked, roleDefaultPerm, currentRoleUser + 8 more (~4003 tok)
- `notifications.js` — NOTIFS: updateBell, toggleNotif, closeNotif, renderNotif (~1161 tok)
- `phase3-bc.js` — P3_SITES: p3Pill, p3EntityOf, p3SiteCompany + 11 more (~27524 tok)
- `phase3-fields-link.js` — P3_FL_SITES: p3FlDef, p3FlGet, p3FlSet + 5 more (~13618 tok)
- `phase3-v5.js` — p3v5: p3BcTotal, p3BcItems, p3SumTabsHTML + 9 more (~18931 tok)
- `queue.js` — QBANNER: queueAction, roNote, qCloneF + 23 more (~8333 tok)
- `request-detail.js` — detailBadgesHTML: detailTopbar, mountDetailJump, detailJumpTo + 7 more (~3072 tok)
- `request-new.js` — SITES: siteById, flowFor, seriesByGroup + 32 more (~16208 tok)
- `requests-my.js` — MY_FILTER_CATS: myCloneF, myFilterCount, myFilterOpts + 20 more (~5346 tok)
- `router.js` — TITLES: go, renderNotifPage, navActivate, setView, toast (~1003 tok)
- `select.js` — copyLayoutClasses: closeDSelect, positionPop, openDSelect + 6 more (~2591 tok)
- `series.js` — scSiteObj: scDefaultProdFamRef, seriesView, exportSeriesFields + 4 more (~11518 tok)
- `timeline.js` — changesHTML: activityHTML, toggleActCard, activityLogCard, actToggle (~1571 tok)
- `users.js` — ALL_ROLES: renderUsers, hasUserOverrides, userEffectivePerm + 12 more (~8248 tok)
- `utils.js` — esc: block, blockTip, kv + 4 more (~1366 tok)
