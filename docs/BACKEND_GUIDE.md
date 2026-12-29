# Backend Development Guide — `@astrix/backend`

Practical conventions for working in `backend/` (Node.js ESM + Express + TypeScript + Mongoose + Zod + Pino). For security policy details, see [SECURITY.md](./SECURITY.md). For schemas and REST contracts, see [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md) and [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).

---

## 1. Layered Module Pattern

Every domain under `src/modules/<domain>/` follows four clean layers:

```text
src/modules/events/
├── events.routes.ts       # HTTP paths, middleware (auth, RBAC, rate limit, validate)
├── events.validation.ts   # Zod schemas for body, params, query (reusing @astrix/shared)
├── events.controller.ts   # Thin HTTP adapter -> calls service -> sends envelope JSON
├── events.service.ts      # Business logic, DB queries/transactions, audit logs, queue enqueue
└── events.test.ts         # Unit & Supertest integration tests (or under tests/)
```

Cross-cutting locations:

- `src/models/` — Mongoose schema & model definitions (one file per collection).
- `src/services/` — External provider wrappers (Cloudinary, Brevo) behind replaceable interfaces.
- `src/queues/` & `src/workers/` — Background job queue interface, MongoDB implementation, email worker.
- `src/middleware/` — Auth/session, RBAC, CSRF, Zod request validation, rate limiters, 404, `errorHandler`.
- `src/config/` — `env.ts`, `logger.ts`, `database.ts`.

---

## 2. Step-by-Step: Adding a New Backend Module

1. Define shared enums, DTO types, and reusable Zod schemas in `shared/src/` (then rebuild `@astrix/shared`).
2. Add or update Mongoose model(s) + indexes in `backend/src/models/` and update [DATABASE_SCHEMA.md](./DATABASE_SCHEMA.md).
3. Create `validation.ts` using Zod `.strict()` on request bodies/queries so unexpected fields cannot trigger mass assignment.
4. Implement `service.ts` enforcing:
   - Server-side authority (fees, capacities, team bounds, state transitions).
   - Explicit field projection (never return `passwordHash`, raw tokens, or private internal fields).
   - Atomic updates or MongoDB sessions/transactions when mutating multiple documents (e.g., registration + capacity, payment verification + registration status + audit log).
   - Audit logging for sensitive actions.
5. Implement `controller.ts` using the standard response envelope (`{ success: true, data, meta? }`).
6. Register `routes.ts` with appropriate rate limiter, auth, and RBAC middleware; mount it in `src/routes/index.ts`.
7. Update [API_DOCUMENTATION.md](./API_DOCUMENTATION.md).
8. Add unit tests + Supertest integration tests (happy path, `400/422`, `401/403`, `404`, `409`).

---

## 3. ESM & TypeScript Conventions

- `backend/` uses native ESM (`"type": "module"`) with `NodeNext` resolution.
- Always append `.js` to relative imports inside `backend/src/` and `shared/src/`:
  ```ts
  import { AppError } from '../utils/AppError.js';
  ```
- Import workspace contracts via `@astrix/shared` (never relative paths climbing out of `backend/` like `../../../shared/...`).

---

## 4. Error Handling

- Throw `AppError` (from `src/utils/AppError.ts`) with HTTP status code, stable uppercase error code, and safe user-facing message.
- Map known Mongoose errors centrally inside `errorHandler.ts`:
  - Duplicate key (`code === 11000`) → `409 Conflict` (never leak conflicting students' PII).
  - Invalid `ObjectId` (`CastError`) → `400 Bad Request`.
  - Zod parse errors → `400` or `422` with safe field summaries.
- Production responses MUST omit stack traces and raw driver error messages.

---

## 5. Logging (Pino)

- Import the configured logger from `src/config/logger.ts`. **Never use `console.log` in application code.**
- Log structured fields (`{ eventId, registrationCode, status }`), not concatenated strings with user PII.
- Redact secrets automatically (`authorization`, `cookie`, `password`, `passwordHash`, `token`, `apiKey`, `receiptUrl`).
- Do not log raw uploaded buffers, full request bodies on auth/payment endpoints, or signed Cloudinary URLs.

---

## 6. Concurrency & Data Integrity Patterns

- **Duplicate Registrations:** Rely on MongoDB's unique compound multikey index (`{ eventId: 1, memberUsns: 1 }` partial on non-cancelled status) — never rely solely on `findOne()` before `create()`.
- **Event Capacity:** Use conditional atomic updates (`findOneAndUpdate({ _id, confirmedCount: { $lt: maxRegistrations } }, { $inc: { confirmedCount: 1 } })`) or a multi-document transaction on Atlas M0.
- **Payment State Transitions:** Guard transitions with atomic query preconditions (e.g., `findOneAndUpdate({ _id, status: 'PENDING' }, { $set: { status: 'VERIFIED', ... } })`) so two admins clicking Approve/Reject simultaneously cannot double-process or overwrite each other.
- **No Unbounded Queries:** Always enforce default pagination and a hard `limit <= 100` cap on list routes. Use `.lean()` on read-only queries to reduce M0 memory overhead.

---

## 7. File Upload Rules (Phase 5)

- Use `multer.memoryStorage()` with strict `fileSize` limit from `@astrix/shared` — do not write untrusted receipts to local disk.
- Validate in order: extension/MIME allowlist → file size → **actual file magic bytes** (JPEG/PNG/WEBP header inspection, rejecting spoofed `.exe`/`.html`/`.svg`).
- Upload server-side to Cloudinary with `type: 'authenticated'` (private delivery) and generated unique `public_id`.
- Never expose permanent public receipt URLs; generate short-lived signed URLs only on authorized admin endpoints and record `RECEIPT_VIEWED` in `audit_logs`.

---

## 8. Background Work & Graceful Shutdown

- HTTP handlers enqueue email jobs into MongoDB and return promptly (`201` / `202`); never await bulk Brevo calls inside a request handler.
- Workers must support clean shutdown (`SIGTERM` / `SIGINT`): stop claiming new jobs, finish or release in-flight lock, close Mongoose connection, close HTTP server.

---

## 9. Testing Backend Code

- Framework: **Vitest + Supertest**.
- Always instantiate the app via `createApp()` from `src/app.ts` so tests run cleanly without binding a hardcoded port.
- Mock external adapters (Cloudinary, Brevo) strictly behind their service interfaces — never call live cloud APIs from CI or unit tests.
- For database-backed integration tests (Phase 3+), use an isolated local MongoDB or `mongodb-memory-server` (decide in Phase 3 based on CI download speed/caching; document trade-off in `ARCHITECTURE.md`).
- Never test against the production Atlas cluster or real student records.

---

## 10. Common Backend Pitfalls

| Pitfall                                                 | Correct Pattern                                                                  |
| ------------------------------------------------------- | -------------------------------------------------------------------------------- |
| Passing `req.query` / `req.body` straight into Mongoose | Parse via Zod `.strict()` and construct explicit allowlisted DTO                 |
| Trusting client-sent `amount`, `role`, or `status`      | Recompute from DB or enforce state machine server-side                           |
| Sending raw `500` error objects to client               | Let `errorHandler.ts` return standard safe error envelope                        |
| Treating `POST /receipt` upload as paid                 | Uploading sets `PENDING`; only admin verification sets `VERIFIED`                |
| Using unindexed regex scans on large collections        | Use normalized exact/prefix indexed lookups (`usn`, `email`, `registrationCode`) |
