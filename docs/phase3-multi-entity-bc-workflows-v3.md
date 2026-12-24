# ICMS Phase 3: Multi-entity BC registration workflows (v3)

Source: ICMS Phase 3 prototype **v3** (BC Connections, Item codes group), version of 8 Dec 2026.
Scope: 14 flows across three menus. Access is by permission, not by fixed role.

**What changed since v2 (8 Dec 2026):** registered items arrive **Blocked**; codes already typed into a BC by hand are **linked** (method *Already in BC*) or flagged as **Code conflict**; new status **Failed**; Register now sends in the background with a **progress strip**; the "Registered in" pop-up and the BC picker use **display name + legal company name** (no country); the two banners and the "Doesn't have Register permission" warning are designed; Item Code Summary only lists codes already in their site's BC. See *Decisions (8 Dec 2026)*.

Not in scope here: Request queue, Archive, New request, and the multi-BC **Create in BC** on request details. That last one is only described in the prototype's Plan.

---

## Permissions

| Permission | Key (suggested) | New or existing | What it unlocks | Flows |
|---|---|---|---|---|
| Item Code Summary (view) | *(existing)* | Existing | Item codes → Item Code Summary, search, "Registered in" pop-up | 1 |
| View item code details | *(existing)* | Existing (already in Prod) | **View** button and the Item Code Details pop-up | 2 |
| Register item codes to BC | `entity_reg.register` | **New** | Selection and **Register** in Item Code Summary, the **Entity registrations** menu (list, filters, export, History icon) for the user's own sites and entities, and **Register again** on Failed / Code conflict rows | 3, 4, 6, 8 |
| View fields sent to BC | `entity_reg.view_fields` | **New**, separate | **View** button in Entity registrations → Actions, and the "Fields sent to [BC] BC" pop-up | 5 |
| Resend skipped fields | `entity_reg.resend` | **New**, separate | **Resend** button in a registration's History, for the user's own sites and entities | 7 |
| View all entity registrations | `entity_reg.view_all` | **New**, separate | Entity registrations shows **every** registration, not only the user's own. Look only (see below) | 4, 6 |
| BC Fields Link | `bc_conn.fields_link` | **New** | Administration → BC Connections → **BC Fields Link** tab | 14 |
| BC Entities Connections | `bc_conn.entities` | **New** | Administration → BC Connections → **BC Entities Connections** tab and every action in it (Test connection, Export, Add entity, pencil, Manage admins). One permission covers viewing and managing | 9–13 |

Keys follow a `menu.action` pattern; rename to match ICMS's existing key style if it has one.

**How the BC Connections menu works with two permissions**

- The **BC Connections** menu item shows when the user has **at least one** of *BC Fields Link* or *BC Entities Connections*.
- Each tab shows only when the user has its permission. A user with one of the two sees only that tab.
- The page opens on **BC Entities Connections** when the user has it; otherwise on **BC Fields Link**.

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
| BC Admin · Bintan | Summary, details, register, view fields sent, resend | Per admin lists | From or into Bintan |
| Entity Admin · Esco Malaysia only | Role defaults | Esco Malaysia | From or into Esco Malaysia |
| Entity Admin · Bintan + Esco Thailand + Esco Taiwan | Role defaults | Bintan, Esco Thailand, Esco Taiwan | From or into any of the three |
| Entity Admin · 20 entities | Role defaults | 20 entities | From or into any of the 20 |
| Entity Admin · no BC yet | Role defaults | None (not listed in BC Connections) | Nothing |
| Requestor | Item Code Summary (view) only | None | No menu |
| *Example:* registrations reviewer (not System Admin) | View all entity registrations, view fields sent | None | All, look only |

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

---

## Menu A: Item Code Summary

### Flow 1: Search item codes and see where each one is registered

**Permission:** Item Code Summary (view). All roles.
**Entry:** Sidebar → Item codes → **Item Code Summary**.

**Steps**

1. The user types in the search box (item code, description, category, remarks). The table filters as they type.
2. The table shows: Item code, Item category code, SKU description 1, Description 2, Base UOM, Purchase UOM, Sales UOM, Requestor, **Registered in**, and View (flow 2).
3. **Registered in** shows:
   - the **site where the code was first created** (Bintan, Taicang or EMT) as a tag; hovering says "First created in …";
   - a **"+N more"** tag when the code is also in other BCs. No tag when it's only in its site.
