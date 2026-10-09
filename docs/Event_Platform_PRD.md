# Internal Event Management Platform — Product Requirements Document

**Version:** 1.0  
**Date:** 9 October 2026  
**Status:** Implementation planning baseline; confirmed decisions distinguished from proposed defaults  
**Working name:** Event Platform (placeholder)  
**Stack:** Laravel, ReactJS, InertiaJS  
**Product owner:** Internal event operations team

## 1. Purpose and product boundary

Build one reusable system that the internal team can configure and operate for corporate conferences, online/hybrid events, physical sports tournaments, and esports. An event can combine these formats. Organizers should reuse branding, forms, competition rules and operational configuration without custom development for each event.

The MVP is a single internally managed installation. Clients are organizational records, not self-service tenants. Internal staff own all configuration and event operation. Participant-facing pages may be distributed to invited guests or published when explicitly enabled; this does not constitute a public SaaS release. Client administrator accounts, subscriptions, billing, customer workspace creation, and SaaS tenancy infrastructure are excluded. Future SaaS commercialization is a direction, not a current requirement.

Participant management begins with an organizer-uploaded list. Public registration and captain self-service are optional. A participant does not need a staff account. Branding is configurable at installation, client and event levels. The current product name carries no structural significance.

## 2. Decisions and assumptions

| Item | Requirement / decision | Basis |
|---|---|---|
| Operator | Internal team only for MVP administration | Confirmed |
| Event formats | Corporate, online/hybrid, physical sports and esports | Confirmed |
| Registration | Excel/CSV imports are primary; self-registration optional | Confirmed |
| Modules | Shared operations plus optional logistics, online sessions, tournaments | Confirmed |
| Exclusions | Vendor management, budgets and production tasks | Confirmed |
| Connectivity | Online first; offline scanning later | Confirmed |
| Esports | Game-independent configuration, including lobby and ranked models | Confirmed |
| Competition control | Staff configure and approve; captain permissions opt-in | Confirmed |
| Stack | Laravel + React + Inertia | Confirmed |
| Database | MySQL 8.0+; UTC storage, event-local display | Proposed engineering default |
| Delivery | Email adapter initially; manually export/share passes when contacts are absent | Proposed MVP default |
| Online attendance | Explicit portal check-in or staff record, with method label; no inferred meeting attendance | Proposed MVP default |
| Languages | English/Indonesian interface-ready translation keys; event timezone configurable | Proposed product default |
| Capacity targets | 10 concurrent active events, 10,000 participants/event, 50 concurrent scanners | Proposed test envelope, not measured capability |

## 3. Goals and success criteria

1. Run one corporate conference, one online event, and one mixed physical/esports tournament through the same installation.
2. Import, review and commit participant lists without duplicate creation or accidental messaging.
3. Provide staff with event-scoped operational access and guests with only their authorized personal information.
4. Produce correct, auditable check-in, fixture, result, ranking and logistics records.
5. Duplicate event configuration while excluding participant data, credentials and result history.

Proposed pilot measures: at least 95% of valid template rows require no manual re-entry; no duplicates from replaying an import or scan request; every score correction and operational override has an actor/reason/history; each of the three pilot scenarios passes its acceptance checklist; event configuration can be reused without code changes. Capture setup effort during pilots rather than promising an unmeasured efficiency percentage.

## 4. Users and authorization

| Actor | Scope | Default capabilities |
|---|---|---|
| System administrator | Installation | Internal users, clients, branding, roles, templates, all events |
| Event manager | Assigned event | Participants, configuration, staff, communication, publishing, reports |
| Competition official | Assigned competition | Fixtures, schedules, evidence, approval, disputes and corrections |
| Operations staff | Assigned event/resources | Authorized check-in points, sessions, transport, rooms or luggage |
| Team captain | Their competition entry | View roster; edit roster or submit results only when enabled |
| Participant | Their event participation | Personal pass, itinerary, RSVP, permitted access details and published results |
| Public viewer | Explicitly public pages | Sanitized schedule/brackets/results only |

Staff accounts use Laravel `users`. Guests use `participants` and `event_participants`; captain access derives from an `entry_members.role=captain` record and competition switches. No participant may become a staff user through registration.

`staff_assignments.scope_key` is server generated: `system` or `event:{id}`; this avoids nullable composite-unique ambiguity. System assignments require a system-capable role and null event; event assignments require a matching event. Resource scopes are validated lists of permitted check-in/activity/logistics IDs within that event. Competition officials also require appropriate event authorization. Role-permission mappings grant capabilities, while policies enforce object scope. UI hiding never substitutes for server authorization.

## 5. Event setup, templates and branding

**FR-E01:** Create an event under a client with unique slug/public reference, dates, IANA timezone, owner and lifecycle. Dates may be incomplete while drafting; published scheduled content requires valid intervals.

**FR-E02:** Enable modules independently: registration, online access, tournament, logistics. Core participant management, access control and reporting remain available. Disabling a module hides its UI and blocks new writes but preserves records. Reject disabling if an active operation depends on it, or require a reviewed transition.

**FR-E03:** Resolve branding installation → client → event. Supported fields: name, logo, colors, banner, footer and approved message appearance. No arbitrary JS/CSS injection. Contrast and asset restrictions apply. Custom domains and email-domain provisioning are deferred.

**FR-E04:** Duplicate an event or save a versioned template. Copy forms, categories, modules, branding and agenda/competition structures using an explicit preview. Clear dates requiring rescheduling. Exclude participants, responses, teams/rosters, passes, tokens, messages, check-ins, results, room/transport assignments and audit history. Copy logistics resources only if selected.

**FR-E05:** Publishing is granular: event landing page, registration form, agenda, competition fixtures, standings and documentation assets. Publishing a page never makes room assignments, contacts or lobby secrets public.

**Lifecycle:** `draft → ready → live → completed → archived`; cancellation is allowed from non-archived states. `ready` requires relevant configuration checks. Completion stops ordinary writes; privileged correction reopens a controlled operation with reason. Cancellation revokes passes/access and pauses campaigns. Archiving makes business data read-only and removes public access by default, without deleting records.

## 6. Participant import and management

**FR-P01:** Accept `.xlsx` and UTF-8 `.csv`; no macros, legacy `.xls`, or password-protected workbooks in MVP. Provide templates and sample data. Allow worksheet selection and column mapping, including custom fields. Save mappings by import kind.

**FR-P02:** Required field: name. Email/phone optional. Store raw source, normalized preview, row errors, action and target reference. Normalize contacts without inventing a country code. Preserve original event contact details in the snapshot.

**FR-P03:** Supported modes: add only; update by event participant reference; reviewed upsert. Never match names alone. A new event list creates a new person unless staff explicitly select an existing identity; email/phone are possible-match signals, not unique identity constraints. A person may have different contact snapshots in different events.

**FR-P04:** Preview counts of inserts, updates, skips, warnings and errors before commit. Invalid rows remain uncommitted until corrected or explicitly skipped. Existing records missing from a new file are never deleted automatically. Staff choose exactly which fields updates may overwrite; blank values do not clear data unless selected.

**FR-P05:** Commit rows idempotently under a lock on the import and row. Use event references and DB uniqueness to prevent duplicates. Record row-level success/failure; resumed jobs apply only pending rows. No messaging is triggered by commit. Report outcome and export error rows with spreadsheet-safe values.

**FR-P06:** Primary category is a single event-scoped category (VIP, regular, staff, etc.). Additional flexible attributes belong to validated profile fields. A category does not grant staff permissions. Staff can filter/search, bulk assign categories/activities and cancel participation.

**FR-P07:** Preserve separate statuses:
- registration: `imported`, `submitted`, `cancelled`;
- approval: `not_required`, `pending`, `approved`, `rejected`;
- RSVP: `not_requested`, `pending`, `accepted`, `declined`.
Attendance is represented by check-in records, not a fourth overloaded status. Eligible access requires active registration and approved/not-required approval; event settings may additionally require accepted RSVP.

**Acceptance:** Uploading the same reviewed file again in update mode makes no duplicates; conflicting references require review; participants without contact details remain operable; an operator cannot update a participant in a different event; imports send zero messages until a campaign is explicitly approved.

## 7. Optional registration, RSVP and participant access

**FR-R01:** Forms support invitation-only or public access, typed fields, required rules, options, date windows, optional approval and event/registration capacity. Public registration is disabled by default. Store the submitted form version and answers. A form field change creates a new version.

**FR-R02:** Staff can issue RSVP/profile-completion links to imported guests. RSVP decline does not silently delete a record or a confirmed room assignment; flag affected operations for staff review.

**FR-R03:** Participant authentication uses high-entropy, purpose-scoped, expiring tokens; store hashes only. Redeeming a portal login link atomically marks it used and establishes a revocable participant session with a secure HTTP-only cookie. RSVP and profile changes must be POST actions after confirmation; mail-link scanners must not consume or act on GET requests. Pass QR credentials are distinct from login tokens and cannot open the private portal.

**FR-R04:** Participant portal displays only enabled/published content: own pass, RSVP, relevant agenda, competition participation/results, transport/room details and permitted documents. No full participant directory by default. For participants with no contact, staff may print/download their pass; staff preview is visibly marked and audited.

**Acceptance:** Used/revoked/expired links fail safely; guests cannot enumerate other profiles; QR passes cannot reveal rooms; public results expose only approved display names, never contact details or game IDs.

## 8. Agenda, online sessions and activity enrollment

**FR-A01:** Activities hold type, venue, description, UTC start/end, capacity, publication state and access configuration. Speakers are event participants associated with activities. Enrollments support `assigned`, `confirmed`, `waitlisted`, `cancelled`.

**FR-A02:** Staff bulk assign participants; optional participant selection requires event permission. Check capacity and overlapping personal activities under a resource lock. Provide warnings and explicit reasoned overrides where appropriate; capacity must not be exceeded silently.

**FR-A03:** Online sessions use externally operated meeting/streaming URLs. Store URLs/secrets encrypted, reveal only to authorized eligible attendees during configured windows, and allow authorized staff access. Do not embed meeting credentials in public Inertia props.

