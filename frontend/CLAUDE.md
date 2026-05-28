# CLAUDE.md — BrokerOnBoard Frontend

> Instructions for any future Claude session working on **BrokerOnBoard-Frontend**.
> Read this first. The project follows fixed conventions established by Modules 1 and 3 — match them, don't reinvent them.

---

## 1. Project at a glance

- **Stack:** React 19 + Vite 8 + JavaScript (no TS), Bootstrap 5 + bootstrap-icons, React Router v7, TanStack Query v5, react-hook-form + zod, axios, react-toastify.
- **Backend:** Spring Boot at `http://localhost:5000` ([../BrokerOnBoard/](../BrokerOnBoard/)). Eleven domain modules, JWT auth, MySQL.
- **Frontend dev server:** `npm run dev` (Vite, port 5173). API base via `VITE_API_BASE_URL` env (defaults to '' — set it to `http://localhost:5000` in `.env.local`).
- **Auth:** JWT in `localhost.authToken`, user in `localhost.authUser`. Sent as `Authorization: Bearer <token>` by [src/services/axios.js](src/services/axios.js) request interceptor. 401 ⇒ hard-redirect to `/login`.
- **Roles (frontend):** `APPLICANT`, `AGENT`, `OPS`, `COMPLIANCE`, `ADMIN` — defined in [src/utils/role.js](src/utils/role.js). Backend only enforces `COMPLIANCE` on `/api/compliance/**`; the frontend is responsible for all other role gating via [`<RoleGuard>`](src/components/auth/RoleGuard.jsx).

---

## 2. What is already built (use as reference)

These two modules are the source of truth for patterns. **Do not modify them unless the task explicitly says so. Mirror them when adding new modules.**

### ✅ Module 1 — Auth (DONE)
- Pages: [LoginPage.jsx](src/pages/public/LoginPage.jsx), [RegisterPage.jsx](src/pages/public/RegisterPage.jsx)
- Service: [authApi.js](src/services/authApi.js)
- Context: [AuthContext.jsx](src/context/AuthContext.jsx) — `login()`, `logout()`, `hasRole()`, persisted to localStorage
- Guards: [ProtectedRoute.jsx](src/components/auth/ProtectedRoute.jsx), [RoleGuard.jsx](src/components/auth/RoleGuard.jsx)
- Routes: [authRoutes.jsx](src/routes/authRoutes.jsx)

### ✅ Module 3 — KYC (DONE)
- Applicant pages: [KycInitPage](src/pages/applicant/KycInitPage.jsx), [DocumentUploadPage](src/pages/applicant/DocumentUploadPage.jsx), [VideoIPVPage](src/pages/applicant/VideoIPVPage.jsx), [KycStatusPage](src/pages/applicant/KycStatusPage.jsx)
- Ops pages: [KycQueuePage](src/pages/ops/KycQueuePage.jsx), [DocumentReviewPage](src/pages/ops/DocumentReviewPage.jsx), [AddressCheckPage](src/pages/ops/AddressCheckPage.jsx)
- Compliance page: [KycDecisionPage](src/pages/compliance/KycDecisionPage.jsx)
- Services: [kycApi.js](src/services/kycApi.js), [documentApi.js](src/services/documentApi.js), [addressCheckApi.js](src/services/addressCheckApi.js)
- Hooks: [useKycRecord.js](src/hooks/useKycRecord.js), [useDocuments.js](src/hooks/useDocuments.js), [useAddressChecks.js](src/hooks/useAddressChecks.js)
- Components: [components/broker/](src/components/broker/) (KycModeSelector, DocumentUploadCard, OcrPreviewModal, VideoIPVCapture, ComplianceDecisionForm, etc.)
- Layouts: [ApplicantLayout](src/components/layout/ApplicantLayout.jsx) (with stepper + sidebar), [OpsLayout](src/components/layout/OpsLayout.jsx)
- Routes: [kycRoutes.jsx](src/routes/kycRoutes.jsx)
- Enum utils: [docType.js](src/utils/docType.js), [kycMode.js](src/utils/kycMode.js), [matchResult.js](src/utils/matchResult.js), [verificationStatus.js](src/utils/verificationStatus.js)

When adding a new module, **copy this exact shape**: per-role pages folder → service file per backend module → react-query hook(s) → presentation components under `components/<domain>/` → enum util(s) under `utils/` → a `<module>Routes.jsx` file mounted in [App.jsx](src/App.jsx).

