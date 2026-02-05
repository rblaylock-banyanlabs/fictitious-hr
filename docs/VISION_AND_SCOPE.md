# FakeHR — Vision & Scope Document

## HALO Ecosystem Demo Companion

**Version:** 1.0.0
**Last Updated:** February 5, 2026
**Author:** Banyan Labs, LLC
**Status:** Draft

---

## 1. Executive Summary

**FakeHR** is a lightweight, simulated Human Resources management system built to serve as a **demo companion** for the **HALO decentralized endorsement platform**. Its sole purpose is to act as an authoritative data source that HALO can query via API to verify and validate real-world career events — promotions, certifications, role changes, performance milestones, and more.

HALO's value proposition is **trust through verification**. FakeHR exists to demonstrate that trust chain: an HR system records a career event → HALO queries the HR API → the event is cryptographically endorsed on-chain via Ethereum smart contracts → the endorsement becomes a permanent, verifiable part of a professional's decentralized identity.

**This is not a production HR system.** It is a purpose-built demo tool with seed data, a minimal admin dashboard, and a clean REST API surface that HALO can consume during live demos, investor pitches, and developer showcases.

---

## 2. Problem Statement

HALO needs a believable, controllable external data source to demonstrate its core verification loop. Without one, demos rely on hardcoded data or manual input, which undermines the credibility of the platform's value proposition.

FakeHR solves this by providing:

- A realistic HR data model with employees, roles, departments, certifications, and career events
- A REST API that HALO can query in real-time during demos
- An admin dashboard where a presenter can create/modify employee records and trigger career events on the fly
- Seed data that tells a compelling story about professional growth

---

## 3. Product Vision

> **For** the HALO development and sales team,
> **who need** a realistic external HR system to demonstrate HALO's verification capabilities,
> **FakeHR is** a simulated HR platform
> **that provides** a REST API and admin dashboard with controllable employee career data.
> **Unlike** hardcoded demo data or manual input,
> **FakeHR** enables live, dynamic demonstrations of the full HALO trust verification loop — from HR event creation to on-chain endorsement.

---

## 4. Goals & Non-Goals

### 4.1 Goals

| #   | Goal                                                   | Success Metric                                                |
| --- | ------------------------------------------------------ | ------------------------------------------------------------- |
| G1  | Provide a realistic HR API surface for HALO to consume | HALO can query and verify employee events via REST            |
| G2  | Enable live demo manipulation of employee data         | Presenter can create events in < 30 seconds via dashboard     |
| G3  | Support the core HALO verification event types         | Promotions, certifications, role changes, performance reviews |
| G4  | Seed believable demo data out of the box               | 10–15 employees across 3–4 departments with event histories   |
| G5  | Deploy quickly and cheaply on Firebase                 | Full deployment in < 1 hour, zero ongoing cost at demo scale  |

### 4.2 Non-Goals

- **Not** a production HR system — no payroll, benefits, PTO, or compliance features
- **Not** meant to handle real employee data — all data is fictional
- **No** authentication/authorization beyond basic API key validation (demo only)
- **No** integration with real HRIS platforms (Workday, BambooHR, etc.)
- **No** mobile-responsive design required (desktop demo tool only)
- **No** multi-tenancy — single organization context
- **Note**: Basic Firebase Analytics is included for demo usage tracking.

---

## 5. Target Users

| User                       | Context                                                           |
| -------------------------- | ----------------------------------------------------------------- |
| **HALO Developer**         | Hits the FakeHR API during development to test verification flows |
| **Demo Presenter**         | Uses the dashboard to create/modify data during live demos        |
| **Investor / Stakeholder** | Observes the demo — sees a "real" HR system feeding data to HALO  |

---

## 6. Core Domain Model

```
Organization (1)
├── Department (many)
│   └── Employee (many)
│       ├── Role History (many)
│       ├── Certifications (many)
│       ├── Performance Reviews (many)
│       └── Career Events (many)  ← This is what HALO verifies
```

### 6.1 Entity Definitions

#### Organization

The single fictional company context. Hardcoded for the demo.

