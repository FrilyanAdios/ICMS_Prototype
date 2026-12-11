# ICMS Phase 3: Multi-entity BC registration workflows (v3)

Source: ICMS Phase 3 prototype **v3** (BC Connections, Item codes group), version of 8 Dec 2026.
Scope: 14 flows across three menus. Access is by permission, not by fixed role.

**What changed since v2 (8 Dec 2026):** registered items arrive **Blocked**; codes already typed into a BC by hand are **linked** (method *Already in BC*) or flagged as **Code conflict**; new status **Failed**; Register now sends in the background with a **progress strip**; the "Registered in" pop-up and the BC picker use **display name + legal company name** (no country); the two banners and the "Doesn't have Register permission" warning are designed; Item Code Summary only lists codes already in their site's BC.

---

## Permissions

| Permission | Key (suggested) | What it unlocks | Flows |
|---|---|---|---|
| Item Code Summary (view) | *(existing)* | Item codes -> Item Code Summary, search, "Registered in" pop-up | 1 |
| View item code details | *(existing)* | **View** button and the Item Code Details pop-up | 2 |
| Register item codes to BC | `entity_reg.register` | Selection and **Register** in Item Code Summary, **Entity registrations** menu for user's own sites/entities, **Register again** on Failed / Code conflict rows | 3, 4, 6, 8 |
| View fields sent to BC | `entity_reg.view_fields` | **View** button in Entity registrations -> Actions, and "Fields sent to [BC] BC" pop-up | 5 |
| Resend skipped fields | `entity_reg.resend` | **Resend** button in a registration's History, for user's own sites and entities | 7 |
| View all entity registrations | `entity_reg.view_all` | Entity registrations shows **every** registration, look only | 4, 6 |
| BC Fields Link | `bc_conn.fields_link` | Administration -> BC Connections -> **BC Fields Link** tab | 14 |
| BC Entities Connections | `bc_conn.entities` | Administration -> BC Connections -> **BC Entities Connections** tab and actions | 9-13 |
