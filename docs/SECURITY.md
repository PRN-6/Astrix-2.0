# Security Architecture — AJ ASTRIX 2.0 · YUGANTAR 2027

Security is a first-class requirement. Every control below is either active in Phase 0 or scheduled with an explicit enforcement gate before production launch.

## 1. Threat Model & Trust Boundaries

| Threat                                                               | Impact                                  | Primary Controls                                                                                                       | Phase       |
| -------------------------------------------------------------------- | --------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- | ----------- |
| Forged payment amount / client-side `VERIFIED` status                | Financial loss, unauthorized fest entry | Server recomputes fees from MongoDB; strict Zod `.strict()` DTOs; receipt upload sets `PENDING` only                   | Phase 4–5   |
| Unauthorized receipt access (leaked screenshots/UPI PII)             | Student privacy breach                  | Cloudinary `authenticated` / private assets; short-lived signed URLs for authorized admins; `RECEIPT_VIEWED` audit log | Phase 5, 7  |
| Malicious file upload (polyglot, oversized, disguised script)        | Server DoS, XSS, storage abuse          | Multer size limit, extension/MIME allowlist, **magic-byte inspection**, memory buffer, zero execution                  | Phase 5     |
| Credential stuffing / brute-force on admin login                     | Admin takeover                          | Argon2id/scrypt hashing, strict per-IP + per-account rate limits, login failure auditing                               | Phase 3     |
| Session theft via XSS                                                | Admin takeover                          | `HttpOnly`, `Secure`, `SameSite` opaque cookies stored hashed (SHA-256) in MongoDB; Helmet CSP                         | Phase 3     |
| CSRF on cookie-authenticated endpoints                               | Unintended admin approvals/deletes      | SameSite policy + explicit CSRF token validation / `Origin` & `Referer` verification                                   | Phase 3     |
| Privilege escalation / IDOR (`EVENT_MANAGER` verifying other events) | Unauthorized approvals/exports          | Central RBAC middleware + per-event ownership scoping in backend services                                              | Phase 3, 7  |
| Duplicate registrations / race conditions                            | Double seats, broken analytics          | Compound partial unique multikey index `(eventId, memberUsns)` + transactions                                          | Phase 4     |
| Mass assignment (`{ role: 'SUPER_ADMIN' }`)                          | Full compromise                         | Explicit field allowlists and Zod `.strict()` schemas; never pass `req.body` to Mongoose                               | Phase 3+    |
| CSV formula injection on export                                      | Admin workstation compromise            | Prefix cells starting with `=`, `+`, `-`, `@`, `\t`, `\r` with `'` before CSV serialization                            | Phase 7     |
| Secret leakage in logs / git / frontend bundle                       | Full cloud/account compromise           | `.gitignore`, `.env.example`, Pino secret redaction, Zod env loader, no secrets in `VITE_*`                            | **Phase 0** |

## 2. Active Phase 0 Controls

- **Helmet Security Headers:** Enabled globally in `backend/src/app.ts` (`helmet()`). In production, tune CSP directives for the frontend origin and Cloudinary assets cleanly.
- **Strict CORS Allowlist:** Only origins listed in `FRONTEND_URL` (comma-separated support for preview/production if explicitly added) are permitted with `credentials: true`. Wildcard `*` is forbidden with credentials.
- **Baseline Rate Limiting:** `express-rate-limit` configured globally in `backend/src/middleware/rateLimiter.ts` with standard `RateLimit-*` headers.
- **Bounded JSON Parsing:** `express.json({ limit: '1mb' })` prevents oversized body DoS.
- **Secret Redaction in Logging:** Pino redacts `authorization`, `cookie`, `set-cookie`, `password`, `passwordHash`, `sessionSecret`, `cookieSecret`, `apiKey`, `apiSecret`, `MONGODB_URI`, `BREVO_API_KEY`, and `CLOUDINARY_API_SECRET`.
- **Safe Error Handling:** Production error responses omit stack traces and internal Mongoose/driver diagnostics.
- **Frontend Environment Guard:** `frontend/src/utils/env.ts` accepts only `VITE_API_URL` and validates it as a URL with Zod.