**FR-A04:** Online attendance is portal self-check-in or staff-entered attendance with its method shown in reports. Clicking a join link does not establish that the participant attended the external session. Provider attendance imports/APIs are deferred.

**Acceptance:** A hybrid agenda includes physical and online activities; a participant sees only their authorized joining details; different timezones display the same instant correctly; an unenrolled guest is denied where enrollment is required.

## 9. Check-in and operational staff experience

**FR-C01:** Separate check-in points for arrival and activities. Each point has an access window and authorized operators. An event pass can be validated at different eligible points; one active attendance row exists per participant/point.

**FR-C02:** Phone camera scanning plus manual lookup. QR contains an opaque credential, not PII. Results: accepted, already checked in, cancelled/ineligible, wrong activity/event, expired/revoked pass, outside window, invalid pass or permission denied. Show minimal useful identity/category, never unrelated private data.

**FR-C03:** Unique request keys deduplicate scan retries. DB uniqueness on point/participant plus a transaction prevents simultaneous scans from creating duplicate attendance. Save recognized scan attempts separately; do not persist raw unknown QR secrets.

**FR-C04:** Authorized staff void/correct attendance with reason. Re-check-in updates the existing voided row rather than inserting a duplicate; immutable audit records preserve each transition. Pass replacement revokes prior credentials before issuing a new pass. Enforce one active pass through a transaction locking event participation.

**FR-C05:** Online-only MVP. Connection errors produce “Not verified—retry when connected”, never a success indicator. Camera permission denial offers manual lookup. Printable lists provide a manual contingency; later import of manual attendance remains visibly labeled.

**Acceptance:** 50 concurrent retries for one participant/point produce exactly one attendance row; a pass revoked moments earlier is rejected on the next server validation; a staff member assigned to one point cannot operate another.

## 10. Tournament engine and supported boundaries

**FR-T01:** Each event contains competitions. Every competition snapshots a versioned preset: label, entry type, model, scoring metrics, roster bounds, substitutes, tie-break order, format, series length, deadlines and captain permissions. Editing a preset affects no existing competition. Configuration changes before results increment version; after confirmed results, require a reviewed revision and recomputation plan.

### 10.1 Competition models

| Model | Entrants per match | Initial formats | Winner/ranking behavior |
|---|---|---|---|
| Head-to-head | Two resolved entries | Single elimination; round robin | Winner/draw, points table, series aggregation |
| Multi-entrant lobby | Two or more entries | Repeated lobbies/rounds | Configured placement and metric points, aggregated standings |
| Ranked performance | One or more independent entries | Ranked rounds | Higher/lower metric wins; configured aggregation |

Physical sport and game names are labels, not engine branches. Best-of series, custom placement tables, eliminations, time/score metrics and penalties are supported by declarative configuration. Full Swiss, double elimination, unrestricted scripting, automatic anti-cheat, automatic game servers and game APIs are deferred. “Any game” means representable formats or manually approved scoring within these models, not every possible game mechanic.

### 10.2 Entries and rosters

**FR-T02:** Entries are individuals, pairs or teams. Every entry has `entry_members` even for an individual. Event-level teams are reusable sources; competition rosters are explicit snapshots and never change implicitly when a team changes. Store handles/game IDs per competition roster, not global profile assumptions.

**FR-T03:** Import roster files with reviewed team/entry references. Validate roster minimum/maximum, captain count, required identities and eligibility. Reject membership in multiple entries within the same competition by application transaction; cross-competition participation is allowed. Staff overrides require reason and may not violate safety-critical or competition-integrity invariants.

**FR-T04:** Captains can edit only their entry when enabled and before deadline/lock. Changes after lock are staff-only with reason. Captain result submission is disabled by default.

### 10.3 Stages, brackets and scheduling

**FR-T05:** Stages contain groups and entries. Generate a preview for manual seeds or random draw; store draw inputs in stage configuration. Reject duplicate seeds; handle uneven entrants with explicit byes. Byes do not create fabricated scores. Single-elimination ties require an adjudicated winner before advancement. Round robin can allow draws.

**FR-T06:** Match slots can reference an assigned entry, winner/loser of a source match, or rank from a source stage/group. Validate acyclic dependency graph, earlier source stage, valid rank and same competition. A resolved entry can coexist with its retained source pointer for provenance. For a bye, entry is absent and `is_bye=true`; TBD is not a bye.

**FR-T07:** Group-to-knockout progression uses qualification rules and recorded qualification entries. Top-N selection derives from a specific published standing snapshot; unresolved ties block automatic progression. Operators preview qualifiers before confirmation.

**FR-T08:** Assisted scheduling: generate fixtures; staff assign UTC times and venues/stations. Detect venue overlap, shared player overlap across competitions, activity overlap, minimum rest interval and roster uncertainty. Lock an event scheduling mutex during final assignment to prevent concurrent conflicting schedules. MVP does not promise optimal automated scheduling.

**FR-T09:** Publish bracket/list/leaderboard views independently. Changes after publication show an update timestamp and can create a prepared notification campaign. Match lobby credentials are encrypted and available only to assigned eligible players/officials.

### 10.4 Results, ranking and disputes

**FR-T10:** Each match contains games/rounds. Head-to-head best-of-three has up to three game rows; stop once the series winner is established. Lobby/performance matches use one or more rounds and lines for each entrant. Metrics must match the validated configuration: bounds, numeric type, allowed placement ties, integer eliminations and supported penalties.

**FR-T11:** Submissions are immutable revisions. Draft edits may be replaced before submission; submitted metrics are never overwritten. `result_lines` store per-game entrant metrics; derived points/outcomes are calculated server-side, not trusted from captain inputs. Evidence assets are private.

**FR-T12:** An official confirms a submission inside a transaction locking the match. Only one confirmation with null `superseded_at` may be active (application invariant enforced by the lock). Confirmation marks the prior active record superseded, stores reason, advances match version and recalculates affected standings/progression. Optimistic `matches.version` rejects stale updates. Notifications are queued only after commit.

**FR-T13:** Supported result exceptions: walkover, withdrawal, postponement, abandonment and disqualification. Record configured outcome, reason and treatment of points. Do not invent ordinary game scores for a walkover. Withdrawal does not delete earlier results.

**FR-T14:** Ranking engine supports approved metrics, ascending/descending order, sum/best/average aggregation, placement lookup tables, metric multiplication and explicit penalties. Tie-break order is declared. Head-to-head tie-break requires a defined tied-subset comparison; unresolved ties remain unresolved or require a documented manual ruling. No arbitrary formula evaluation. Decimal scoring is fixed-point; raw time metrics use an explicit unit such as milliseconds.

**FR-T15:** Standings are versioned snapshots derived only from active confirmed results. Rows store rank, points and tie-break values; source revision manifest makes calculation reproducible. Build snapshots transactionally; public endpoints show the latest published completed generation. Cache cannot become the source of truth.

**FR-T16:** Corrections impacting unstarted descendants can regenerate resolved slots through a reviewed plan. If descendants have started/completed, block automatic mutation, mark the case for adjudication and preserve the published history until staff approve a resolution. Never silently replace a competitor in a live match.

**FR-T17:** Captains can raise disputes only for their matches when enabled; staff can always record a dispute. Track open/in-review/resolved/rejected and resolution reason. Opening a dispute does not silently revoke an existing result; officials can explicitly hold advancement.

**Acceptance:** Demonstrate an individual knockout with byes, team round robin with ties, best-of-three esports series, repeated multi-team lobby scoring and lower-is-better ranked performance. In every case, imports, fixtures, verified results, public views and audit history work without code changes.

## 11. Optional participant logistics

**FR-L01:** Travel records per guest and direction: flight/service reference, scheduled/actual arrival/departure, location and operational status. Arrival groups inform transport planning; this is not travel booking.

**FR-L02:** Transport runs: vehicle label, capacity, origin/destination, time and assigned participants. Track assigned/boarded/completed/cancelled. Allocate under a run lock, reject capacity overflow and flag overlapping trips.

**FR-L03:** Rooms: property/room reference, capacity, private assignment intervals. Validate checkout after check-in, overlapping room occupancy and conflicting participant assignments under locks. Shared rooms are permitted within capacity. Only authorized staff and each guest see the assignment.

**FR-L04:** Baggage: unique tag, owner, status/location and append-only movement history. Suggested states: registered, received, loaded, transferred, delivered, collected; exceptional missing/damaged states require note. Staff record movements; guests see their own summarized status only.

**FR-L05:** VIP is a category/filter, not an unrestricted permission. Resource-limited staff get only the contact/logistics fields needed for the assignment.

**Acceptance:** Guests with different arrival times can be assigned different runs; a full run rejects the next assignment; room changes appear only to affected guests; every baggage movement has actor/time/location.

## 12. Communications, assets and reports

**FR-M01:** Prepare email campaigns from explicit filters; preview recipients and missing/invalid contacts. Approval snapshots recipients and template. Sending is a separate authorized action; imports never send. MVP uses a pluggable email provider; WhatsApp/SMS integration is deferred unless separately funded. Manual sharing/export remains available.

**FR-M02:** Queue delivery with application idempotency keys, attempts/status, provider reference and safe failure reporting. Providers may produce ambiguous outcomes; mark those unknown for reconciliation instead of blind resend. Exactly-once external email delivery is not guaranteed. Provider webhooks require signature verification when configured.

**FR-M03:** Announcements support participant categories/activity/competition audiences. Published announcements are visible only within their intended scope. Schedule-change messages require approval unless an event explicitly enables a reviewed automation.

**FR-M04:** Documents and documentation links can be published after the event. Assets specify private/participant/public visibility. Enforce MIME/size allowlists and authorized downloads. Evidence, import files and reports are private by default. Defer photo recognition and personalized galleries.

**FR-M05:** CSV/XLSX exports: participants, RSVP, check-ins by point/activity, fixture/results/standings, arrivals, transport, rooms and baggage history. Async exports store filters, requester and expiry; links require authorization. Escape spreadsheet formula prefixes in user text. Export permission is separate from viewing a list.

**Acceptance:** Preview of a VIP campaign excludes regular guests; replaying a delivery job does not intentionally enqueue another send; an expired export cannot be downloaded; public assets never grant access to private evidence.

