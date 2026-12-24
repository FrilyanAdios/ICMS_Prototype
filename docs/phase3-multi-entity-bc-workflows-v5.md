# ICMS Phase 3: Multi-entity BC registration workflows (v5)

Source: ICMS Phase 3 prototype **v5** (Item codes group, BC Connections), version of 14 Dec 2026.
Scope: 24 flows across three menus. Access is by permission, not by fixed role. Flows 19–23 (new in v5) sit in Menu A after flow 3; flow 24 sits in Menu C after flow 18.

**Update 15 Dec 2026, permissions (still v5):** the two BC pages now need their own permission. **View BC item code details** (`bc_item.view_details`, new) opens the **BC Item Details** pop-up; it is separate from the existing *View item code details*, which keeps covering the ICMS Item Code Details pop-up only. **ICMS ↔ BC check** (`item_check.view`) opens the check tab and its Compare pop-up. **Compare to ICMS** inside BC Item Details needs both. See *Permissions* and decisions 55–57.

**Update 15 Dec 2026, later (still v5):** Item Code Summary now follows the **current ICMS page design**: page tabs, then a **toolbar card**, a **note card** and a **table card** with the Rows per page · page numbers · Go to · "Showing X–Y of N" footer. The **View** column is gone: **hovering a row highlights it and a click anywhere on it opens the details** (Item Code Details, BC Item Details, or Compare on the check tab, which also keeps its Compare button). Entity Admins select codes through a **Register** button that switches on select mode. **+ New request** is back in the page header. See *Item Code Summary layout* and decisions 48–53.

**Update 15 Dec 2026 (still v5):** the **ICMS ↔ BC check** tab now lists **every item code in both ICMS and the chosen BC**, with a new **Same** status and an **All codes** filter, not only the issues. **BC Item Details** gets a **Compare to ICMS** button (permission holders only) that opens the compare view in the same pop-up, with **Back to BC details**. See decisions 43–46.

**What changed since v4 (14 Dec 2026):** Item Code Summary now has **three tabs**. **BC item codes** (everyone) lists every item code pulled from the BCs, with a **Show BCs** filter (All by default) and an **In BC** column; **View** opens **BC Item Details**, the full BC item card of the chosen company (every field in BC order, Dimensions, Comments, search, side section list, *Fields in ICMS* filter). **ICMS ↔ BC check** (new permission) compares ICMS with one BC: status names only in the table (Field empty in BC, Field different, Code only in ICMS, Code only in BC), details in **Compare**, and a **Compare fields ICMS–BC** summary. Compare only, no resend. In BC Fields Link → Entities, ICMS now **checks each linked field against the entity's own BC** (same name, different name matched by field ID, or not found → admin picks). See *Decisions (14 Dec 2026)*.

**What changed in v4 (11 Dec 2026):** the **BC Fields Link** tab is now designed (from the UI/UX video) and split into **Sites** and **Entities** sub-tabs. Sites map each form field to a BC field and set when it's sent. Entities pick, per **From (site) → To (entity)**, which of the site's fields are sent (checkbox). **Refresh** copies the latest Field, BC destination and Notes from every site to every entity; **Bulk apply** ticks or unticks chosen fields for one site → chosen entities. Series 5 (Testing) is removed. Flow 14 is replaced by flows 14–18. See *Decisions (11 Dec 2026)*.

**Prototype note:** prototype v5 is built on v4 plus the three Item Code Summary tabs, BC Item Details and entity field matching. Prototype v4 was built on v2 plus the BC Fields Link tab. The 8 Dec decisions (Blocked, Already in BC, Code conflict, Failed, progress strip) are specified in this document but not yet clickable in the prototype.

Not in scope here: Request queue, Archive, New request, and the multi-BC **Create in BC** on request details. That last one is only described in the prototype's Plan.

---

## Permissions

| Permission | Key (suggested) | New or existing | What it unlocks | Flows |
|---|---|---|---|---|
| Item Code Summary (view) | *(existing)* | Existing | Item codes → Item Code Summary, search, "Registered in" pop-up; **BC item codes** tab (list, Show BCs, In BC) | 1, 19 |
| View item code details | *(existing)* | Existing (already in Prod) | Clickable rows on **ICMS item codes** and the **Item Code Details** pop-up (ICMS data only) | 2 |
| View BC item code details | `bc_item.view_details` | **New**, separate | Clickable rows on **BC item codes**, **View BC details** in the "In N BCs" pop-up, and the **BC Item Details** pop-up (full BC item card, Dimensions, Comments, Fields in ICMS) | 20 |
| Register item codes to BC | `entity_reg.register` | **New** | Selection and **Register** in Item Code Summary, the **Entity registrations** menu (list, filters, export, History icon) for the user's own sites and entities, and **Register again** on Failed / Code conflict rows | 3, 4, 6, 8 |
| View fields sent to BC | `entity_reg.view_fields` | **New**, separate | **View** button in Entity registrations → Actions, and the "Fields sent to [BC] BC" pop-up | 5 |
| Resend skipped fields | `entity_reg.resend` | **New**, separate | **Resend** button in a registration's History, for the user's own sites and entities | 7 |
| View all entity registrations | `entity_reg.view_all` | **New**, separate | Entity registrations shows **every** registration, not only the user's own. Look only (see below) | 4, 6 |
| BC Fields Link | `bc_conn.fields_link` | **New** | Administration → BC Connections → **BC Fields Link** tab: Sites and Entities sub-tabs, Refresh, Bulk apply, Export | 14–18 |
| ICMS ↔ BC check | `item_check.view` | **New**, separate | Item Code Summary → **ICMS ↔ BC check** tab: Compare pop-up, Compare fields ICMS–BC, Export. Also shows **Compare to ICMS** in BC Item Details, together with *View BC item code details*. Granted to BC Admins, System Admins and chosen PICs. (Optional `item_check.export` if exporting should be separate.) | 21–23 |
| BC Entities Connections | `bc_conn.entities` | **New** | Administration → BC Connections → **BC Entities Connections** tab and every action in it (Test connection, Export, Add entity, pencil, Manage admins). One permission covers viewing and managing | 9–13 |

Keys follow a `menu.action` pattern; rename to match ICMS's existing key style if it has one.

**How the BC Connections menu works with two permissions**

- The **BC Connections** menu item shows when the user has **at least one** of *BC Fields Link* or *BC Entities Connections*.
- Each tab shows only when the user has its permission. A user with one of the two sees only that tab.
- The page opens on **BC Entities Connections** when the user has it; otherwise on **BC Fields Link**.

**How the two BC item permissions work (Item Code Summary)**

| User has | BC item codes tab | BC Item Details pop-up | ICMS ↔ BC check tab | Compare to ICMS (in BC Item Details) |
|---|---|---|---|---|
| Neither | List only, rows don't open | No | Hidden | — |
| View BC item code details | List, rows open | Yes | Hidden | Hidden |
| ICMS ↔ BC check | List only, rows don't open | No | Yes, with Compare | — |
| Both | List, rows open | Yes | Yes, with Compare | Shown |

- The **BC item codes list** itself stays open to everyone with Item Code Summary (view); only the details behind it need the new permission.
- The **Compare pop-up** needs only *ICMS ↔ BC check*; it doesn't need *View BC item code details*.
- *View item code details* (existing) no longer opens BC Item Details; it covers the ICMS Item Code Details pop-up only.

**How the Entity registrations actions work with permissions**

- **View** needs *View fields sent to BC*. Without it the Actions column shows only the History icon. **View is never shown on a Failed or Code conflict row** (BC holds nothing to show).
- **History** needs only *Register item codes to BC*.
- **Resend** inside History needs *Resend skipped fields* **and** the row must be one of the user's own (its From or To is a site or entity they administer). Either side can resend.
- **Register again** inside History (Failed / Code conflict rows) needs *Register item codes to BC* **and** the row must be one of the user's own.

**Which registrations a user sees (scope)**

- A user sees every registration whose **From or To** is a site or entity they administer, whatever the method and whoever sent it.
  - *Example:* an Entity Admin of Esco Malaysia sees every row into or out of Esco Malaysia, including ones pushed by Bintan's BC Admin and ones registered by the other Malaysia admins. They don't see Taicang → Esco Thailand.
  - *Example:* Bintan's BC Admin sees every row from or into Bintan, and nothing between other sites and entities.
- **View all entity registrations** widens the list to every registration. It is **look only**: on rows outside the user's own sites and entities there is no Resend and no Register again, even with the permissions.
- Only *View all entity registrations* gives the full list. *BC Entities Connections* does **not**. System Admin has both.
- Item Code Summary's **"Registered in"** pop-up is not limited by this scope. It shows every BC a code is in, to everyone. Its "Open Entity registrations" link opens the list with the user's normal scope.

**Who can register where, and how it's granted**

- **Two steps:**
  1. **Permission (User management):** the **Entity Admin** role gets *Register item codes to BC*, *View fields sent to BC* and *Resend skipped fields* by default. *View all entity registrations* is never default.
  2. **Assignment (BC Connections):** someone with *BC Entities Connections* lists the person as an Entity Admin of one or more entities. That list decides **where** they can register.