## 3. Authentication & Session Design (Phase 3)

- **Password Hashing Trade-off (ADR-006):**
  - **Preferred:** `argon2` (`argon2id`, tuned memory/iterations).
  - **Zero-native-dependency fallback:** Node.js built-in `crypto.scrypt` with unique 16-byte random salt, `N=16384` (or higher benchmarked), `r=8`, `p=1`, constant-time `crypto.timingSafeEqual`.
  - Verify compatibility on the chosen Node 26 hosting platform before Phase 3 commit.
- **Sessions:** Generate 32 cryptographically random bytes (`crypto.randomBytes(32).toString('base64url')`). Send raw token only in the `HttpOnly` cookie; store only its SHA-256 hash in the `sessions` collection with TTL expiry.
- **Cookie Flags:**
  - `httpOnly: true`
  - `secure: true` in production (`NODE_ENV === 'production'`)
  - `sameSite: 'lax'` when frontend & API share a site (e.g., `app.example.com` + `api.example.com`); if deployed on **different** registrable domains (e.g., `vercel.app` + `onrender.com`), cross-site cookies require `sameSite: 'none'; secure: true` **plus** mandatory CSRF token header protection and strict `Origin` checks. **Recommendation:** Put frontend and API under the same custom domain (e.g. `yugantar.ajiet.edu.in` and `api.yugantar.ajiet.edu.in`) so `sameSite: 'lax'` works reliably across browsers with third-party cookie restrictions.
- **CSRF Protection:** Synchronizer token pattern (or signed double-submit cookie) + strict `Origin`/`Referer` check on all `POST`, `PUT`, `PATCH`, `DELETE` requests using cookies.

## 4. Role-Based Access Control (RBAC)

| Capability                    | `SUPER_ADMIN` | `ADMIN` |       `EVENT_MANAGER`        |
| ----------------------------- | :-----------: | :-----: | :--------------------------: |
| View overview & registrations |      All      |   All   |     Assigned events only     |
| Manage events (create/update) |      Yes      |   Yes   |   No (read assigned only)    |
| Archive/delete unused event   |      Yes      |   No    |              No              |
| View signed receipt URL       |      Yes      |   Yes   | Assigned events (read-only)  |
| Verify / reject payment       |      Yes      |   Yes   |              No              |
| Export registrations CSV      |      Yes      |   Yes   | Assigned events (if enabled) |
| Send bulk email campaigns     |      Yes      |   Yes   |              No              |
| View audit logs               |      Yes      |   Yes   |              No              |
| Manage admin accounts & roles |      Yes      |   No    |              No              |

## 5. File Upload & Receipt Security (Phase 5)

1. Accept only `image/jpeg`, `image/png`, `image/webp` (strict allowlist defined in `@astrix/shared`).
2. Max file size: **5 MB** (`UPLOAD_LIMITS.RECEIPT_MAX_BYTES` in `@astrix/shared`).
3. Verify **magic bytes** of the buffer (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`) — never trust `Content-Type` header or filename extension alone.
4. Generate UUID/random Cloudinary `publicId` under a dedicated folder (`astrix-2.0/receipts/<env>/...`) — never use user filenames.
5. Upload with `type: 'authenticated'` (or `private`) so direct unsigned guessing is impossible.
6. Generate admin review URLs server-side with short expiry (e.g. 5 minutes) and log `RECEIPT_VIEWED` in `audit_logs`.
7. Delete orphaned/rejected uploads only per retention policy (keep disputed payment evidence until after the fest reconciliation window closes).

## 6. Secret Management & Key Rotation

- Rotate `SESSION_SECRET`, `COOKIE_SECRET`, `CLOUDINARY_API_SECRET`, `BREVO_API_KEY`, and MongoDB credentials immediately if accidentally exposed or after major team offboarding.
- Separate credentials strictly between `development`, `staging`, and `production`.
- Never share production credentials in chat, screenshots, issues, or test fixtures.