## 13. Interfaces and navigation

**Internal desktop:** Events → event dashboard → Participants / Agenda / Check-in / Competitions / Logistics / Communications / Reports / Settings. Disabled modules are absent. Dashboard emphasizes pending imports, incomplete profiles, arrivals, attendance, unresolved matches, disputes and operational exceptions.

**Staff mobile:** Event/resource selector, large scan action, participant lookup, minimal details, clear verification outcome and assigned operational lists. Score entry supports review before submission. Preserve unsent form inputs on recoverable network errors; never claim a server mutation succeeded without acknowledgment.

**Participant mobile:** Branded event home, personal pass, itinerary, RSVP/profile actions, assigned competitions and logistics, announcements/documents. No staff settings or other guests' private records.

**Public pages:** Opt-in landing page, registration, agenda and sanitized competition views. No unrestricted directory. Responsive bracket zoom/list alternative and leaderboard table support accessibility.

## 14. Architecture and Laravel integration

Use a modular Laravel monolith with React/Inertia pages; no separate API backend is required for the MVP. Laravel routes/controllers handle sessions, authorization and transactions. JSON endpoints may support scanner submissions and incremental match updates under the same policies.

Suggested domains: Events, Participants, Imports, Access, Agenda, Attendance, Competitions, Logistics, Communications, Reporting. Put result confirmation, import commit, check-in and resource assignment in dedicated application services, not generic CRUD controllers. Use FormRequests, policies, DTO/resource serialization and PHP backed enums.

Use database sessions/cache/queues initially with a supervised worker and scheduler; keep drivers configurable. Large imports, exports, messages and standings rebuilds run as jobs. Dispatch after DB commit. Ensure failed jobs are observable and retry policies do not duplicate business operations. Redis/realtime broadcasting can be added later; short polling is acceptable initially.

Use private file storage with authorized or short-lived downloads. Sensitive secrets use encrypted storage; stable lookup values use hashes. Logs exclude tokens, lobby passwords, raw import rows and full guest contact data. Inertia payloads include only authorized fields, never entire models blindly.

Laravel default migrations are preserved. `users` serves internal accounts; participant authentication uses custom tables. `sessions.user_id` is indexed but not a database FK in the conventional scaffold. `migrations` is managed by Artisan. Database cache and queue tables are infrastructure, not ERD business entities. Notification/Sanctum tables and starter-kit two-factor fields are optional/version-dependent; no blanket package assumption is made.

## 15. ERD and database design

The bundle includes `DATABASE.md` (all columns/keys), `schema.json` (machine-readable design), eight `.mmd` ERDs and ordered Laravel migration scaffolds. The focused diagrams below show the principal relationships; the bundle diagrams include the detailed foreign keys.

### 15.1 Event and participant foundation

```mermaid
erDiagram
    clients ||--o{ events : owns
    events ||--o{ event_modules : enables
    events ||--o{ participant_categories : defines
    events ||--o{ event_participants : registers
    participants ||--o{ event_participants : participates
    participant_categories |o--o{ event_participants : categorizes
    event_participants ||--o{ passes : receives
    event_participants ||--o{ participant_access_tokens : authenticates
    events ||--o{ activities : schedules
    activities ||--o{ activity_enrollments : enrolls
    event_participants ||--o{ activity_enrollments : joins
    activities |o--o{ checkin_points : tracks
    checkin_points ||--o{ checkins : records
    event_participants ||--o{ checkins : attends
```

### 15.2 Tournament structure

```mermaid
erDiagram
    events ||--o{ competitions : contains
    competition_presets |o--o{ competitions : snapshots
    competitions ||--o{ competition_entries : accepts
    teams |o--o{ competition_entries : supplies
    competition_entries ||--o{ entry_members : snapshots
    event_participants ||--o{ entry_members : plays
    competitions ||--o{ competition_stages : organizes
    competition_stages ||--o{ stage_groups : groups
    competition_stages ||--o{ stage_entries : enrolls
    competition_entries ||--o{ stage_entries : advances
    competition_stages ||--o{ matches : schedules
    matches ||--o{ match_slots : positions
    competition_entries |o--o{ match_slots : resolves
    matches ||--o{ match_games : contains
```

### 15.3 Results and standings

```mermaid
erDiagram
    matches ||--o{ result_submissions : revises
    result_submissions ||--o{ result_lines : records
    match_games ||--o{ result_lines : scores
    competition_entries ||--o{ result_lines : earns
    result_submissions ||--o{ match_result_confirmations : confirms
    matches ||--o{ match_result_confirmations : history
    matches ||--o{ disputes : reviews
    competition_stages ||--o{ standing_snapshots : computes
    standing_snapshots ||--o{ standing_rows : ranks
    competition_entries ||--o{ standing_rows : appears
    competition_stages ||--o{ qualifications : sources
    qualifications ||--o{ qualification_entries : selects
    competition_entries ||--o{ qualification_entries : qualifies
```

### 15.4 Identity, keys and integrity

All domain tables have BIGINT IDs; event/participant public references use generated ULIDs stored separately. Event-local references key imports and fixtures. Contact fields are not unique identity keys. Foreign keys RESTRICT deletion; archival is explicit. Membership, entries, games, result lines and operational assignments are relational. Variable schemas/configuration and immutable metrics use validated JSON.

Database constraints enforce unique references, unique enrollment/check-in pairs, unique import row numbers and unique result revision numbers. The baseline scaffold does not claim to enforce every cross-table rule through SQL. Mandatory application invariants, under transactions and policies, include:

| Invariant | Enforcement |
|---|---|
| Category, venue, activity, guest and resource belong to the same event | Scoped lookup plus service validation on every write/import |
| Match slot entry, source match/stage and group belong to its competition | Scoped validation plus acyclic dependency check |
| Result game belongs to the submission match; entrant is in its resolved slots | Confirmation service validation |
| Evidence asset belongs to the result's event | Authorization and validation |
| One active pass / match confirmation | Lock owner record before checking and replacing |
| Person appears only once across entries in a competition | Lock competition during roster mutation and query memberships |
| Capacity, room overlap and schedule overlap | Lock parent resource / event schedule before validation |
| Captain has access to only their entry/match | Participant session plus roster role and feature switches |
| Match source group belongs to source stage; qualifiers move forward | Qualification/dependency service validation |
| Submitter actor is staff or participant, not both | Actor-type validation; system generation explicitly documented |

Audit references (`subject_type`, `subject_id`) intentionally have no polymorphic FK; whitelist subject types, retain referenced history, and do not expose arbitrary model access. Nullable user references preserve import/service scenarios only where documented; system actions use an explicit audit action.

## 16. Configuration contracts

Validate JSON with versioned schemas, reject unknown keys, and include example fixtures in implementation tests.

Competition example:

```json
{
  "schema_version": 1,
  "model": "multi_entrant",
  "entry_type": "team",
  "roster": {"minimum": 4, "maximum": 6, "maximum_substitutes": 2},
  "metrics": {"placement": {"type": "integer", "minimum": 1}, "eliminations": {"type": "integer", "minimum": 0}},
  "scoring": {"placement_points": {"1": 15, "2": 12, "3": 10}, "unlisted_placement_points": 0, "metric_multipliers": {"eliminations": 1}, "aggregation": "sum"},
  "tiebreakers": [{"metric": "points", "order": "desc"}, {"metric": "eliminations", "order": "desc"}],
  "unresolved_tie": "official_review"
}
```

These are example organizer-defined rules, not an official game's rules. The engine must validate placement bounds against lobby size, defined metrics and tie conditions. A manual override stores its reason and official; it never silently changes the configuration.

Template/configuration snapshots store schema version and original preset version. Sensitive lobby/online access values must not be embedded in reusable templates or ordinary JSON snapshots. `online_access` and `lobby_access` use encrypted application casts or an equivalent secrets service.

## 17. Security, privacy and reliability requirements

- Server-side scoped policies for every request, download, queued job and export. Jobs revalidate event status and authorization-sensitive instructions.
- CSRF protection for session mutations; rate limits for login-link issuance, public forms and scans. Public staff signup disabled.
- Staff session security and account deactivation; optional starter-kit MFA strongly recommended for administrators.
- Secure participant cookies, short token expiry and revocation. Request logs/analytics must redact access-link query values.
- HTTPS, private storage, upload allowlists, configurable size limits and malware handling appropriate to deployment.
- Configurable retention policy per client/event; archive is not deletion. Proposed default: purge import originals and expired exports after 30 days, retain event records for 12 months pending owner review. Implement deletion/anonymization workflow separately from archival; do not claim a compliance certification.
- Audits are append-only at application level with restricted access; redact contact values/secrets from diffs. This is traceability, not cryptographic tamper-proofing.
- Daily backups; proposed recovery objectives RPO 24h / RTO 4h, verified by restore rehearsal before live pilots.
- Monitor queue delay/failure, scan latency, failed delivery, result recomputation and authorization denials. Display pending/failed states instead of stale success.
- Database transactions and optimistic locking for contested changes; database uniqueness is the final duplicate guard.

## 18. Performance and accessibility targets

Proposed, unverified acceptance targets on documented staging hardware: scanner response p95 under 1.5 seconds excluding camera/network time; paginated participant search p95 under 2 seconds; 10,000-row import validated/committed within 5 minutes as a background job; 50 concurrent scanners without duplicate attendance; ordinary dashboard load p95 under 3 seconds at the proposed envelope.

Use pagination, appropriate indexes, query budgets and async exports; benchmark before making operational promises. Performance tests include worst-case multi-game tournament results and standings rebuilds. Public views must show update time and pending recalculation status.

Mobile responsive staff/participant flows; keyboard-operable forms, readable contrast, explicit text alongside status colors, list alternatives to brackets, and accessible validation. Camera access is optional because manual lookup exists.

## 19. Pilot walkthroughs and acceptance matrix

