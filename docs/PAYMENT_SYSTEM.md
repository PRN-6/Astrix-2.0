# Payment System Design — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Status:** **PLANNED (Phase 5)** — Not implemented yet. No payment endpoints, database models, receipt upload routes, or verification actions exist in Phase 0.

Manual payment verification is the initial v1 payment workflow. It requires zero payment-gateway fees while preserving strict server authority, receipt privacy, and an immutable audit trail.

---

## 1. Non-Negotiable Integrity Rules

1. **Server-Computed Amounts:** Registration fees are calculated exclusively on the backend from MongoDB `Event` state (`event.fee`). Any fee sent by the client is ignored.
2. **Receipt Upload ≠ Paid:** Uploading a payment screenshot always sets payment status to `PENDING` — **never** `VERIFIED`.
3. **Human Verification Required:** Only authorized admins (`SUPER_ADMIN` or `ADMIN`, never `EVENT_MANAGER`) may transition `PENDING → VERIFIED` or `PENDING → REJECTED`.
4. **Private Receipt Storage:** Payment screenshots are stored as `authenticated` (private) assets in Cloudinary — never as permanently public URLs and never inside MongoDB.
5. **Atomic Transitions & Audit Trail:** Every approval or rejection uses an atomic state precondition (`status: 'PENDING'`) and writes an immutable `audit_logs` entry.

---

## 2. Planned Payment Lifecycle

```mermaid
stateDiagram-v2
    [*] --> AwaitingPayment: Registration created (server computes fee)
    AwaitingPayment --> PENDING: Student uploads validated receipt + optional UTR
    PENDING --> VERIFIED: Admin approves against bank/UPI statement
    PENDING --> REJECTED: Admin rejects with mandatory reason
    REJECTED --> PENDING: Student uploads new receipt (attemptNumber + 1)
    VERIFIED --> [*]
```

### Status Definitions

| Status     | Meaning                                                           | Registration Status    | Student Action                 |
| ---------- | ----------------------------------------------------------------- | ---------------------- | ------------------------------ |
| `PENDING`  | Receipt uploaded and awaiting admin review in FIFO queue          | `PENDING_VERIFICATION` | Wait for email notification    |
| `VERIFIED` | Admin confirmed payment amount & UTR match fest bank statement    | `CONFIRMED`            | Receive confirmation & QR (P8) |
| `REJECTED` | Admin could not verify receipt (blurry, wrong amount, reused UTR) | `PENDING_PAYMENT`      | Resubmit receipt (new attempt) |

_(Before the first receipt is submitted, no `payments` attempt exists yet and the registration remains in `PENDING_PAYMENT`.)_

---

## 3. Planned End-to-End Workflow (Phase 5)

1. Student creates a registration (Phase 4) and receives a unique `registrationCode` plus the authoritative fee.
2. Frontend requests official payment instructions (fest UPI ID / QR / bank account details configured server-side — never hardcoded carelessly in UI copy).
3. Student transfers the exact fee externally and saves the receipt screenshot (and optional 12-digit UTR / transaction reference).
4. Student uploads the receipt (`multipart/form-data`) via `POST /api/payments/:registrationCode/receipt`.
5. Backend validates:
   - File count (`1` file max) and strict size limit (`UPLOAD_LIMITS.receiptMaxBytes` = **5 MB** from `@astrix/shared`).
   - File extension and MIME allowlist (`image/jpeg`, `image/png`, `image/webp`).
   - **Actual buffer magic bytes** (JPEG `FF D8 FF`, PNG `89 50 4E 47`, WebP `RIFF....WEBP`).
   - Registration belongs to allowed payable state and attempt limits are respected.
6. Backend uploads the buffer to Cloudinary with:
   - Random UUID-based `public_id` under `astrix-2.0/receipts/<env>/`.
   - `type: 'authenticated'` (private access only).
7. Backend stores Cloudinary metadata (`publicId`, `resourceType`, `deliveryType`, `format`, `bytes`, `uploadedAt`) on a new `payments` document with `status: 'PENDING'`.
8. Backend updates the registration to `PENDING_VERIFICATION` and enqueues a `PAYMENT_RECEIPT_RECEIVED` transactional email job (Phase 6).
9. Admin opens the FIFO `PENDING` payment queue in `/admin` (Phase 7) and requests a short-lived signed Cloudinary URL (e.g., 5-minute TTL). Backend logs `RECEIPT_VIEWED` in `audit_logs`.
10. Admin compares amount, payer details, and UTR against the official bank/UPI statement (flagging duplicate `transactionReference` values across payments).
11. Admin submits approve or reject:
    - **Approve:** Atomic `PENDING → VERIFIED`, registration → `CONFIRMED`, immutable `PAYMENT_VERIFIED` audit log, enqueue `PAYMENT_VERIFIED` email.
    - **Reject:** Requires non-empty `rejectionReason`, atomic `PENDING → REJECTED`, registration → `PENDING_PAYMENT`, immutable `PAYMENT_REJECTED` audit log, enqueue `PAYMENT_REJECTED` email with resubmission link.

---

## 4. Receipt Handling & Retention Policy

- **No local disk persistence:** Use `multer.memoryStorage()` so untrusted files never touch server disk.
- **No permanent public URLs:** Never persist or return `secure_url` for authenticated receipts; always mint short-lived signed URLs on demand after RBAC checks.
- **Dispute Evidence:** Do **not** auto-delete rejected or verified receipts during the fest. Retain them through post-fest financial reconciliation; purge only under approved retention policy.
- **Abuse Controls:** Strict rate limiting on receipt upload endpoints and per-registration resubmission caps to prevent storage flooding.

---

## 5. Future Payment Gateway Extensibility

If AJ ASTRIX 2.0 adopts an online payment gateway (e.g., Razorpay) in a future edition:

- Keep `method` extensible (`MANUAL_UPI`, `MANUAL_BANK_TRANSFER`, `WAIVED`, future `GATEWAY_*`).
- Never mark a gateway payment `VERIFIED` from a frontend redirect callback — require HMAC-verified server-to-server webhook confirmation and idempotent event IDs.
- Switch amounts to integer minor units (`paise`) at the gateway boundary.