---

## 3. Folder conventions (locked)

```
src/
  App.jsx                     ← Routes tree; HOME_CARDS_BY_ROLE here
  main.jsx                    ← Providers (Router, AuthProvider, QueryClient, ToastContainer)
  context/                    ← React contexts only
  routes/<module>Routes.jsx   ← One per backend module; returns <> ...<Route/>... </>
  pages/<role>/               ← One folder per role: public, applicant, ops, compliance, admin
  components/
    auth/                     ← Guards & role helpers
    layout/                   ← *Layout, *Sidebar, *Header, *Stepper
    common/                   ← Cross-cutting (ThemeToggle, pills, badges)
    broker/                   ← Module-3-specific UI (kept name from earlier scaffold)
    <newdomain>/              ← Add a folder per new module's UI
  services/<domain>Api.js     ← Axios calls; one file per backend module/controller
  hooks/use<Domain>.js        ← React Query wrappers around services
  utils/<enum>.js             ← Frozen enum + Label + BadgeClass + normalize<Name>
  styles/theme.css            ← All custom CSS (the `bo-*` classes)
```

Naming: `Role` enum is **UPPERCASE strings** (`'OPS'`, not `'Ops'`). Always run user-supplied/raw role through `normalizeRole()` from [role.js](src/utils/role.js).

---

## 4. House rules (DO NOT violate)

1. **No new state libraries.** Server state → TanStack Query. Form state → react-hook-form + zod. UI state → component-local `useState`. No Redux, no Zustand, no Context for server data.
2. **No new UI kit.** Bootstrap 5 classes + the custom `bo-*` classes already in [styles/theme.css](src/styles/theme.css). No MUI, no Tailwind, no Chakra. Icons via `bootstrap-icons` (`<i className="bi bi-..." />`).
3. **All HTTP goes through [services/axios.js](src/services/axios.js).** Don't import `axios` directly in components. The interceptor handles JWT + 401.
4. **All backend `@RequestParam` calls send via axios `params`, not body.** Module 3 has many of these (e.g. `initKyc` posts `null` body with `{ params: { kycMode } }`). When in doubt, open the controller in [../BrokerOnBoard/](../BrokerOnBoard/) and check whether the param is `@RequestParam`, `@RequestBody`, or `@PathVariable`.
5. **Toast on every mutation result.** Success → `toast.success`, server error → `toast.error(apiMessage(err))`. The `apiMessage` helper pattern is in [AuthContext.jsx](src/context/AuthContext.jsx).
6. **Always wrap protected routes in `<ProtectedRoute>` then `<RoleGuard roles={[...]}>`.** Never rely on backend to gate UI — most backend endpoints accept any authenticated user.
7. **Frozen enum mirrors per backend enum.** Add `<name>.js` in `utils/`, export `Object.freeze({...})`, plus `Label`, `BadgeClass`, and `normalize<Name>()`. Pattern in [role.js](src/utils/role.js).
8. **No emojis in code/UI** unless the user explicitly asks.
9. **Don't touch [App.jsx](src/App.jsx)'s `TEST_APP_ID` constant** — it's a placeholder for dev hand-testing. Real applicationId comes from URL params.
10. **Keep route paths consistent with the section in §6 below.** The backend phase ↔ frontend route mapping is fixed.

---

## 5. Status of every module

| # | Backend module | Frontend status | Folder/route prefix |
|---|---|---|---|
| 1 | Auth | ✅ Done | `/login`, `/register` |
| 2 | Intake (Prospect + Application) | ❌ TODO | `/onboard/start`, `/ops/applications`, `/admin/applications` |
| 3 | KYC | ✅ Done | `/kyc/:appId/*`, `/ops/kyc/*`, `/compliance/kyc/:appId` |
| 4 | AML | ❌ TODO | `/compliance/aml/*` |
| 5 | Profile (Investor + FATCA + Nominee + Bank) | ❌ TODO | `/onboard/:appId/profile`, `/ops/applications/:appId/profile` |
| 6 | Risk + ProductPermission | ❌ TODO | `/onboard/:appId/risk`, `/ops/applications/:appId/risk` |
| 7 | Legal (Agreements + Consent + E-Sign) | ❌ TODO | `/onboard/:appId/agreements`, `/ops/applications/:appId/agreements` |
| 8 | Approval (+ ReviewTask + SegmentActivation) | ❌ TODO | `/ops/review-tasks`, `/compliance/applications/:appId/approvals` |
| 9 | Depository (CDSL + BackOffice) | ❌ TODO | `/ops/applications/:appId/depository`, `/admin/depository` |
| 10 | Reporting | ❌ TODO | `/admin/reports` |
| 11 | Notifications | ❌ TODO | Bell in header for all logged-in users |

