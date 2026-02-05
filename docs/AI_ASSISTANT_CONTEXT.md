# FakeHR — AI Assistant Build Context

## Project Brief for AI-Assisted Development

**Purpose:** This document provides the full context an AI coding assistant needs to build the FakeHR application from scratch. Feed this document (along with `VISION_AND_SCOPE.md`) into your AI assistant session before beginning development.

---

## What You Are Building

**FakeHR** is a simple, demo-purpose HR system that serves as a data source for **HALO** — a decentralized endorsement platform built on Ethereum. FakeHR provides a REST API that HALO queries to verify career events (promotions, certifications, performance reviews) before writing endorsements to the blockchain.

This is a **demo tool**, not a production HR system. Prioritize speed of development, clarity, and reliability over feature richness.

---

## Tech Stack (Non-Negotiable)

| Concern | Technology |
|---------|-----------|
| Framework | **Next.js 15** with the App Router |
| Language | **TypeScript** (strict mode) |
| Database | **Firebase Firestore** |
| Hosting | **Firebase Hosting** |
| UI Library | **shadcn/ui** with **Tailwind CSS** |
| State Management | React Server Components + minimal client state |
| API Layer | Next.js Route Handlers (`app/api/`) |

Do **not** introduce additional frameworks, ORMs, or state management libraries unless explicitly asked.

---

## Architecture Rules

### API Routes

- All API routes live under `src/app/api/`
- Every route handler must validate the `x-api-key` header before processing
- Use a shared middleware helper (`src/lib/api-key.ts`) for key validation
- Return proper HTTP status codes: 200, 201, 400, 404, 500
- All responses are JSON with a consistent envelope:

```typescript
// Success
{ "data": T, "meta"?: { count?: number } }

// Error
{ "error": { "code": string, "message": string } }
```

### Firestore

- Use **Firebase Admin SDK** (server-side only) for all database operations
- Never expose the Admin SDK or service account to the client
- Collection structure:

```
organizations/
  {orgId}/

departments/
  {deptId}/

employees/
  {employeeId}/

career_events/
  {eventId}/

certifications/
  {certId}/

performance_reviews/
  {reviewId}/
```

- Use flat collections (not subcollections) for simplicity — filter by `employeeId` field
- All documents include `createdAt` and `updatedAt` timestamps

### Firebase Initialization

Create a single Firebase Admin instance in `src/lib/firebase.ts`:

```typescript
import { initializeApp, getApps, cert } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

if (!getApps().length) {
  initializeApp({
    credential: cert(JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_KEY!)),
  });
}

export const db = getFirestore();
```

### TypeScript Types

Define all types in `src/lib/types.ts`. Key types:

```typescript
export type CareerEventType =
  | 'promotion'
  | 'certification'
  | 'role_change'
  | 'performance_review'
  | 'award'
  | 'project_milestone'
  | 'skill_endorsement'
  | 'onboarding';

export type VerificationStatus = 'pending' | 'verified' | 'rejected';
export type EmployeeStatus = 'active' | 'inactive';

export type EmployeeLevel =
  | 'IC1' | 'IC2' | 'IC3'
  | 'Senior' | 'Staff' | 'Lead'
  | 'Manager' | 'Director';

export interface Employee {
  id: string;
  haloId: string | null;
  firstName: string;
  lastName: string;
  email: string;
  avatarUrl: string | null;
  departmentId: string;
  currentTitle: string;
  currentLevel: EmployeeLevel;
  startDate: string; // ISO 8601
  status: EmployeeStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CareerEvent {
  id: string;
  employeeId: string;
  type: CareerEventType;
  title: string;
  description: string | null;
  metadata: Record<string, unknown>;
  occurredAt: string;
  verificationStatus: VerificationStatus;
  haloTransactionHash: string | null;
  createdAt: string;
}

export interface Certification {
  id: string;
  employeeId: string;
  name: string;
  issuingBody: string;
  dateEarned: string;
  expirationDate: string | null;
  verificationUrl: string | null;
  careerEventId: string;
}

export interface PerformanceReview {
  id: string;
  employeeId: string;
  reviewPeriod: string;
  overallRating: 1 | 2 | 3 | 4 | 5;
  strengths: string[];
  growthAreas: string[];
  reviewerName: string;
  careerEventId: string;
}

export interface Department {
  id: string;
  name: string;
  managerId: string | null;
}

export interface VerificationResponse {
  verified: boolean;
  event: CareerEvent;
  organization: {
    id: string;
    name: string;
  };
  employee: {
    id: string;
    name: string;
    currentTitle: string;
    haloId: string | null;
  };
  signature: string;
  timestamp: string;
}
```

---

## Dashboard Pages

Build these pages using **React Server Components** where possible. Only use client components (`'use client'`) for interactive elements (forms, buttons, event handlers).

### 1. Dashboard Home (`/`)