```
{
  id: string
  name: "Meridian Technologies"
  industry: "Software & Cloud Services"
  founded: "2018"
  employeeCount: number (derived)
}
```

#### Department

```
{
  id: string
  name: string              // "Engineering", "Product", "Marketing", "Operations"
  headCount: number          // derived
  managerId: string | null   // references Employee
}
```

#### Employee

```
{
  id: string
  haloId: string | null       // Links to HALO profile (nullable — not all employees use HALO)
  firstName: string
  lastName: string
  email: string
  avatarUrl: string | null
  departmentId: string
  currentTitle: string
  currentLevel: string        // "IC1", "IC2", "IC3", "Senior", "Staff", "Lead", "Manager", "Director"
  startDate: ISO8601
  status: "active" | "inactive"
  createdAt: ISO8601
  updatedAt: ISO8601
}
```

#### Career Event (Primary HALO Integration Point)

This is the core entity. Every verifiable action in HALO maps to a Career Event.

```
{
  id: string
  employeeId: string
  type: CareerEventType
  title: string               // Human-readable summary
  description: string | null
  metadata: Record<string, any>   // Type-specific payload
  occurredAt: ISO8601
  verificationStatus: "pending" | "verified" | "rejected"
  haloTransactionHash: string | null  // Set by HALO after on-chain endorsement
  createdAt: ISO8601
}
```

#### CareerEventType Enum

```
"promotion"          // Role or level advancement
"certification"      // New certification earned
"role_change"        // Lateral move or title change
"performance_review" // Quarterly/annual review score
"award"              // Recognition or award
"project_milestone"  // Key project completion
"skill_endorsement"  // Internal skill validation
"onboarding"         // Hire / start date confirmation
```

#### Certification

```
{
  id: string
  employeeId: string
  name: string
  issuingBody: string
  dateEarned: ISO8601
  expirationDate: ISO8601 | null
  verificationUrl: string | null
  careerEventId: string         // Links back to the Career Event
}
```

#### Performance Review

```
{
  id: string
  employeeId: string
  reviewPeriod: string          // "Q1 2026", "Annual 2025"
  overallRating: 1 | 2 | 3 | 4 | 5
  strengths: string[]
  growthAreas: string[]
  reviewerName: string
  careerEventId: string
}
```

---

## 7. API Design

### 7.1 Base URL

```
https://<project-id>.web.app/api
```

All endpoints return JSON. All timestamps are ISO 8601. Authentication is via `x-api-key` header (static key for demo purposes).

### 7.2 Endpoints

#### Employees

| Method  | Path                 | Description                                         |
| ------- | -------------------- | --------------------------------------------------- |
| `GET`   | `/api/employees`     | List all employees (supports `?department=` filter) |
| `GET`   | `/api/employees/:id` | Get employee by ID                                  |
| `POST`  | `/api/employees`     | Create new employee                                 |
| `PATCH` | `/api/employees/:id` | Update employee                                     |

#### Career Events (HALO Integration Surface)

| Method  | Path                          | Description                                                                 |
| ------- | ----------------------------- | --------------------------------------------------------------------------- |
| `GET`   | `/api/employees/:id/events`   | List career events for employee                                             |
| `GET`   | `/api/events/:eventId`        | Get single event by ID                                                      |
| `POST`  | `/api/employees/:id/events`   | Create new career event                                                     |
| `GET`   | `/api/events/verify/:eventId` | **HALO verification endpoint** — returns event data for on-chain validation |
| `PATCH` | `/api/events/:eventId/status` | Update verification status (called by HALO after chain confirmation)        |

#### Certifications

| Method | Path                                | Description                                     |
| ------ | ----------------------------------- | ----------------------------------------------- |
| `GET`  | `/api/employees/:id/certifications` | List certifications for employee                |
| `POST` | `/api/employees/:id/certifications` | Add certification (also creates a Career Event) |

#### Performance Reviews

| Method | Path                         | Description                                 |
| ------ | ---------------------------- | ------------------------------------------- |
| `GET`  | `/api/employees/:id/reviews` | List performance reviews                    |
| `POST` | `/api/employees/:id/reviews` | Create review (also creates a Career Event) |