| ID | Scenario | Pass condition |
|---|---|---|
| AC01 | Corporate import with VIP/regular guests, absent contacts and duplicate names | Valid rows import; ambiguity requires review; absent contacts do not block operations |
| AC02 | Repeat/update import after some guests checked in | No duplicates; attendance retained; only selected profile fields change |
| AC03 | Invitation/RSVP and pass issuance | Approval/RSVP/attendance remain separate; no automatic import messages |
| AC04 | Concurrent arrival and activity scanning | Exactly one row per point/person; unrelated points and revoked passes denied |
| AC05 | Hybrid panel with private link | Only eligible guests receive details; join click is not falsely reported as attendance |
| AC06 | Single elimination with 7 entrants | Correct preview/byes; no fabricated scores; confirmed winners advance |
| AC07 | Round robin with draw/tie | Configured points and ordered tie-break; unresolved tie flagged |
| AC08 | Esports best-of-three | Per-game record, correct series winner, unused game not fabricated |
| AC09 | Multi-team lobby across rounds | Placement/elimination points and ranking match hand-calculated reference |
| AC10 | Ranked performance lower-is-better | Correct units, aggregation, ties and qualified entrants |
| AC11 | Captain permissions | Own roster only; deadlines respected; submission requires official confirmation |
| AC12 | Result correction before/after descendant starts | Safe recomputation before start; adjudication required after start |
| AC13 | Logistics with staggered arrival/shared rooms | Capacity/overlap checks; private guest visibility; baggage history complete |
| AC14 | Copy event/template | Config copied; no participants, tokens, results or sent campaigns copied |
| AC15 | Archive/cancel | Writes/access/campaigns follow lifecycle; historic reports retained |
| AC16 | Scope attack | Cross-event IDs, evidence, reports, room data and captain endpoints denied |
| AC17 | Migration and rollback | Empty target DB migrates, rolls back, migrates again without FK/order errors |
| AC18 | Network/worker failure | No false check-in success; import resumes; ambiguous email sends flagged |

Required automated tests: scoring reference vectors; tournament progression and bye cases; authorization matrix; duplicate import/scan handling; concurrent confirmation; roster/capacity/schedule locks; timezone/DST conversion; token redemption/revocation; export injection; migration up/down on target DB. Manual pilot tests verify actual phones, scan hardware, spreadsheets and staff usability.

## 20. Delivery sequence and definition of done

These are implementation increments within the agreed MVP, not removals from scope. Do not pilot an unfinished module in a live event.

1. **Foundation:** internal authentication/policies, clients/events, branding/modules, templates, migration baseline.
2. **Participant operations:** import/review/update, categories, optional forms/RSVP, portal/pass, agenda, check-in.
3. **Competition engine:** rosters/presets, all three models, fixtures/scheduling, results/evidence/approval, standings/qualification/disputes.
4. **Online and logistics:** private session access, attendance labeling, travel/transport/rooms/baggage.
5. **Operational release:** communication adapter, exports, lifecycle, backup/restore, load/concurrency testing, three pilot rehearsals.

Definition of done: all applicable FRs and ACs pass; actual migrations tested on target database; scoped access verified; scoring examples reproduce manually expected results; no participant secrets in public payloads; event duplication proven; operations runbook and backup restore verified; internal team completes the three rehearsals.

## 21. Deferred scope

Offline scanning and synchronization; native video infrastructure; provider attendance integrations; payment/ticket sales; WhatsApp/SMS adapters; custom domains; SaaS billing/onboarding/tenant isolation; full double elimination/Swiss/automatic scheduling; game APIs/anti-cheat; vendors, budgets, purchasing and production management; personalized photo recognition; native mobile applications.

## 22. Risks and implementation checks

| Risk | Mitigation |
|---|---|
| Broad first release | Deliver increments; gate live use by module acceptance rather than presenting incomplete features |
| “Any game” interpreted as arbitrary mechanics | Three supported models, validated configuration, documented manual rulings |
| Incomplete/ambiguous guest lists | Preview, explicit references, nonunique contacts, staff-reviewed identity links |
| Scores corrected after advancement | Immutable revisions, descendant impact preview, adjudication hold |
| Concurrent operational writes | Parent locks, DB unique keys, optimistic versions and concurrency tests |
| Private data accidentally published | Explicit field serializers, granular publication and access tests |
| Message retries duplicate external sends | Stable keys, provider reconciliation and unknown delivery state |
| Unverified migration scaffold | Target-framework diff, PHP lint and real DB up/down before implementation release |

Before implementation, confirm the proposed database/framework version, email provider, expected event scale, storage/deployment environment and retention policy. The defaults above allow planning to proceed; they are not claims that the user already selected infrastructure or vendors.

## 23. Framework references and validation limits

Official source references consulted for the framework baseline:
- Laravel default users/password reset/session scaffold: https://github.com/laravel/laravel/blob/13.x/database/migrations/0001_01_01_000000_create_users_table.php
- Laravel migration documentation: https://laravel.com/framework/docs/migrations
- Laravel database-cache documentation: https://laravel.com/framework/docs/cache/config
- Laravel queues: https://laravel.com/framework/docs/queues

Default cache/queue files are conventional reference scaffolds; full source retrieval was unavailable, so compare them with the installed skeleton instead of treating them as verified release copies. All project requirements and schema choices are original design proposals from the agreed scope, not attributed to Laravel.

Authoring validation checks table/FK creation order, column/index references, schema-to-dictionary consistency and migration file completeness. No Laravel project, PHP runtime or Composer was available; PHP lint, Artisan migration/rollback, database behavior, application tests, load tests and ERD rendering remain implementation checks. This document is a complete planning baseline, not a claim that the platform has been implemented or deployed.


---

# Appendix A — Database dictionary

# Database dictionary

Version 1.0 — proposed MySQL 8.0+ schema. All application tables use BIGINT UNSIGNED `id` primary keys and nullable Laravel `created_at` / `updated_at` timestamps. Datetimes represent UTC; the event timezone is an IANA identifier. Public references are generated ULIDs stored in strings; they are identifiers, not credentials. All declared domain foreign keys RESTRICT deletion. Archive/cancel in application services; purge via a reviewed child-first routine.

`?` marks nullable fields. Every FK targets `id`. Status columns are strings with application enum validation, not unrestricted user text. JSON is only for validated variable configuration, answers, metrics and snapshots, not a substitute for relational membership. Decimal scoring uses fixed-point arithmetic.

## Laravel infrastructure

| Table | Columns | Key behavior |
|---|---|---|
| users | id BIGINT PK; name/email VARCHAR; email_verified_at nullable timestamp; password VARCHAR; remember_token nullable VARCHAR(100); timestamps | Unique email; internal staff only |
| password_reset_tokens | email VARCHAR PK; token VARCHAR; created_at nullable timestamp | Staff password reset |
| sessions | id VARCHAR PK; user_id nullable BIGINT indexed; ip_address nullable VARCHAR(45); user_agent nullable TEXT; payload LONGTEXT; last_activity INT indexed | Default reference uses no database FK on user_id |
| cache | key VARCHAR PK; value MEDIUMTEXT; expiration INT | Database cache driver |
| cache_locks | key VARCHAR PK; owner VARCHAR; expiration INT | Database cache locks |
| jobs | id BIGINT PK; queue VARCHAR indexed; payload LONGTEXT; attempts unsigned tinyint; reserved_at nullable unsigned int; available_at/created_at unsigned int | Queue epochs, not application timestamps |
| job_batches | id VARCHAR PK; name VARCHAR; total_jobs/pending_jobs/failed_jobs INT; failed_job_ids LONGTEXT; options nullable MEDIUMTEXT; cancelled_at/finished_at nullable INT; created_at INT | Batch queue tracking |
| failed_jobs | id BIGINT PK; uuid VARCHAR unique; connection/queue TEXT; payload/exception LONGTEXT; failed_at TIMESTAMP default current | Queue failures |
| migrations | id INT PK; migration VARCHAR; batch INT | Automatically created/managed by Artisan |

Infrastructure reference scaffolds are not asserted as a byte-for-byte copy of a pinned framework release. Keep actual installed skeleton defaults; starter-kit additions may differ.

## Application tables

### system_settings

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| name | VARCHAR(255) | No | — |
| branding | JSON | Yes | — |
| defaults | JSON | Yes | — |

Unique: name.

Additional indexes: Foreign-key indexes only.

### clients

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| name | VARCHAR(255) | No | — |
| code | VARCHAR(255) | No | — |
| branding | JSON | Yes | — |
| status | VARCHAR(255) | No | — |

Unique: code.

Additional indexes: Foreign-key indexes only.

### roles

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| key | VARCHAR(255) | No | — |
| name | VARCHAR(255) | No | — |
| actor_type | VARCHAR(255) | No | — |

Unique: key.

Additional indexes: Foreign-key indexes only.

### permissions

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| key | VARCHAR(255) | No | — |
| description | TEXT | Yes | — |

Unique: key.

Additional indexes: Foreign-key indexes only.

### role_permissions

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| role_id | BIGINT UNSIGNED | No | roles.id (RESTRICT) |
| permission_id | BIGINT UNSIGNED | No | permissions.id (RESTRICT) |

Unique: role_id, permission_id.

Additional indexes: Foreign-key indexes only.

### event_templates

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| name | VARCHAR(255) | No | — |
| version | BIGINT UNSIGNED | No | — |
| configuration | JSON | No | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: name, version.

Additional indexes: Foreign-key indexes only.

### events

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| client_id | BIGINT UNSIGNED | No | clients.id (RESTRICT) |
| template_id | BIGINT UNSIGNED | Yes | event_templates.id (RESTRICT) |
| public_id | VARCHAR(255) | No | — |
| name | VARCHAR(255) | No | — |
| slug | VARCHAR(255) | No | — |
| timezone | VARCHAR(255) | No | — |
| starts_at | DATETIME (UTC) | Yes | — |
| ends_at | DATETIME (UTC) | Yes | — |
| status | VARCHAR(255) | No | — |
| branding | JSON | Yes | — |
| settings | JSON | Yes | — |
| published_at | DATETIME (UTC) | Yes | — |
| archived_at | DATETIME (UTC) | Yes | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: public_id; slug.

Additional indexes: client_id, status.