- The permission says *what* they can do; the Entity Admin list says *where*.
- **Gaps between the two steps:**
  - **Listed in BC Connections but without *Register item codes to BC*:** in the Add / Update entity dialog (flows 11–12), the Entity Admins section shows an amber summary line, "**N admin(s) can't register yet.** They need Register item codes to BC in User management.", and that person's row turns amber with "⚠ Doesn't have Register permission. Grant it in User management." under their email. They stay in the list but can't register until the permission is granted.
  - **Has the permission but isn't listed for any BC:** Item Code Summary shows a grey banner, "**You don't manage any BC yet.** You can search item codes, but you can't register them until a System Admin adds you as an admin of a site or entity in BC Connections." Checkboxes, the "Not yet in" filter and Register are hidden. Entity registrations shows "You don't manage any BC yet, so there's nothing to show."

### Example roles from the prototype

| Prototype role | Permissions | Registers into | Sees in Entity registrations |
|---|---|---|---|
| System Admin | All, including View all, BC Fields Link and BC Entities Connections | All | All |
| BC Admin · Bintan | Summary, details, **View BC item code details**, **ICMS ↔ BC check**, register, view fields sent, resend | Per admin lists | From or into Bintan |
| Entity Admin · Esco Malaysia only | Role defaults | Esco Malaysia | From or into Esco Malaysia |
| Entity Admin · Bintan + Esco Thailand + Esco Taiwan | Role defaults | Bintan, Esco Thailand, Esco Taiwan | From or into any of the three |
| Entity Admin · 20 entities | Role defaults | 20 entities | From or into any of the 20 |
| Entity Admin · no BC yet | Role defaults | None (not listed in BC Connections) | Nothing |
| Requestor | Item Code Summary (view) only (BC item codes list, rows don't open) | None | No menu |
| *Example:* registrations reviewer (not System Admin) | View all entity registrations, view fields sent | None | All, look only |
| Admin · BC Fields Link only | BC Fields Link | None | No menu (sees only the BC Fields Link tab) |
| Data PIC · ICMS ↔ BC check | Item Code Summary (view), view details, View BC item code details, ICMS ↔ BC check | None | No menu |

System Admin, BC Admin and Data PIC hold both *View BC item code details* and *ICMS ↔ BC check*. Requestors and Entity Admins see the ICMS item codes and BC item codes tabs only, and BC item code rows don't open for them unless *View BC item code details* is granted.

---

## Terms

| Term | Meaning |
|---|---|
| Site | One of the three ICMS sites chosen on the request form: **Bintan, Taicang, EMT**. The site where a code is *first created* owns its master data. |
| Entity | Another Esco company with its own Business Central (BC) company, e.g. Esco Malaysia. Stored with a **Display name** (e.g. Esco Malaysia) and a **Legal company name** (e.g. Esco Micro (M) Sdn. Bhd.). |
| BC | One Business Central company, either a site's or an entity's. |
| Registration | One item code in one BC other than its first-created site. |
| Status | **In sync** · **Fields skipped** · **Sending** · **Failed** · **Code conflict**. |
| Method | **By BC Admin** · **By Entity Admin** · **Already in BC** (the code was already in that BC, typed in by hand; ICMS linked it and sent nothing). |
| Skipped field | A field the target BC doesn't accept (e.g. a UOM or posting group missing from that BC's list). The item is still created; that field stays empty (or takes BC's own default) and is listed so it can be resent. |
| Failed | BC refused the whole item (no permission, BC unreachable, or a refusal that names no field). Nothing was created. |
| Code conflict | The target BC already uses this code for a **different** item (description doesn't match). ICMS sent nothing. |
| Blocked | Every item ICMS creates in a BC through registration arrives **Blocked**, the same as items created from a request. The BC's admin unblocks it in BC after review. |
| BC field link | For one form field: which BC field(s) it goes to (**BC destination**), a **note**, and whether it is sent. |
| Combination | One set of **From (site) · To (entity) · Series · Request type · Series category** in the Entities sub-tab. Each combination has its own send ticks. |
| Site copy | The Field list, BC destinations and Notes of one site and series, as last copied into the Entities sub-tab by **Refresh**. Every entity uses the same copy. |
| BC item codes | Every item code pulled from the BCs (sites and entities), read only, synced nightly with **Sync now**. |
| BC item card | One company's full BC item page: every field in that BC's sections and order, plus Comments and Default Dimensions. Field count and names differ per company. |
| Fields in ICMS | The BC fields an ICMS field is linked to: from BC Fields Link · Sites for a site BC, from BC Fields Link · Entities (ticked, matched) for an entity BC. |
| Field match | How an entity's BC field is found for a linked field: same name → same BC field ID → picked by an admin. |
| Check statuses | **Field empty in BC** · **Field different** (field-level, can combine) · **Code only in ICMS** · **Code only in BC** (code-level, always alone). |

---

## Menu A: Item Code Summary

### Item Code Summary tabs (v5)

Item Code Summary has **three tabs**:

| Tab | Who sees it | What it is | Flows |
|---|---|---|---|
| **ICMS item codes** | Everyone with Item Code Summary (view) | The list from flows 1–3 | 1–3 |
| **BC item codes** | Everyone with Item Code Summary (view); rows open only with *View BC item code details* | Every item code pulled from the BCs. Read only | 19–20 |
| **ICMS ↔ BC check** · N codes | Only users with *ICMS ↔ BC check* | Every item code in both ICMS and one BC, and whether they match. Read only | 21–23 |

- Each tab label shows a count: ICMS item codes (all codes), BC item codes (codes in the BCs picked in "Show BCs"), ICMS ↔ BC check (item codes compared with the chosen BC).
- Users without *ICMS ↔ BC check* don't see the third tab at all.
- Each tab keeps its own search and filters when the user switches tabs.

### Item Code Summary layout (15 Dec, current ICMS design)

The same layout is used on all three tabs:

1. **Page header:** "Item Code Summary" · Report issue · Suggest improvement · **+ New request** (primary; only for roles that can raise requests) · notifications.
2. **Tabs** (ICMS item codes · BC item codes · ICMS ↔ BC check) with counts.
3. **Toolbar card:** search on the left (with **Filters** on the ICMS tab), the tab's controls on the right.
4. **Note card:** round icon, a bold title and one line of help; on the right, a short status (e.g. "You can register into **N BCs**", or the sync line with **Sync now**).
5. **Table card:** the tab's columns, then the footer: **Rows per page** (5, 10, 20, 50) · ‹ page numbers › · **Go to** [page] · "Showing X–Y of N item codes".

**Clickable rows (replaces the View column):**
- Hovering a row highlights it; a click anywhere on it opens the item. The item code is underlined like a link and is the keyboard way in (Tab, then Enter).
- Buttons inside the row (e.g. **+N more**, checkboxes in select mode, **Compare**) keep their own action.
- Rows open only with the tab's view permission: *View item code details* on ICMS item codes, *View BC item code details* on BC item codes, *ICMS ↔ BC check* on the check tab. Without it the user gets plain rows: no highlight, no link, nothing opens.

**Why BC item codes exist:** BC licences are limited. ICMS pulls the item codes and full item cards from every BC so people can look items up **without a BC licence**. The list is open to everyone; the full item card (flow 20) sits behind **View**, which is already a permission.

### Flow 1: Search item codes and see where each one is registered

**Permission:** Item Code Summary (view). All roles.
**Entry:** Sidebar → Item codes → **Item Code Summary** → **ICMS item codes** tab (the default).

**Steps**

1. The user types in the search box (item code, description, category, remarks). The table filters as they type.
2. The table shows: Item code, Item category code, SKU description 1, Description 2, Base UOM, Purchase UOM, Sales UOM, Requestor, **Registered in**. There is no View column: a click anywhere on a row opens its details (flow 2).
   - Toolbar card: search ("Search code, description, requestor…") and **Filters**; Entity Admins also get **All item codes / Not yet in [BC]** and **Register** on the right.
   - Note card: "**Search before you request** · If the item already has a code, reuse it. Only codes already created in their site's BC appear here." Requestors also read "You can search item codes and see where each one is registered" and "View only" on the right.
3. **Registered in** shows:
   - the **site where the code was first created** (Bintan, Taicang or EMT) as a tag; hovering says "First created in …";
   - a **"+N more"** tag when the code is also in other BCs. No tag when it's only in its site.
4. The user clicks **"+N more"**. A pop-up opens: **"Registered in X BCs"**.
   - **Header line:** item code and description.
   - **Part 1, First created in:** site name, its **legal company name**, and the date the code was created.
   - **Part 2, Also registered in:** a **2-column list**, one row per BC: **display name** (with a "Site" tag for sites), the **legal company name in full** underneath, and the registered date on the right. Other sites come first, then entities A–Z. The count reads e.g. "2 sites · 13 entities". About 11 rows for 21 BCs; the pop-up body scrolls on short screens.
   - No country and no country code badge (ICMS doesn't store a country).
   - **Footer:** **Open Entity registrations**.
5. Pagination: **Rows per page** 10 by default (5, 10, 20, 50) · ‹ page numbers › · **Go to** [page] · "Showing 1–10 of N item codes".

**Rules**

- **Only codes already in their site's BC are listed.** A code that is approved but not yet created in its site's BC (status "Item code generated") doesn't appear here, so it can't be selected or registered anywhere else.
- "Registered in" is visible to everyone and is **not** limited by the Entity registrations scope. It shows only *where* the code exists, not who sent it or which fields.
- "Registered in" counts BCs where the code actually exists: **In sync** (including *Already in BC*), **Fields skipped** and **Sending**. **Failed** and **Code conflict** are never counted; they live in Entity registrations.
- The Site column was removed: "Registered in" carries that information.
- **+ New request** sits in the page header for roles that can raise requests (restored 15 Dec to match the current ICMS design; it had been removed in v1).

```mermaid
flowchart LR
  A[Item Code Summary] --> B[Search]
  B --> C{Code in other BCs?}
  C -- No --> D[Site tag only]
  C -- Yes --> E[Site tag + '+N more']
  E -->|click| F[Pop-up: First created in + 2-column list, display name + legal name]
  F --> G[Open Entity registrations]
```

### Flow 2: View item code details

**Permission:** View item code details (existing in Prod).
**Entry:** Item Code Summary → click anywhere on a row (or Tab to the item code and press Enter). Users without the permission get plain rows that don't open.

**Steps**

1. The user clicks anywhere on the row. The **Item Code Details** pop-up opens.
2. **Header:** title, item code chip, series tag.
3. **Summary card:** Request no., Status pill, Site, Entity (e.g. ID01), Requestor, Request date.
4. **Sections,** read only, "—" when empty: Item · BC classification (dimensions) · Inventory · Costs & posting · Refer to INSW INTR (Indonesia National Trade Repository) · Prices & sales · Replenishment · Planning.
5. **Footer:** **Open Request ↗**, shown only to users who can open requests. Entity Admins don't see it.

**Rules**

- Content and layout are the same as the current Prod pop-up.

### Flow 3: Register item codes into your own BCs

**Permission:** Register item codes to BC (new), plus being listed as an admin of at least one BC in BC Connections.
**Entry:** Item Code Summary.

**Steps**

1. The note card shows where the user can register: "You can register into **[N BCs]**". Clicking the chip opens **"You can register into N BCs"**: one tile per BC (sites tagged Site) with its BC environment.
   - Has the permission but isn't listed for any BC: the note card says "You don't manage any BC yet" and the grey **"You don't manage any BC yet"** banner appears; no Register button (see *Gaps between the two steps*).
2. *Optional:* the user filters with **"Not yet in [BC]"** (the "All item codes" select in the toolbar card; one option per BC they manage) to hide codes that BC already has.
3. The user clicks **Register** in the toolbar card. **Select mode** turns on: a checkbox column appears, the button becomes **Cancel**, and a bar says "Select item codes, then choose one or more of your BCs to register them in. The site that first created a code keeps its master data." with **Register item codes…** disabled.
4. The user ticks item codes, by the checkbox or by clicking anywhere on the row (in select mode a row click ticks instead of opening details). "Select all" ticks every code on the page. A code already in **every** BC the user manages can't be ticked ("Already in all your BCs").
5. The bar updates: **"N item codes selected"** · Clear selection · **Register N item codes…**. **Cancel** leaves select mode and clears the selection.
6. The user clicks it. The **Register N item codes** pop-up opens.
7. **Register in** (required):
   - **1 BC managed:** it's pre-selected, and the pop-up goes straight to the result.
   - **Several BCs:** the list opens with:
     - search (matches display name or legal company name)
     - **Select all**
     - one row per BC: **display name**, with its **legal company name** underneath
   - A BC that already has every selected code says **"Already has all N codes"** on the right.
   - A BC whose connection failed shows **"Can't connect right now"** and can't be ticked.
   - Closed, the field shows the first 3 tags, "+N", and "X of Y selected".
8. With nothing ticked, the pop-up shows **"Choose where to register"**, and the confirm button is disabled.
9. For every code × BC, ICMS first **looks the code up in that BC**, then checks the item against that BC's value lists:
   - **Already registered through ICMS**, or it's the code's own site → *Already there* (left out).
   - **Code found in BC, same description** → *Link only*: recorded as registered, nothing sent.
   - **Code found in BC, different description** → *Code conflict*: nothing sent.
   - **Not in BC** → *To create*, with any skipped fields.
10. The pop-up shows:
   - **Summary (5 figures):** To create · **Link only** · Skipped fields (amber) · **Code conflict** (red) · Already there (grey).
   - **Table:** Item code · Description (wraps) · **Remark** · chevron.
     - **Remark** stacks one pill per finding: red **"N code conflict"**, amber **"N fields skipped"**, grey **"N link only"**; or "—".
     - Codes already in **every** ticked BC are left out of the table and named in a line underneath.
11. The user clicks a row's chevron to see the detail, in up to five groups, in this order. Empty groups are hidden.
    - **Code used by a different item, not sent** (red): table of Entity / site · **In that BC** (its description there) · **In ICMS** (our description).
    - **Created, fields skipped** (amber): table of Entity / site · Field · Value · Reason, e.g. *Esco Japan · Base unit of measure · PC · Not in BC UOM list*.
    - **Already in BC, linked (nothing sent)** (grey, link icon): "This BC already has the code with the same description. ICMS records it as registered and changes nothing in BC." plus BC tags.
    - **Created with all fields:** BC tags.
    - **Already there, left out:** BC tags.
12. **Footer:** a note on the left, "🔒 Items arrive **Blocked** in each BC. Unblock them in BC after review." (plus "Skipped fields stay empty in BC and are listed in Entity registrations." when there are any), then Cancel and **Register N in M BCs** (N = To create + Link only).
13. The user clicks **Register N in M BCs**. ICMS:
    - closes the pop-up and clears the selection;
    - shows a toast: **"116 registrations sending to 19 BCs"**;
    - creates **one registration per code × BC**: Method **By Entity Admin** (or **Already in BC** for link-only), PIC = the user. Link-only rows are **In sync** at once; conflicts are **Code conflict** at once; the rest start as **Sending**;
    - sends the items **in the background**, one job per BC; each item arrives **Blocked**;
    - notifies the BC Admins of the site where each code was first created.
14. A **progress strip** appears above the table:
    - **While sending** (blue): "⟳ **Sending 116 registrations to 19 BCs** · 48 of 116 done", a progress bar, and **Open Entity registrations**.
    - **When done** (green): "✓ **116 registrations finished** · 110 in sync · 4 with fields skipped · 1 code conflict · 1 failed" (only the non-zero parts), **Open Entity registrations**, and **×** to close.
    - The strip stays until the user closes it. "Registered in" updates as each BC answers.

**Rules**

- **Which fields are sent:** for a code first created at a site and registered into an entity, ICMS sends only the fields **ticked** for that **From (site) → To (entity) · series · request type · category** in BC Fields Link → Entities (flow 15). Unticked fields are not sent and are **not** listed as skipped.
- **Never held back by mismatched data:** if a value isn't in the target BC's list (UOM, item category, **posting group**…), the item is still created, the field is skipped and logged, and it can be resent later (flow 7).
- **Blocked on arrival:** every item created in a BC through registration arrives Blocked.
- **Matching rule for codes already in BC:** same code **and** SKU description 1 equal to the BC item's Description (ignoring upper/lower case and extra spaces) → Link only. Same code, different description → Code conflict.
- A code always counts as **already there** in the BC of the site where it was first created.
- Checks run **per target BC** (UOM list, item categories, posting groups), because each BC has its own lists.
- No duplicates: a BC that already has the code through ICMS is skipped for that code. Registering a code again into a BC where it **Failed** or had a **Code conflict** reuses that row; it doesn't add a second one.
- No in-app notification to the person who clicked Register when the batch finishes; the progress strip and Entity registrations show the result.

```mermaid
flowchart TD
  A[Tick item codes] --> B[Register N item codes...]
  B --> C{Manages 1 BC?}
  C -- Yes --> D[BC pre-selected]
  C -- No --> E[Pick BCs: search / Select all]
  E --> F{Any BC ticked?}
  F -- No --> G[Choose where to register, button disabled]
  F -- Yes --> H[Per code x BC: look up code in BC, then check value lists]
  D --> H
  H --> I[Summary: To create / Link only / Skipped / Code conflict / Already there]
  I --> J[Expand row: conflict / skipped / linked / all fields / already there]
  I --> K[Register N in M BCs]
  K --> L[Toast: N registrations sending to M BCs]
  L --> M[Progress strip while sending, items arrive Blocked]
  M --> N[Strip: N finished, in sync / fields skipped / code conflict / failed]
```

### Flow 19: Browse BC item codes

**Permission:** Item Code Summary (view). All roles.
**Entry:** Item Code Summary → **BC item codes** tab.

**Steps**

1. Note card: "**Item codes as they are in BC** · Every item code in the BCs you pick. Read only, no BC licence needed." The sync line sits on its right (step 4).
2. **Toolbar card:** search ("Search code, description, category…") and **Show BCs** on the right.
3. **Show BCs** is a multi-select:
   - Default **All BCs** ("23 of 23").
   - The drop-down has a search ("Search site, entity or country…"), an **All BCs** tick ("23 selected · default"), then **Sites · 3** (with legal company name) and **Entities · 20** (with BC environment, e.g. ESCO-MY-PROD).
   - **Clear** unticks everything; **Apply** (disabled when nothing is ticked) applies the choice and closes the list. Esc or a click outside closes without applying.
   - The button shows "All BCs" or the first picked BCs as tags, "+N", and "N of 23".
4. **Sync line:** "Synced from all 23 BCs · last sync [date, time] · N item codes · **Sync now**". Sync now pulls again and updates the time.
5. **Table:** the same columns as ICMS item codes, so users read both lists the same way:
   Item code · Item category code · SKU description 1 · Description 2 · Base UOM · Purchase UOM · Sales UOM · Requestor · **In BC**. No View column: a click anywhere on a row opens BC Item Details (flow 20).
   - Values come from BC.
   - **Requestor** comes from ICMS; "—" when the code isn't in ICMS (e.g. an old code made in BC).
   - **In BC** replaces "Registered in": the BCs (among those picked) that hold the code, as a tag for the first one (site tags styled as sites) and **"+N more"**. "+N more" opens **"In N BCs"**: item code, description, and one tile per BC (Site tag, BC environment), with **View BC details**.
6. **One row per item code**, even when the code is in several BCs (option A5a). Each BC's own values are in View (flow 20).
7. Pagination as in flow 1.

**Rules**

- **No compare features on this tab:** no status, no Compare button, no Compare fields button. Comparing lives only in the ICMS ↔ BC check tab.
- **BC field names are not shown in the column headers** (option A2b). They are shown inside View.
- Opening a row needs **View BC item code details** (new). Without it, rows don't open, "In N BCs" has no **View BC details** button, and the note card adds: "Opening an item's BC details needs the View BC item code details permission."
- The list is not limited by the user's sites or entities: everyone can see every BC's item codes.

### Flow 20: View BC item details (full BC item card)

**Permission:** View BC item code details (new, `bc_item.view_details`).
**Entry:** BC item codes → click anywhere on a row (or Tab to the item code and press Enter), or "In N BCs" → **View BC details**.

**Goal:** show the item **exactly as that company's BC item card shows it**: every field, the same section and field names and order, plus Comments and Dimensions. ICMS keeps only a few fields; this pop-up shows all of BC's, so people don't need to open BC.

**Layout (option E1)**

1. **Header:** "BC Item Details", item code chip, description tag, close.
2. **Show values from:** a picker of the BCs that hold the code, e.g. "Bintan · PT Esco Bintan Indonesia (first created)". Default: the first-created BC. Helper: "In 3 BCs: Bintan, Taicang, Esco Malaysia · each BC has its own fields". Right side: "Fetched [date, time] · **Fetch latest**" (fetches this item from that BC now).
3. **Info card:** BC company · Fields in this BC ("118 fields · 8 sections") · In ICMS ("Yes · ICR-… · requestor" or "No · not requested in ICMS") · Blocked in BC.
4. **Tools:**
   - **Compare to ICMS** (right end of the row; only for users who also have *ICMS ↔ BC check*): opens the compare view (flow 22) **in the same pop-up**, set to the BC in "Show values from". Disabled with the hint "This code isn't in ICMS, so there is nothing to compare" when the code isn't in ICMS.
   - **Find a field…** search. Matches field names (and the ICMS field name behind them), highlights the match, hides non-matching fields and sections, and says "N fields match "HS" in M sections · other sections are hidden while you search".
   - **All fields N** · **Fields in ICMS N** switch (see below).
   - Legend: **ICMS** tag = "ICMS also keeps this field".
5. **Side section list** (left): the BC card's sections with field counts (Item 21, Inventory 19, Costs & Posting 25, Prices & Sales 6, Replenishment 19, Planning 15, Item Tracking 5, Warehouse 8), then **Dimensions** and **Comments**. Clicking jumps to the section; the list highlights the section being read as the user scrolls. Sections with nothing to show are greyed with "—".
6. **Field area:** scrolls inside the pop-up with a **visible scroll bar**, like BC. Header, search and side list stay in place.
   - Each section has a title and count, then sub-groups as in BC (e.g. Costs & Posting → Cost Details · Posting Details · Foreign Trade; Replenishment → Purchase · Production · Assembly; Planning → Lot-for-Lot · Reorder-Point · Order Modifiers).
   - Fields are in **two columns in BC order** (left column first, then right), label then value; empty values show "—"; links such as "Create New…" show as links; yes/no switches show Yes/No.
   - Fields ICMS also keeps carry an **ICMS** tag; hovering it shows the ICMS field name.
7. **Dimensions** (Default Dimensions): a table with **every BC column**: Table ID · No. · Dimension Code · Dimension Value Code · Dimension Value Name · Value Posting · Allowed Values Filter. It **scrolls sideways** with its own scroll bar, like BC. Dimension codes ICMS keeps (BU, Product Category, Product Family, Product Source, SVC BU) carry the ICMS tag.
8. **Comments** (Comment Sheet): Date · Comment, e.g. "12/8/2026 · Febri Putri - requestor". "No comments in this BC." when empty.
9. **Footer:** "Field names and order come from [BC]'s BC item card. Read only." · Close.

**Fields in ICMS**

- Shows only the BC fields that are linked to an ICMS field, plus the Dimensions ICMS keeps. Comments are hidden in this view.
- A source line explains where the list comes from:
  - **Site BC:** "Fields in ICMS come from **BC Fields Link · Sites · [site]** (series N): the ICMS form fields linked to a BC field." The 3 sites have the ICMS request form, so BC Fields Link already maps every ICMS field to a BC field.
  - **Entity BC:** "Fields in ICMS come from **BC Fields Link · Entities · [first-created site] → [entity]**: the fields ticked to send, matched to [entity]'s own BC field names." (flow 24)
  - Users with *BC Fields Link* also get **Open BC Fields Link**, which opens that site or that From → To pair.
- On an entity BC, a field with a different name shows the entity's name with "Called "[site name]" in [site] BC". A field the entity's BC doesn't have shows as an amber row **"Not found in this BC"** until an admin picks a field in BC Fields Link.

**Rules**

- **Each company's BC has its own field list.** The pop-up is driven by that company's BC item card, not by a fixed ICMS list. Field count and names differ per company (e.g. Esco Malaysia: 126 fields, "SST Prod. Posting Group" instead of "VAT Prod. Posting Group", "HS Code MY").
- The pull takes **every** field, including those behind BC's "Show more".
- **Item with no first-created site** (e.g. an old code made directly in an entity's BC): Fields in ICMS uses the series' default site (Bintan).
- Read only. Nothing can be edited or sent from here.

```mermaid
flowchart TD
  A[Item Code Summary] --> T{Tab}
  T --> I[ICMS item codes: flows 1–3]
  T --> B[BC item codes]
  T --> C[ICMS ↔ BC check, needs permission]
  B --> S[Show BCs: All by default, tick sites and entities, Apply]
  B --> M['+N more': In N BCs]
  B --> V[Click a row, needs View BC item code details]
  M --> V
  V --> D[BC Item Details: Show values from = first-created BC]
  D --> F[Find a field: filter and highlight]
  D --> N[Side list: jump to section, follows scroll]
  D -->|Compare to ICMS, needs permission| CC[Compare view in the same pop-up, Back to BC details]
  D --> Q{All fields or Fields in ICMS?}
  Q -- All fields --> Q1[Every BC field in BC order, Dimensions side-scroll, Comments]
  Q -- Fields in ICMS --> Q2{Site or entity BC?}
  Q2 -- Site --> Q3[Fields linked in BC Fields Link · Sites]
  Q2 -- Entity --> Q4[Fields ticked in BC Fields Link · Entities, matched to the entity's field names; Not found rows in amber]
```

### Flow 21: Compare ICMS and a BC item code by item code (ICMS ↔ BC check)

**Permission:** ICMS ↔ BC check (new, `item_check.view`). Granted to BC Admins, System Admins and chosen PICs. Covers the tab, the Compare pop-up (flow 22), Compare fields ICMS–BC (flow 23) and Export. It does not need *View BC item code details*.
**Entry:** Item Code Summary → **ICMS ↔ BC check** tab.

**Steps**

1. Note card: "**ICMS ↔ BC check** · Every item code in both ICMS and the chosen BC, and whether they match. Click Compare, or anywhere on a row, to see each field. Read only."
2. **Toolbar card:** search (item code) · **Compare with** (one BC at a time; default Bintan) · **Field** (All linked fields, or one field) · **Compare fields ICMS–BC** (flow 23) · **Export**.
3. Sync line, on the right of the note card: "Synced from [BC] BC [date, time] · N items · **Sync now**".
4. **Status filter** with counts: **All codes** (default) · **Same** · Field empty in BC · Field different · Code only in ICMS · Code only in BC. Each option has an **info icon** whose tooltip explains it (shown on hover and on keyboard focus; screen readers read it with the option):
   - All codes: "Every item code in both ICMS and this BC, plus codes found on one side only. Open Compare to see each field."
   - Same: "Every linked field matches between ICMS and this BC."
   - Field empty in BC: "ICMS has a value, the BC field is empty. Can show together with Field different."
   - Field different: "Same code, but the ICMS and BC values aren't equal. Can show together with Field empty in BC."
   - Code only in ICMS: "Registered to this BC in ICMS, but the BC doesn't have it. Always shown alone."
   - Code only in BC: "In this BC but not in ICMS, maybe an old code made in BC before ICMS. Always shown alone."
5. (The separate helper line under the sync line was removed on 15 Dec; its note now lives in these tooltips.)
6. **Table card:** the status filter sits at the top of the card; then Item code · SKU description 1 · First created · **Status** · **Compare** button. A click anywhere on a row also opens Compare.
7. Export downloads **ICMS_BC_check_[BC].xlsx**.

**Statuses**

| Kind | Status | Meaning | Shows with others? |
|---|---|---|---|
| — | **Same** (green) | Code is in both and every linked field matches | No, always alone |
| Field | **Field empty in BC · N fields** | Code is in both; ICMS has a value, the BC field is empty | Yes, with Field different |
| Field | **Field different · N fields** | Same code, both have values, values not equal | Yes, with Field empty in BC |
| Code | **Code only in ICMS** | ICMS shows the code as registered to that BC (registration succeeded), but the BC doesn't have it. Helper: "Registered to [BC] in ICMS, not found in BC" | No, always alone |
| Code | **Code only in BC** | Code is in the BC but not in ICMS. Helper: "Maybe an old code made in BC before ICMS" | No, always alone |

**Rules**

- **The Status column shows status names and field counts only.** Which fields are affected is shown in Compare (flow 22), to keep the table clean.
- **Code only in ICMS** covers only codes ICMS believes are registered in that BC. Codes never registered there are normal and are not listed.
- **The list shows every matched item code**, not only problems: all codes in both ICMS and the chosen BC, plus Code only in ICMS and Code only in BC. **Compare with BC** is the company filter.
- Each status filter lists every item with that status, so counts can overlap ("All codes" counts each item once).
- Compare covers every field that is in both ICMS and the chosen BC (the same set as BC Item Details → **Fields in ICMS**).
- **Compare only.** Nothing is sent or changed from this tab (Resend was considered and dropped on 14 Dec).

### Flow 22: Compare one item

**Entry:** ICMS ↔ BC check → **Compare** on a row (or a click anywhere on the row), or BC Item Details → **Compare to ICMS** (flow 20).

**Steps**

1. Pop-up title: "Compare [code] · ICMS ↔ [BC] BC".
2. **Compare with** (the BCs that hold the code) · **All fields / Only issues** · "Fetched [time] · **Fetch latest**".
3. **Rows = the intersection.** The pop-up lists every field that is in both ICMS and that BC: the same set as BC Item Details → **Fields in ICMS** (40 fields for Bintan), so the two views always match. Fields that are only in BC (e.g. Last Date Modified, Unit Price Incl. VAT) or only in ICMS are not listed.
4. **Count line:** "N fields in both ICMS and [BC] BC", then pills Same · N, Field empty in BC · N, Field different · N, Not found in this BC · N (pills with 0 are hidden).
5. **Sectioned tables** in BC card order (Item · Inventory · Costs & Posting · Prices & Sales · Replenishment · Planning · … · Dimensions); a section with no ICMS field is skipped. Columns: **ICMS field** (with form key) · **ICMS value** · **BC value** (with a small "BC: [BC field name]" note) · **Result**. Amber row = Field empty in BC; red row = Field different; grey = Not found in this BC.
6. **Not found in this BC** (entity BCs only): the ICMS field has no matching field in that BC (no same name, no same BC field ID, and no admin pick in BC Fields Link). The note says "Pick a field in BC Fields Link". The old "Not linked" status is removed.
7. **Code only in ICMS:** a banner ("ICMS shows this code as registered to [BC] on [date], but [BC] BC doesn't have it. It may have been deleted or blocked in BC, or the registration didn't finish."), every field "Not in BC", and **Open Entity registrations** in the footer.
8. **Code only in BC:** a banner ("This code is in [BC] BC but not in ICMS. It may be an old code made in BC before ICMS."), ICMS values "Not in ICMS".
9. Footer: "Rows are the fields in both ICMS and [BC] BC, as in BC Item Details → Fields in ICMS. Read only." · Close.
10. **Opened from BC Item Details:** the compare view replaces the details in the same pop-up (no second pop-up). The footer starts with **Back to BC details**, which returns to the details on the BC last compared. Changing **Compare with** here also changes "Show values from" on the way back.

### Flow 23: Compare fields ICMS–BC (summary)

**Entry:** ICMS ↔ BC check → **Compare fields ICMS–BC**.

**Steps**

1. Scope line: "ICMS item codes registered to [BC] vs [BC] BC · synced [date, time]".
2. **Five tiles:** Same (every linked field matches) · Field empty in BC · Field different · Code only in ICMS · Code only in BC, each with a count and a one-line meaning. "One item code can count under both field statuses."
3. **By field** table: ICMS field → BC field · Field empty in BC (N items) · Field different (N items).
4. **Clicking a tile** (including Same) sets the status filter; **clicking a number** sets the status filter and the Field filter. The pop-up closes and the list updates.
5. Footer: **Export** · Close. "Only fields linked in BC Fields Link are compared."

```mermaid
flowchart TD
  A[ICMS ↔ BC check tab, needs permission] --> B[Compare with BC: one BC]
  B --> C[Status filter: All codes by default, Same, issues + Field filter]
  C --> D[Table: every matched code, Status names + field counts]
  D --> E[Compare]
  X[BC Item Details] -->|Compare to ICMS, needs permission| E
  E -->|Back to BC details| X
  E --> E1{Kind}
  E1 -- Field statuses --> E2[ICMS value vs BC value per field, All fields or Only issues]
  E1 -- Code only in ICMS --> E3[Banner + Not in BC + Open Entity registrations]
  E1 -- Code only in BC --> E4[Banner + Not in ICMS]
  A --> F[Compare fields ICMS–BC]
  F --> F1[5 tiles + By field table]
  F1 -->|click tile or number| C
```

---

## Menu B: Entity registrations

**Who gets the menu:** everyone with **Register item codes to BC**.

### Flow 4: Find registrations

**Permission:** Register item codes to BC.
**Entry:** Sidebar → Item codes → **Entity registrations**.

**Steps**

1. The list opens with every registration the user can see (see *Scope*), newest first.
2. **Status tabs:** All · In sync · Fields skipped · **Failed** · **Code conflict** · **Sending**.
   - **Failed**, **Code conflict** and **Sending** appear only when at least one row has that status.
   - Counts follow the current filters and search.
3. **Filters,** in this order:
   - **Search:** item code, entity or PIC.
   - **From:** site.
   - **To:** sites and entities.
   - **Method:** By BC Admin / By Entity Admin / **Already in BC**.
   - A chosen filter reads e.g. "From: Bintan".
4. **Table:** Item code · Description · From → To · Method · PIC · Status · **Actions**.
   - **Status** is a pill only (red for Failed and Code conflict). The reason lives in History.
   - **Actions:** a **View** button (flow 5, only with *View fields sent to BC*, never on Failed / Code conflict rows) and a **History** icon button (clock, flow 6). The icon shows a "History" label on hover or keyboard focus.
5. **Pagination:** 10 rows by default (5, 10, 20, 50). Changing a tab, filter or search goes back to page 1.
6. **Export to Excel** exports the filtered list.
7. Rows are not clickable. Only the action buttons open anything.

**Scope:** see *Permissions → Which registrations a user sees*. Tab counts, filters, search, pagination and export all work within the user's scope.

### Flow 5: View the fields sent to a BC

**Permission:** View fields sent to BC. Users without it don't see the **View** button.
**Entry:** Entity registrations → **View** in a row's Actions column (not on Failed / Code conflict rows).

**Steps**

1. The **Fields sent to [BC] BC** pop-up opens. It looks like Item Code Details (flow 2) and uses the same sections and field labels.
2. **Header tags:** item code · "From → To".
3. **Summary card:** Item code · From → To · Status pill · Last sent (date and time) · Sent by (name · method) · BC company.
4. **Source line:** "Values and skipped fields come from [BC] BC's response on [date, time], not from the request."
   - For **Already in BC** rows: "This code was already in [BC] BC before ICMS. Values come from that BC's item record, read on [date, time]. ICMS sent nothing."
5. If any field was skipped, an amber line lists them: "**N fields skipped** · [field names]".
6. **Field sheet:** every section and field, as received by the target BC. A skipped field has an amber tile, a "Skipped" tag, its value crossed out, and the reason underneath.
7. **Footer:** **Close**.

**Rules**

- **Backend-validated:** values and skipped marks come from the target BC's response to the last send or resend (or, for Already in BC, from the BC item that was found), not from what ICMS planned to send.
- After a **resend** (flow 7), the pop-up shows the latest send.
- While the status is **Sending**, the source line is replaced by "Sending to [BC] BC. Fields update once the BC responds."

### Flow 6: Check a registration's history

**Permission:** Register item codes to BC.
**Entry:** Entity registrations → the **History** icon (clock).

**Steps**

1. The **History** dialog opens.
2. **Context:** Item code · From → To · Status pill.
3. **Timeline,** newest first. Possible events:
   - **Resent by [name]** · "N fields still skipped" / "all fields pushed"
   - **Registered again by [name]** · "created with all fields" / "created, N fields skipped" / "still a code conflict" / "already in BC, linked"
   - **Created in [BC] BC** · "N fields skipped" (if any) · date · PIC · method
   - **Already in [BC] BC, linked · nothing sent** (grey) with a note: "Same code and description were already in this BC. ICMS recorded it as registered and changed nothing in BC."
   - **Failed in [BC] BC** (red dot) with BC's reason in a note, e.g. *BC refused the item: "You do not have permission to insert Item." Nothing was created.*
   - **Code conflict in [BC] BC · nothing sent** (red dot) with a note: *Code used by a different item in this BC. In [BC] BC: "HOT MELT GLUE STICK 11MM" · In ICMS: "Glass glue gun". Fix it in BC, then register again.*
   - **Sending to [BC] BC** (while the first send is in progress)
   - **First created in [site] BC** · date
4. Each event with skipped fields has a toggle, **"Show N skipped fields"**, closed by default (opens automatically when only one event has them).
5. **Footer:** **Close**, plus:
   - **Resend to [BC]** on a **Fields skipped** row (flow 7);
   - **Register again in [BC]** on a **Failed** or **Code conflict** row (flow 8).

### Flow 7: Resend skipped fields

**Permission:** Resend skipped fields, on rows whose From or To is a site or entity the user administers.
**Entry:** History dialog of a registration with status **Fields skipped**.

**Steps**

1. The user clicks **Resend to [BC]**.
2. The status becomes **Sending**: the Sending tab appears in the list, and the button shows "Sending…".
3. ICMS re-checks the item against the BC's **current** value lists and sends it again.
4. A new event is added at the top of the timeline: "Resent by [name] · N fields still skipped" (with its toggle and table), or "Resent by [name] · all fields pushed".
5. The status updates to **Fields skipped** or **In sync**. A toast says the result.

**Rules**

- A resend only clears a skipped field once the target BC accepts the value. Resending without fixing the BC gives the same result.
- **Either side can resend:** the admin of the From site and the admin of the To entity.
- **View all** never adds Resend.

```mermaid
flowchart TD
  A[Entity registrations] -->|History icon| B[History dialog]
  B --> C{Status}
  C -- Fields skipped + Resend permission --> F[Resend to BC]
  C -- Failed / Code conflict + own row --> R[Register again, flow 8]
  C -- other --> E[Close]
  F --> G[Status: Sending]
  G --> H{BC accepts all fields now?}
  H -- Yes --> I[Event: all fields pushed, In sync]
  H -- No --> J[Event: N fields still skipped, Fields skipped]
```

### Flow 8: Register again after Failed or Code conflict

**Permission:** Register item codes to BC, on rows whose From or To is a site or entity the user administers.
**Entry:** History dialog of a registration with status **Failed** or **Code conflict**.

**Steps**

1. Someone fixes the cause in BC first (e.g. grants ICMS permission to insert items, or renumbers / removes the other item that uses the code).
2. The user clicks **Register again in [BC]**. The status becomes **Sending**.
3. ICMS looks the code up in that BC again, then:
   - still a **different item** under the code → stays **Code conflict**; event "Registered again by [name] · still a code conflict";
   - the **same item** is now there → **In sync**, method stays; event "Registered again by [name] · already in BC, linked";
   - not in BC → creates it (Blocked), with any skipped fields → **In sync** or **Fields skipped**; event "Registered again by [name] · created …".
   - BC refuses again → stays **Failed** with the new reason.
4. A toast says the result. The same row is updated; no new row is added.

**Rules**

- Registering the same code into the same BC again from Item Code Summary (flow 3) also reuses the Failed / Code conflict row.
- **View all** never adds Register again.

---

## Menu C: BC Connections

**Permissions:** two, one per tab: **BC Fields Link** and **BC Entities Connections**. The menu item shows when the user has at least one.
**Entry:** Sidebar → Administration → **BC Connections**.
**Tabs:** **BC Fields Link** · **BC Entities Connections (N)**. Each tab shows only with its permission. Opens on BC Entities Connections when the user has it, otherwise on BC Fields Link.

### Flow 9: Review BC entities connections

**Permission:** BC Entities Connections (also covers flows 10–13).

**Steps**

1. **Toolbar:** search on the left; **Test connection**, **Export** and **Add entity** on the right.
2. **Status line** above the table, e.g. "● Last connection test 04/12/26 at 10:52 · 22 of 23 connected · 1 failed (Esco Vietnam)". Red dot when something failed, green when all are connected.
3. **Search** matches entity, BC company or admin name.
4. **Table:** Entity (display name + legal company name) · Role in ICMS (Site / Entity) · BC company · Environment · **Entity Admins** · **Connection** · pencil.
   - **Entity Admins:** the admin added first, plus **"+N more"** when there are others. All admins have the same rights.
   - **Connection:** Connected / Connection failed / Not tested.
   - **Pencil:** entity rows only.
5. Clicking **"+N more"** opens **Entity Admins · [entity]**: one line per person, oldest first (initials, name, email, "invite sent" if not in the directory yet, **Added [date]**); for entities the footer has **Manage admins** (flow 12).
6. **Pagination:** 10 rows by default (5, 10, 20, 50).

**Removed** from the old page: UOM values and Last refreshed columns, the refresh-value-lists icon, and per-row Test buttons.

### Flow 10: Test all connections

1. The user clicks **Test connection**. The button shows "Testing…" (disabled); the status line says "Testing connection to N BCs…".
2. ICMS tests every site and entity BC. Each row's Connection pill updates.
3. The status line updates; a toast gives the result.

**Rules:** a BC with **Connection failed** can't be picked in the Register pop-up ("Can't connect right now"). Value lists (UOM, categories, posting groups) are still refreshed nightly in the background.

### Flow 11: Add an entity

**Steps**

1. The user clicks **Add entity**. The **Add entity** dialog opens with three sections.
2. **Entity:** Display name\* · Legal company name\* (free text). These two are what ICMS shows everywhere for the entity (Registered in pop-up, BC picker, tables, and the **To (entity)** list in BC Fields Link).
3. **Business Central connection:** BC company\* (dropdown loaded from BC; companies already linked to another entity show "(linked to …)" and can't be chosen) · Environment\* (dropdown loaded from BC). No API client ID or secret: ICMS uses one shared BC connection.
4. **Entity Admins**
   - Type or **paste several emails** (commas, spaces, semicolons or new lines), then **Add** or Enter. Pasting a list adds it straight away.
   - A message reports the result, e.g. "Added 3. 1 already in the list. 1 not a valid email: bad-email." Only invalid entries stay in the box.
   - The list shows initials, name and email, in the order added. People not in the directory get "not found in directory, invite will be sent".
   - **People without *Register item codes to BC*:** an amber line above the list, "**N admin(s) can't register yet.** They need Register item codes to BC in User management."; their row turns amber with "⚠ Doesn't have Register permission. Grant it in User management." under the email. They stay in the list.
   - **Bulk remove:** tick people or **Select all** (partly-ticked state when only some are ticked), then **Remove N**. Each row also has its own ×.
   - With no admins yet: "No Entity Admins yet. Add at least one so someone can register item codes into this BC."
5. *Optional:* **Test connection** in the footer.
6. The user clicks **Add entity**. Empty required fields are outlined in red with a message, and the cursor moves to the first one. Otherwise the entity is added with Connection **Not tested**; toast "Entity added. Test the connection before use".

**Rules:** a new entity appears in BC Fields Link → Entities → **To (entity)** straight away, with default field links (every field the From site sends is ticked).

### Flow 12: Update an entity or manage its admins

**Entry:** the **pencil** on an entity row, or **Manage admins** in the "+N more" pop-up.

1. The same dialog opens as **Update [entity]**, pre-filled (including the permission warning, if any).
2. The user edits fields and adds or removes admins, exactly as in flow 11.
3. **Save changes**: same validation; toast "Entity saved".

**Rules:** only users with *BC Entities Connections* can add, update or remove admins. Removing someone as Entity Admin removes their access to register into that BC, not their past registrations.

### Flow 13: Export BC connections

**Export** downloads **BC_Connections.xlsx** from the full data:
- **Sheet 1, Entities:** Entity (display name), Legal company, Role in ICMS, BC company, Environment, Admins (oldest first), Number of admins, Connection, Last test.
- **Sheet 2, Entity Admins:** Entity, Name, Email, Added date, Invite status.

### BC Fields Link tab: layout shared by flows 14–18

**Permission:** BC Fields Link.
**Entry:** Administration → BC Connections → **BC Fields Link** (moved here from Admin panel; removed from Admin panel when this ships).

- **Intro line:** "Map each form field to a BC field and set when it's sent."
- **Sub-tabs:** **Sites (3)** · **Entities (N)**. N = number of entities in BC Entities Connections.
- **Right of the sub-tabs:** status pill (**Saved settings** green, or **N unsaved changes** amber) and **Export** (flow 18).
- **Table** with a sticky header and its own scroll area. Rows changed since the last save turn amber with an amber bar on the left.
- **Footer:** "All changes saved. They apply to the next push to BC." (or "N changes not saved yet. …"), then **Reset** and **Save**. Reset and Save are disabled until something changes.
- **Changing a filter or sub-tab** shows a short loading state. With unsaved changes, a dialog asks first: **Keep editing** · **Save and switch** · **Discard**.

### Flow 14: Set BC field links for a site (Sites sub-tab)

**Steps**

1. The user picks **Site** (Bintan, Taicang, EMT), **Series** (1 · Raw Materials, Semi FG, and OEM/Trading Accessories, Software/Firmware; 2 · Finished Goods, OEM/Trading Equipment, Consumables), **Request type** (Non-bulk / Bulk; **series 1 only**) and **Category** (the series' categories).
2. **Table:** Field · BC destination · Notes · Send to BC.
   - **Field:** label and form key. A lock icon marks a built-in field; a pencil marks a custom form field.
   - **BC destination** (header "At [site], every category"): a picker showing the BC field name and its API name underneath, with search. **+ Add BC field** sends the same value to more than one BC field; extra destinations have an ×. **Not connected** means the field isn't sent.
   - **Notes:** free text edited in place; long notes wrap.
   - **Send to BC** (header "[site] · [category]", plus a **Bulk form** tag on Bulk): **Always** · **If filled** · **Never**.
3. The user clicks **Save**. Toast: "N changes saved. They apply to the next push to BC."

**Rules**

- **BC destination and notes** apply to the site and series for **every** category. **Send to BC** is set per site · series · request type · category.
- **SKU description 1** is fixed to **Description** and always sent on Non-bulk ("BC requires this field, so it's always sent."). On **Bulk** it becomes optional: "Where this isn't sent, the item goes to BC with its code only."
- Choosing **Not connected** sets Send to **Never** and locks it. Connecting a field that was Not connected sets it to **If filled**.
- Notes describe the BC side, e.g. "ICMS checks the value against BC's list before creating the item.", "Sent to BC as a number.", "Text, max 20".

### Flow 15: Choose which fields are sent to an entity (Entities sub-tab)

**Steps**

1. The user picks **From (site)** → **To (entity)**, then **Series**, **Request type** (series 1 only) and **Category**.
   - **From (site)** lists the sites from the Sites configuration.
   - **To (entity)** lists the entities in **BC Entities Connections** (display names).
2. **Table:** Field · BC destination · Notes · Send to BC.
   - **Field** header has **Refresh** (flow 16) and "Last refresh: [date, time] · [name]".
   - **Rows are the From site's fields** for that series, in the same order, as of the last Refresh (the *site copy*).
   - **BC destination** (header "From [site] · checked against [entity] BC") is read-only, from the site copy. Under it, ICMS shows how the field was matched in the entity's own BC (flow 24).
   - **Notes** (header "From [site], read only") are read-only, from the site copy. Each Refresh overwrites them, so they're edited on the Sites sub-tab only.
   - **Send to BC** is a **checkbox**: ticked = sent, unticked = not sent. The header has a select-all checkbox (partly ticked when only some are) and "[site] → [entity] · [category]".
3. The user ticks or unticks fields and clicks **Save**.

**Rules**

- **Defaults:** a field is ticked when the site sends it (Send not set to Never) and is connected.
- **SKU description 1** is ticked and locked: "Always sent (BC requires it)".
- A field **Not connected** at the site can't be ticked: "Can't send: not linked at [site]".
- Send ticks are saved per **combination** (From · To · Series · Request type · Category).
- Changes on the Sites sub-tab (fields, destinations, notes) reach the Entities sub-tab only after **Refresh**.

### Flow 16: Refresh from sites

**Entry:** Entities sub-tab → **Refresh** next to "Field".

**Steps**

1. The **Refresh from sites** dialog opens:
   - **Lead line:** "Copies the latest" + capsules **Field** · **BC destination** · **Notes** + "from each site into Entities."
   - **Applies to** (grey capsules): **All sites** → **All N entities** · **All series** · **All request types** · **All categories**.
   - **Table, one row per site:** Fields added (green "+N") · Fields removed (red "−N") · Destinations (amber N) · Notes (amber N). Zero shows as a plain grey 0. A site with no change shows a green "✓ Up to date".
   - **Three lines with icons:**
     - shield: "**Send ticks kept.** New fields start unticked: nothing extra is sent until ticked."
     - bin: "Removed fields leave every entity."
     - clock: "Last refresh: [date, time] · [name]".
   - **Footer:** Cancel · **Refresh all**. When every site is up to date the button reads "Everything is up to date" and is disabled.
2. The user clicks **Refresh all**. ICMS replaces every site copy (every site × series) with the site's current Field list, BC destinations and Notes. It applies to all entities at once.
3. A green banner: "**Refreshed from N sites** ([site] up to date) · N fields added, N removed, N destinations and N notes updated across N entities. New fields start unticked; tick the ones to send, then Save."
4. In the table:
   - **Added fields:** blue row, "**New from [site]**" tag, **unticked**, "New: choose to send".
   - **Changed fields:** amber row with "**Destination updated**" and/or "**Note updated**" tags.
   - **Removed fields** are gone. Before a refresh, a field the site removed shows "Removed at [site]" and "No longer in [site] field links. Refresh to remove it." and can't be ticked.
5. The refresh counts as unsaved changes. **Save** keeps it; **Reset** undoes it.

**Rules**

- **Send ticks are kept** for fields that stay. A field whose destination becomes **Not connected** at the site becomes unticked and locked.
- "Last refresh" records the date, time and person, and is shown in the Field header and in the dialog.

### Flow 17: Bulk apply send ticks

**Entry:** Entities sub-tab → **Bulk apply** button in the **Send to BC** column header, to the right of the select-all checkbox.

**Steps**

1. The **Bulk apply** dialog opens with four numbered steps:
   1. **From which site?** One choice: Bintan · Taicang · EMT. Starts on the site on screen. Hint: "Each site has its own fields. Changing the site resets the field list below."
   2. **Which fields?** · "from [site]'s field links (N)". A searchable list ("Search [site] fields…") with **Select all** (partly ticked when only some are). Lists the chosen site's fields from both series; SKU description 1 is not listed (always sent). Under the list: "N fields selected · [first 3 names] +N more". **Changing the site clears the selected fields and the search.**
   3. **Tick or untick?** Two cards: **Tick** (Send these fields to BC) · **Untick** (Don't send these fields).
   4. **To which entities?** A searchable list with **Select all (N)**, from BC Entities Connections. Starts with the entity on screen ticked.
2. A blue summary: "**Ticks N fields** for [site] → N entities, in every series, request type and category where the field exists. SKU description 1 and fields [site] doesn't link are left as they are."
3. The user clicks **Apply to N entities** (disabled until at least one field and one entity are chosen).
4. ICMS saves the current screen first, then sets the chosen fields to ticked / unticked in every combination for that site → those entities, and **saves straight away**.
5. A green banner: "**Ticked N fields** for [site] → N entities, in every series, request type and category. Saved." with **Undo**; a toast confirms.

**Rules**

- Applies to **every series, request type (series 1) and category** where the field exists for that site.
- **SKU description 1** stays ticked; fields the site doesn't link stay unticked.
- **Undo** restores every setting to how it was before. It's available until the banner is closed or the filters change.

```mermaid
flowchart TD
  A[Entities sub-tab] --> R[Refresh]
  R --> R1[Dialog: per site added / removed / destinations / notes]
  R1 --> R2{Any change?}
  R2 -- No --> R3[Everything is up to date, button disabled]
  R2 -- Yes --> R4[Refresh all: every site copy updated for all entities]
  R4 --> R5[Banner + New / Destination updated / Note updated tags, then Save]
  A --> B[Bulk apply, in Send to BC header]
  B --> B1[1 One site, 2 That site's fields, 3 Tick or untick, 4 Entities]
  B1 --> B2{At least 1 field and 1 entity?}
  B2 -- No --> B3[Button disabled]
  B2 -- Yes --> B4[Apply to N entities: all series, types, categories; saved at once]
  B4 --> B5[Green banner with Undo]
```

### Flow 18: Export BC field links

1. The user clicks **Export**. The **Export BC field links** dialog opens: "Downloads one Excel file with a tab per series: every field, its BC destination and notes, and how it is sent at the chosen site for each series category. Unsaved changes on this page are not included."
2. **Site\*** must be chosen first.
3. **Series and categories:** a tree with **Select all** (partly ticked when only some are), one group per series with its categories.
4. The footer shows "N series · 1 file, N tabs", "Nothing selected" or "Choose a site first". **Export** is disabled until a site and at least one item are chosen.
5. ICMS downloads **BC_Field_Links_[site].xlsx**.

### Flow 24: Check entity fields against the entity's own BC (field match)

**Permission:** BC Fields Link.
**Entry:** BC Fields Link → **Entities** sub-tab, any From (site) → To (entity).

**Why:** entities have no ICMS form of their own; they get fields from a site (flow 15). But each company's BC can name a field differently, or not have it. ICMS now pulls each company's BC field list (for flow 20), so it checks every linked field against the entity's BC.

**Steps**

1. Above the table, a banner: "ICMS checked these fields against [entity]'s BC field list (synced [date, time]). **N** match [site], **N** have a different name (matched by BC field ID), **N** not found. Pick a field for them, or leave them unsent." The banner is amber while any field is not found, blue otherwise.
2. The **BC destination** header reads "From [site] · checked against [entity] BC".
3. Each linked field is matched in this order:
   1. **Same name** in the entity's BC → nothing extra is shown.
   2. **Different name, same BC field ID** → matched automatically. Blue note under the destination: "[entity] BC: SST Prod. Posting Group · different name, matched by field ID".
   3. **Not found** → amber row, "Not found in [entity] BC", and a **Pick a field…** drop-down of the entity's BC fields. Send to BC is unticked and locked: "Can't send until a field is picked".
4. After a field is picked, the note reads "[entity] BC: [field] · picked by an admin", the Send checkbox unlocks (ticked by default), and the change counts as unsaved until **Save**.

**Rules**

- Picks are saved per **To (entity)** and field, for every series, request type and category.
- **Registration uses the matched name.** ICMS never sends a value into a field the entity's BC doesn't have; a not-found field stays unsent until picked.
- The same matching drives **Fields in ICMS** in BC Item Details (flow 20): renamed fields show the entity's name, not-found fields show "Not found in this BC".
- Refresh (flow 16) keeps picks for fields that stay.

```mermaid
flowchart TD
  A[Entities sub-tab: From site → To entity] --> B[Read the entity's BC field list]
  B --> C{For each linked field}
  C -- Same name --> D[Use it]
  C -- Different name, same field ID --> E[Use the entity's field, blue note]
  C -- Not found --> F[Amber row, Pick a field, Send locked]
  F -->|admin picks| G[Picked by an admin, Send unlocked, Save]
```

---

## Decisions

### 7 Dec 2026

1. **Permission keys:** suggested keys in the Permissions table (`entity_reg.*`, `bc_conn.*`).
2. **BC Entities Connections:** one permission covers viewing and managing.
3. **Entity registrations scope:** From **or** To is one of the user's sites or entities, both methods. *View all entity registrations* shows everything, look only.
4. **Resend:** allowed from either side.
5. **"Registered in" pop-up:** visible to everyone, showing all BCs.
6. **Entity Admin role defaults:** Register, View fields sent, Resend.
7. **No main PIC:** all admins are equal.
8. **API client ID / Client secret:** not needed (confirmed with EV).
9. **Default values per BC** (location code, posting groups): not needed.

### 8 Dec 2026

10. **Blocked:** items registered into another BC arrive **Blocked**. The Register pop-up says so in its footer.
11. **Codes typed into a BC by hand:** same description → recorded as registered, method **Already in BC**, nothing sent. Different item under the code → nothing sent, status **Code conflict** (its own tab and red pill). The Register pop-up shows both descriptions side by side.
12. **Failed** is a fifth status for whole-item refusals. Failed and Code conflict rows show a red pill only; the reason and **Register again** are in History; no View button; they don't count in "Registered in".
13. **Missing posting group (or any value):** always push. Skip the field, log it, resend later. Never hold the item back.
14. **Background send:** toast "N registrations sending to M BCs" plus a progress strip that turns into a result summary until closed.
15. **No Country field:** the Registered in pop-up and the BC picker show **Display name + Legal company name**, as a 2-column list.
16. **Codes not yet in their site's BC** don't appear in Item Code Summary, so they can't be registered. No extra check or greyed checkbox is needed.
17. **Notifications:** only the BC Admins of the first-created site, as before. No in-app notice to the person who clicked Register.
18. **Banners:** "You can register item codes into N BCs" with one tag per BC; "You don't manage any BC yet" as a grey sentence banner.
19. **"Doesn't have Register permission":** summary line above the Entity Admins list plus an amber row with the reason under the email.

### 11 Dec 2026

20. **BC Fields Link screen** follows the UI/UX video: Site · Series · Request type (series 1 only) · Category filters; Field · BC destination · Notes · Send to BC table; Reset / Save; Export dialog with a series/category tree.
21. **Shorter intro:** the "BC field links" title is removed; one line under the tabs. "Changes apply to the next push to BC" moves next to Save.
22. **Sites | Entities sub-tabs** (option B) divide the tab.
23. **Entities:** **From (site)** comes from the Sites configuration; **To (entity)** comes from BC Entities Connections.
24. **Entity fields match the From site's field links.** BC destination is read-only ("Same as [site]"); notes and send are editable.
25. **Send to BC on Entities is a checkbox:** ticked = sent, unticked = not sent. Always / If filled / Never stay on the Sites sub-tab.
26. **Refresh** copies **Field, BC destination and Notes** from every site to every entity, in every series, request type and category, after a confirm dialog showing per-site changes. New fields come in unticked; send ticks are kept. Notes on Entities are read-only.
27. **Bulk apply (simplified):** 1 one site · 2 that site's fields (multi) · 3 tick or untick · 4 entities (multi). The button sits in the **Send to BC** column header. It applies to every series, request type and category where the field exists, saves at once and offers Undo.
28. **Series 5 · Testing (delete soon)** is removed.
29. **Refresh dialog wording:** short lines with capsules and icons; same content.
30. **Site comes first in Bulk apply** because each site has its own fields; changing the site resets the field selection.

### 14 Dec 2026

31. **Item Code Summary gets three tabs:** ICMS item codes · BC item codes · ICMS ↔ BC check. The check is a **tab**, not a separate sidebar menu.
32. **BC item codes is for everyone** (option A): the same columns as ICMS item codes, **View** (not Compare), no compare features. Reason: BC licences are limited; the list is open and the full card is behind View, which is already a permission.
33. **Show BCs** is a multi-select of sites and entities, **All BCs by default**.
34. **One row per item code** with an **In BC** column (option A5a), not one row per code per BC.
35. **BC field names only inside View** (option A2b), not under column headers.
36. **BC Item Details mirrors each company's BC item card** (option E1): every field in BC order, Comments and Dimensions, **Show values from** to switch company, a side section list to jump, **Find a field** search, the field area and the Dimensions table scroll with visible scroll bars like BC.
37. **"With a value" is replaced by "Fields in ICMS":** BC fields linked to ICMS. Sites use BC Fields Link · Sites; entities use BC Fields Link · Entities (ticked fields from the first-created site), matched to the entity's own field names.
38. **Entity field match:** same name → same BC field ID → admin picks; not found means not sent and shown as "Not found in this BC". An item with no first-created site uses the series' default site (Bintan).
39. **ICMS ↔ BC check is a permission** (`item_check.view`) for BC Admins, System Admins and chosen PICs.
40. **Compare only:** no Resend anywhere in the check (tried and dropped).
41. **Status names:** Field empty in BC · Field different · Code only in ICMS · Code only in BC. The table shows names and field counts only; details are in Compare. Field statuses can combine; code statuses stand alone.
42. **Code only in ICMS** means registered in that BC per ICMS but missing in the BC, not "never registered".

### 15 Dec 2026

43. **ICMS ↔ BC check lists every matched item code** between ICMS and the chosen BC, not only issues. New **Same** status (green) and **All codes** filter (default). The tab count shows codes compared. The per-company filter (Compare with BC) stays as it is.
44. **Compare to ICMS in BC Item Details** (option 1): a button at the right end of the tools row, for *ICMS ↔ BC check* holders only. It opens the compare view inside the same pop-up, set to the "Show values from" BC, with **Back to BC details**. Disabled when the code isn't in ICMS.
45. **The ICMS ↔ BC check tab stays** (option 1 over option 2). A "vs ICMS" column inside BC item codes was rejected: comparing needs one BC, while BC item codes defaults to All BCs, and the extra column crowds the table.
46. **Same compare view in two places:** the tab for auditing many codes, the button for one-off checks while reading an item.
47. **Status notes in tooltips:** the helper line above the status filter is removed; each filter option has an info icon with its own note.
48. **Item Code Summary follows the current ICMS page design:** page tabs, toolbar card, note card, table card, and the Rows per page · page numbers · Go to · "Showing X–Y of N" footer. Same layout on all three tabs. All columns stay as they were.
49. **No View column:** rows highlight on hover and a click anywhere opens the item (Item Code Details, BC Item Details). The item code is underlined and is the keyboard way in. No View permission → plain rows.
50. **Register is a mode:** the Register button in the toolbar card turns on select mode (checkbox column, selection bar, Cancel); in that mode a row click ticks the row. The old "You manage…" banner text moved into the selection bar; "You can register into N BCs" moved into the note card as a chip that lists the BCs.
51. **+ New request** is back in the page header for roles that can raise requests (it was removed in v1; restored to match the current design).
52. **ICMS ↔ BC check keeps its Compare button;** a click anywhere on the row opens Compare too.
53. **"Compare with BC"** in the check toolbar is labelled "Compare with" so the toolbar fits on one line at 1280 px.
54. **Compare shows the full intersection (15 Dec):** the Compare pop-up lists every field in both ICMS and the chosen BC, the same set as BC Item Details → Fields in ICMS, grouped by BC card sections plus Dimensions, with a "N fields in both" count. Entity fields with no match show "Not found in this BC"; "Not linked" is removed.
55. **New permission View BC item code details** (`bc_item.view_details`): opens BC Item Details (from BC item codes rows and "In N BCs" → View BC details). It is separate from the existing *View item code details*, which now covers only the ICMS Item Code Details pop-up. The BC item codes list stays open to everyone.
56. **ICMS ↔ BC check is its own permission** (`item_check.view`): the check tab, its Compare pop-up, Compare fields ICMS–BC and Export. It doesn't need View BC item code details.
57. **Compare to ICMS needs both:** the button shows in BC Item Details only when the user has View BC item code details (to open the pop-up) and ICMS ↔ BC check.

## Open items

1. **Create in BC (multi-BC) on request details:** out of this document. Write it as a flow when Request queue is in scope.
2. **Matching rule for "Already in BC":** confirm that comparing SKU description 1 with the BC item's Description (ignoring case and extra spaces) is enough, or whether another field (e.g. Description 2, Base UOM) must also match.
3. **Sites sub-tab send control:** keep Always / If filled / Never (current), or switch to the checkbox like Entities?
4. **"If filled" on Entities:** a ticked field whose site rule is *If filled* — should it also be skipped when empty for the entity (assumed yes), or always sent?
5. **Who can edit Entities field links:** only *BC Fields Link* holders (current), or also the entity's own Entity Admins for their entity?
6. **Bulk apply on Sites:** not included for now. Needed?
7. **Bulk apply site choice:** one site per run (current). Allow several sites at once?
8. **Export on Entities:** today Export covers site field links only. Should it also export the entity send ticks (e.g. one tab per From site with an entity column)?
9. **Bintan BC company name:** the owner referred to the Bintan BC as "Esco Micro Pte Ltd"; the prototype uses "PT Esco Bintan Indonesia". Confirm which BC company the Bintan site points to.
10. **Sync model:** working assumption is a nightly pull of item codes (all BCs) plus **Sync now** and per-item **Fetch latest**. Confirm the schedule and how long a full pull of ~7,000 codes × 23 BCs may take.
11. **Hidden BC fields:** BC's "Show more" fields weren't in the recording. Confirm the pull reads the full item page (all fields) for every company, and how field order is taken per company.
12. **Permission key names:** `bc_item.view_details`, `item_check.view` (+ optional `item_check.export`) are suggestions.
13. **Who can pick entity fields (flow 24):** *BC Fields Link* holders only (assumed), or also the entity's Entity Admins?
14. **Role defaults for View BC item code details:** System Admin, BC Admin and chosen PICs (assumed). Should Entity Admins or Requestors get it by default?