#### Departments

| Method | Path               | Description          |
| ------ | ------------------ | -------------------- |
| `GET`  | `/api/departments` | List all departments |

#### Seed Data

| Method | Path        | Description                     |
| ------ | ----------- | ------------------------------- |
| `POST` | `/api/seed` | Reset and re-seed all demo data |

### 7.3 Verification Endpoint Detail

This is the **critical integration point** for HALO. When HALO needs to verify a career event before writing it to the blockchain, it calls:

```
GET /api/events/verify/:eventId
```

**Response:**

```json
{
  "verified": true,
  "event": {
    "id": "evt_abc123",
    "employeeId": "emp_001",
    "type": "promotion",
    "title": "Promoted to Senior Engineer",
    "metadata": {
      "previousTitle": "Software Engineer",
      "newTitle": "Senior Software Engineer",
      "previousLevel": "IC2",
      "newLevel": "Senior",
      "effectiveDate": "2026-02-01T00:00:00Z"
    },
    "occurredAt": "2026-02-01T00:00:00Z",
    "verificationStatus": "pending"
  },
  "organization": {
    "id": "org_meridian",
    "name": "Meridian Technologies"
  },
  "employee": {
    "id": "emp_001",
    "name": "Jordan Rivera",
    "currentTitle": "Senior Software Engineer",
    "haloId": "halo_0x7a3b..."
  },
  "signature": "sha256-hmac-of-payload",
  "timestamp": "2026-02-05T14:30:00Z"
}
```

The `signature` field is an HMAC-SHA256 of the payload body using a shared secret between FakeHR and HALO. This simulates the verification handshake that a real HRIS integration would use.

---

## 8. Dashboard Scope

The admin dashboard is a **minimal, functional UI** for managing demo data. It is not customer-facing.

### 8.1 Pages

| Page                  | Purpose                                                 |
| --------------------- | ------------------------------------------------------- |
| **Dashboard Home**    | Overview — employee count, recent events, quick actions |
| **Employee List**     | Table of all employees with search/filter by department |
| **Employee Detail**   | Full profile with event timeline, certs, reviews        |
| **Create Event**      | Form to create a new career event for an employee       |
| **Seed Data Manager** | One-click reset to default seed data                    |

### 8.2 Dashboard Interactions

- **Quick Promote**: Select employee → choose new title/level → creates promotion event instantly
- **Add Certification**: Select employee → fill cert details → creates cert + career event
- **Log Performance Review**: Select employee → fill review → creates review + career event
- **View Event Timeline**: Chronological feed of all career events for an employee with HALO verification status badges

### 8.3 UI Guidelines

Keep it simple and clean. This is a demo tool, not a design showcase.

- Use a component library (shadcn/ui recommended for Next.js)
- Neutral color palette with a single accent color
- Data tables with basic sorting and filtering
- Toast notifications for successful actions
- No animations beyond basic transitions
- Dark mode not required

---

## 9. Seed Data Strategy

FakeHR ships with a curated seed dataset that tells a compelling demo story.

### 9.1 Organization

**Meridian Technologies** — a mid-stage software company with ~12 employees across 4 departments.

### 9.2 Departments

| Department  | Head          |
| ----------- | ------------- |
| Engineering | Alex Chen     |
| Product     | Samira Patel  |
| Marketing   | Jordan Rivera |
| Operations  | Casey Kim     |

### 9.3 Featured Employee Narratives

Each seed employee has a curated event history that demonstrates a specific growth arc:

**Jordan Rivera** — The Promotion Story

- Hired as Marketing Coordinator (2024)
- Earned Google Analytics certification (2024)
- Promoted to Marketing Specialist (2025)
- Received "Rising Star" award (2025)
- Promoted to Marketing Manager (2026)

**Priya Sharma** — The Certification Path

- Hired as Junior Developer (2024)
- Earned AWS Cloud Practitioner (2024)
- Earned AWS Solutions Architect Associate (2025)
- Promoted to Cloud Engineer (2025)
- Earned Kubernetes Administrator (2026)

