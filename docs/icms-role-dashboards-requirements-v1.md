# ICMS Role Dashboards: Technical Requirements

| | |
|---|---|
| **Version** | 1.0, 23 Dec 2026 (draft for review) |
| **Owner** | Chua Wira Dirgantara |
| **Applies to** | ICMS → Dashboard menu, and the lists it opens (My Requests, Request Queue, Entity registrations, Item Code Summary) |
| **Reference** | NPD-ICMS prototype, version of 22 Dec 2026 (`js/dashboard.js`, `css/dashboard.css`) |

**How to read this document.** Requirements have an ID (for example RS-01) so they can be tracked and tested. "Must" means required. Sections 10 and 11 are marked **Proposed**: they are a suggested technical design for the development team to confirm, not something the prototype already does. Section 13 lists what still needs a decision.

## 1. Summary

The single Dashboard page is replaced by one dashboard per role. Each one answers "what needs my action now?" first, then shows results for a chosen period.

Three rules hold the design together:

1. **Waiting work never disappears.** The date filter changes finished work only.
2. **Every number can be trusted.** Clicking a number opens a list with exactly that many rows.
3. **People only see their own scope:** their requests, their registered sites, or the BCs they manage.

### 1.1 In scope

- Dashboards for Requestor, Approver, Editor, BC Admin and Entity Admin, and a "View dashboard as" bar for System Admin.
- One date filter for the whole dashboard, with a custom range.
- Links from the dashboard to filtered lists, and the filters those lists need.
- The Editor's right to edit item lines (section 9).

### 1.2 Out of scope

- The approval steps themselves, and creating items in Business Central (BC). The dashboard only reads their results.
- Emails and notifications.
- Exporting or printing the dashboard.

### 1.3 Terms

| Term | Meaning |
|---|---|
| BC | Business Central. |
| Request | One ICMS request. It holds one or more item lines. |
| Item code | The code of one item line. A request with 4 lines has 4 item codes. |
| Site | Bintan, Taicang or EMT. |
| Registered site | A site where the person is assigned for their role in Approval Setup. |
| Open work | Requests that still need someone to act. Always shown as it is now. |
| Finished work | Things that already happened: a decision, an item created in BC, a request raised. Follows the date filter. |
| In this step since | The date and time the request entered its current status. |

## 2. Roles and data scope

| Role | Sees | Scope comes from | Can act from the dashboard |
|---|---|---|---|
| Requestor | Own requests only | Requestor = the user | Yes |
| Approver | Requests at their registered sites | Approval Setup: Site approval | Yes |
| Editor | Requests at their registered sites | Approval Setup: Editor (sellable, non-sellable), for series that use an editor | No, view only |
| BC Admin | Requests at their registered sites | Approval Setup: Final approval or BC input | Yes |
| Entity Admin | Registrations into the BCs they manage | Entity Admins list in BC Connections | Yes |
| System Admin | Any role's dashboard, any site | Role | Yes |

- **RS-01** The server must apply the scope to every number, list and chart. Hiding data only in the browser is not enough.
- **RS-02** The top of the page must show whose data it is: "Your own requests", "Sites you're registered in" with the site names, or "BCs you manage" with the BC names.
- **RS-03** A person with more than one site (or BC) must get a dropdown: "All my sites" (or "All my BCs"), then each one. It opens on All.
- **RS-04** The line charts must show only to users with the *View Dashboard Charts* permission. The Approver, Editor, BC Admin and System Admin roles have it by default.
- **RS-05** The Requestor must not be able to open item code details from Item Code Summary.

### 2.1 Flow: opening the dashboard

```mermaid
flowchart TD
  A[User opens Dashboard] --> B{Role}
  B -- Requestor --> C1[Scope: own requests]
  B -- Approver, Editor, BC Admin --> C2[Scope: registered sites]
  B -- Entity Admin --> C3[Scope: BCs they manage]
  B -- System Admin --> C4[Choose role, then site, person or entity]
  C1 --> D[Date filter, opens on All time]
  C2 --> D
  C3 --> D
  C4 --> D
  D --> E[Server counts open work, as it is now]
  D --> F[Server counts finished work, inside the date range]
  E --> G[Show the role's dashboard]
  F --> G
  G -->|Change date, site or BC| D
```

