# Certificate System Design — AJ ASTRIX 2.0 · YUGANTAR 2027

> **Status:** **PLANNED (Phase 8)** — Not implemented yet. No PDF generator, certificate schema, template assets, or verification endpoints exist in Phase 0.

This document outlines the planned digital certificate generation, delivery, and public verification workflow for **AJ ASTRIX 2.0 — YUGANTAR 2027** participants and winners.

---

## 1. Objectives

- Generate verifiable **participation** and **achievement/winner** PDF certificates branded with AJ ASTRIX 2.0 — YUGANTAR 2027 typography and copper-plate inspired aesthetics.
- Issue participation certificates **strictly** to eligible students (confirmed payment + checked-in attendance once QR check-in is active, or admin-approved override logged in `audit_logs`).
- Enable instant public authenticity verification by employers/colleges via a unique certificate ID or embedded QR link.
- Keep bulk PDF generation asynchronous so HTTP API requests never time out or exhaust server memory.

---

## 2. Planned Collections (Draft for Phase 8)

### `certificates`

| Field                    | Type     | Constraints / Notes                                                            |
| ------------------------ | -------- | ------------------------------------------------------------------------------ |
| `_id`                    | ObjectId | PK                                                                             |
| `certificateCode`        | String   | Human-readable unique ID (e.g. `YUG27-CERT-8F3K2P`), **unique**                |
| `verificationHash`       | String   | SHA-256 of unguessable verification token (if private lookup)                  |
| `eventId`                | ObjectId | Ref `events`, required                                                         |
| `registrationId`         | ObjectId | Ref `registrations`, required                                                  |
| `studentId`              | ObjectId | Ref `students`, required                                                       |
| `recipientName`          | String   | Immutable snapshot at issuance (exact spelling verified)                       |
| `usn`                    | String   | Normalized uppercase snapshot                                                  |
| `type`                   | Enum     | `PARTICIPATION` \| `WINNER_1ST` \| `WINNER_2ND` \| `WINNER_3RD` \| `VOLUNTEER` |
| `status`                 | Enum     | `QUEUED` \| `GENERATED` \| `ISSUED` \| `REVOKED`                               |
| `pdfAsset`               | Object   | Optional `{ publicId, bytes, sha256, generatedAt }` if stored                  |
| `issuedAt`               | Date     | Optional                                                                       |
| `issuedBy`               | ObjectId | Ref `admins`, required                                                         |
| `revokedReason`          | String   | Required when `status === 'REVOKED'`                                           |
| `createdAt`, `updatedAt` | Date     | Automatic                                                                      |

Indexes:

- `{ certificateCode: 1 }` unique
- `{ eventId: 1, studentId: 1, type: 1 }` unique (prevents duplicate issuance for the same student/event/award)
- `{ status: 1 }`

---

## 3. Planned PDF Generation Workflow

```mermaid
flowchart LR
    Admin[Admin selects eligible cohort] --> Validate[Backend checks CONFIRMED + Attendance]
    Validate --> Records[Create unique certificate records]
    Records --> Queue[Background job queue]
    Queue --> Render[Render PDF via chosen engine]
    Render --> Hash[Compute SHA-256 + embed verify QR]
    Hash --> Store[Store PDF asset or serve on demand]
    Store --> Email[Enqueue Brevo email with download link]
```

### Library Trade-off (Decide Before Phase 8)

| Option                   | Pros                                                                                                        | Cons                                                            | Recommendation                                                                              |
| ------------------------ | ----------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------------------------------------------------------------------------------------- |
| **`pdf-lib`** (pure JS)  | Zero headless browser needed, tiny memory footprint, fast overlay onto designer-crafted vector PDF template | Less suited for complex dynamic HTML/CSS layouts                | **Recommended** for crisp fest certificates using an approved PDF template + embedded fonts |
| **PDFKit** (pure JS)     | Good programmatic layout & vector drawing, light memory footprint                                           | Manual coordinate layout                                        | Viable alternative                                                                          |
| **Puppeteer / Chromium** | Full HTML/CSS freedom                                                                                       | Heavy RAM/image size (~300+ MB), fragile on low-tier Node hosts | Avoid on small free/starter containers                                                      |

### Storage Strategy Trade-off (Decide Before Phase 8)

- **On-demand deterministic rendering** vs **pre-rendered stored PDFs** (Cloudinary `raw` / object storage):
  - Storing generated PDFs reduces CPU spikes during mass email downloads but counts toward Cloudinary/storage quota.
  - On-demand generation uses near-zero storage and always honors revocation immediately, with moderate CPU per download (rate-limited).
  - **Recommended:** Evaluate total certificate count (e.g., 1,500 PDFs × ~150 KB ≈ 225 MB) against current Cloudinary/host quotas before Phase 8.

---

## 4. Planned Certificate Verification

- Every certificate prints:
  1. Unique `certificateCode` (e.g., `YUG27-CERT-XXXXXX`).
  2. Small QR code linking to `https://<fest-domain>/verify/<certificateCode>`.
- Public endpoint `GET /api/certificates/verify/:certificateCode`:
  - Returns **minimal non-sensitive verification data only**: `valid` (`true`/`false`), `status` (`ISSUED`/`REVOKED`), `recipientName`, `eventName`, `category` (`ASTRA`/`TATVA`), `certificateType`, `issuedAt`, and `revokedReason` (if revoked).
  - **Never** returns student email, phone number, payment receipt, or full registration details.
  - Rate limited against scraping/enumeration.

---

## 5. Quality & Security Controls

- Admin preview step before bulk issuance to catch typos in event titles, dates, or faculty signatures.
- Name-correction workflow: issue replacement audit trail or revoke/reissue with `audit_logs` record (`CERTIFICATE_ISSUED`, `CERTIFICATE_REVOKED`).
- Escape/sanitize recipient names and restrict printable characters to supported embedded font glyphs (verify Devanagari/Unicode handling if `युगांतर` appears inside the template!).
- Verify email attachment vs download-link approach: **prefer secure download link** over large PDF email attachments to protect Brevo quota and spam-filter deliverability.