### event_modules

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| key | VARCHAR(255) | No | — |
| enabled | BOOLEAN | No | — |
| configuration | JSON | Yes | — |

Unique: event_id, key.

Additional indexes: Foreign-key indexes only.

### participants

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| public_id | VARCHAR(255) | No | — |
| name | VARCHAR(255) | No | — |
| email | VARCHAR(255) | Yes | — |
| phone | VARCHAR(255) | Yes | — |
| organization | VARCHAR(255) | Yes | — |
| archived_at | DATETIME (UTC) | Yes | — |

Unique: public_id.

Additional indexes: email; phone.

### participant_categories

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| code | VARCHAR(255) | No | — |
| settings | JSON | Yes | — |

Unique: event_id, code.

Additional indexes: Foreign-key indexes only.

### event_participants

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| participant_id | BIGINT UNSIGNED | No | participants.id (RESTRICT) |
| category_id | BIGINT UNSIGNED | Yes | participant_categories.id (RESTRICT) |
| reference | VARCHAR(255) | No | — |
| registration_status | VARCHAR(255) | No | — |
| approval_status | VARCHAR(255) | No | — |
| rsvp_status | VARCHAR(255) | No | — |
| profile | JSON | Yes | — |
| contact_snapshot | JSON | Yes | — |
| cancelled_at | DATETIME (UTC) | Yes | — |

Unique: event_id, participant_id; event_id, reference.

Additional indexes: event_id, registration_status.

### staff_assignments

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| user_id | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| role_id | BIGINT UNSIGNED | No | roles.id (RESTRICT) |
| event_id | BIGINT UNSIGNED | Yes | events.id (RESTRICT) |
| scope_key | VARCHAR(255) | No | — |
| resource_scope | JSON | Yes | — |
| active | BOOLEAN | No | — |

Unique: user_id, role_id, scope_key.

Additional indexes: Foreign-key indexes only.

### import_mappings

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| name | VARCHAR(255) | No | — |
| kind | VARCHAR(255) | No | — |
| mapping | JSON | No | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### imports

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| mapping_id | BIGINT UNSIGNED | Yes | import_mappings.id (RESTRICT) |
| kind | VARCHAR(255) | No | — |
| mode | VARCHAR(255) | No | — |
| file_path | TEXT | No | — |
| file_hash | VARCHAR(255) | No | — |
| status | VARCHAR(255) | No | — |
| summary | JSON | Yes | — |
| confirmed_at | DATETIME (UTC) | Yes | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: Primary key only.

Additional indexes: event_id, status.

### import_rows

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| import_id | BIGINT UNSIGNED | No | imports.id (RESTRICT) |
| row_number | BIGINT UNSIGNED | No | — |
| source | JSON | No | — |
| normalized | JSON | Yes | — |
| errors | JSON | Yes | — |
| action | VARCHAR(255) | No | — |
| target_reference | VARCHAR(255) | Yes | — |
| status | VARCHAR(255) | No | — |

Unique: import_id, row_number.

Additional indexes: Foreign-key indexes only.

### registration_forms

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| access_mode | VARCHAR(255) | No | — |
| schema | JSON | No | — |
| version | BIGINT UNSIGNED | No | — |
| opens_at | DATETIME (UTC) | Yes | — |
| closes_at | DATETIME (UTC) | Yes | — |
| enabled | BOOLEAN | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### form_responses

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| form_id | BIGINT UNSIGNED | No | registration_forms.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| form_version | BIGINT UNSIGNED | No | — |
| answers | JSON | No | — |
| submitted_at | DATETIME (UTC) | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### participant_access_tokens

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| token_hash | VARCHAR(255) | No | — |
| purpose | VARCHAR(255) | No | — |
| expires_at | DATETIME (UTC) | No | — |
| used_at | DATETIME (UTC) | Yes | — |
| revoked_at | DATETIME (UTC) | Yes | — |

Unique: token_hash.

Additional indexes: Foreign-key indexes only.

### participant_sessions

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| session_hash | VARCHAR(255) | No | — |
| expires_at | DATETIME (UTC) | No | — |
| revoked_at | DATETIME (UTC) | Yes | — |

Unique: session_hash.

Additional indexes: Foreign-key indexes only.

### venues

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| kind | VARCHAR(255) | No | — |
| address | TEXT | Yes | — |
| capacity | BIGINT UNSIGNED | Yes | — |
| details | JSON | Yes | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### activities

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| venue_id | BIGINT UNSIGNED | Yes | venues.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| kind | VARCHAR(255) | No | — |
| starts_at | DATETIME (UTC) | Yes | — |
| ends_at | DATETIME (UTC) | Yes | — |
| capacity | BIGINT UNSIGNED | Yes | — |
| visibility | VARCHAR(255) | No | — |
| status | VARCHAR(255) | No | — |
| description | TEXT | Yes | — |
| online_access | TEXT | Yes | — |

Unique: Primary key only.

Additional indexes: event_id, starts_at.

### activity_speakers

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| activity_id | BIGINT UNSIGNED | No | activities.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| display_order | BIGINT UNSIGNED | No | — |

Unique: activity_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### activity_enrollments

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| activity_id | BIGINT UNSIGNED | No | activities.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| status | VARCHAR(255) | No | — |

Unique: activity_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### checkin_points

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| activity_id | BIGINT UNSIGNED | Yes | activities.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| opens_at | DATETIME (UTC) | Yes | — |
| closes_at | DATETIME (UTC) | Yes | — |
| active | BOOLEAN | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### passes

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| token_hash | VARCHAR(255) | No | — |
| status | VARCHAR(255) | No | — |
| expires_at | DATETIME (UTC) | Yes | — |
| revoked_at | DATETIME (UTC) | Yes | — |

Unique: token_hash.

Additional indexes: Foreign-key indexes only.

### checkins

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| checkin_point_id | BIGINT UNSIGNED | No | checkin_points.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| pass_id | BIGINT UNSIGNED | Yes | passes.id (RESTRICT) |
| scanned_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| checked_in_at | DATETIME (UTC) | No | — |
| method | VARCHAR(255) | No | — |
| voided_at | DATETIME (UTC) | Yes | — |
| void_reason | TEXT | Yes | — |

Unique: checkin_point_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### scan_attempts

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| checkin_point_id | BIGINT UNSIGNED | No | checkin_points.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | Yes | event_participants.id (RESTRICT) |
| scanned_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| request_key | VARCHAR(255) | No | — |
| outcome | VARCHAR(255) | No | — |
| scanned_at | DATETIME (UTC) | No | — |

Unique: request_key.

Additional indexes: Foreign-key indexes only.

### announcements

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| title | VARCHAR(255) | No | — |
| body | TEXT | No | — |
| audience | JSON | No | — |
| published_at | DATETIME (UTC) | Yes | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### message_campaigns

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| channel | VARCHAR(255) | No | — |
| template | JSON | No | — |
| audience_snapshot | JSON | Yes | — |
| status | VARCHAR(255) | No | — |
| scheduled_at | DATETIME (UTC) | Yes | — |
| approved_by | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### message_deliveries

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| campaign_id | BIGINT UNSIGNED | No | message_campaigns.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| recipient | VARCHAR(255) | Yes | — |
| idempotency_key | VARCHAR(255) | No | — |
| status | VARCHAR(255) | No | — |
| provider_id | VARCHAR(255) | Yes | — |
| attempts | BIGINT UNSIGNED | No | — |
| sent_at | DATETIME (UTC) | Yes | — |
| error | TEXT | Yes | — |

Unique: idempotency_key.

Additional indexes: Foreign-key indexes only.

### assets

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| path | TEXT | No | — |
| mime_type | VARCHAR(255) | No | — |
| size_bytes | BIGINT UNSIGNED | No | — |
| visibility | VARCHAR(255) | No | — |
| purpose | VARCHAR(255) | No | — |
| uploaded_by | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### report_exports

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| requested_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| kind | VARCHAR(255) | No | — |
| filters | JSON | Yes | — |
| status | VARCHAR(255) | No | — |
| path | TEXT | Yes | — |
| expires_at | DATETIME (UTC) | Yes | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### competition_presets

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| name | VARCHAR(255) | No | — |
| version | BIGINT UNSIGNED | No | — |
| model | VARCHAR(255) | No | — |
| configuration | JSON | No | — |
| created_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |

Unique: name, version.

Additional indexes: Foreign-key indexes only.

### competitions

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| preset_id | BIGINT UNSIGNED | Yes | competition_presets.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| game_label | VARCHAR(255) | No | — |
| model | VARCHAR(255) | No | — |
| entry_type | VARCHAR(255) | No | — |
| configuration_version | BIGINT UNSIGNED | No | — |
| configuration_snapshot | JSON | No | — |
| status | VARCHAR(255) | No | — |
| visibility | VARCHAR(255) | No | — |
| roster_deadline | DATETIME (UTC) | Yes | — |
| roster_edit_enabled | BOOLEAN | No | — |
| captain_submission_enabled | BOOLEAN | No | — |

Unique: Primary key only.

Additional indexes: event_id, status.

### competition_officials

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| competition_id | BIGINT UNSIGNED | No | competitions.id (RESTRICT) |
| user_id | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| role_id | BIGINT UNSIGNED | No | roles.id (RESTRICT) |

Unique: competition_id, user_id, role_id.

Additional indexes: Foreign-key indexes only.

### teams

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| reference | VARCHAR(255) | No | — |

Unique: event_id, reference.

Additional indexes: Foreign-key indexes only.

### team_members

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| team_id | BIGINT UNSIGNED | No | teams.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| role | VARCHAR(255) | No | — |

Unique: team_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### competition_entries

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| competition_id | BIGINT UNSIGNED | No | competitions.id (RESTRICT) |
| team_id | BIGINT UNSIGNED | Yes | teams.id (RESTRICT) |
| reference | VARCHAR(255) | No | — |
| display_name | VARCHAR(255) | No | — |
| seed | BIGINT UNSIGNED | Yes | — |
| status | VARCHAR(255) | No | — |
| locked_at | DATETIME (UTC) | Yes | — |

Unique: competition_id, reference.

Additional indexes: Foreign-key indexes only.