For full backend reference: open the system-architecture plan at `~/.claude/plans/now-read-the-entire-rustling-globe.md` or scan [../BrokerOnBoard/src/main/java/com/broker/onboard/](../BrokerOnBoard/src/main/java/com/broker/onboard/).

---

## 6. Workflow per role — the complete map

The route tree below is the contract. When you build a module, plug pages into the matching slots — don't invent new prefixes.

### 6.1 Public (no JWT)
```
/login                              ✅ Module 1
/register                           ✅ Module 1
/onboard/start                      ❌ Module 2 — POST /api/intake/prospect
/onboard/:applicationId/resume      ❌ Module 2 — token-link landing
```

### 6.2 APPLICANT / AGENT (linear wizard, keyed on `:applicationId`)
Layout: [ApplicantLayout](src/components/layout/ApplicantLayout.jsx) (stepper at top).

```
/kyc/:applicationId/init            ✅ Module 3
/kyc/:applicationId/documents       ✅ Module 3
/kyc/:applicationId/video-ipv       ✅ Module 3
/kyc/:applicationId/status          ✅ Module 3
/onboard/:applicationId/profile     ❌ Module 5 — POST /api/profile/submit
/onboard/:applicationId/risk        ❌ Module 6 — POST /api/v1/applications/{id}/risk-profile
/onboard/:applicationId/agreements  ❌ Module 7 — GET/POST/PUT /api/agreements...
/onboard/:applicationId/submit      ❌ Module 2 — PUT /api/applications/{id}/status (→ SUBMITTED)
/onboard/:applicationId/activated   ❌ Module 9 — GET /api/v1/depository-refs/application/{id}
/onboard/:applicationId/rejected    ❌ Module 2 — read-only summary of remarks
/onboard/:applicationId/info-needed ❌ Modules 4 + 8 — surfaces RequestInfo / Query
```

The stepper in [ApplicantStepper.jsx](src/components/layout/ApplicantStepper.jsx) needs to grow steps for Profile → Risk → Agreements → Submit. Add steps; don't fork the layout.

### 6.3 OPS (operations — maker)
Layout: [OpsLayout](src/components/layout/OpsLayout.jsx).

```
/ops                                ❌ Dashboard — counts by status
/ops/applications                   ❌ Module 2 — GET /api/applications/query, /status/{s}
/ops/applications/:applicationId    ❌ Module 2 — 360° tabs (KYC | Profile | Risk | Agreements | Approvals | Depository)
/ops/kyc/queue                      ✅ Module 3
/ops/kyc/:applicationId/review      ✅ Module 3
/ops/kyc/:applicationId/address     ✅ Module 3
/ops/documents/queue                ❌ Module 3 add-on — GET /api/kyc/documents/status
/ops/applications/:appId/profile    ❌ Module 5 read view + bank-link verify
/ops/applications/:appId/risk       ❌ Module 6 read view
/ops/applications/:appId/agreements ❌ Module 7
/ops/review-tasks                   ❌ Module 8 — my queue
/ops/applications/:appId/approvals  ❌ Module 8 — maker recommendation (Approve / Query)
/ops/applications/:appId/depository ❌ Module 9 — POST/PATCH /api/v1/depository-refs
/ops/applications/:appId/activation ❌ Module 8 — SegmentActivation per product
/ops/applications/:appId/timeline   ❌ Audit-log composite view
/ops/notifications                  ❌ Module 11 — GET /api/notifications/user/{userId}
```

OPS **cannot** decide AML escalations or perform final regulatory approval — those screens live under `/compliance/*`.

