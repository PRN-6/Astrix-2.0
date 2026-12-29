# API Documentation — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Current Status (Phase 0):** Only `GET /api/health` is live. All domain routes listed below represent the **planned REST API contract** for Phases 3–7 and are NOT yet implemented.

## 1. Conventions

- **Base URL (local dev):** `http://localhost:5000/api`
- **Transport:** HTTPS required in production.
- **Auth:** HttpOnly, `Secure` (production), `SameSite` session cookies (`credentials: 'include'`).
- **CSRF Header (planned Phase 3+):** State-changing cookie-authenticated requests will require a validated CSRF token header / Origin check (see `docs/SECURITY.md`).
- **Pagination:** `?page=1&limit=20` (server enforces `1 <= limit <= 100`).
- **IDs:** MongoDB ObjectId strings validated with Zod prior to DB queries.

### Standard Response Envelopes

Success:

```json
{
  "success": true,
  "data": {},
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 42
  }
}
```

Error:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Human-readable safe error description",
    "details": []
  }
}
```

Common Error Codes: `VALIDATION_ERROR`, `NOT_FOUND`, `UNAUTHORIZED`, `FORBIDDEN`, `DUPLICATE_REGISTRATION`, `CAPACITY_EXCEEDED`, `REGISTRATION_CLOSED`, `INVALID_STATE_TRANSITION`, `INVALID_FILE_TYPE`, `FILE_TOO_LARGE`, `RATE_LIMITED`, `INTERNAL_ERROR`.

---

## 2. Live Endpoints (Phase 0)

### `GET /api/health`

Returns honest runtime and dependency readiness status without leaking secrets or connection strings.

- **Auth:** Public
- **Rate Limit:** Baseline API limiter
- **Response `200 OK`:**

```json
{
  "success": true,
  "data": {
    "status": "ok",
    "service": "astrix-2.0-backend",
    "phase": 0,
    "environment": "development",
    "uptimeSeconds": 12,
    "timestamp": "2026-12-29T08:00:00.000Z",
    "database": {
      "configured": false,
      "state": "disconnected"
    },
    "integrations": {
      "cloudinaryConfigured": false,
      "brevoConfigured": false
    }
  }
}
```

---

## 3. Planned Endpoints (Phases 3–7)

### 3.1 Auth (`/api/auth`) — Phase 3

| Method | Path                        | Access                     | Purpose                                     |
| ------ | --------------------------- | -------------------------- | ------------------------------------------- |
| `POST` | `/api/auth/login`           | Public (strict rate limit) | Admin login; sets HttpOnly session cookie   |
| `POST` | `/api/auth/logout`          | Authenticated              | Revokes server-side session & clears cookie |
| `GET`  | `/api/auth/me`              | Authenticated              | Returns current admin profile & role        |
| `POST` | `/api/auth/change-password` | Authenticated              | Updates password & revokes other sessions   |

### 3.2 Public Events (`/api/events`) — Phase 4

| Method | Path                | Access | Purpose                                                                  |
| ------ | ------------------- | ------ | ------------------------------------------------------------------------ |
| `GET`  | `/api/events`       | Public | List `PUBLISHED` events (filter by `category`, search, paginate)         |
| `GET`  | `/api/events/:slug` | Public | Full event details, schedule, rules, team bounds, live seat availability |

### 3.3 Public Registration (`/api/registrations`) — Phase 4

| Method | Path                                          | Access                                          | Purpose                                                                                        |
| ------ | --------------------------------------------- | ----------------------------------------------- | ---------------------------------------------------------------------------------------------- |
| `POST` | `/api/registrations`                          | Public (rate limited)                           | Create individual or team registration; server validates bounds/window/capacity & computes fee |
| `GET`  | `/api/registrations/:registrationCode/status` | Public (signed lookup token or USN+email check) | Check registration & payment status without exposing teammates' PII                            |

### 3.4 Payments & Receipt Uploads (`/api/payments`) — Phase 5

| Method | Path                                           | Access                             | Purpose                                                                                            |
| ------ | ---------------------------------------------- | ---------------------------------- | -------------------------------------------------------------------------------------------------- |
| `GET`  | `/api/payments/:registrationCode/instructions` | Scoped registration lookup         | Return authoritative server-computed fee and official UPI/bank instructions                        |
| `POST` | `/api/payments/:registrationCode/receipt`      | Public (strict rate limit, Multer) | Upload receipt image (MIME + magic byte validation -> Cloudinary authenticated asset -> `PENDING`) |

### 3.5 Email Unsubscribe (`/api/email`) — Phase 6

| Method | Path                     | Access       | Purpose                                                                                              |
| ------ | ------------------------ | ------------ | ---------------------------------------------------------------------------------------------------- |
| `POST` | `/api/email/unsubscribe` | Signed token | One-click opt-out for bulk general announcements (does not suppress critical transactional receipts) |

### 3.6 Admin Dashboard (`/api/admin`) — Phase 7

| Method   | Path                                   | Roles Allowed                                                                 | Purpose                                                                                    |
| -------- | -------------------------------------- | ----------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `GET`    | `/api/admin/overview`                  | `SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER`                                       | Dashboard totals, event-wise counts, payment status breakdown (scoped for `EVENT_MANAGER`) |
| `GET`    | `/api/admin/events`                    | All admin roles                                                               | List all events including `DRAFT` / `ARCHIVED`                                             |
| `POST`   | `/api/admin/events`                    | `SUPER_ADMIN`, `ADMIN`                                                        | Create event                                                                               |
| `PATCH`  | `/api/admin/events/:id`                | `SUPER_ADMIN`, `ADMIN`                                                        | Update event (audited)                                                                     |
| `DELETE` | `/api/admin/events/:id`                | `SUPER_ADMIN`                                                                 | Soft-archive or delete only if zero registrations                                          |
| `GET`    | `/api/admin/registrations`             | All admin roles                                                               | Search/filter by event, category, status, USN, email, college; paginated                   |
| `GET`    | `/api/admin/registrations/:id`         | All admin roles (scoped)                                                      | Full registration & team details                                                           |
| `PATCH`  | `/api/admin/registrations/:id/cancel`  | `SUPER_ADMIN`, `ADMIN`                                                        | Cancel registration & release seat atomically (audited)                                    |
| `GET`    | `/api/admin/payments`                  | All admin roles (scoped)                                                      | Filter `PENDING` / `VERIFIED` / `REJECTED` payments FIFO                                   |
| `GET`    | `/api/admin/payments/:id/receipt-url`  | All admin roles (scoped)                                                      | Generate short-lived signed Cloudinary URL for receipt review (audited `RECEIPT_VIEWED`)   |
| `POST`   | `/api/admin/payments/:id/verify`       | `SUPER_ADMIN`, `ADMIN`                                                        | Transition `PENDING -> VERIFIED`, confirm registration, audit, enqueue email               |
| `POST`   | `/api/admin/payments/:id/reject`       | `SUPER_ADMIN`, `ADMIN`                                                        | Transition `PENDING -> REJECTED` with mandatory reason, audit, enqueue email               |
| `GET`    | `/api/admin/exports/registrations.csv` | `SUPER_ADMIN`, `ADMIN` (scoped export option for `EVENT_MANAGER` if approved) | Stream sanitized CSV export (formula-injection escaped, audited)                           |
| `POST`   | `/api/admin/emails/campaigns`          | `SUPER_ADMIN`, `ADMIN`                                                        | Create & enqueue bulk announcement campaign (`202 Accepted`)                               |
| `GET`    | `/api/admin/emails/campaigns`          | `SUPER_ADMIN`, `ADMIN`                                                        | Track campaign & delivery stats                                                            |
| `GET`    | `/api/admin/emails/jobs`               | `SUPER_ADMIN`, `ADMIN`                                                        | Inspect failed/dead-letter email jobs                                                      |
| `POST`   | `/api/admin/emails/jobs/:id/retry`     | `SUPER_ADMIN`, `ADMIN`                                                        | Manually requeue dead-letter job                                                           |
| `GET`    | `/api/admin/audit-logs`                | `SUPER_ADMIN`, `ADMIN`                                                        | Paginated immutable audit log viewer                                                       |
| `GET`    | `/api/admin/users`                     | `SUPER_ADMIN`                                                                 | Manage admin accounts                                                                      |
| `POST`   | `/api/admin/users`                     | `SUPER_ADMIN`                                                                 | Create admin / assign role & events                                                        |
| `PATCH`  | `/api/admin/users/:id`                 | `SUPER_ADMIN`                                                                 | Update role / deactivate / revoke sessions                                                 |

### 3.7 QR Check-In & Certificates — Planned (Phase 8)

Not implemented in Phase 0. High-level planned endpoints (see [QR_CHECKIN.md](./QR_CHECKIN.md) and [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md)):

| Method | Path                                        | Access                                           | Purpose                                                     |
| ------ | ------------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- |
| `POST` | `/api/admin/checkin/scan`                   | `SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER` (scoped) | Atomic QR token check-in (`200` / `409 ALREADY_CHECKED_IN`) |
| `POST` | `/api/admin/certificates/issue`             | `SUPER_ADMIN`, `ADMIN`                           | Queue batch certificate generation (`202 Accepted`)         |
| `GET`  | `/api/certificates/verify/:certificateCode` | Public (rate limited)                            | Minimal non-PII authenticity check                          |

### 3.7 QR Check-In & Certificates — Planned (Phase 8)

Not implemented in Phase 0. High-level planned endpoints (see [QR_CHECKIN.md](./QR_CHECKIN.md) and [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md)):

| Method | Path                                          | Access                                           | Purpose                                                          |
| ------ | --------------------------------------------- | ------------------------------------------------ | ---------------------------------------------------------------- |
| `POST` | `/api/admin/checkin/scan`                     | `SUPER_ADMIN`, `ADMIN`, `EVENT_MANAGER` (scoped) | Atomic QR token check-in (`200` / `409 ALREADY_CHECKED_IN`)      |
| `POST` | `/api/admin/certificates/issue`               | `SUPER_ADMIN`, `ADMIN`                           | Queue batch certificate generation (`202 Accepted`)              |
| `GET`  | `/api/certificates/verify/:certificateCode`   | Public (rate limited)                            | Minimal non-PII authenticity check                               |
