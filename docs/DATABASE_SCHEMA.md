# Database Schema Design — AJ ASTRIX 2.0 · YUGANTAR 2027

**Database:** MongoDB Atlas (M0 Free Tier initially — 512 MB storage limit, shared replica set supporting multi-document transactions).

> **Status:** Planned specification for Phase 3–7. No Mongoose domain models are registered yet in Phase 0. Update this document whenever schemas or indexes change.

## 1. General Conventions

- All collections use `timestamps: true` (`createdAt`, `updatedAt` in UTC).
- Store normalized keys:
  - `email`: `trim().toLowerCase()`
  - `usn`: `trim().toUpperCase()`
  - `slug`: lowercase kebab-case
- **Never store binary files or base64 receipt images in MongoDB.** Store only Cloudinary asset metadata.
- Store monetary amounts as **integer minor units (paise)** or clearly named integer INR values (`feeAmountInr` as non-negative integer) — **recommended: integer paise (`amountPaise`)** if sub-rupee precision or gateways may ever be needed, or integer INR if fest fees are always whole rupees. Document choice clearly in Phase 3 (`amountInr` integer with `currency: 'INR'` is simpler and readable for manual UPI verification; convert to paise only at a future gateway boundary).
- Use `mongoose.Schema.Types.ObjectId` references across collections; avoid unbounded embedded arrays.

## 2. Collections & Schemas

### 2.1 `admins`

Administrative accounts with role-based access control.

| Field                             | Type       | Constraints / Notes                                                                   |
| --------------------------------- | ---------- | ------------------------------------------------------------------------------------- |
| `_id`                             | ObjectId   | PK                                                                                    |
| `name`                            | String     | Required, trimmed                                                                     |
| `email`                           | String     | Required, lowercase, **unique**                                                       |
| `passwordHash`                    | String     | Required, `select: false` (Argon2id or scrypt hash)                                   |
| `role`                            | Enum       | `SUPER_ADMIN` \| `ADMIN` \| `EVENT_MANAGER`                                           |
| `assignedEventIds`                | ObjectId[] | Ref `events` (scopes `EVENT_MANAGER` access)                                          |
| `isActive`                        | Boolean    | Default `true`                                                                        |
| `lastLoginAt`                     | Date       | Optional                                                                              |
| `tokenVersion` / `sessionVersion` | Number     | Default `1` (increment to invalidate active sessions on role change / password reset) |
| `createdAt`, `updatedAt`          | Date       | Automatic                                                                             |

Indexes:

- `{ email: 1 }` unique
- `{ role: 1, isActive: 1 }`

### 2.2 `sessions`

Server-side opaque session records for HttpOnly cookie authentication (supports instant revocation and logout).

| Field                    | Type     | Constraints / Notes                                                      |
| ------------------------ | -------- | ------------------------------------------------------------------------ |
| `_id`                    | ObjectId | PK                                                                       |
| `tokenHash`              | String   | SHA-256 hash of opaque session token (never store raw token), **unique** |
| `adminId`                | ObjectId | Ref `admins`, required                                                   |
| `userAgent`              | String   | Optional, truncated                                                      |
| `ipAddress`              | String   | Optional (or hashed/masked per privacy policy)                           |
| `expiresAt`              | Date     | Required                                                                 |
| `revokedAt`              | Date     | Optional                                                                 |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                |

Indexes:

- `{ tokenHash: 1 }` unique
- `{ expiresAt: 1 }` TTL (`expireAfterSeconds: 0`)
- `{ adminId: 1, revokedAt: 1 }`

### 2.3 `students`

Canonical student/participant directory keyed by USN (normalized uppercase). A single student can register for multiple events across ASTRA and TATVA.

| Field                       | Type     | Constraints / Notes                                                                             |
| --------------------------- | -------- | ----------------------------------------------------------------------------------------------- |
| `_id`                       | ObjectId | PK                                                                                              |
| `usn`                       | String   | Required, uppercase, **unique**                                                                 |
| `fullName`                  | String   | Required, trimmed                                                                               |
| `email`                     | String   | Required, lowercase                                                                             |
| `phone`                     | String   | Required, normalized digits / E.164                                                             |
| `collegeName`               | String   | Required (default AJ Institute of Engineering and Technology where applicable, still validated) |
| `department`                | String   | Required                                                                                        |
| `semester`                  | Number   | Optional (1–8)                                                                                  |
| `emailAnnouncementsConsent` | Boolean  | Default `false` (explicit opt-in for bulk promotional/general announcements)                    |
| `unsubscribedAt`            | Date     | Optional (honored by bulk announcement sender)                                                  |
| `unsubscribeTokenHash`      | String   | Optional (for signed one-click unsubscribe links)                                               |
| `createdAt`, `updatedAt`    | Date     | Automatic                                                                                       |