### 6.4 COMPLIANCE
```
/compliance                              ❌ Dashboard — AML severity mix, my assignments
/compliance/aml/queue                    ❌ Module 4 — GET /api/aml/escalations
/compliance/aml/:id                      ❌ Module 4 — detail
/compliance/aml/new?appId=…              ❌ Module 4 — POST /api/aml/escalations
/compliance/aml/:id/edit                 ❌ Module 4 — PUT /api/aml/escalations/{id}
/compliance/aml/:id/decision             ❌ Module 4 — POST /api/aml/escalations/{id}/decision/{Clear|Reject|RequestInfo}
/compliance/aml/by-application/:appId    ❌ Module 4 — GET /api/aml/escalations/application/{appId}
/compliance/applications/under-review    ❌ Module 2 — GET /api/applications/status/UNDER_REVIEW
/compliance/applications/:appId          ❌ Same 360° as OPS, with approval authority
/compliance/applications/:appId/approvals ❌ Module 8 — POST /api/applications/{appId}/approvals (Approve | Reject | Query)
/compliance/kyc/:applicationId           ✅ Module 3 — final KYC decision
/compliance/notifications                ❌ Module 11
```

### 6.5 ADMIN (superset of OPS + COMPLIANCE + system mgmt)
```
/admin                              ❌ Top-level dashboard — apps by status, AML severity mix
/admin/users                        ❌ Module 1 — user CRUD (uses /api/auth/register + future endpoints)
/admin/users/:userId/notifications  ❌ Module 11
/admin/applications                 ❌ Module 2 — all apps, all statuses
/admin/applications/:appId          ❌ Same 360° + status override (PUT /api/applications/{appId}/status)
/admin/prospects                    ❌ Module 2 — GET /api/applications/prospect/{prospectId}
/admin/aml                          ❌ Module 4 — full surface
/admin/agreements                   ❌ Module 7 — bulk delete by app/type
/admin/depository                   ❌ Module 9 — full surface incl. DELETE
/admin/audit                        ❌ Module 1 — AuditLog viewer
/admin/reports                      ❌ Module 10 — reporting dashboards
/admin/system                       ❌ Health + Swagger link
```

---

## 7. Recipe — adding a new module (do this every time)

For any module N below, follow these steps **in order**. Use Module 3 as the template.

1. **Read the backend** — open `../BrokerOnBoard/src/main/java/com/broker/onboard/Module_N/` and list every controller method with HTTP verb, path, and whether each parameter is `@RequestParam`, `@RequestBody`, or `@PathVariable`.
2. **Create enum utils** in `src/utils/<enum>.js` (one per backend enum) — `Object.freeze({...})`, `Label`, `BadgeClass`, `normalize<Name>()`.
3. **Create the service** in `src/services/<domain>Api.js`. Import from `./axios`, not `axios`. Mirror Module 3 — for `@RequestParam` calls, send `null` body and use `{ params: {...} }`. Normalize enum-bearing fields on the response (see [kycApi.js](src/services/kycApi.js)).
4. **Create hooks** in `src/hooks/use<Domain>.js`. Wrap each service call in `useQuery` / `useMutation`. Invalidate keys on mutation success. Toast errors.
5. **Create UI components** in `src/components/<domain>/` — `<Domain>Form`, `<Domain>List`, `<Domain>Card`, status pills, etc. Use `bo-*` classes from `styles/theme.css`.
6. **Create pages** in `src/pages/<role>/` — one file per route in §6. Compose from the components above.
7. **Create routes** in `src/routes/<module>Routes.jsx`. Mirror [kycRoutes.jsx](src/routes/kycRoutes.jsx) — wrap branches in `<RoleGuard roles={[...]}>` then a layout. Mount the function in [App.jsx](src/App.jsx) under `<ProtectedRoute>`.
8. **Update [App.jsx](src/App.jsx) HOME_CARDS_BY_ROLE** — add a card linking to the new flow for each role that uses it.
9. **Update [ApplicantStepper.jsx](src/components/layout/ApplicantStepper.jsx)** if the module adds a step to the applicant wizard.
10. **Smoke test in the browser.** `npm run dev`, log in as each role that touches the module, click through every page, watch the Network tab for 401/403/4xx, watch the toaster.

---

## 8. Per-module build briefs

### Module 2 — Intake (Prospect + Application)
- **Public:** `/onboard/start` form (name, email, phone, channel, applicantType) → `POST /api/intake/prospect` → on success, redirect to `/kyc/:applicationId/init`.
- **OPS / ADMIN:** Application list + 360° detail. Endpoints: `GET /api/applications/{id}`, `GET /api/applications/prospect/{prospectId}`, `GET /api/applications/status/{status}`, `GET /api/applications/query`, `PUT /api/applications/{id}/status`.
- **Status enum util:** `applicationStatus.js` — DRAFT, SUBMITTED, UNDER_REVIEW, APPROVED, REJECTED, WITHDRAWN. Apply terminal-status guard: disable edit buttons everywhere when status is APPROVED/REJECTED/WITHDRAWN.
- **Components:** `ApplicationStatusBadge`, `ApplicationCard`, `ApplicationStateTimeline`, `ApplicationFilters`.

