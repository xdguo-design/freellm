# Security Specification — FreeLLM WeChat Link Pool

## 1. Data Invariants
1. **Admin-Only Publishing**: Only verified administrators (`request.auth.token.email_verified == true` and either bootstrapped owner email `cindywang8812@gmail.com` or UID present in `/admins/{uid}`) may create, update, or delete records in `/links/{linkId}`.
2. **Draft Isolation**: Unauthenticated visitors and non-admin users may only `get` or `list` `/links/{linkId}` documents whose `status == 'published'`. Draft entries are visible exclusively to verified admins.
3. **Strict URL & Payload Hygiene**: Every `/links/{linkId}` write must validate `url` against `^https?://.+`, enforce bounded string lengths, cap `tags.size() <= 8`, enforce `authorId == request.auth.uid` on create (immutable thereafter), and bind `createdAt`/`updatedAt` strictly to `request.time`.
4. **PII Isolation**: `/subscribers/{userId}` documents contain user email addresses and may only be read or written by the matching verified owner (`request.auth.uid == userId`) or a verified admin.
5. **No Self-Assigned Admin**: `/admins/{adminId}` denies all client writes (`create`, `update`, `delete`) and `list` queries.

## 2. The "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. **Unverified Admin Email Spoof**: Signed-in user with `email: "cindywang8812@gmail.com"` and `email_verified: false` attempts `create` on `/links/test-1`.
2. **Non-Admin Link Publish**: Verified regular user (`uid: "user-2"`) attempts `create` on `/links/spam-1`.
3. **Shadow Field Injection**: Verified admin sends valid link payload plus ghost key `isVerified: true` on `/links/shadow-1`.
4. **JavaScript Scheme XSS URL**: Verified admin sends `url: "javascript:alert(1)"` on `/links/xss-1`.
5. **Oversized Title DoW**: Verified admin sends a 500-char `title` exceeding `maxLength: 160` on `/links/big-1`.
6. **ID Poisoning**: Verified admin attempts `create` on `/links/bad$id/with spaces` or 200-char ID.
7. **Unbounded Tags Array**: Verified admin sends 15 elements in `tags` (exceeds `size() <= 8`).
8. **Author Spoofing**: Verified admin sets `authorId: "someone-else"` instead of `request.auth.uid`.
9. **Client-Forged Timestamp**: Verified admin sets `createdAt` to a past timestamp instead of `serverTimestamp()`.
10. **Immutable Author Mutation**: Verified admin attempts `update` changing `authorId` or `createdAt` on `/links/existing-1`.
11. **PII Cross-User Read**: Regular verified user (`uid: "user-2"`) attempts `get` on `/subscribers/user-1`.
12. **Privilege Escalation**: Regular user attempts `create` on `/admins/user-2` with `{ role: "admin" }`.
