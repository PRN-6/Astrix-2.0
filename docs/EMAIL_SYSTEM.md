# Email System Design — AJ ASTRIX 2.0 · YUGANTAR 2027

**Provider:** Brevo API (transactional email service).  
**Status:** Architecture specified in Phase 0; implemented in Phase 6. No emails are sent in Phase 0.

## 1. Design Principles

1. **Non-blocking API:** Registration and payment endpoints MUST enqueue jobs and return immediately. Never await Brevo HTTP calls during bulk operations.
2. **Two Separate Lanes:**
   - `TRANSACTIONAL`: critical workflow emails (registration received, receipt received, verified, rejected, team updates, urgent event logistics). Higher priority; always sent regardless of marketing consent.
   - `ANNOUNCEMENT`: bulk promotional or general fest updates. Strictly rate-limited, lower priority, MUST respect `emailAnnouncementsConsent` and `unsubscribedAt`.
3. **Replaceable Queue Abstraction:** Define a narrow `EmailQueue` interface under `backend/src/queues/` so the initial MongoDB-backed implementation can be swapped for Redis/BullMQ without modifying domain services.
4. **Duplicate-Send Protection:** Every job requires a deterministic unique `idempotencyKey` (e.g., `payment-verified:<paymentId>` or `campaign:<campaignId>:<studentId>`). Enqueuing the same key twice safely no-ops instead of emailing students repeatedly.

## 2. MongoDB-Backed Job Queue & Worker Flow

```text
Domain Service -> emailQueue.enqueue({ idempotencyKey, lane, templateKey, recipient, payload })
                       |
                       v
                 [email_jobs] (MongoDB unique idempotencyKey)
                       |
          Background Worker Loop (polls every N ms, separate timer/process)
                       |
                       v
       Atomic findOneAndUpdate claim:
         status = QUEUED (or stale PROCESSING lock) AND nextRunAt <= now
         sort: lane priority (TRANSACTIONAL before ANNOUNCEMENT), nextRunAt ASC
         set: status = PROCESSING, lockedAt = now, lockedBy = workerId, attempts += 1
                       |
                       v
        Rate Limiter (token bucket honoring Brevo plan/hourly limits)
                       |
                       v
         Render HTML + Plain-Text Template (escaped user inputs!)
                       |
                       v
           Send via Brevo Adapter (@getbrevo/brevo or REST fetch)
              /                                        \
         Success                                     Failure
            |                                           |
     status = SENT                            attempts < maxAttempts?
     providerMessageId saved                  YES -> exponential backoff
     sentAt = now                                    (30s, 2m, 10m, 30m, 2h)
                                                     status = QUEUED
                                              NO  -> status = DEAD_LETTER
                                                     lastError saved (sanitized)
```

- **Crash Recovery:** Any job stuck in `PROCESSING` longer than a lock lease (e.g., `5 minutes`) can be reclaimed safely by a healthy worker.
- **Graceful Shutdown:** On `SIGTERM`/`SIGINT`, stop polling new jobs, wait up to a bounded grace period for in-flight send to finish, then exit cleanly.
- **Deployment Note:** Running the worker in-process works for Phase 6 / small scale, **provided** the Node host does not suspend idle processes prematurely or spin up duplicate uncoordinated loops (atomic `findOneAndUpdate` protects against duplicates even across multiple replicas!). Optionally run the worker as a dedicated process entrypoint later.

## 3. Required Email Templates

All templates must have:

- Branded responsive HTML table layout inspired by **AJ ASTRIX 2.0 — YUGANTAR 2027** (warm stone/parchment/copper tones, clean legibility, fallback system fonts, **no external tracking bloat**).
- Complete **plain-text** fallback body.
- Strict HTML escaping of all user-supplied variables (student name, team name, rejection reason) to prevent HTML injection / phishing spoofing.

| Template Key               | Lane            | Trigger                           | Key Data                                                                                    |
| -------------------------- | --------------- | --------------------------------- | ------------------------------------------------------------------------------------------- |
| `REGISTRATION_RECEIVED`    | `TRANSACTIONAL` | Registration created              | Name, registration code, event name, schedule, venue, server-computed fee, next step        |
| `PAYMENT_RECEIPT_RECEIVED` | `TRANSACTIONAL` | Receipt uploaded                  | Name, registration code, amount, `PENDING` verification note (explicitly NOT confirmed yet) |
| `PAYMENT_VERIFIED`         | `TRANSACTIONAL` | Admin approves payment            | Name, registration code, event details, team roster summary, venue/reporting time           |
| `PAYMENT_REJECTED`         | `TRANSACTIONAL` | Admin rejects payment             | Name, registration code, clear rejection reason, link to resubmit receipt                   |
| `EVENT_REMINDER`           | `TRANSACTIONAL` | Scheduled before event            | Event name, reporting time, venue, ID card / rules reminder                                 |
| `TEAM_UPDATE`              | `TRANSACTIONAL` | Team member change / confirmation | Team name, event name, updated roster status                                                |
| `GENERAL_ANNOUNCEMENT`     | `ANNOUNCEMENT`  | Admin bulk campaign               | Subject, sanitized announcement content, **signed unsubscribe link**                        |

## 4. Consent, Deliverability & Sender Verification

- **Consent & Unsubscribe:**
  - Capture explicit opt-in (`emailAnnouncementsConsent`) separately from transactional registration terms.
  - Every `ANNOUNCEMENT` email MUST include a `List-Unsubscribe` header and a visible footer link pointing to a signed unsubscribe endpoint (`POST /api/email/unsubscribe` via frontend confirmation page so email scanners don't accidentally trigger GET unsubscribes, or standard `List-Unsubscribe-Post: List-Unsubscribe=One-Click`).
  - Re-check `student.unsubscribedAt` right before dispatching each announcement job (not only when queuing).
- **Sender Verification (Required before Phase 9):**
  - Verify the sending domain in Brevo (prefer an official domain such as `@ajiet.edu.in` or dedicated fest subdomain over personal `@gmail.com`).
  - Configure DNS records: **SPF**, **DKIM**, and **DMARC** (`p=none` initially, tighten once verified).
  - Monitor Brevo bounce/spam webhooks or dashboard daily during peak registration windows.
- **Brevo Free Tier Awareness:** Free plan daily send limits change over time; verify current Brevo quota before launching bulk announcements so transactional confirmation emails are never starved by a campaign! (Reserve daily headroom for `TRANSACTIONAL` jobs.)
