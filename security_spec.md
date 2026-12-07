# Security Specification & Payload-First TDD

## 1. Data Invariants
- Every `/users/{userId}` document belongs exclusively to the verified Firebase user (`request.auth.uid == userId` and `request.auth.token.email_verified == true`), isolating PII (`email`, `photoURL`) from all other users.
- Every subcollection document (`dailyLogs`, `mealEntries`, `workoutLogs`, `aiPlans`, `chatMessages`) requires the parent `/users/{userId}` document to exist (`exists(...)`) and requires `ownerId == request.auth.uid`.
- All timestamps (`createdAt`, `updatedAt`) are strictly verified against `request.time`, and immutable fields (`uid`, `ownerId`, `createdAt`, `dateKey`) cannot be mutated after creation.
- All document IDs are validated with `isValidId()` (`^[a-zA-Z0-9_\-]+$`, max 128 chars), and every string and array enforces explicit `.size()` bounds.

## 2. Dirty Dozen Adversarial Payloads
1. Cross-user profile read (`GET /users/victimUid` as `attackerUid`) -> PERMISSION_DENIED
2. Unverified email write (`CREATE /users/userUid` with `email_verified: false`) -> PERMISSION_DENIED
3. Shadow field injection (`CREATE /users/userUid` with extra `isAdmin: true`) -> PERMISSION_DENIED
4. Identity spoofing (`CREATE /users/userUid/mealEntries/m1` with `ownerId: "victimUid"`) -> PERMISSION_DENIED
5. Client-forged timestamp (`CREATE /users/userUid/mealEntries/m1` with `createdAt` != `request.time`) -> PERMISSION_DENIED
6. Oversized ID poisoning (`CREATE /users/userUid/mealEntries/<2000-char-id>`) -> PERMISSION_DENIED
7. Oversized payload string (`CREATE /users/userUid/chatMessages/c1` with 10KB `content`) -> PERMISSION_DENIED
8. Unbounded array injection (`CREATE /users/userUid/aiPlans/p1` with `mealsSchedule.size() > 12`) -> PERMISSION_DENIED
9. Invalid enum goal (`UPDATE /users/userUid` with `goal: "hacked_goal"`) -> PERMISSION_DENIED
10. Immutable ownerId mutation (`UPDATE /users/userUid/dailyLogs/2026-12-06` changing `ownerId`) -> PERMISSION_DENIED
11. Blanket collection list attempt (`LIST /users` as signed-in user) -> PERMISSION_DENIED
12. Orphaned subcollection write (`CREATE /users/noProfileUid/mealEntries/m1` before `/users/noProfileUid` exists) -> PERMISSION_DENIED