## 3. Request statuses behind the numbers

All request numbers come from the status of the request. The names below are the ones users see.

| Status (prototype key) | Shown as | Who has it now | Kind |
|---|---|---|---|
| `draft` | Draft | Requestor | Open work, private to the requestor |
| `pending` | Pending Approval (Site) | Site approver | Open work |
| `pendingfinal` | Pending Approval (final approver's name) | Final approver | Open work |
| `revision` | Revision required | Requestor | Open work |
| `generated` | Item code generated | Editor and BC Admin fill in, BC Admin creates | Open work |
| `bc_partial` | Issue to fix | BC Admin | Open work |
| `issued` | Created in BC | Nobody, finished | Finished work |

### 3.1 Flow: request life cycle

```mermaid
flowchart TD
  S1[Draft] -->|Submit, series needs approval| S2[Pending Approval: site]
  S1 -->|Submit, no approval needed| S5[Item code generated]
  S2 -->|Approve| S3[Pending Approval: final]
  S2 -->|Return| S4[Revision required]
  S3 -->|Return| S4
  S4 -->|Requestor resubmits| S2
  S3 -->|Approve| S5
  S5 --> Q{All required fields filled?}
  Q -- No --> Q1[To fill in]
  Q1 -->|Fill in details| Q
  Q -- Yes --> Q2[Ready to create in BC]
  Q2 -->|Create in BC| R{BC accepts every line?}
  R -- Yes --> S7[Created in BC]
  R -- No --> S6[Issue to fix]
  S6 --> S8[Fix the fields, retry failed lines]
  S8 --> R
```

Bulk requests can have an extra check by a Bulk Request PIC when Approval Setup turns it on.

- **ST-01** "To fill in" and "Ready to create in BC" are not statuses. The system must work them out from the required fields: a request is *ready* when no item line has an empty required field.
- **ST-02** A request with *Issue to fix* must be counted under "BC issues" only, never under "Item code generated" as well.
- **ST-03** A request counts as *Created in BC* only when every line exists in BC.

## 4. Requirements for every dashboard

### 4.1 Date filter

- **DF-01** One date filter, at the top right, must control the whole dashboard. It opens on **All time**.
- **DF-02** Options: All time, Today, Last 7 days, Last 30 days, Last 90 days, Custom range. "Last 7 days" means today and the 6 days before it; the others work the same way.
- **DF-03** Custom range must offer From and To fields and a two-month calendar that starts on Monday. It shows the number of days, with **Clear** and **Apply**. Apply is off until both dates are chosen.
- **DF-04** Future dates must not be selectable. If From is later than To, the system swaps them.
- **DF-05** Both the first and the last day are included in the range.
- **DF-06** Only finished work follows the filter. Each number or card that follows it must show a small calendar icon and the chosen period.
- **DF-07** Open work must always show in full, whatever the dates.

*Example for DF-07: REQ-2026-050 was requested on 2 June and is still waiting for site approval. With "Last 7 days" selected it must still show. Otherwise the approver would forget it.*

```mermaid
flowchart TD
  A[Open date filter] --> B{Choice}
  B -- Preset --> C[Apply at once]
  B -- Custom range --> D[Pick From and To]
  D --> E{Both dates set?}
  E -- No --> D
  E -- Yes --> F[Apply]
  C --> G[Finished work and charts recalculate]
  F --> G
  G --> H[Open work stays the same]
```

*Screenshot in the PDF version: Custom range in the date filter.*

### 4.2 Which date each number uses

| Number | Date used |
|---|---|
| Created in BC (requests and item codes) | Date the request was created in BC |
| Requests and item codes chart | Date requested |
| Decisions, and time to decide | Date of the decision |
| New item codes (Entity Admin) | Date the code was first created at a site |
| Waiting days | Not filtered. Today minus "in this step since" |

### 4.3 Waiting time

- **WT-01** Waiting days = calendar days since the request entered its current status.
- **WT-02** More than 3 days counts as late and is shown as an amber badge. The limit must be a setting, not fixed in code.
- **WT-03** The system must store the date and time of every status change. Without it, waiting time and time to decide can't be calculated.

### 4.4 Line charts

- **CH-01** The number of points must follow the range:

| Range | One point per |
|---|---|
| 1 day | Hour |
| 2 to 92 days | Day |
| More than 92 days | Week |

- **CH-02** Hovering must show a vertical line, a dot on each line, and a tooltip with the numbers and the date, for example "2 requests · 4 item codes, 17 Jun 2026".
- **CH-03** The left and right arrow keys must show the same tooltip, for people who don't use a mouse.
- **CH-04** Periods with no data count as 0, so the line has no gaps. Dots show only when there are 14 points or fewer.
- **CH-05** The total for the period must show above the chart. With no data at all, show "Nothing in this period. Pick a longer range."

## 5. Opening a filtered list from the dashboard

Every dashboard button that opens work goes to the page that owns that work, already filtered or searched.

- **NV-01** The number on the dashboard must equal the number of rows in the list it opens.
- **NV-02** The Requestor goes to **My Requests**. Approver, Editor, BC Admin and System Admin go to **Request Queue**. The Entity Admin goes to **Entity registrations**, or to **Item Code Summary** for codes to register.
- **NV-03** The whole card must be clickable, not only its button. A card that shows 0 is not clickable.
- **NV-04** The filters must show as normal filter chips, so the user can see, change or remove them.
- **NV-05** Site scope must be passed on as a Site filter, unless it covers all sites.
- **NV-06** When a Created in BC number is clicked, the chosen dates must be passed on as a "Created date" filter.
- **NV-07** Open work must be sorted with the longest waiting first; for the same day, the earliest request first. Created in BC must be sorted newest first.
- **NV-08** A bar above the list must say "Opened from your dashboard: [card name]" and offer **Back to dashboard**. If the user changes the filters, the card name is removed.
- **NV-09** Opening a request from the list and coming back must keep the filters. Opening the page from the menu must show the full list.
- **NV-10** A button on one row (Review, View, Fill in, Fix, Revise, Open) must open the list with that request number in the search box. The blue request number opens the request directly.

```mermaid
flowchart TD
  A[Click a number, card or button] --> B{Role}
  B -- Requestor --> C1[My Requests]
  B -- Approver, Editor, BC Admin, System Admin --> C2[Request Queue]
  B -- Entity Admin --> C3[Entity registrations or Item Code Summary]
  C1 --> D[Filters or search already applied]
  C2 --> D
  C3 --> D
  D --> E{Next action}
  E -- Open a request --> F[Request details]
  F -->|Back| D
  E -- Back to dashboard --> G[Dashboard, same date range]
  E -- Open the page from the menu --> H[Full list, dashboard filters removed]
```

*Screenshot in the PDF version: BC Admin clicked "In approval": Request Queue opens with the filter applied.*

### 5.1 Filters the lists need

| List | Filter | Values |
|---|---|---|
| Request Queue | Status | Pending Approval, Revision Required, Item Code Generated, Issue to Fix, Created in BC |
| Request Queue | Next step (new) | Site approval, Final approval, Fill in details, Ready to create in BC, Fix BC issue |
| Request Queue | Waiting (new) | Over 3 days |
| Request Queue | Site, Requestor | Existing filters |
| My Requests | Status | Draft, Pending Approval, Revision Required, Item Code Generated, Created in BC |
| Request Queue, My Requests | Created date (new) | From and To, set by the dashboard. Shown as a chip |
| Entity registrations | Status, To | Existing filters |

- **FL-01** "Pending Approval" must include both the site and the final approval.
- **FL-02** Finished requests must stay out of the default Request Queue. They show only with the *Created in BC* filter. That filter also includes archived requests, labelled "Archived".
- **FL-03** In My Requests, "Item Code Generated" must include *Issue to fix*, because the requestor has nothing to do in either case.
- **FL-04** The Editor's default Request Queue shows only *Item code generated*. Other statuses show when the Editor filters for them, and are view only.

## 6. Requestor and Approver dashboards

### 6.1 Requestor

**Goal:** see what I must finish, and where my requests are.

| Card | Shows | Click opens My Requests with |
|---|---|---|
| Needs your action | Requests returned to me + my drafts. Button: **Continue** | Status: Revision Required, Draft |
| Waiting for approval | Pending at site or final approval, with the longest wait | Status: Pending Approval |
| Code generated, not in BC yet | Item code generated + Issue to fix | Status: Item Code Generated |
| Created in BC | Requests created in BC, **date filtered** | Status: Created in BC, plus the dates |

| Section | Content |
|---|---|
| Where my requests are | Every open request except drafts: number, items, a 5-step tracker (Submitted, Approval, Code, Details, In BC), who has it now, days in this step. Returned requests come first |
| Finish these | Returned requests with the approver's comment (**Revise**), and drafts (**Open**) |
| Search before you request | Search box that opens Item Code Summary with the search text |
| Recently created in BC | The 5 newest, **date filtered**: first item code, description, date |

```mermaid
flowchart TD
  A[Requestor dashboard] --> B{Needs your action?}
  B -- Returned --> C[Revise: My Requests, searched by number]
  B -- Draft --> D[Open: My Requests, searched by number]
  C --> E[Edit and resubmit]
  D --> F[Complete and submit]
  B -- Nothing --> G[Follow open requests in the 5-step tracker]
  A --> H[Search before you request]
  H --> I{Code already exists?}
  I -- Yes --> J[Reuse the code]
  I -- No --> K[New Request]
```

*Screenshot in the PDF version: Requestor dashboard.*

### 6.2 Approver

**Goal:** decide the oldest requests first.

| Card | Shows | Click opens Request Queue with |
|---|---|---|
| Waiting for your approval | Requests at the site approval step. Button: **Review** | Next step: Site approval |
| Waiting over 3 days | The late part of the card above, split by site | Next step: Site approval, Waiting: Over 3 days |
| Returned to requestor | Returned and not resubmitted yet | Status: Revision Required |
| You decided | Approved + returned, **date filtered** | Not clickable (AP-02) |

| Section | Content |
|---|---|
| Approval queue | All pending requests at my sites, longest waiting first. **Review** when it is my step, **View** when it is with the final approver |
| Your decisions | Line chart: Approved and Returned, **date filtered** |
| Your time to decide | Median days from submitted to the site decision, and per site, **date filtered** |
| Returned, waiting for requestor | List with days waiting |

- **AP-01** "You decided", "Your decisions" and "Your time to decide" must count decisions made by the logged-in user. *(The prototype counts every site decision at their sites, because its sample data has no user on each decision.)*
- **AP-02** "You decided" counts decisions, not requests. A request returned once and then approved counts as 2, so it must not open a list.

*Screenshot in the PDF version: Approver dashboard.*

## 7. Editor and BC Admin dashboards

### 7.1 Editor

The Editor has the same dashboard as the Approver, but view only.

- **ED-01** A "View only" tag must show next to the site names. Rows have **View**, never Review.
- **ED-02** Wording changes: "Waiting for approval", "Decided by site approvers", "Decisions by site approvers", "Time to decide". These cover all approvers at the Editor's sites.
- **ED-03** "Waiting for approval" and "Waiting over 3 days" must include both the site and the final approval step.
- **ED-04** A note must explain when editing is possible, with the link **Lines you can edit**: Request Queue, Status: Item Code Generated, at their sites.

```mermaid
flowchart TD
  A[Approver or Editor dashboard] --> B[Request Queue, oldest first]
  B --> C[Open the request]
  C --> D{Who is looking?}
  D -- Approver, their step --> E{Decision}
  E -- Approve --> F[Moves to final approval]
  E -- Return, comment required --> G[Back to the requestor]
  G -->|Resubmitted| B
  D -- Editor --> H{Status}
  H -- Waiting for approval --> I[View only]
  H -- Item code generated --> J[Edit item lines]
  H -- Created in BC --> K[View only]
```

*Screenshot in the PDF version: Editor dashboard.*

### 7.2 BC Admin

**Goal:** fill in details, create items in BC, and fix what BC refused.

**Pipeline card, top of the page**

| Step | Shows | Click opens Request Queue with |
|---|---|---|
| In approval | All pending. Button: **Review** | Status: Pending Approval |
| ↳ N waiting for your final approval | Pending at the final step | Next step: Final approval |
| Returned | With the requestor | Status: Revision Required |
| **Item code generated** (highlighted, "Your step") | Requests with a code, not in BC yet. Button: **Continue** | Status: Item Code Generated |
| ↳ N to fill in, X item lines left | At least one required field is empty | Next step: Fill in details |
| ↳ N ready to create in BC | No required field is empty | Next step: Ready to create in BC |
| BC issues | BC refused one or more lines | Status: Issue to Fix |
| Created in BC | Requests and item codes, **date filtered** | Status: Created in BC, plus the dates |

| Section | Content |
|---|---|
| Fill in and create in BC | Tabs: All, To fill in, Ready, Issue to fix. Columns: request no., requestor and site, type, lines complete (for example 3 / 6), status, waiting, action (**Fill in**, **Create in BC**, **Fix**) |
| Fields missing most often | Top 6 required fields, by number of item lines where the field is empty |
| Why BC refused | Each field error from BC with its reason and the request number |
| Requests and item codes | Line chart, **date filtered** |

- **BA-01** Only the *Created in BC* step follows the date filter. The other steps show the situation now.
- **BA-02** The chart must count **all requests whatever their status**, and **all item codes in them**, by the date requested. Example: "3 requests · 10 item codes".
- **BA-03** "Why BC refused" must show only lines that are still failed.
- **BA-04** Only users with the *Create in BC* permission can create items in BC. The dashboard button opens the list; it never sends anything to BC by itself.

```mermaid
flowchart TD
  A[BC Admin dashboard] --> B[In approval]
  A --> C[Item code generated]
  A --> D[BC issues]
  B -->|Final approval step| B1[Approve or return]
  B1 -->|Approve| C
  C --> C1{Lines complete?}
  C1 -- No --> C2[Fill in]
  C2 --> C1
  C1 -- Yes --> C3[Create in BC]
  C3 --> E{BC result}
  E -- All lines accepted --> F[Created in BC]
  E -- Some lines refused --> D
  D --> D1[Read why BC refused, fix the fields]
  D1 -->|Retry failed lines only| E
```

*Screenshot in the PDF version: BC Admin dashboard.*

## 8. Entity Admin and System Admin

### 8.1 Entity Admin

**Goal:** keep item codes in sync in the BCs I manage. All numbers count registrations **into** those BCs.

| Card | Shows | Click opens |
|---|---|---|
| Registrations to fix | Failed + Code conflict + Fields skipped. Button: **Fix** | Entity registrations: those 3 statuses, To: my BCs |
| In sync | In sync ÷ all registrations, as % | Entity registrations: In sync, To: my BCs |
| Codes you can register | New item codes missing from at least one of my BCs, **date filtered** | Item Code Summary: Not yet in [the BC with the most missing codes] |
| BC connections | Connected BCs out of all my BCs, naming any that fail | Not clickable |

| Section | Content |
|---|---|
| Fix these first | Up to 6: Failed, then Code conflict, then Fields skipped, with the reason. **Fix** opens that one registration |
| Your BCs | Per BC: connection, a bar by status, total, and number to fix |
| Fields skipped most often | Top 6 fields |
| New codes not in your BCs yet | Number per BC, **date filtered**. A BC name opens Item Code Summary: Not yet in that BC |

- **EA-01** The Entity Admin dashboard must not show request data.
- **EA-02** Registration statuses, Resend and Register again work as described in the Phase 3 workflows (v5), flows 3 to 8.

```mermaid
flowchart TD
  A[Entity Admin dashboard] --> B[Registrations to fix]
  B --> C[Entity registrations, filtered]
  C --> D{Status}
  D -- Fields skipped --> E[Add the value in BC, then Resend]
  D -- Failed or Code conflict --> F[Fix the cause in BC, then Register again]
  E --> G[In sync]
  F --> G
  A --> H[New codes not in your BCs yet]
  H --> I[Item Code Summary: Not yet in this BC]
  I --> J[Register item codes]
  J --> G
```

*Screenshot in the PDF version: Entity Admin dashboard.*

### 8.2 System Admin

- **SA-01** The System Admin has no dashboard of their own. A bar must read "View dashboard as [role] at [site]". It opens on BC Admin, All sites.
- **SA-02** The second dropdown depends on the role: a person for Requestor, an entity for Entity Admin, a site for the others.
- **SA-03** The System Admin keeps their own menu and permissions. Only the dashboard content changes.
- **SA-04** Wording must be neutral: "Waiting for site approval", not "Waiting for your approval".
- **SA-05** When viewing as a Requestor, links go to Request Queue filtered by that person. Drafts are counted but not linked, because drafts never enter the queue.

```mermaid
flowchart TD
  A[System Admin opens Dashboard] --> B[View dashboard as: BC Admin, All sites]
  B --> C{Change role?}
  C -- Requestor --> D[Choose a person]
  C -- Approver, Editor, BC Admin --> E[Choose a site]
  C -- Entity Admin --> F[Choose an entity]
  D --> G[That role's dashboard]
  E --> G
  F --> G
  G --> H[Lists open with System Admin's own permissions]
```

*Screenshot in the PDF version: The System Admin bar above the BC Admin dashboard.*

## 9. Editing item lines

| Status of the line | Editor | BC Admin, System Admin |
|---|---|---|
| Waiting for approval, returned | View only | Follows the existing approval rules |
| Item code generated | **Can edit** | Can edit |
| Issue to fix, this line refused by BC | **Can edit** | Can edit |
| Created in BC | View only | *Update BC data* only |

- **EL-01** Editing must close per line, as soon as that line exists in BC, even when other lines in the same request are still failed.
- **EL-02** The server must refuse a save on a line that is already created in BC. Hiding the button is not enough: someone may have had the page open while the line was being created.
- **EL-03** Editing also needs the existing *Edit Line After Code Generation* permission.

## 10. Data needed (Proposed)

The prototype runs on sample data in the browser. The live system needs these fields. Names are suggestions.

| Data | Fields | Used for |
|---|---|---|
| Request | number, requestor, site, series, status, is bulk, requested at, created in BC at, archived | Every count |
| Status history | request, from status, to status, changed at, changed by | Waiting time (WT-03) |
| Approval decision | request, step (site or final), result (approved or returned), decided by, decided at, comment | Decisions, time to decide, return reason |
| Item line | request, line no., item code, required field values, BC status, created in BC at | Lines complete, missing fields, edit lock |
| BC error | request, line, field, reason, attempt no., resolved | Why BC refused |
| Approval Setup | site, series, site approver, final approver, editors, BC input | Registered sites |
| Registration | item code, from, to, status, skipped fields, updated at | Entity Admin |

- **DT-01** Old requests with no status history must still work: use the date requested as "in this step since".
- **DT-02** Dates must be stored in UTC and shown in one agreed time zone, so "Today" means the same for everyone (question 3).

## 11. Technical design (Proposed)

### 11.1 Loading data

```mermaid
sequenceDiagram
  participant U as User
  participant P as Dashboard page
  participant S as ICMS server
  participant D as Database
  U->>P: Open Dashboard
  P->>S: GET /api/dashboard?site=all&range=all
  S->>S: Check role, permissions and scope
  S->>D: Count open work and finished work
  D-->>S: Results
  S-->>P: Numbers, lists, chart points and links
  P-->>U: Show dashboard
  U->>P: Click "In approval"
  P->>S: GET /api/requests?status=pending&sort=oldest
  S->>S: Check scope again
  S-->>P: The same requests that were counted
  P-->>U: Request Queue with filter chips
```

- **TD-01** The dashboard counts and the list must use the **same query rules on the server**. This is the safest way to meet NV-01.
- **TD-02** The filters must be kept in the page address, so refresh, Back and sharing a link work. A shared link must still apply the scope of the person who opens it. *(The prototype loses the filters on refresh.)*

| Dashboard click | Suggested address |
|---|---|
| BC Admin, In approval | `/request-queue?status=pending&sort=oldest&from=dashboard` |
| Approver at Bintan, over 3 days | `/request-queue?step=site&waiting=over3&site=bintan&sort=oldest&from=dashboard` |
| Requestor, Needs your action | `/my-requests?status=revision,draft&sort=oldest&from=dashboard` |
| Created in BC, 1 to 30 June | `/request-queue?status=created_bc&created=2026-06-01..2026-06-30&sort=newest&from=dashboard` |
| Entity Admin, to fix | `/entity-registrations?status=failed,conflict,skipped&to=esco-malaysia&from=dashboard` |

- **TD-03** The server must ignore a role, site or person in the address that the user may not see. Only the System Admin may ask for another role's view.

### 11.2 Quality

- **QA-01** Speed target: the dashboard shows within 2 seconds for one year of data.
- **QA-02** If one card fails to load, the others must still show. The failed card says so and offers **Try again**. It must never show 0 by mistake.
- **QA-03** Numbers must be fresh when the page opens, and again when the user comes back from a request.
- **QA-04** Everything must work with a keyboard, and no status may be shown by colour alone.
- **QA-05** The page must work from phone width (390 px) up to desktop with no sideways page scroll. Wide tables may scroll inside their own card.
- **QA-06** The screens must use the existing ICMS design system (tokens, fonts, buttons, badges, filter chips).

## 12. Acceptance tests

| # | Test | Expected | Covers |
|---|---|---|---|
| 1 | Click every number, for each role, with All time, Last 7 days, Last 30 days and a custom range | The list has the same number of rows every time | NV-01, NV-06 |
| 2 | Set the date filter to Last 7 days with a request waiting 31 days | It still shows, and the waiting numbers don't change | DF-06, DF-07 |
| 3 | BC Admin clicks **In approval** | Request Queue opens with Status: Pending Approval, longest waiting first | NV-02, NV-07 |
| 4 | Approver registered only at Bintan opens the dashboard | Only Bintan requests, and lists open with Site: Bintan | RS-01, NV-05 |
| 5 | Approver at Bintan changes the page address to another site | No data from that site is returned | RS-01, TD-03 |
| 6 | 3 requests with 10 item lines were raised on one day: one pending, one generated, one created | Hover shows "3 requests · 10 item codes" | BA-02, CH-02 |
| 7 | Editor opens a line with status Item code generated | Can edit and save | EL-03 |
| 8 | Editor has that line open while BC Admin creates it in BC, then saves | Save is refused with a clear message | EL-01, EL-02 |
| 9 | One request has 2 lines: 1 created, 1 refused | Counted once, under BC issues. The Editor can edit only the refused line | ST-02, ST-03, EL-01 |
| 10 | Open a filtered list, open a request, go back | Filters are still there | NV-09 |
| 11 | Open Request Queue from the menu after using a dashboard link | Full list, no filters | NV-09 |
| 12 | Approver returns a request, then approves it after resubmit | "You decided" goes up by 2 | AP-02 |
| 13 | Custom range: pick a From date only | Apply stays off, future dates can't be picked | DF-03, DF-04 |
| 14 | System Admin views as Requestor | Lists open in Request Queue filtered by that person | SA-05 |

## 13. Questions to decide

| # | Question | Assumed for now |
|---|---|---|
| 1 | Should the Request Queue **page** also show only each person's registered sites? | Not limited. Only the dashboard and its links are limited |
| 2 | Do waiting days count weekends and holidays? | Yes, calendar days |
| 3 | Which time zone decides "Today": the user's, or one for all sites? | One for all sites |
| 4 | Should drafts count in "Requests and item codes"? "Whatever the status" includes them, but drafts are private | Included |
| 5 | Is 3 days the right late limit for every site and every step? | Yes, the same everywhere |
| 6 | Can the BC Admin's sites be read from Approval Setup, or is a separate list needed? | Approval Setup |
| 7 | Is the 2-second speed target right? | Yes |

## 14. Prototype and live system

| Topic | In the prototype | Needed in the live system |
|---|---|---|
| Data | Sample data. 142 older finished requests are made up for the charts | Real data (section 10) |
| "Today" | 3 Jul 2026. For Entity Admin, 10 Dec 2026 | The real date |
| Hourly chart | Sample hours, because the sample data has no time | The real time |
| Scope | Applied in the browser | Applied on the server (RS-01) |
| Filters | Lost on refresh | Kept in the page address (TD-02) |
| Decisions | Counted per site | Counted per person (AP-01) |
| Create in BC | Simulated | The real BC connection |

### Change log

| Version | Date | Change |
|---|---|---|
| 1.0 | 23 Dec 2026 | First version, based on the prototype of 22 Dec 2026 |
