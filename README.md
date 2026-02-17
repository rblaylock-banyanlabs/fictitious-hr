# Ficticious HR x HALO Integration Guide

This repository demonstrates a production-grade integration between a legacy HR system (**Ficticious HR**) and the **HALO Platform** for verifiable career history.

## 🚀 Verification Overview

The integration supports dual verification models to ensure data integrity and user trust:

1.  **Push Verification (HR-Initiated)**: HR Admins can "push" career milestones directly to a user's HALO profile.
2.  **Pull Verification (HALO-Initiated)**: The HALO platform can query the HR system to verify existing claims on a user's profile using signed data.

---

## 🛠 Setup & Demo Readiness

### 1. Environment Configuration

Ensure your `.env.local` contains the following HALO-specific variables:

- `NEXT_PUBLIC_HALO_APP_URL`: Set to the hosted HALO instance (e.g., `https://halo--halo-3039c.us-east4.hosted.app`).
- `FAKEHR_HMAC_SECRET`: Shared secret used for signing verification payloads.
- `HALO_API_KEY`: API Key for authenticating with instructions.

### 2. Seed Demo Data

Before presenting, populate the environment with fictional employees and events:

1. Open the Dashboard (`http://localhost:3001`).
2. Click **"Seed Demo Data"**.
3. This creates a set of employees (e.g., Jordan Rivera, Matthew Chen) with pending career events.

---

## 🔄 How to Perform Verification

### 1. The "Push" Flow (HR Dashboard → HALO)

This flow demonstrates an HR system actively validating an employee's milestone.

1.  **Initiate**: On the Ficticious HR Dashboard, find a "Pending" event in the **Recent Activity** feed.
2.  **Verify**: Click the **"Verify on HALO"** button next to the event.
3.  **Process**:
    - The HR system packages the event data.
    - It sends a signed validation request to HALO's `/api/v1/validations` endpoint.
    - The local status updates to **Pending (HALO)**.
4.  **Result**: Log into the **HALO Platform**. The target user will see a new "Validation Request" from **Meridian Technologies** (the HR organization) ready to be accepted.

### 2. The "Pull" Flow (HALO Profile → HR API)

This flow demonstrates HALO's ability to verify data directly from the source.

1.  **Request**: When a user adds "Meridian Technologies" to their work history on HALO, HALO calls the Ficticious HR search endpoint:
    - `GET /api/endorsements?email=user@example.com`
2.  **Retrieve**: Ficticious HR returns a list of signed career events.
3.  **Verify**: HALO validates the `signature` using the shared **HMAC-SHA256** secret.
4.  **Trust**: If the signature matches, HALO displays the record with a **Source Verified** badge, bypassing manual peer review.

---

## 🛡 Security Integration

### HMAC-SHA256 Signatures

Every payload sent from Ficticious HR includes a `signature` field. This prevents data tampering during transit.

- **Payload**: Includes event details, employee ID, and organization identity.
- **Verification**: HALO re-calculates the hash using the shared secret to ensure the data originated from Ficticious HR.

### Organization Identity

The HR system identifies itself via a unique ID: `org_meridian`. This ID must match the organization record in HALO's registry to establish a trust link.

---

## ☁ Deployment (Firebase App Hosting)

This project is configured for **Firebase App Hosting**, matching the HALO infrastructure.

- **Configuration**: Managed via `apphosting.yaml`.
- **Database**: Uses Firestore for employee records and career events.
- **CORS**: All API endpoints are CORS-enabled to allow browser-based calls from the hosted HALO domain.

---

## 📡 API Reference for HALO

| Endpoint                  | Method  | Description                                                      |
| :------------------------ | :------ | :--------------------------------------------------------------- |
| `/api/organization`       | `GET`   | Returns HR System identity (`org_meridian`).                     |
| `/api/employees`          | `GET`   | Lookup employees by `email` or `haloId`.                         |
| `/api/endorsements`       | `GET`   | Fetch all signed career events for a specific identity.          |
| `/api/events/verify/[id]` | `GET`   | Retrieve a single signed verification for an event.              |
| `/api/events/[id]/status` | `PATCH` | Callback for HALO to update verification status (On-chain sync). |