**Marcus Johnson** — The Career Pivot

- Hired as Customer Support Rep (2023)
- Completed internal "Intro to Engineering" program (2024)
- Role changed to Junior Developer (2024)
- Performance review: "Exceeds Expectations" (2025)
- Promoted to Software Engineer (2025)

These narratives give the demo presenter concrete, relatable stories to walk through during a HALO demo.

---

## 10. Tech Stack

| Layer             | Technology               | Rationale                                          |
| ----------------- | ------------------------ | -------------------------------------------------- |
| **Framework**     | Next.js 15 (App Router)  | Modern React framework, API routes built-in        |
| **Hosting**       | Firebase Hosting         | Free tier, fast deploys, custom domain support     |
| **Database**      | Firestore                | Serverless, real-time capable, zero config         |
| **API Layer**     | Next.js Route Handlers   | Co-located with the app, no separate server needed |
| **Analytics**     | Firebase Analytics       | Client-side tracking for demo engagement           |
| **UI Components** | shadcn/ui + Tailwind CSS | Rapid development, clean defaults                  |
| **Auth**          | Static API Key           | Demo only — no real auth needed                    |
| **Deployment**    | Firebase CLI             | Single command deploy                              |

---

## 11. Project Structure

```
fake-hr/
├── public/
│   └── avatars/              # Seed employee avatar images
├── src/
│   ├── app/
│   │   ├── layout.tsx
│   │   ├── page.tsx          # Dashboard home
│   │   ├── employees/
│   │   │   ├── page.tsx      # Employee list
│   │   │   └── [id]/
│   │   │       └── page.tsx  # Employee detail
│   │   ├── events/
│   │   │   └── create/
│   │   │       └── page.tsx  # Create event form
│   │   └── api/
│   │       ├── employees/
│   │       │   ├── route.ts
│   │       │   └── [id]/
│   │       │       ├── route.ts
│   │       │       ├── events/
│   │       │       │   └── route.ts
│   │       │       ├── certifications/
│   │       │       │   └── route.ts
│   │       │       └── reviews/
│   │       │           └── route.ts
│   │       ├── events/
│   │       │   ├── [eventId]/
│   │       │   │   └── route.ts
│   │       │   └── verify/
│   │       │       └── [eventId]/
│   │       │           └── route.ts
│   │       ├── departments/
│   │       │   └── route.ts
│   │       └── seed/
│   │           └── route.ts
│   ├── lib/
│   │   ├── firebase.ts       # Firebase admin init
│   │   ├── firestore.ts      # Firestore helpers
│   │   ├── seed-data.ts      # Seed data definitions
│   │   ├── types.ts          # Shared TypeScript types
│   │   ├── verification.ts   # HMAC signature utils
│   │   └── api-key.ts        # API key middleware
│   ├── components/
│   │   ├── ui/               # shadcn/ui components
│   │   ├── employee-table.tsx
│   │   ├── event-timeline.tsx
│   │   ├── event-form.tsx
│   │   ├── cert-form.tsx
│   │   ├── review-form.tsx
│   │   └── dashboard-stats.tsx
│   └── hooks/
│       ├── use-employees.ts
│       └── use-events.ts
├── firebase.json
├── .firebaserc
├── next.config.ts
├── tailwind.config.ts
├── tsconfig.json
├── package.json
├── .env.local.example
└── README.md
```

---

## 12. Environment Variables

```env
# Firebase
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
FIREBASE_SERVICE_ACCOUNT_KEY=        # JSON string, server-only

# FakeHR API
FAKEHR_API_KEY=demo-api-key-2026     # Static key for API auth
FAKEHR_HMAC_SECRET=halo-verification-secret  # Shared secret for verification signatures

# HALO Integration
NEXT_PUBLIC_HALO_APP_URL=http://localhost:3001  # For linking back to HALO profiles
```

---

## 13. Security Considerations (Demo Context)

Even as a demo tool, we follow baseline security hygiene:

- API key validated on all API routes via middleware
- HMAC signature on verification responses prevents response tampering
- No real PII — all employee data is fictional
- Firestore security rules restrict direct database access
- Environment variables for all secrets (no hardcoded keys)
- CORS restricted to known HALO domains + localhost

---

## 14. Deployment

```bash
# Install dependencies
npm install

# Run locally
npm run dev

# Build
npm run build

# Deploy to Firebase
firebase deploy
```

Firebase project setup:

1. Create a Firebase project in the console
2. Enable Firestore (start in test mode for demo)
3. Run `firebase init` → select Hosting + Firestore
4. Configure `firebase.json` for Next.js SSR on Firebase
5. Deploy with `firebase deploy`

---

## 15. Success Criteria

FakeHR is complete when:

- [ ] A presenter can open the dashboard and see seed employees with event histories
- [ ] A presenter can create a new career event (promotion, cert, review) in < 30 seconds
- [ ] HALO can call `GET /api/events/verify/:eventId` and receive a signed verification response
- [ ] HALO can call `PATCH /api/events/:eventId/status` to update the verification status after on-chain confirmation
- [ ] The seed data reset works reliably for repeated demos
- [ ] The app deploys to Firebase with a single command

---

## 16. Timeline Estimate

| Phase                    | Duration         | Deliverable                                         |
| ------------------------ | ---------------- | --------------------------------------------------- |
| Setup & Scaffolding      | 2–3 hours        | Next.js + Firebase + Firestore + shadcn/ui wired up |
| Data Model & Seed Data   | 2–3 hours        | Types, Firestore schema, seed script                |
| API Routes               | 3–4 hours        | All REST endpoints functional                       |
| Dashboard UI             | 4–6 hours        | All pages and forms working                         |
| HALO Integration Testing | 2–3 hours        | End-to-end verification flow confirmed              |
| Polish & Deploy          | 1–2 hours        | Final cleanup, Firebase deploy                      |
| **Total**                | **~14–21 hours** | Production-ready demo tool                          |

---

## Appendix A: HALO ↔ FakeHR Integration Flow

```
┌─────────────┐         ┌─────────────┐         ┌──────────────────┐
│  FakeHR     │         │    HALO     │         │   Ethereum       │
│  Dashboard  │         │   Platform  │         │   Blockchain     │
└──────┬──────┘         └──────┬──────┘         └────────┬─────────┘
       │                       │                         │
       │  1. Presenter creates │                         │
       │     promotion event   │                         │
       │───────────────────────>                         │
       │                       │                         │
       │  2. HALO detects new  │                         │
       │     event (poll/hook) │                         │
       │<──────────────────────│                         │
       │                       │                         │
       │  3. GET /verify/:id   │                         │
       │<──────────────────────│                         │
       │                       │                         │
       │  4. Signed payload    │                         │
       │───────────────────────>                         │
       │                       │                         │
       │                       │  5. Write endorsement   │
       │                       │     to smart contract    │
       │                       │─────────────────────────>│
       │                       │                          │
       │                       │  6. Transaction hash     │
       │                       │<─────────────────────────│
       │                       │                          │
       │  7. PATCH /status     │                          │
       │     (verified + txHash)                          │
       │<──────────────────────│                          │
       │                       │                          │
       │  8. Event shows       │  9. Endorsement visible  │
       │     "Verified ✓"      │     on HALO profile      │
       │                       │                          │
```

---

## Appendix B: Glossary

| Term               | Definition                                                                                             |
| ------------------ | ------------------------------------------------------------------------------------------------------ |
| **HALO**           | Decentralized endorsement platform using Ethereum smart contracts to verify professional achievements  |
| **Career Event**   | Any verifiable professional milestone (promotion, certification, review, etc.)                         |
| **Verification**   | The process of HALO querying FakeHR to confirm a career event is legitimate before writing it on-chain |
| **Endorsement**    | An on-chain record confirming a career event, permanently stored on Ethereum                           |
| **HMAC Signature** | A cryptographic hash used to verify the integrity of verification API responses                        |
| **Seed Data**      | Pre-loaded fictional employee data for demo purposes                                                   |