### entry_members

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| entry_id | BIGINT UNSIGNED | No | competition_entries.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| role | VARCHAR(255) | No | — |
| game_identity | JSON | Yes | — |

Unique: entry_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### competition_stages

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| competition_id | BIGINT UNSIGNED | No | competitions.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| sequence | BIGINT UNSIGNED | No | — |
| format | VARCHAR(255) | No | — |
| configuration | JSON | No | — |
| status | VARCHAR(255) | No | — |

Unique: competition_id, sequence.

Additional indexes: Foreign-key indexes only.

### stage_groups

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| name | VARCHAR(255) | No | — |

Unique: stage_id, name.

Additional indexes: Foreign-key indexes only.

### stage_entries

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| group_id | BIGINT UNSIGNED | Yes | stage_groups.id (RESTRICT) |
| entry_id | BIGINT UNSIGNED | No | competition_entries.id (RESTRICT) |
| seed | BIGINT UNSIGNED | Yes | — |

Unique: stage_id, entry_id.

Additional indexes: Foreign-key indexes only.

### matches

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| group_id | BIGINT UNSIGNED | Yes | stage_groups.id (RESTRICT) |
| venue_id | BIGINT UNSIGNED | Yes | venues.id (RESTRICT) |
| reference | VARCHAR(255) | No | — |
| round_number | BIGINT UNSIGNED | No | — |
| starts_at | DATETIME (UTC) | Yes | — |
| ends_at | DATETIME (UTC) | Yes | — |
| status | VARCHAR(255) | No | — |
| series_length | BIGINT UNSIGNED | No | — |
| version | BIGINT UNSIGNED | No | — |
| lobby_access | TEXT | Yes | — |

Unique: stage_id, reference.

Additional indexes: venue_id, starts_at.

### match_slots

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| match_id | BIGINT UNSIGNED | No | matches.id (RESTRICT) |
| slot_number | BIGINT UNSIGNED | No | — |
| entry_id | BIGINT UNSIGNED | Yes | competition_entries.id (RESTRICT) |
| source_match_id | BIGINT UNSIGNED | Yes | matches.id (RESTRICT) |
| source_stage_id | BIGINT UNSIGNED | Yes | competition_stages.id (RESTRICT) |
| source_group_id | BIGINT UNSIGNED | Yes | stage_groups.id (RESTRICT) |
| source_outcome | VARCHAR(255) | Yes | — |
| source_rank | BIGINT UNSIGNED | Yes | — |
| is_bye | BOOLEAN | No | — |

Unique: match_id, slot_number.

Additional indexes: Foreign-key indexes only.

### match_games

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| match_id | BIGINT UNSIGNED | No | matches.id (RESTRICT) |
| sequence | BIGINT UNSIGNED | No | — |
| label | VARCHAR(255) | Yes | — |
| status | VARCHAR(255) | No | — |

Unique: match_id, sequence.

Additional indexes: Foreign-key indexes only.

### result_submissions

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| match_id | BIGINT UNSIGNED | No | matches.id (RESTRICT) |
| revision | BIGINT UNSIGNED | No | — |
| submitted_by_user_id | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |
| submitted_by_participant_id | BIGINT UNSIGNED | Yes | event_participants.id (RESTRICT) |
| status | VARCHAR(255) | No | — |
| configuration_version | BIGINT UNSIGNED | No | — |
| reviewed_by | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |
| reviewed_at | DATETIME (UTC) | Yes | — |
| reason | TEXT | Yes | — |

Unique: match_id, revision.

Additional indexes: Foreign-key indexes only.

### result_lines

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| submission_id | BIGINT UNSIGNED | No | result_submissions.id (RESTRICT) |
| game_id | BIGINT UNSIGNED | No | match_games.id (RESTRICT) |
| entry_id | BIGINT UNSIGNED | No | competition_entries.id (RESTRICT) |
| metrics | JSON | No | — |
| points | DECIMAL(16,4) | Yes | — |
| placement | BIGINT UNSIGNED | Yes | — |
| outcome | VARCHAR(255) | Yes | — |

Unique: submission_id, game_id, entry_id.

Additional indexes: Foreign-key indexes only.

### result_evidence

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| submission_id | BIGINT UNSIGNED | No | result_submissions.id (RESTRICT) |
| asset_id | BIGINT UNSIGNED | No | assets.id (RESTRICT) |

Unique: submission_id, asset_id.

Additional indexes: Foreign-key indexes only.

### match_result_confirmations

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| match_id | BIGINT UNSIGNED | No | matches.id (RESTRICT) |
| submission_id | BIGINT UNSIGNED | No | result_submissions.id (RESTRICT) |
| confirmed_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| confirmed_at | DATETIME (UTC) | No | — |
| superseded_at | DATETIME (UTC) | Yes | — |
| reason | TEXT | Yes | — |

Unique: submission_id.

Additional indexes: Foreign-key indexes only.

### disputes

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| match_id | BIGINT UNSIGNED | No | matches.id (RESTRICT) |
| submission_id | BIGINT UNSIGNED | Yes | result_submissions.id (RESTRICT) |
| raised_by_user_id | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |
| raised_by_participant_id | BIGINT UNSIGNED | Yes | event_participants.id (RESTRICT) |
| description | TEXT | No | — |
| status | VARCHAR(255) | No | — |
| resolution | TEXT | Yes | — |
| resolved_by | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |
| resolved_at | DATETIME (UTC) | Yes | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### standing_snapshots

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| group_id | BIGINT UNSIGNED | Yes | stage_groups.id (RESTRICT) |
| generation | BIGINT UNSIGNED | No | — |
| scope_key | VARCHAR(255) | No | — |
| source_revisions | JSON | No | — |
| published_at | DATETIME (UTC) | Yes | — |

Unique: stage_id, scope_key, generation.

Additional indexes: Foreign-key indexes only.

### standing_rows

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| snapshot_id | BIGINT UNSIGNED | No | standing_snapshots.id (RESTRICT) |
| entry_id | BIGINT UNSIGNED | No | competition_entries.id (RESTRICT) |
| rank | BIGINT UNSIGNED | No | — |
| points | DECIMAL(16,4) | No | — |
| metrics | JSON | No | — |
| tiebreak_values | JSON | No | — |
| manual_reason | TEXT | Yes | — |

Unique: snapshot_id, entry_id.

Additional indexes: Foreign-key indexes only.

### qualifications

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| from_stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| to_stage_id | BIGINT UNSIGNED | No | competition_stages.id (RESTRICT) |
| from_group_id | BIGINT UNSIGNED | Yes | stage_groups.id (RESTRICT) |
| rule | JSON | No | — |
| status | VARCHAR(255) | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### qualification_entries

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| qualification_id | BIGINT UNSIGNED | No | qualifications.id (RESTRICT) |
| entry_id | BIGINT UNSIGNED | No | competition_entries.id (RESTRICT) |
| standing_snapshot_id | BIGINT UNSIGNED | Yes | standing_snapshots.id (RESTRICT) |
| reason | TEXT | Yes | — |

Unique: qualification_id, entry_id.

Additional indexes: Foreign-key indexes only.

### travel_records

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| direction | VARCHAR(255) | No | — |
| mode | VARCHAR(255) | No | — |
| service_reference | VARCHAR(255) | Yes | — |
| scheduled_at | DATETIME (UTC) | Yes | — |
| actual_at | DATETIME (UTC) | Yes | — |
| location | VARCHAR(255) | Yes | — |
| status | VARCHAR(255) | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### transport_runs

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| name | VARCHAR(255) | No | — |
| vehicle_label | VARCHAR(255) | Yes | — |
| capacity | BIGINT UNSIGNED | No | — |
| departs_at | DATETIME (UTC) | Yes | — |
| origin | VARCHAR(255) | No | — |
| destination | VARCHAR(255) | No | — |
| status | VARCHAR(255) | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### transport_assignments

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| run_id | BIGINT UNSIGNED | No | transport_runs.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| status | VARCHAR(255) | No | — |

Unique: run_id, event_participant_id.

Additional indexes: Foreign-key indexes only.

### accommodation_rooms

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | No | events.id (RESTRICT) |
| property_name | VARCHAR(255) | No | — |
| room_reference | VARCHAR(255) | No | — |
| capacity | BIGINT UNSIGNED | No | — |
| details | JSON | Yes | — |

Unique: event_id, property_name, room_reference.

Additional indexes: Foreign-key indexes only.

### room_assignments

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| room_id | BIGINT UNSIGNED | No | accommodation_rooms.id (RESTRICT) |
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| checkin_at | DATETIME (UTC) | No | — |
| checkout_at | DATETIME (UTC) | No | — |
| status | VARCHAR(255) | No | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### baggage_items

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_participant_id | BIGINT UNSIGNED | No | event_participants.id (RESTRICT) |
| tag_reference | VARCHAR(255) | No | — |
| description | VARCHAR(255) | Yes | — |
| current_status | VARCHAR(255) | No | — |
| current_location | VARCHAR(255) | Yes | — |

Unique: tag_reference.

Additional indexes: Foreign-key indexes only.

### baggage_movements

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| baggage_item_id | BIGINT UNSIGNED | No | baggage_items.id (RESTRICT) |
| recorded_by | BIGINT UNSIGNED | No | users.id (RESTRICT) |
| status | VARCHAR(255) | No | — |
| location | VARCHAR(255) | No | — |
| recorded_at | DATETIME (UTC) | No | — |
| note | TEXT | Yes | — |

Unique: Primary key only.

Additional indexes: Foreign-key indexes only.

### audit_logs

| Column | Type | Nullable | Relationship |
|---|---|---|---|
| event_id | BIGINT UNSIGNED | Yes | events.id (RESTRICT) |
| actor_user_id | BIGINT UNSIGNED | Yes | users.id (RESTRICT) |
| actor_participant_id | BIGINT UNSIGNED | Yes | event_participants.id (RESTRICT) |
| action | VARCHAR(255) | No | — |
| subject_type | VARCHAR(255) | No | — |
| subject_id | BIGINT UNSIGNED | Yes | — |
| before | JSON | Yes | — |
| after | JSON | Yes | — |
| reason | TEXT | Yes | — |
| request_key | VARCHAR(255) | Yes | — |

