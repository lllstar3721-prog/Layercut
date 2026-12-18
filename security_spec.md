# LayerCut Pro Security Specification

## Phase 0 — Data Invariants
1. **Default Deny**: Every path not explicitly matched is denied for both read and write.
2. **Owner-Only PII**: `/users/{userId}` holds email and profile photo metadata. Only the authenticated user with `request.auth.uid == userId` may read, create, or update their own profile.
3. **Verified Email Writes**: All writes require `request.auth != null && request.auth.token.email_verified == true`.
4. **Immutable Ownership & Creation Timestamps**: `uid` and `createdAt` cannot be modified after creation. `reporterId` and `createdAt` on `/supportReports/{reportId}` are immutable; reports are append-only (no client update/delete).
5. **Bounded Inputs**: Every document ID and string field enforces strict character/length limits matching `firebase-blueprint.json`.
6. **Server Timestamps**: `createdAt` and `updatedAt` must equal `request.time`.

## The Dirty Dozen Payloads (Must All Yield PERMISSION_DENIED)
1. **Unauthenticated read of `/users/alice`**: `{ auth: null }` → denied.
2. **Cross-user read of `/users/alice` by `bob`**: `{ auth: { uid: "bob" } }` → denied.
3. **Unverified email write to `/users/alice`**: `{ auth: { uid: "alice", token: { email_verified: false } } }` → denied.
4. **UID spoofing on `/users/alice`**: `{ uid: "bob", ... }` → denied.
5. **Shadow field on `/users/alice`**: `{ uid: "alice", isAdmin: true, ... }` → denied by `hasOnly`.
6. **Client-forged timestamp on `/users/alice`**: `{ createdAt: "2020-01-01T00:00:00Z", ... }` → denied by `== request.time`.
7. **Oversized `displayName` (>100 chars) on `/users/alice`**: → denied.
8. **Invalid ID with spaces/symbols**: `/users/bad!id` → denied by `isValidId`.
9. **Listing `/users` collection**: → denied (no `allow list` on `/users`).
10. **Support report spoofing `reporterId`**: `{ reporterId: "someoneElse", ... }` → denied.
11. **Support report with invalid status**: `{ status: "resolved", ... }` → denied on create.
12. **Mutating or deleting an existing `/supportReports/{id}`**: → denied (no update/delete allowed).