Indexes:

- `{ usn: 1 }` unique
- `{ email: 1 }`
- `{ collegeName: 1, department: 1 }`

> **Design Note:** Consider whether an external student from another college uses a non-VTU USN or roll number. Keep USN validation flexible enough (uppercase alphanumeric + hyphens, bounded length 5–25) while documenting college-specific formatting hints.

### 2.4 `events`

Backend-managed event catalog across `ASTRA` (Management) and `TATVA` (Technical).

| Field                    | Type     | Constraints / Notes                                                                                     |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------- |
| `_id`                    | ObjectId | PK                                                                                                      |
| `slug`                   | String   | Required, lowercase kebab-case, **unique**                                                              |
| `name`                   | String   | Required                                                                                                |
| `shortDescription`       | String   | Required                                                                                                |
| `description`            | String   | Required (sanitized markdown/plain text)                                                                |
| `category`               | Enum     | `ASTRA` \| `TATVA`                                                                                      |
| `rules`                  | String[] | Ordered list of rules                                                                                   |
| `eligibility`            | String   | Required                                                                                                |
| `participationType`      | Enum     | `INDIVIDUAL` \| `TEAM`                                                                                  |
| `teamSize`               | Object   | `{ min: Number, max: Number }` (`1..1` for `INDIVIDUAL`; `min >= 2, max >= min` for `TEAM`)             |
| `fee`                    | Object   | `{ amountInr: Number (>= 0), currency: 'INR', perTeam: Boolean }`                                       |
| `schedule`               | Object   | `{ startsAt: Date, endsAt: Date, registrationOpensAt: Date, registrationClosesAt: Date }`               |
| `venue`                  | String   | Required                                                                                                |
| `maxRegistrations`       | Number   | Required (`> 0`, counts individual entries or teams depending on `participationType`)                   |
| `confirmedCount`         | Number   | Default `0` (maintained atomically alongside registration state transitions, periodically reconcilable) |
| `bannerImage`            | Object   | Optional `{ publicId: String, url: String }` (public event imagery, separate from private receipts)     |
| `coordinators`           | Array    | `[{ name: String, role: String, contactEmail?: String, contactPhone?: String }]`                        |
| `status`                 | Enum     | `DRAFT` \| `PUBLISHED` \| `REGISTRATION_CLOSED` \| `ARCHIVED`                                           |
| `isFeatured`             | Boolean  | Default `false`                                                                                         |
| `displayOrder`           | Number   | Default `0`                                                                                             |
| `createdBy`              | ObjectId | Ref `admins`                                                                                            |
| `updatedBy`              | ObjectId | Ref `admins`                                                                                            |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                                               |

Indexes:

- `{ slug: 1 }` unique
- `{ category: 1, status: 1, displayOrder: 1 }`
- `{ status: 1, 'schedule.registrationClosesAt': 1 }`

### 2.5 `registrations`

Represents one registration slot for an event (either an individual student or a team). Embedding the bounded team member snapshots (max team size defined per event, typically 2–6) inside `registrations` avoids extra joins and captures historical registration info cleanly, while keeping a separate `registration_participants` projection OR indexed `memberUsns` array for fast USN duplicate prevention!

| Field                    | Type     | Constraints / Notes                                                                                                                                                 |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | ObjectId | PK                                                                                                                                                                  |
| `registrationCode`       | String   | Human-readable unique code e.g. `YUG-27-ASTRA-0001`, **unique**                                                                                                     |
| `eventId`                | ObjectId | Ref `events`, required                                                                                                                                              |
| `participationType`      | Enum     | `INDIVIDUAL` \| `TEAM` (copied from event at registration time)                                                                                                     |
| `teamName`               | String   | Required when `TEAM`, trimmed                                                                                                                                       |
| `leaderStudentId`        | ObjectId | Ref `students`, required                                                                                                                                            |
| `members`                | Array    | Bounded (`1..event.teamSize.max`): `[{ studentId: ObjectId, usn: String, fullName: String, email: String, phone: String, collegeName: String, isLeader: Boolean }]` |
| `memberUsns`             | String[] | Normalized uppercase USNs of **all** members (leader + teammates), derived server-side                                                                              |
| `calculatedFeeInr`       | Number   | Server-computed from `event.fee` at registration time — never client-supplied                                                                                       |
| `status`                 | Enum     | `PENDING_PAYMENT` \| `PENDING_VERIFICATION` \| `CONFIRMED` \| `CANCELLED` \| `WAITLISTED`                                                                           |
| `paymentId`              | ObjectId | Ref `payments`, optional (set once payment record created)                                                                                                          |
| `notes`                  | String   | Optional participant/admin note                                                                                                                                     |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                                                                                                           |