Unique: Primary key only.

Additional indexes: event_id, created_at; subject_type, subject_id.


---

# Appendix B — Detailed ERDs

# Event Platform — complete database ERDs

Logical relationship `users` to `sessions` is shown dotted because the default scaffold has no FK. All other diagram relationships are actual declared domain FKs. Optional parent ends are marked `|o`. Framework infrastructure is separate from application entities.

## 00 Laravel Infrastructure

```mermaid
erDiagram
    users |o..o{ sessions : "user_id indexed; logical relation only"
    users {
        bigint id PK
        string name
        string email UK
        timestamp email_verified_at
        string password
        string remember_token
        timestamp created_at
        timestamp updated_at
    }
    password_reset_tokens {
        string email PK
        string token
        timestamp created_at
    }
    sessions {
        string id PK
        bigint user_id
        string ip_address
        text user_agent
        text payload
        int last_activity
    }
    cache {
        string key PK
        text value
        int expiration
    }
    cache_locks {
        string key PK
        string owner
        int expiration
    }
    jobs {
        bigint id PK
        string queue
        text payload
        int attempts
        int reserved_at
        int available_at
        int created_at
    }
    job_batches {
        string id PK
        string name
        int total_jobs
        int pending_jobs
        int failed_jobs
        text failed_job_ids
        text options
        int cancelled_at
        int created_at
        int finished_at
    }
    failed_jobs {
        bigint id PK
        string uuid UK
        text connection
        text queue
        text payload
        text exception
        timestamp failed_at
    }
    migrations {
        int id PK
        string migration
        int batch
    }
```

## 01 Core

```mermaid
erDiagram
    users ||--o{ event_templates : "created_by"
    clients ||--o{ events : "client_id"
    event_templates |o--o{ events : "template_id"
    users ||--o{ events : "created_by"
    events ||--o{ event_modules : "event_id"
    events ||--o{ participant_categories : "event_id"
    events ||--o{ event_participants : "event_id"
    participants ||--o{ event_participants : "participant_id"
    participant_categories |o--o{ event_participants : "category_id"
    events ||--o{ registration_forms : "event_id"
    registration_forms ||--o{ form_responses : "form_id"
    event_participants ||--o{ form_responses : "event_participant_id"
    clients {
        bigint id PK
        string name
        string code
        json branding
        string status
    }
    event_modules {
        bigint id PK
        bigint event_id FK
        string key
        boolean enabled
        json configuration
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    event_templates {
        bigint id PK
        string name
        bigint version
        json configuration
        bigint created_by FK
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    form_responses {
        bigint id PK
        bigint form_id FK
        bigint event_participant_id FK
        bigint form_version
        json answers
        datetime submitted_at
    }
    participant_categories {
        bigint id PK
        bigint event_id FK
        string name
        string code
        json settings
    }
    participants {
        bigint id PK
        string public_id
        string name
        string email
        string phone
        string organization
        datetime archived_at
    }
    registration_forms {
        bigint id PK
        bigint event_id FK
        string name
        string access_mode
        json schema
        bigint version
        datetime opens_at
        datetime closes_at
        boolean enabled
    }
    users {
        bigint id PK
    }
```

## 02 Access Import

```mermaid
erDiagram
    roles ||--o{ role_permissions : "role_id"
    permissions ||--o{ role_permissions : "permission_id"
    users ||--o{ staff_assignments : "user_id"
    roles ||--o{ staff_assignments : "role_id"
    events |o--o{ staff_assignments : "event_id"
    users ||--o{ import_mappings : "created_by"
    events ||--o{ imports : "event_id"
    import_mappings |o--o{ imports : "mapping_id"
    users ||--o{ imports : "created_by"
    imports ||--o{ import_rows : "import_id"
    event_participants ||--o{ participant_access_tokens : "event_participant_id"
    event_participants ||--o{ participant_sessions : "event_participant_id"
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    import_mappings {
        bigint id PK
        string name
        string kind
        json mapping
        bigint created_by FK
    }
    import_rows {
        bigint id PK
        bigint import_id FK
        bigint row_number
        json source
        json normalized
        json errors
        string action
        string target_reference
        string status
    }
    imports {
        bigint id PK
        bigint event_id FK
        bigint mapping_id FK
        string kind
        string mode
        text file_path
        string file_hash
        string status
        json summary
        datetime confirmed_at
        bigint created_by FK
    }
    participant_access_tokens {
        bigint id PK
        bigint event_participant_id FK
        string token_hash
        string purpose
        datetime expires_at
        datetime used_at
        datetime revoked_at
    }
    participant_sessions {
        bigint id PK
        bigint event_participant_id FK
        string session_hash
        datetime expires_at
        datetime revoked_at
    }
    permissions {
        bigint id PK
        string key
        text description
    }
    role_permissions {
        bigint id PK
        bigint role_id FK
        bigint permission_id FK
    }
    roles {
        bigint id PK
        string key
        string name
        string actor_type
    }
    staff_assignments {
        bigint id PK
        bigint user_id FK
        bigint role_id FK
        bigint event_id FK
        string scope_key
        json resource_scope
        boolean active
    }
    users {
        bigint id PK
    }
```

## 03 Operations

```mermaid
erDiagram
    events ||--o{ venues : "event_id"
    events ||--o{ activities : "event_id"
    venues |o--o{ activities : "venue_id"
    activities ||--o{ activity_speakers : "activity_id"
    event_participants ||--o{ activity_speakers : "event_participant_id"
    activities ||--o{ activity_enrollments : "activity_id"
    event_participants ||--o{ activity_enrollments : "event_participant_id"
    events ||--o{ checkin_points : "event_id"
    activities |o--o{ checkin_points : "activity_id"
    event_participants ||--o{ passes : "event_participant_id"
    checkin_points ||--o{ checkins : "checkin_point_id"
    event_participants ||--o{ checkins : "event_participant_id"
    passes |o--o{ checkins : "pass_id"
    users ||--o{ checkins : "scanned_by"
    checkin_points ||--o{ scan_attempts : "checkin_point_id"
    event_participants |o--o{ scan_attempts : "event_participant_id"
    users ||--o{ scan_attempts : "scanned_by"
    activities {
        bigint id PK
        bigint event_id FK
        bigint venue_id FK
        string name
        string kind
        datetime starts_at
        datetime ends_at
        bigint capacity
        string visibility
        string status
        text description
        text online_access
    }
    activity_enrollments {
        bigint id PK
        bigint activity_id FK
        bigint event_participant_id FK
        string status
    }
    activity_speakers {
        bigint id PK
        bigint activity_id FK
        bigint event_participant_id FK
        bigint display_order
    }
    checkin_points {
        bigint id PK
        bigint event_id FK
        bigint activity_id FK
        string name
        datetime opens_at
        datetime closes_at
        boolean active
    }
    checkins {
        bigint id PK
        bigint checkin_point_id FK
        bigint event_participant_id FK
        bigint pass_id FK
        bigint scanned_by FK
        datetime checked_in_at
        string method
        datetime voided_at
        text void_reason
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    passes {
        bigint id PK
        bigint event_participant_id FK
        string token_hash
        string status
        datetime expires_at
        datetime revoked_at
    }
    scan_attempts {
        bigint id PK
        bigint checkin_point_id FK
        bigint event_participant_id FK
        bigint scanned_by FK
        string request_key
        string outcome
        datetime scanned_at
    }
    users {
        bigint id PK
    }
    venues {
        bigint id PK
        bigint event_id FK
        string name
        string kind
        text address
        bigint capacity
        json details
    }
```

## 04 Communications

```mermaid
erDiagram
    events ||--o{ announcements : "event_id"
    users ||--o{ announcements : "created_by"
    events ||--o{ message_campaigns : "event_id"
    users |o--o{ message_campaigns : "approved_by"
    message_campaigns ||--o{ message_deliveries : "campaign_id"
    event_participants ||--o{ message_deliveries : "event_participant_id"
    events ||--o{ assets : "event_id"
    users |o--o{ assets : "uploaded_by"
    events ||--o{ report_exports : "event_id"
    users ||--o{ report_exports : "requested_by"
    events |o--o{ audit_logs : "event_id"
    users |o--o{ audit_logs : "actor_user_id"
    event_participants |o--o{ audit_logs : "actor_participant_id"
    announcements {
        bigint id PK
        bigint event_id FK
        string title
        text body
        json audience
        datetime published_at
        bigint created_by FK
    }
    assets {
        bigint id PK
        bigint event_id FK
        text path
        string mime_type
        bigint size_bytes
        string visibility
        string purpose
        bigint uploaded_by FK
    }
    audit_logs {
        bigint id PK
        bigint event_id FK
        bigint actor_user_id FK
        bigint actor_participant_id FK
        string action
        string subject_type
        bigint subject_id
        json before
        json after
        text reason
        string request_key
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    message_campaigns {
        bigint id PK
        bigint event_id FK
        string name
        string channel
        json template
        json audience_snapshot
        string status
        datetime scheduled_at
        bigint approved_by FK
    }
    message_deliveries {
        bigint id PK
        bigint campaign_id FK
        bigint event_participant_id FK
        string recipient
        string idempotency_key
        string status
        string provider_id
        bigint attempts
        datetime sent_at
        text error
    }
    report_exports {
        bigint id PK
        bigint event_id FK
        bigint requested_by FK
        string kind
        json filters
        string status
        text path
        datetime expires_at
    }
    users {
        bigint id PK
    }
```

## 05 Tournament Entries

