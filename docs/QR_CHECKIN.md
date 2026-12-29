# QR Check-In System Design — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Status:** **PLANNED (Phase 8)** — Not implemented yet. No QR libraries, ticket tokens, check-in models, or scanner routes exist in Phase 0.

This document defines the planned on-day event check-in architecture to validate confirmed participants quickly at venue gates while preventing ticket sharing and duplicate check-ins.

---

## 1. Goals & Constraints

- Fast gate check-in on ordinary Android/iOS phones over uneven college Wi-Fi / mobile data.
- **Zero raw PII inside QR codes** (no student names, emails, phone numbers, or receipt URLs embedded in the QR image).
- **Duplicate check-in prevention** enforced atomically in MongoDB, not only in the scanner UI.
- Role-scoped gate access (`EVENT_MANAGER` can check in participants **only** for their assigned events).
- Clear fallback when a participant's phone battery dies (manual lookup by `registrationCode` or `USN`).

---

## 2. Planned QR Token Design

Each confirmed registration (`status === 'CONFIRMED'`) — and optionally each member inside a team if per-member check-in is desired — receives an opaque, unguessable check-in pass:

- **Token Format:** Random 256-bit opaque token (or HMAC-SHA256 signed compact payload containing `{ v, ticketId, eventId }`).
- **Database Storage:** Store **only the SHA-256 hash** (`tokenHash`) in a planned `checkin_tickets` collection (never store raw tokens in plaintext logs).
- **Lifecycle:**
  - Issued **only** after payment transitions to `VERIFIED` (registration `CONFIRMED`).
  - Delivered inside the `PAYMENT_VERIFIED` confirmation email (Phase 6/8 integration) and accessible from the authenticated/verified registration status lookup.
  - Revoked immediately if a registration is later `CANCELLED`.

> **Design Decision Needed (Before Phase 8):** Decide whether team events issue **one QR per team** (leader checks in the whole team together, noting present members) or **one QR per team member** (supports staggered arrivals). Recommended: per-member passes linked to a shared `registrationId` for accurate individual attendance and certificate eligibility!

---

## 3. Planned Collections (Draft for Phase 8)

### `checkin_tickets`

| Field                    | Type     | Constraints / Notes                               |
| ------------------------ | -------- | ------------------------------------------------- |
| `_id`                    | ObjectId | PK                                                |
| `registrationId`         | ObjectId | Ref `registrations`, required                     |
| `eventId`                | ObjectId | Ref `events`, required                            |
| `studentId`              | ObjectId | Ref `students`, required (or leader if team pass) |
| `usn`                    | String   | Normalized uppercase snapshot                     |
| `tokenHash`              | String   | SHA-256 of QR token, **unique**                   |
| `status`                 | Enum     | `ACTIVE` \| `CHECKED_IN` \| `REVOKED`             |
| `checkedInAt`            | Date     | Optional                                          |
| `checkedInBy`            | ObjectId | Ref `admins`, optional                            |
| `gateLabel`              | String   | Optional (e.g. `Seminar Hall A - Desk 1`)         |
| `createdAt`, `updatedAt` | Date     | Automatic                                         |

Indexes:

- `{ tokenHash: 1 }` unique
- `{ registrationId: 1, studentId: 1 }` unique
- `{ eventId: 1, status: 1 }`

---

## 4. Planned Scanning & Duplicate-Prevention Workflow

```mermaid
sequenceDiagram
    participant Gate as Admin / Volunteer Scanner UI
    participant API as Express API
    participant DB as MongoDB

    Gate->>API: POST /api/admin/checkin/scan { token, gateLabel }
    API->>API: Auth + RBAC + event scope check
    API->>API: SHA-256 hash token
    API->>DB: Atomic findOneAndUpdate({ tokenHash, status: 'ACTIVE', eventId ∈ allowed }, { status: 'CHECKED_IN', checkedInAt, checkedInBy })
    alt First valid scan
        DB-->>API: Updated ticket document
        API->>DB: Insert AuditLog (TICKET_CHECKED_IN)
        API-->>Gate: 200 OK (Green: Name, USN, Event, Team)
    else Already checked in
        API->>DB: Find existing ticket (read-only)
        API-->>Gate: 409 ALREADY_CHECKED_IN (Amber: checkedInAt + gateLabel)
    else Revoked / wrong event / invalid token
        API-->>Gate: 403 / 404 (Red: clear operator message)
    end
```

### Duplicate Prevention Guarantees

1. **Atomic Single-Write Claim:** Two volunteers scanning the same screenshot simultaneously hit `{ tokenHash, status: 'ACTIVE' }` — MongoDB guarantees exactly one wins (`200 OK`) and the other receives `409 ALREADY_CHECKED_IN` with the timestamp and desk of the first check-in.
2. **Idempotent Client Retries:** Disable submit button while request is in flight and surface clear color + icon + text cues (never color alone).
3. **Offline / Poor Signal Guidance:** Do **not** blindly mark tickets valid offline without syncing (risks duplicate entry). Display a clear retry state and allow a paper backup roster exported shortly before doors open for emergency recovery.

---

## 5. Planned Security Controls

- Scanner route requires authenticated admin session + `EVENT_MANAGER` (assigned event only), `ADMIN`, or `SUPER_ADMIN`.
- Rate limit scan endpoint generously enough for burst queues (e.g., 120 scans/min per desk) while blocking brute-force token guessing.
- Never allow public unauthenticated users to enumerate `tokenHash` or check-in statuses.
- Keep camera scanning library lazy-loaded inside `/admin/checkin` so public visitors never download scanner bundles.
- Support manual USN / `registrationCode` search with explicit check-in confirmation logged as `MANUAL_CHECKIN` in `audit_logs`.