4. The user clicks **"+N more"**. A pop-up opens: **"Registered in X BCs"**.
   - **Header line:** item code and description.
   - **Part 1, First created in:** site name, its **legal company name**, and the date the code was created.
   - **Part 2, Also registered in:** a **2-column list**, one row per BC: **display name** (with a "Site" tag for sites), the **legal company name in full** underneath, and the registered date on the right. Other sites come first, then entities A–Z. The count reads e.g. "2 sites · 13 entities". About 11 rows for 21 BCs; the pop-up body scrolls on short screens.
   - No country and no country code badge (ICMS doesn't store a country).
   - **Footer:** **Open Entity registrations**.
5. Pagination: rows per page **10** by default (5, 10, 20, 50), "1–10 of N results", Previous / Page X of Y / Next.

**Rules**

- **Only codes already in their site's BC are listed.** A code that is approved but not yet created in its site's BC (status "Item code generated") doesn't appear here, so it can't be selected or registered anywhere else.
- "Registered in" is visible to everyone and is **not** limited by the Entity registrations scope. It shows only *where* the code exists, not who sent it or which fields.
- "Registered in" counts BCs where the code actually exists: **In sync** (including *Already in BC*), **Fields skipped** and **Sending**. **Failed** and **Code conflict** are never counted; they live in Entity registrations.
- The Site column was removed: "Registered in" carries that information.
- The **New request** button was removed from this page.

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
**Entry:** Item Code Summary → **View** on a row. Users without the permission don't see the button.

**Steps**

1. The user clicks **View**. The **Item Code Details** pop-up opens.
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

1. A banner shows where the user can register: **"You can register item codes into N BCs"**, with one tag per BC underneath (sites first, in the site tag style). More than 8 BCs: the first 8 tags and "+N more".
   - Has the permission but isn't listed for any BC: the grey **"You don't manage any BC yet"** banner instead, and no selection or Register (see *Gaps between the two steps*).
2. *Optional:* the user filters with **"Not yet in [BC]"** (one option per BC they manage) to hide codes that BC already has.
3. The user ticks item codes. "Select all" ticks every code on the page. A checkbox is disabled when the code is already in **every** BC the user manages.
4. A bar appears: **"N item codes selected"** · Clear selection · **Register N item codes…**
5. The user clicks it. The **Register N item codes** pop-up opens.
6. **Register in** (required):
   - **1 BC managed:** it's pre-selected, and the pop-up goes straight to the result.
   - **Several BCs:** the list opens with:
     - search (matches display name or legal company name)
     - **Select all**
     - one row per BC: **display name**, with its **legal company name** underneath
   - A BC that already has every selected code says **"Already has all N codes"** on the right.
   - A BC whose connection failed shows **"Can't connect right now"** and can't be ticked.
   - Closed, the field shows the first 3 tags, "+N", and "X of Y selected".
7. With nothing ticked, the pop-up shows **"Choose where to register"**, and the confirm button is disabled.
8. For every code × BC, ICMS first **looks the code up in that BC**, then checks the item against that BC's value lists:
   - **Already registered through ICMS**, or it's the code's own site → *Already there* (left out).
   - **Code found in BC, same description** → *Link only*: recorded as registered, nothing sent.
   - **Code found in BC, different description** → *Code conflict*: nothing sent.
   - **Not in BC** → *To create*, with any skipped fields.
9. The pop-up shows:
   - **Summary (5 figures):** To create · **Link only** · Skipped fields (amber) · **Code conflict** (red) · Already there (grey).
   - **Table:** Item code · Description (wraps) · **Remark** · chevron.
     - **Remark** stacks one pill per finding: red **"N code conflict"**, amber **"N fields skipped"**, grey **"N link only"**; or "—".
     - Codes already in **every** ticked BC are left out of the table and named in a line underneath.
10. The user clicks a row's chevron to see the detail, in up to five groups, in this order. Empty groups are hidden.
    - **Code used by a different item, not sent** (red): table of Entity / site · **In that BC** (its description there) · **In ICMS** (our description).
    - **Created, fields skipped** (amber): table of Entity / site · Field · Value · Reason, e.g. *Esco Japan · Base unit of measure · PC · Not in BC UOM list*.
    - **Already in BC, linked (nothing sent)** (grey, link icon): "This BC already has the code with the same description. ICMS records it as registered and changes nothing in BC." plus BC tags.
    - **Created with all fields:** BC tags.
    - **Already there, left out:** BC tags.
11. **Footer:** a note on the left, "🔒 Items arrive **Blocked** in each BC. Unblock them in BC after review." (plus "Skipped fields stay empty in BC and are listed in Entity registrations." when there are any), then Cancel and **Register N in M BCs** (N = To create + Link only).
12. The user clicks **Register N in M BCs**. ICMS:
    - closes the pop-up and clears the selection;
    - shows a toast: **"116 registrations sending to 19 BCs"**;
    - creates **one registration per code × BC**: Method **By Entity Admin** (or **Already in BC** for link-only), PIC = the user. Link-only rows are **In sync** at once; conflicts are **Code conflict** at once; the rest start as **Sending**;
    - sends the items **in the background**, one job per BC; each item arrives **Blocked**;
    - notifies the BC Admins of the site where each code was first created.
13. A **progress strip** appears above the table:
    - **While sending** (blue): "⟳ **Sending 116 registrations to 19 BCs** · 48 of 116 done", a progress bar, and **Open Entity registrations**.
    - **When done** (green): "✓ **116 registrations finished** · 110 in sync · 4 with fields skipped · 1 code conflict · 1 failed" (only the non-zero parts), **Open Entity registrations**, and **×** to close.
    - The strip stays until the user closes it. "Registered in" updates as each BC answers.

**Rules**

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
2. **Entity:** Display name\* · Legal company name\* (free text). These two are what ICMS shows everywhere for the entity (Registered in pop-up, BC picker, tables).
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

### Flow 14: BC Fields Link tab

**Permission:** BC Fields Link. Content and behaviour are **unchanged** from the current BC Fields Link in Admin panel on Live; it's removed from Admin panel when this ships.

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

## Open items

1. **Create in BC (multi-BC) on request details:** out of this document. Write it as a flow when Request queue is in scope.
2. **Matching rule for "Already in BC":** confirm that comparing SKU description 1 with the BC item's Description (ignoring case and extra spaces) is enough, or whether another field (e.g. Description 2, Base UOM) must also match.