```mermaid
erDiagram
    users ||--o{ competition_presets : "created_by"
    events ||--o{ competitions : "event_id"
    competition_presets |o--o{ competitions : "preset_id"
    competitions ||--o{ competition_officials : "competition_id"
    users ||--o{ competition_officials : "user_id"
    roles ||--o{ competition_officials : "role_id"
    events ||--o{ teams : "event_id"
    teams ||--o{ team_members : "team_id"
    event_participants ||--o{ team_members : "event_participant_id"
    competitions ||--o{ competition_entries : "competition_id"
    teams |o--o{ competition_entries : "team_id"
    competition_entries ||--o{ entry_members : "entry_id"
    event_participants ||--o{ entry_members : "event_participant_id"
    competitions ||--o{ competition_stages : "competition_id"
    competition_stages ||--o{ stage_groups : "stage_id"
    competition_stages ||--o{ stage_entries : "stage_id"
    stage_groups |o--o{ stage_entries : "group_id"
    competition_entries ||--o{ stage_entries : "entry_id"
    competition_entries {
        bigint id PK
        bigint competition_id FK
        bigint team_id FK
        string reference
        string display_name
        bigint seed
        string status
        datetime locked_at
    }
    competition_officials {
        bigint id PK
        bigint competition_id FK
        bigint user_id FK
        bigint role_id FK
    }
    competition_presets {
        bigint id PK
        string name
        bigint version
        string model
        json configuration
        bigint created_by FK
    }
    competition_stages {
        bigint id PK
        bigint competition_id FK
        string name
        bigint sequence
        string format
        json configuration
        string status
    }
    competitions {
        bigint id PK
        bigint event_id FK
        bigint preset_id FK
        string name
        string game_label
        string model
        string entry_type
        bigint configuration_version
        json configuration_snapshot
        string status
        string visibility
        datetime roster_deadline
        boolean roster_edit_enabled
        boolean captain_submission_enabled
    }
    entry_members {
        bigint id PK
        bigint entry_id FK
        bigint event_participant_id FK
        string role
        json game_identity
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    roles {
        bigint id PK
        string key
        string name
        string actor_type
    }
    stage_entries {
        bigint id PK
        bigint stage_id FK
        bigint group_id FK
        bigint entry_id FK
        bigint seed
    }
    stage_groups {
        bigint id PK
        bigint stage_id FK
        string name
    }
    team_members {
        bigint id PK
        bigint team_id FK
        bigint event_participant_id FK
        string role
    }
    teams {
        bigint id PK
        bigint event_id FK
        string name
        string reference
    }
    users {
        bigint id PK
    }
```

## 06 Tournament Results

```mermaid
erDiagram
    competition_stages ||--o{ matches : "stage_id"
    stage_groups |o--o{ matches : "group_id"
    venues |o--o{ matches : "venue_id"
    matches ||--o{ match_slots : "match_id"
    competition_entries |o--o{ match_slots : "entry_id"
    matches |o--o{ match_slots : "source_match_id"
    competition_stages |o--o{ match_slots : "source_stage_id"
    stage_groups |o--o{ match_slots : "source_group_id"
    matches ||--o{ match_games : "match_id"
    matches ||--o{ result_submissions : "match_id"
    users |o--o{ result_submissions : "submitted_by_user_id"
    event_participants |o--o{ result_submissions : "submitted_by_participant_id"
    users |o--o{ result_submissions : "reviewed_by"
    result_submissions ||--o{ result_lines : "submission_id"
    match_games ||--o{ result_lines : "game_id"
    competition_entries ||--o{ result_lines : "entry_id"
    result_submissions ||--o{ result_evidence : "submission_id"
    assets ||--o{ result_evidence : "asset_id"
    matches ||--o{ match_result_confirmations : "match_id"
    result_submissions ||--o{ match_result_confirmations : "submission_id"
    users ||--o{ match_result_confirmations : "confirmed_by"
    matches ||--o{ disputes : "match_id"
    result_submissions |o--o{ disputes : "submission_id"
    users |o--o{ disputes : "raised_by_user_id"
    event_participants |o--o{ disputes : "raised_by_participant_id"
    users |o--o{ disputes : "resolved_by"
    assets {
        bigint id PK
        bigint event_id FK
        text path
        string mime_type
        bigint size_bytes
        string visibility
        string purpose
        bigint uploaded_by FK
    }
    competition_entries {
        bigint id PK
        bigint competition_id FK
        bigint team_id FK
        string reference
        string display_name
        bigint seed
        string status
        datetime locked_at
    }
    competition_stages {
        bigint id PK
        bigint competition_id FK
        string name
        bigint sequence
        string format
        json configuration
        string status
    }
    disputes {
        bigint id PK
        bigint match_id FK
        bigint submission_id FK
        bigint raised_by_user_id FK
        bigint raised_by_participant_id FK
        text description
        string status
        text resolution
        bigint resolved_by FK
        datetime resolved_at
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    match_games {
        bigint id PK
        bigint match_id FK
        bigint sequence
        string label
        string status
    }
    match_result_confirmations {
        bigint id PK
        bigint match_id FK
        bigint submission_id FK
        bigint confirmed_by FK
        datetime confirmed_at
        datetime superseded_at
        text reason
    }
    match_slots {
        bigint id PK
        bigint match_id FK
        bigint slot_number
        bigint entry_id FK
        bigint source_match_id FK
        bigint source_stage_id FK
        bigint source_group_id FK
        string source_outcome
        bigint source_rank
        boolean is_bye
    }
    matches {
        bigint id PK
        bigint stage_id FK
        bigint group_id FK
        bigint venue_id FK
        string reference
        bigint round_number
        datetime starts_at
        datetime ends_at
        string status
        bigint series_length
        bigint version
        text lobby_access
    }
    result_evidence {
        bigint id PK
        bigint submission_id FK
        bigint asset_id FK
    }
    result_lines {
        bigint id PK
        bigint submission_id FK
        bigint game_id FK
        bigint entry_id FK
        json metrics
        decimal points
        bigint placement
        string outcome
    }
    result_submissions {
        bigint id PK
        bigint match_id FK
        bigint revision
        bigint submitted_by_user_id FK
        bigint submitted_by_participant_id FK
        string status
        bigint configuration_version
        bigint reviewed_by FK
        datetime reviewed_at
        text reason
    }
    stage_groups {
        bigint id PK
        bigint stage_id FK
        string name
    }
    users {
        bigint id PK
    }
    venues {
        bigint id PK
        bigint event_id FK
        string name
        string kind
        text address
        bigint capacity
        json details
    }
```

## 07 Standings

```mermaid
erDiagram
    competition_stages ||--o{ standing_snapshots : "stage_id"
    stage_groups |o--o{ standing_snapshots : "group_id"
    standing_snapshots ||--o{ standing_rows : "snapshot_id"
    competition_entries ||--o{ standing_rows : "entry_id"
    competition_stages ||--o{ qualifications : "from_stage_id"
    competition_stages ||--o{ qualifications : "to_stage_id"
    stage_groups |o--o{ qualifications : "from_group_id"
    qualifications ||--o{ qualification_entries : "qualification_id"
    competition_entries ||--o{ qualification_entries : "entry_id"
    standing_snapshots |o--o{ qualification_entries : "standing_snapshot_id"
    competition_entries {
        bigint id PK
        bigint competition_id FK
        bigint team_id FK
        string reference
        string display_name
        bigint seed
        string status
        datetime locked_at
    }
    competition_stages {
        bigint id PK
        bigint competition_id FK
        string name
        bigint sequence
        string format
        json configuration
        string status
    }
    qualification_entries {
        bigint id PK
        bigint qualification_id FK
        bigint entry_id FK
        bigint standing_snapshot_id FK
        text reason
    }
    qualifications {
        bigint id PK
        bigint from_stage_id FK
        bigint to_stage_id FK
        bigint from_group_id FK
        json rule
        string status
    }
    stage_groups {
        bigint id PK
        bigint stage_id FK
        string name
    }
    standing_rows {
        bigint id PK
        bigint snapshot_id FK
        bigint entry_id FK
        bigint rank
        decimal points
        json metrics
        json tiebreak_values
        text manual_reason
    }
    standing_snapshots {
        bigint id PK
        bigint stage_id FK
        bigint group_id FK
        bigint generation
        string scope_key
        json source_revisions
        datetime published_at
    }
```

## 08 Logistics

```mermaid
erDiagram
    event_participants ||--o{ travel_records : "event_participant_id"
    events ||--o{ transport_runs : "event_id"
    transport_runs ||--o{ transport_assignments : "run_id"
    event_participants ||--o{ transport_assignments : "event_participant_id"
    events ||--o{ accommodation_rooms : "event_id"
    accommodation_rooms ||--o{ room_assignments : "room_id"
    event_participants ||--o{ room_assignments : "event_participant_id"
    event_participants ||--o{ baggage_items : "event_participant_id"
    baggage_items ||--o{ baggage_movements : "baggage_item_id"
    users ||--o{ baggage_movements : "recorded_by"
    accommodation_rooms {
        bigint id PK
        bigint event_id FK
        string property_name
        string room_reference
        bigint capacity
        json details
    }
    baggage_items {
        bigint id PK
        bigint event_participant_id FK
        string tag_reference
        string description
        string current_status
        string current_location
    }
    baggage_movements {
        bigint id PK
        bigint baggage_item_id FK
        bigint recorded_by FK
        string status
        string location
        datetime recorded_at
        text note
    }
    event_participants {
        bigint id PK
        bigint event_id FK
        bigint participant_id FK
        bigint category_id FK
        string reference
        string registration_status
        string approval_status
        string rsvp_status
        json profile
        json contact_snapshot
        datetime cancelled_at
    }
    events {
        bigint id PK
        bigint client_id FK
        bigint template_id FK
        string public_id
        string name
        string slug
        string timezone
        datetime starts_at
        datetime ends_at
        string status
        json branding
        json settings
        datetime published_at
        datetime archived_at
        bigint created_by FK
    }
    room_assignments {
        bigint id PK
        bigint room_id FK
        bigint event_participant_id FK
        datetime checkin_at
        datetime checkout_at
        string status
    }
    transport_assignments {
        bigint id PK
        bigint run_id FK
        bigint event_participant_id FK
        string status
    }
    transport_runs {
        bigint id PK
        bigint event_id FK
        string name
        string vehicle_label
        bigint capacity
        datetime departs_at
        string origin
        string destination
        string status
    }
    travel_records {
        bigint id PK
        bigint event_participant_id FK
        string direction
        string mode
        string service_reference
        datetime scheduled_at
        datetime actual_at
        string location
        string status
    }
    users {
        bigint id PK
    }
```
