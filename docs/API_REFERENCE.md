# FakeHR — API Reference

## Base URL

```
Local:      http://localhost:3000/api
Production: https://<project-id>.web.app/api
```

## Authentication

All API requests require the `x-api-key` header:

```
x-api-key: demo-api-key-2026
```

Requests without a valid key receive a `401 Unauthorized` response.

## Response Format

All responses use a consistent JSON envelope.

**Success:**

```json
{
  "data": { ... },
  "meta": { "count": 10 }
}
```

**Error:**

```json
{
  "error": {
    "code": "NOT_FOUND",
    "message": "Employee not found"
  }
}
```

---

## Employees

### List Employees

```
GET /api/employees
```

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `department` | string | Filter by department ID |
| `status` | string | Filter by status: `active` or `inactive` |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "emp_001",
      "haloId": "halo_0x7a3b...",
      "firstName": "Jordan",
      "lastName": "Rivera",
      "email": "jordan.rivera@meridiantech.io",
      "avatarUrl": null,
      "departmentId": "dept_marketing",
      "currentTitle": "Marketing Manager",
      "currentLevel": "Manager",
      "startDate": "2024-03-15T00:00:00Z",
      "status": "active",
      "createdAt": "2024-03-15T00:00:00Z",
      "updatedAt": "2026-02-01T00:00:00Z"
    }
  ],
  "meta": { "count": 12 }
}
```

---

### Get Employee

```
GET /api/employees/:id
```

**Response:** `200 OK`

Returns a single employee object. `404` if not found.

---

### Create Employee

```
POST /api/employees
```

**Request Body:**

```json
{
  "firstName": "Taylor",
  "lastName": "Brooks",
  "email": "taylor.brooks@meridiantech.io",
  "departmentId": "dept_engineering",
  "currentTitle": "Software Engineer",
  "currentLevel": "IC2",
  "startDate": "2026-02-05T00:00:00Z"
}
```

**Response:** `201 Created`

---

### Update Employee

```
PATCH /api/employees/:id
```

**Request Body:** Partial employee fields.

**Response:** `200 OK`

---

## Career Events

### List Events for Employee

```
GET /api/employees/:id/events
```

**Query Parameters:**

| Param | Type | Description |
|-------|------|-------------|
| `type` | CareerEventType | Filter by event type |
| `status` | VerificationStatus | Filter by verification status |

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "evt_001",
      "employeeId": "emp_001",
      "type": "promotion",
      "title": "Promoted to Marketing Manager",
      "description": "Recognized for outstanding Q4 campaign performance",
      "metadata": {
        "previousTitle": "Marketing Specialist",
        "newTitle": "Marketing Manager",
        "previousLevel": "IC3",
        "newLevel": "Manager",
        "effectiveDate": "2026-02-01T00:00:00Z"
      },
      "occurredAt": "2026-02-01T00:00:00Z",
      "verificationStatus": "verified",
      "haloTransactionHash": "0xabc123...",
      "createdAt": "2026-02-01T00:00:00Z"
    }
  ],
  "meta": { "count": 5 }
}
```

---

### Get Single Event

```
GET /api/events/:eventId
```

**Response:** `200 OK`

---

### Create Career Event

```
POST /api/employees/:id/events
```

**Request Body:**

```json
{
  "type": "promotion",
  "title": "Promoted to Senior Engineer",
  "description": "Annual promotion cycle",
  "metadata": {
    "previousTitle": "Software Engineer",
    "newTitle": "Senior Software Engineer",
    "previousLevel": "IC2",
    "newLevel": "Senior",
    "effectiveDate": "2026-02-05T00:00:00Z"
  },
  "occurredAt": "2026-02-05T00:00:00Z"
}
```

**Side Effects:** If `type` is `promotion` or `role_change`, the employee's `currentTitle` and `currentLevel` fields are automatically updated.

**Response:** `201 Created`

---

### Verify Event (HALO Integration)

```
GET /api/events/verify/:eventId
```

This is the **primary integration endpoint** for HALO. Returns the full verification payload with HMAC signature.

**Response:** `200 OK`

```json
{
  "verified": true,
  "event": {
    "id": "evt_001",
    "employeeId": "emp_001",
    "type": "promotion",
    "title": "Promoted to Marketing Manager",
    "metadata": { ... },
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
    "currentTitle": "Marketing Manager",
    "haloId": "halo_0x7a3b..."
  },
  "signature": "a1b2c3d4e5f6...",
  "timestamp": "2026-02-05T14:30:00Z"
}
```

**Signature Verification:**

The `signature` field is `HMAC-SHA256(JSON.stringify(payload_without_signature), FAKEHR_HMAC_SECRET)`.

HALO should reconstruct the payload (excluding the `signature` and `timestamp` fields) and verify the HMAC matches using the shared secret.

---

### Update Event Status

