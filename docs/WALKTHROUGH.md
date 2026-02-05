# FakeHR — Live Demo & Walkthrough Guide

FakeHR is a high-fidelity HR simulation designed to demonstrate the **HALO decentralized endorsement platform**. This guide walks through the core demo loop.

## 1. Preparation & Setup

1.  **Start Environment**: Ensure you are running locally on `http://localhost:3000`.
2.  **Verify Configuration**: Ensure `.env.local` has a valid `FIREBASE_SERVICE_ACCOUNT_KEY` (no quotes around the JSON).
3.  **Authentication**: If prompted, use the default API key: `demo-api-key-2026`.

## 2. The Demo Script

### Phase A: The Organization Pulse (Dashboard)

1.  Navigate to the **Dashboard**.
2.  Observe the premium metrics (Total Employees, Events, Performance).
3.  **Action**: Click **"Reset & Seed Data"** (this resets the environment for the demo).
4.  **Story**: "We are Meridian Technologies, a mid-stage tech company using HALO to verify our workforce's achievements."

### Phase B: The Professional Journey (Employee List)

1.  Navigate to **Employees**.
2.  **Action**: Search for "Jordan Rivera".
3.  **Action**: Open Jordan's profile.
4.  **Story**: "Jordan has been with us since 2024. Here you can see her official career timeline, which is the 'source of truth' for HALO."

### Phase C: Creating a Verifiable Milestone

1.  Navigate to **Create Event**.
2.  **Action**: Select "Jordan Rivera", choose "Promotion", and set the title to "Senior Marketing Manager".
3.  **Action**: Submit the event.
4.  **Action**: Return to Jordan's profile and show the new "Pending" event.
5.  **Story**: "I just promoted Jordan. Currently, this is only in our private HR system. It's 'Pending' verification on the blockchain via HALO."

### Phase D: The HALO Handshake (Integration)

1.  Open **API Docs**.
2.  **Observe**: Point out the `GET /api/events/verify/[id]` endpoint.
3.  **Story**: "HALO will now query our secure verification endpoint. We provide a cryptographically signed payload that HALO validates before writing to Ethereum."

## 3. Technical Verification (For Technical Demos)

- **HMAC Signature**: Each verification payload includes a `signature` using a shared secret.
- **Lazy Initialization**: Show `src/lib/firebase.ts` to explain how we handle "Zero-Config" build cycles.
- **Premium UI**: Highlight the use of `max-w-7xl` centered layouts and glassmorphism for a modern enterprise feel.

---

## Final Result

The demo is successful when the presenter shows the transition of an event from **Internal Entry** (FakeHR) to **On-Chain Endorsement** (HALO).