### Module 4 — AML
- **COMPLIANCE-only.** Wrap routes in `<RoleGuard roles={['COMPLIANCE','ADMIN']}>`.
- Endpoints: full `/api/aml/escalations` surface (CRUD + `/decision/{Clear|Reject|RequestInfo}` + filters by severity / assignedTo / application).
- **Open-escalation rule:** disable "raise new escalation" button when `GET /api/aml/escalations/application/{appId}` returns one without a decision.
- **Components:** `AmlEscalationCard` (severity chip, assignee, decision pill), `AmlDecisionModal`, `AmlSeverityBadge`, `AmlAssigneePicker`.
- **Enum util:** `amlSeverity.js` (HIGH/MEDIUM/LOW), `amlDecision.js` (Clear/Reject/RequestInfo).

### Module 5 — Profile
- **Single big form** at `/onboard/:appId/profile` split into accordion sections: Investor, FATCA, Nominees (repeater — must sum to 100% — validate with zod's `refine`), BankLink.
- One submit → `POST /api/profile/submit` with the composite payload.
- **Read view** at `/ops/applications/:appId/profile` and inside ADMIN 360°.
- **Components:** `InvestorInfoForm`, `FatcaForm`, `NomineeRepeater`, `BankLinkForm`, `ProfileSummaryCard`.
- **Validation:** `Σ nominee.sharePct === 100`, DOB ≤ today − 18y, IFSC regex.

### Module 6 — Risk
- Questionnaire driven by JSON. Each answer carries points; submit collects answers JSON to `POST /api/v1/applications/{appId}/risk-profile`.
- Display result page with risk class + auto-assigned ProductPermissions (read-only — server-generated).
- Threshold reference: `<40` = CONSERVATIVE, `<70` = MODERATE, `≥70` = AGGRESSIVE.
- **Components:** `RiskQuestionnaire`, `RiskResultCard`, `ProductPermissionList`, `RiskClassBadge`.
- **Enum util:** `riskClass.js`.

### Module 7 — Legal
- **Applicant flow:** list agreements, click each → consent toggle → e-sign. Endpoints: `GET /api/agreements/application/{appId}`, `PUT /api/agreements/{id}/consent`, `PUT /api/agreements/{id}/esign`.
- **OPS/ADMIN:** delete strays via `DELETE /api/agreements/{id}` and bulk `DELETE /api/agreements/application/{appId}/type/{agreementType}`.
- **Components:** `AgreementCard` (type, version, consent + esign chips), `ConsentCheckbox`, `ESignStatusPill`.
- **Enum utils:** `agreementType.js`, `eSignStatus.js` (Pending/Signed/Rejected).

### Module 8 — Approval (+ ReviewTask + SegmentActivation)
- **OPS recommendation page** at `/ops/applications/:appId/approvals` — record `Approve` or `Query`.
- **COMPLIANCE final-approval page** at `/compliance/applications/:appId/approvals` — `Approve | Reject | Query`. On Approve, ApplicationStatus flips to APPROVED server-side.
- **Review-task inbox** at `/ops/review-tasks` filtered by `assignedTo = currentUser.userId`.
- **SegmentActivation list** at `/ops/applications/:appId/activation` — one row per approved product.
- **Components:** `ApprovalDecisionForm`, `ApprovalHistoryTable`, `ReviewTaskCard`, `SegmentActivationList`.
- **Enum util:** `approvalDecision.js` (Approve/Reject/Query), `taskStatus.js`.

### Module 9 — Depository
- **OPS:** `POST /api/v1/depository-refs` then poll `GET /api/v1/depository-refs/application/{appId}` until `status === 'MAPPED'` (DPID + BOID present). Use `useQuery` with `refetchInterval` of 5–10s while pending.
- **Status update:** `PATCH /api/v1/depository-refs/{id}/status`.
- **Applicant activated screen** displays DPID + BOID + segment list once mapped.
- **Components:** `DepositoryRefCard`, `CdslStatusPill`, `BackOfficeExportBadge`.
- **Enum util:** `depositoryStatus.js` (PENDING / MAPPED / FAILED).

### Module 10 — Reporting
- ADMIN only. Pull from whatever endpoints `Module_10` exposes (currently entities only — coordinate with backend before building if no controller exists yet).
- Charts: keep dependency-free (Bootstrap progress bars / simple SVG). **Do not add chart libraries** without checking with the user.

### Module 11 — Notifications
- Bell in [DashboardLayout](src/components/layout/DashboardLayout.jsx) and [OpsLayout](src/components/layout/OpsLayout.jsx) headers (also Applicant if relevant).
- `GET /api/notifications/user/{userId}` — poll every 30s with TanStack Query `refetchInterval`.
- Drawer/dropdown shows unread items grouped by category (KYC / AML / APPROVAL / ACTIVATION).
- **Components:** `NotificationBell`, `NotificationDrawer`, `NotificationItem`, `NotificationCategoryBadge`.
- **Enum util:** `notificationCategory.js`, `notificationStatus.js` (UNREAD/READ).

---

## 9. Status-driven UX invariants (apply everywhere)

These are non-obvious rules from the backend that the UI must enforce:

1. **Terminal application status** (`APPROVED`, `REJECTED`, `WITHDRAWN`) → all edit/submit buttons disabled across every screen for that application. Use a single hook (e.g. `useApplicationStatus(appId)`) and a `<TerminalGuard>` component.
2. **AML open escalation** blocks creating another. Disable the "raise" button when `byApplication` returns one without a decision.
3. **`UNDER_REVIEW` with `Approval.decision = Query` or `AmlEscalation.decision = RequestInfo`** → applicant `/onboard/:appId/info-needed` screen surfaces the remarks and the page that needs re-submission.
4. **Nominee shares must sum to exactly 100** before `POST /api/profile/submit` is enabled.
5. **Risk → Product permissions are server-generated.** Show read-only — no edit affordance.
6. **DepositoryRef is async.** Always render a `PENDING` state with a refresh affordance until `MAPPED` arrives.
7. **`/api/compliance/**` is the only role-enforced backend prefix.** Everywhere else, frontend `<RoleGuard>` is the only gate — get it right.

---

## 10. Things that bite

- **`@RequestParam` confusion.** Many backend endpoints look like POSTs with bodies but actually want query params (e.g. `initKyc` sends `kycMode` as a param, not body). When wiring a new call, **read the controller signature**.
- **Role string casing.** Backend may emit any case. Always pipe through `normalizeRole()` before storing or comparing.
- **`userId` source.** It's in the JWT user object stored under `localStorage.authUser`. Pull it from `useAuth().user.userId` — don't decode the JWT.
- **CORS.** Backend uses per-controller `@CrossOrigin` with mixed origins (`localhost:5173`, `localhost:3000`, `*`). If a new endpoint 404s in browser but works in curl, check CORS on its controller.
- **File uploads** go to `POST /api/kyc/documents/{appId}/upload` as `multipart/form-data`. See [DocumentUploadCard.jsx](src/components/broker/DocumentUploadCard.jsx) and [documentApi.js](src/services/documentApi.js) for the working pattern.
- **`TEST_APP_ID` in [App.jsx](src/App.jsx)** is a dev convenience. Once Module 2 lands, replace HOME_CARDS_BY_ROLE entries with real applicationId from the user's most recent application (fetch via `GET /api/applications/prospect/{prospectId}`).

---

## 11. Verification checklist (run before declaring a module done)

- [ ] `npm run lint` passes
- [ ] `npm run build` succeeds
- [ ] Every new route reachable from the role's home card or sidebar
- [ ] Manually clicked through every screen as **each role that should access it** AND tested that other roles get the 403 page
- [ ] All mutations toast on both success and error
- [ ] Server enum values render via the `Label`/`BadgeClass` util (no raw strings)
- [ ] Network tab: no 401 (auth), no 403 (role), no CORS errors
- [ ] Status-driven UX invariants in §9 still hold for the new flow
- [ ] No new top-level deps added without user approval

---

## 12. When in doubt

- **Pattern question?** Open the Module 3 equivalent file and copy structure.
- **Does this endpoint exist?** Open the matching `Module_N` folder under [../BrokerOnBoard/](../BrokerOnBoard/) and read the controller.
- **Is this a frontend gate or backend gate?** Frontend, unless the path is under `/api/compliance/**`.
- **Reporting data not exposed?** Stop and ask the user before building — backend may need an endpoint first.