```
PATCH /api/events/:eventId/status
```

Called by HALO after writing the endorsement to the blockchain.

**Request Body:**

```json
{
  "verificationStatus": "verified",
  "haloTransactionHash": "0xabc123def456..."
}
```

**Response:** `200 OK`

---

## Certifications

### List Certifications

```
GET /api/employees/:id/certifications
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "cert_001",
      "employeeId": "emp_003",
      "name": "AWS Solutions Architect Associate",
      "issuingBody": "Amazon Web Services",
      "dateEarned": "2025-06-15T00:00:00Z",
      "expirationDate": "2028-06-15T00:00:00Z",
      "verificationUrl": "https://aws.amazon.com/verification/...",
      "careerEventId": "evt_010"
    }
  ],
  "meta": { "count": 3 }
}
```

---

### Add Certification

```
POST /api/employees/:id/certifications
```

**Request Body:**

```json
{
  "name": "Kubernetes Administrator (CKA)",
  "issuingBody": "Cloud Native Computing Foundation",
  "dateEarned": "2026-01-20T00:00:00Z",
  "expirationDate": "2029-01-20T00:00:00Z",
  "verificationUrl": null
}
```

**Side Effects:** Automatically creates a `certification` type Career Event.

**Response:** `201 Created` — Returns both the certification and the created career event.

```json
{
  "data": {
    "certification": { ... },
    "careerEvent": { ... }
  }
}
```

---

## Performance Reviews

### List Reviews

```
GET /api/employees/:id/reviews
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "rev_001",
      "employeeId": "emp_005",
      "reviewPeriod": "Annual 2025",
      "overallRating": 4,
      "strengths": ["Technical leadership", "Mentoring"],
      "growthAreas": ["Cross-team communication"],
      "reviewerName": "Alex Chen",
      "careerEventId": "evt_015"
    }
  ],
  "meta": { "count": 2 }
}
```

---

### Create Review

```
POST /api/employees/:id/reviews
```

**Request Body:**

```json
{
  "reviewPeriod": "Q1 2026",
  "overallRating": 5,
  "strengths": ["Innovation", "Delivery speed", "Team collaboration"],
  "growthAreas": ["Documentation"],
  "reviewerName": "Samira Patel"
}
```

**Side Effects:** Automatically creates a `performance_review` type Career Event.

**Response:** `201 Created`

---

## Departments

### List Departments

```
GET /api/departments
```

**Response:** `200 OK`

```json
{
  "data": [
    {
      "id": "dept_engineering",
      "name": "Engineering",
      "managerId": "emp_002"
    },
    {
      "id": "dept_product",
      "name": "Product",
      "managerId": "emp_006"
    }
  ],
  "meta": { "count": 4 }
}
```

---

## Seed Data

### Reset Seed Data

```
POST /api/seed
```

Deletes all existing data and re-populates with the default seed dataset. Use this before demos to ensure a clean state.

**Response:** `200 OK`

```json
{
  "data": {
    "seeded": true,
    "counts": {
      "departments": 4,
      "employees": 12,
      "careerEvents": 45,
      "certifications": 8,
      "performanceReviews": 15
    }
  }
}
```

---

## Error Codes

| Code | HTTP Status | Description |
|------|-------------|-------------|
| `UNAUTHORIZED` | 401 | Missing or invalid API key |
| `NOT_FOUND` | 404 | Resource does not exist |
| `VALIDATION_ERROR` | 400 | Request body failed validation |
| `INTERNAL_ERROR` | 500 | Unexpected server error |

---

## Event Type Metadata Schemas

Each career event type expects specific fields in the `metadata` object.

### promotion

```json
{
  "previousTitle": "string",
  "newTitle": "string",
  "previousLevel": "EmployeeLevel",
  "newLevel": "EmployeeLevel",
  "effectiveDate": "ISO8601"
}
```

### certification

```json
{
  "certificationName": "string",
  "issuingBody": "string",
  "certificationId": "string"
}
```

### role_change

```json
{
  "previousTitle": "string",
  "newTitle": "string",
  "previousDepartment": "string (optional)",
  "newDepartment": "string (optional)",
  "reason": "string"
}
```

### performance_review

```json
{
  "reviewPeriod": "string",
  "overallRating": "number (1-5)",
  "reviewerId": "string"
}
```

### award

```json
{
  "awardName": "string",
  "awardedBy": "string",
  "category": "string (optional)"
}
```

### project_milestone

```json
{
  "projectName": "string",
  "milestone": "string",
  "role": "string"
}
```

### skill_endorsement

```json
{
  "skill": "string",
  "endorsedBy": "string",
  "proficiencyLevel": "beginner | intermediate | advanced | expert"
}
```

### onboarding

```json
{
  "hireDate": "ISO8601",
  "department": "string",
  "title": "string",
  "level": "EmployeeLevel"
}
```
