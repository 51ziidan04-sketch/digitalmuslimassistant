# Security Specification — Digital Muslim Assistant Firestore Rules

## 1. Data Invariants
1. **Strict Ownership Isolation**: Every document under `/users/{userId}` and its subcollections (`private`, `screenEntries`, `challenges`, `reflections`, `activities`) is readable and writable exclusively by the authenticated, email-verified user whose `request.auth.uid === userId`.
2. **PII Isolation**: User email addresses and avatar URLs are stored strictly in `/users/{userId}/private/info` (`docId == 'info'`), separated from `/users/{userId}` preferences, and `allow list` on `private` is disabled.
3. **Master Gate Sync**: Subcollection writes require the parent `/users/{userId}` document to exist and belong to `request.auth.uid`.
4. **Immutable Lineage & Server Timestamps**: `uid`, `ownerId`, `id`, and `createdAt` cannot be modified after creation, and `createdAt`/`updatedAt` must equal `request.time`.
5. **Bounded Types & Strict Keys**: Every collection enforces `keys().hasAll(...) && keys().hasOnly(...)` on create and `affectedKeys().hasOnly(...)` on update, with strict string `.size()` and regex ID checks (`^[a-zA-Z0-9_\-]+$`).

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Cross-User Profile Read (`GET /users/otherUid`)**: Unowned read -> `PERMISSION_DENIED`.
2. **Cross-User Private PII Read (`GET /users/otherUid/private/info`)**: Unowned PII read -> `PERMISSION_DENIED`.
3. **Blanket List Scraping (`LIST /users/otherUid/screenEntries`)**: Unowned or non-owner-filtered query -> `PERMISSION_DENIED`.
4. **Unverified Email Spoof (`CREATE /users/uid` with `email_verified: false`)**: Rejected by `isSignedIn()` -> `PERMISSION_DENIED`.
5. **Shadow / Ghost Field Injection (`CREATE /users/uid` with `isAdmin: true` or `role: "admin"`)**: Rejected by `hasOnly(...)` -> `PERMISSION_DENIED`.
6. **UID Identity Spoofing (`CREATE /users/uid/screenEntries/e1` with `ownerId: "victimUid"`)**: Rejected by `ownerId == request.auth.uid` -> `PERMISSION_DENIED`.
7. **Orphan Subcollection Write (`CREATE /users/uid/reflections/r1` without parent `/users/uid`)**: Rejected by `hasValidUserParent(userId)` -> `PERMISSION_DENIED`.
8. **ID Poisoning (`CREATE /users/uid/screenEntries/bad$id_1500bytes...`)**: Rejected by `isValidId()` -> `PERMISSION_DENIED`.
9. **Client Timestamp Forgery (`CREATE /users/uid` with backdated `createdAt`)**: Rejected by `createdAt == request.time` -> `PERMISSION_DENIED`.
10. **Immutable Field Tampering (`UPDATE /users/uid` changing `uid` or `createdAt`)**: Rejected by `affectedKeys().hasOnly(...)` and immutability checks -> `PERMISSION_DENIED`.
11. **Value / Type Poisoning (`UPDATE /users/uid` setting `dailyGoalMinutes: 99999` or `displayName: 123`)**: Rejected by `isValidUserProfile(incoming())` -> `PERMISSION_DENIED`.
12. **Unbounded Array / Payload Exhaustion (`CREATE /users/uid/challenges/c1` with >366 items or invalid array element)**: Rejected by list `.size() <= 366` and element check -> `PERMISSION_DENIED`.