- Show 4 stat cards: Total Employees, Active Certifications, Career Events This Month, Pending Verifications
- Show a "Recent Events" table (last 10 career events across all employees)
- Include a "Seed Data" button that calls `POST /api/seed` and refreshes the page

### 2. Employee List (`/employees`)

- Data table with columns: Name, Department, Title, Level, Start Date, Status
- Filter dropdown by department
- Click row to navigate to employee detail page

### 3. Employee Detail (`/employees/[id]`)

- Employee profile header (name, title, level, department, start date, haloId)
- Tabbed sections:
  - **Timeline**: Chronological list of all career events with verification status badges
  - **Certifications**: List of certifications
  - **Reviews**: List of performance reviews with ratings
- Action buttons: "Add Promotion", "Add Certification", "Add Review" (each opens a modal or inline form)

### 4. Create Event (`/events/create`)

- Standalone form page (also accessible via modals on employee detail)
- Fields: Employee (dropdown), Event Type (dropdown), Title, Description, Metadata (dynamic fields based on type), Date
- On submit: `POST /api/employees/:id/events`

---

## Seed Data

Create a seed script in `src/lib/seed-data.ts` that exports a function to populate Firestore with demo data. The `POST /api/seed` route should:

1. Delete all existing documents in all collections
2. Insert the seed organization, departments, employees, and career events
3. Return a summary of what was seeded

Include **at minimum**:

- 1 organization (Meridian Technologies)
- 4 departments (Engineering, Product, Marketing, Operations)
- 10–15 employees with realistic names and titles
- 3–5 career events per employee (mix of types)
- At least 3 employees with `haloId` values set (to demo the HALO link)

Make the seed data **deterministic** — same IDs every time so HALO can reliably reference them during development.

---

## HMAC Verification

The verification endpoint (`GET /api/events/verify/:eventId`) must sign its response payload using HMAC-SHA256.

```typescript
// src/lib/verification.ts
import crypto from 'crypto';

export function signPayload(payload: object): string {
  const secret = process.env.FAKEHR_HMAC_SECRET!;
  const body = JSON.stringify(payload);
  return crypto.createHmac('sha256', secret).update(body).digest('hex');
}
```

Include the signature in the verification response so HALO can validate the response hasn't been tampered with.

---

## API Key Middleware

```typescript
// src/lib/api-key.ts
import { NextRequest, NextResponse } from 'next/server';

export function validateApiKey(request: NextRequest): NextResponse | null {
  const apiKey = request.headers.get('x-api-key');

  if (!apiKey || apiKey !== process.env.FAKEHR_API_KEY) {
    return NextResponse.json(
      { error: { code: 'UNAUTHORIZED', message: 'Invalid or missing API key' } },
      { status: 401 }
    );
  }

  return null; // Key is valid, proceed
}
```

**Note:** The dashboard pages call internal API routes directly (server-side) and bypass the API key check. Only external callers (HALO) need the key.

---

## Styling Guidelines

- Use **shadcn/ui** components: Table, Card, Badge, Button, Dialog, Input, Select, Tabs, Toast
- Keep the color palette neutral with a **blue accent** (to contrast with HALO's branding)
- Use Tailwind's `slate` palette for grays
- Verification status badges:
  - `pending` → yellow/amber badge
  - `verified` → green badge with checkmark
  - `rejected` → red badge

---

## Environment Setup

The developer needs to:

1. Create a Firebase project at https://console.firebase.google.com
2. Enable Firestore (start in test mode)
3. Generate a service account key (Project Settings → Service Accounts → Generate New Private Key)
4. Copy `.env.local.example` to `.env.local` and fill in values
5. Run `npm run dev` to start locally

---

## Commands Reference

```bash
# Development
npm run dev                  # Start Next.js dev server (port 3000)

# Seed data
curl -X POST http://localhost:3000/api/seed \
  -H "x-api-key: demo-api-key-2026"

# Test verification endpoint
curl http://localhost:3000/api/events/verify/evt_001 \
  -H "x-api-key: demo-api-key-2026"

# Build & Deploy
npm run build
firebase deploy
```

---

## What NOT to Build

- No user authentication (no login page, no user accounts)
- No real-time Firestore listeners (standard REST is fine)
- No file uploads
- No email notifications
- No mobile responsive design
- No dark mode
- No testing suite (demo tool — manual testing is sufficient)
- No CI/CD pipeline
- No error monitoring (Sentry, etc.)

---

## Quality Bar

This is a demo tool. The quality bar is:

- **It works reliably** — API returns correct data, forms submit successfully, seed data loads cleanly
- **It looks professional** — clean UI with shadcn/ui, no broken layouts, proper loading states
- **It's understandable** — a developer unfamiliar with the project can read the code and understand what's happening
- **It deploys easily** — single command Firebase deploy with no manual steps

Do not over-engineer. Do not add features not described in this document. Build exactly what's specified, make it work well, and stop.