**Critical Duplicate Prevention Indexes:**

- `{ registrationCode: 1 }` unique
- `{ eventId: 1, memberUsns: 1 }` **unique** with `partialFilterExpression: { status: { $ne: 'CANCELLED' } }`
  - In MongoDB, a unique multikey index on `(eventId, memberUsns)` prevents the **same USN** from registering twice for the same event — even across two different teams or concurrent HTTP requests!
- `{ leaderStudentId: 1, createdAt: -1 }`
- `{ eventId: 1, status: 1, createdAt: -1 }`
- `{ 'members.usn': 1 }` (for fast admin USN search)

> **Trade-off Note:** Confirm in Phase 3 testing that MongoDB Atlas handles the partial unique multikey index (`eventId` + `memberUsns` excluding `CANCELLED`) as expected on team re-registration after cancellation, and handle duplicate key error `11000` by returning HTTP `409 Conflict` with a clear message identifying the conflicting rule (without leaking other students' private details).

### 2.6 `payments`

Tracks payment lifecycle separately from registration so rejected receipts can be resubmitted cleanly with full audit history (one active payment or multiple attempts).

| Field                    | Type     | Constraints / Notes                                                                                                                                         |
| ------------------------ | -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | ObjectId | PK                                                                                                                                                          |
| `registrationId`         | ObjectId | Ref `registrations`, required                                                                                                                               |
| `eventId`                | ObjectId | Ref `events`, required (denormalized for fast event-wise analytics)                                                                                         |
| `studentId`              | ObjectId | Ref `students`, required (leader/payer)                                                                                                                     |
| `attemptNumber`          | Number   | Required, starts at `1`                                                                                                                                     |
| `amountInr`              | Number   | Server-computed integer, required                                                                                                                           |
| `currency`               | String   | Default `'INR'`                                                                                                                                             |
| `method`                 | Enum     | `MANUAL_UPI` \| `MANUAL_BANK_TRANSFER` \| `WAIVED` (extensible for future gateway)                                                                          |
| `transactionReference`   | String   | Optional UTR/UPI reference entered by student (trimmed, indexed)                                                                                            |
| `receipt`                | Object   | `{ publicId: String, resourceType: 'image', deliveryType: 'authenticated', format: String, bytes: Number, uploadedAt: Date }` — **NO permanent public URL** |
| `status`                 | Enum     | `PENDING` \| `VERIFIED` \| `REJECTED`                                                                                                                       |
| `verifiedBy`             | ObjectId | Ref `admins`, optional                                                                                                                                      |
| `verifiedAt`             | Date     | Optional                                                                                                                                                    |
| `rejectionReason`        | String   | Required when `status === 'REJECTED'`                                                                                                                       |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                                                                                                   |

Indexes:

- `{ registrationId: 1, attemptNumber: -1 }` unique
- `{ status: 1, createdAt: 1 }` (FIFO review queue for admins)
- `{ eventId: 1, status: 1 }` (analytics aggregations)
- `{ transactionReference: 1 }` sparse (helps admins spot reused UTR numbers!)

### 2.7 `email_jobs`

MongoDB-backed durable email job queue (see `docs/EMAIL_SYSTEM.md` for worker protocol).

| Field                    | Type     | Constraints / Notes                                                                                                                                              |
| ------------------------ | -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`                    | ObjectId | PK                                                                                                                                                               |
| `idempotencyKey`         | String   | Required, **unique** (duplicate-send protection)                                                                                                                 |
| `lane`                   | Enum     | `TRANSACTIONAL` \| `ANNOUNCEMENT`                                                                                                                                |
| `templateKey`            | Enum     | `REGISTRATION_RECEIVED` \| `PAYMENT_RECEIPT_RECEIVED` \| `PAYMENT_VERIFIED` \| `PAYMENT_REJECTED` \| `EVENT_REMINDER` \| `TEAM_UPDATE` \| `GENERAL_ANNOUNCEMENT` |
| `recipient`              | Object   | `{ email: String, name: String, studentId?: ObjectId }`                                                                                                          |
| `payload`                | Mixed    | Template variables (validated; never embed secrets or raw receipt links)                                                                                         |
| `status`                 | Enum     | `QUEUED` \| `PROCESSING` \| `SENT` \| `FAILED` \| `DEAD_LETTER` \| `SKIPPED_UNSUBSCRIBED`                                                                        |
| `attempts`               | Number   | Default `0`                                                                                                                                                      |
| `maxAttempts`            | Number   | Default `5` (transactional) / `3` (announcements)                                                                                                                |
| `nextRunAt`              | Date     | Required, indexed for polling                                                                                                                                    |
| `lockedAt`               | Date     | Optional (stale-lock recovery)                                                                                                                                   |
| `lockedBy`               | String   | Optional worker instance ID                                                                                                                                      |
| `providerMessageId`      | String   | Returned by Brevo on success                                                                                                                                     |
| `lastError`              | String   | Truncated, secret-free error summary                                                                                                                             |
| `sentAt`                 | Date     | Optional                                                                                                                                                         |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                                                                                                        |

Indexes:

- `{ idempotencyKey: 1 }` unique
- `{ status: 1, lane: 1, nextRunAt: 1 }`
- `{ status: 1, lockedAt: 1 }` (reclaim crashed workers)

### 2.8 `email_campaigns` (Bulk Announcements Metadata)

Tracks admin-initiated bulk announcements separately from individual recipient jobs so progress and consent scope are auditable.

| Field                    | Type     | Constraints / Notes                                                                                                |
| ------------------------ | -------- | ------------------------------------------------------------------------------------------------------------------ |
| `_id`                    | ObjectId | PK                                                                                                                 |
| `title`                  | String   | Required                                                                                                           |
| `subject`                | String   | Required                                                                                                           |
| `bodyMarkdown`           | String   | Required                                                                                                           |
| `audienceFilter`         | Object   | `{ eventIds?: ObjectId[], category?: 'ASTRA'\|'TATVA', registrationStatuses?: String[], requireConsent: Boolean }` |
| `createdBy`              | ObjectId | Ref `admins`, required                                                                                             |
| `totalQueued`            | Number   | Default `0`                                                                                                        |
| `sentCount`              | Number   | Default `0`                                                                                                        |
| `failedCount`            | Number   | Default `0`                                                                                                        |
| `status`                 | Enum     | `DRAFT` \| `QUEUING` \| `IN_PROGRESS` \| `COMPLETED` \| `CANCELLED`                                                |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                                                          |

### 2.9 `audit_logs`

Immutable append-only log of sensitive actions. Application code must never expose update/delete endpoints for this collection.

| Field        | Type     | Constraints / Notes                                                                                                                                       |
| ------------ | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `_id`        | ObjectId | PK                                                                                                                                                        |
| `actorId`    | ObjectId | Ref `admins` (nullable for system jobs)                                                                                                                   |
| `actorRole`  | String   | Snapshot at time of action                                                                                                                                |
| `action`     | String   | e.g. `PAYMENT_VERIFIED`, `PAYMENT_REJECTED`, `RECEIPT_VIEWED`, `EVENT_UPDATED`, `ADMIN_ROLE_CHANGED`, `BULK_EMAIL_QUEUED`, `CSV_EXPORTED`, `LOGIN_FAILED` |
| `targetType` | String   | `PAYMENT` \| `REGISTRATION` \| `EVENT` \| `ADMIN` \| `EMAIL_CAMPAIGN` \| `RECEIPT`                                                                        |
| `targetId`   | String   | Stringified ID                                                                                                                                            |
| `metadata`   | Mixed    | Before/after diff of non-sensitive fields, reason, IP hash                                                                                                |
| `createdAt`  | Date     | Immutable timestamp                                                                                                                                       |

Indexes:

- `{ createdAt: -1 }`
- `{ actorId: 1, createdAt: -1 }`
- `{ targetType: 1, targetId: 1, createdAt: -1 }`
- `{ action: 1, createdAt: -1 }`

## 3. Planned Phase 8 Collections (Summary)

Two additional collections are planned for **Phase 8** (not implemented yet):

- **`checkin_tickets`** — Opaque SHA-256-hashed QR passes (`tokenHash` unique), `status` (`ACTIVE | CHECKED_IN | REVOKED`), atomic gate claim metadata. Full draft schema in [QR_CHECKIN.md](./QR_CHECKIN.md).
- **`certificates`** — Immutable recipient snapshot, `certificateCode` (unique), award `type`, status, optional PDF metadata, and revocation metadata. Full draft schema in [CERTIFICATE_SYSTEM.md](./CERTIFICATE_SYSTEM.md).

## 4. MongoDB Atlas M0 Sizing Notes

M0 provides **512 MB storage**, **500 max connections**, and **shared CPU/RAM**.
Estimated fest footprint (e.g., 2,000 registrations, 2,500 students, 2,500 payments, 15,000 email jobs, 10,000 audit logs): **~15–40 MB total** including indexes — well within M0 limits as long as:

1. Receipt images remain in Cloudinary (not MongoDB).
2. Mongoose `maxPoolSize` is kept modest (e.g., `10`).
3. Sent `email_jobs` payloads are compact and old transient logs are archived post-fest (keep financial & audit records).
4. Admin queries use pagination and indexed filters instead of collection scans.
