# Firestore Security Specification

## Data Invariants
1. Customer profiles in `/users/{userId}` can only be read or created by the authenticated user matching `userId` (`request.auth.uid == userId`) or a verified admin. Self-registered users can only create profiles with `role == "customer"`.
2. Orders in `/orders/{orderId}` require an authenticated user (`request.auth.uid == incoming().userId`) with initial `status == "confirmed"` and server timestamp `createdAt == request.time`. Only verified admins may update order status.
3. Catalog `/products/{productId}`, `/announcements/{announcementId}`, and `/presentations/{presentationId}` only permit public `list` queries where `resource.data.published == true` or `resource.data.active == true`, and only verified admins may create, update, or delete items.
4. Support threads in `/supportThreads/{threadId}` require `threadId == request.auth.uid` on customer creation/access and restrict message subcollection reads/writes via parent thread ownership (`get()` Master Gate) or verified admin (`isAdmin()`). Customers cannot spoof `senderRole == "owner"`.
5. Every string field enforces strict `.size()` bounds, `presentations.slides` is bounded to 1–40 map items, every document enforces `keys().hasAll(...)` and `keys().hasOnly(...)`, and every path ID enforces `isValidId()`.

## Adversarial Test Payloads ("Dirty Dozen")
1. Unauthenticated read on `/users/u1` -> PERMISSION_DENIED
2. Cross-user read on `/users/otherUid` -> PERMISSION_DENIED
3. Role escalation on `/users/u1` with `role: "admin"` -> PERMISSION_DENIED
4. Shadow field injection on `/users/u1` with `isVerified: true` -> PERMISSION_DENIED
5. Spoofed `userId` on `/orders/o1` (`userId != request.auth.uid`) -> PERMISSION_DENIED
6. Terminal status bypass on `/orders/o1` create (`status: "delivered"`) -> PERMISSION_DENIED
7. Forged `createdAt` timestamp on `/orders/o1` (`createdAt != request.time`) -> PERMISSION_DENIED
8. Oversized string (> 300 chars) in `shippingAddress` on `/orders/o1` -> PERMISSION_DENIED
9. Non-admin write on `/products/p1` or `/presentations/deck1` -> PERMISSION_DENIED
10. Unverified admin email spoof (`email == admin`, `email_verified == false`) on `/products/p1` -> PERMISSION_DENIED
11. Unscoped `list` on `/orders` or `/supportThreads` without `userId/customerUid == request.auth.uid` -> PERMISSION_DENIED
12. Invalid path ID (`../etc` or > 128 chars) on `/orders/{orderId}` or `/supportThreads/{threadId}` -> PERMISSION_DENIED
13. Customer spoofing `senderRole: "owner"` on `/supportThreads/{uid}/messages/m1` -> PERMISSION_DENIED
14. Cross-user read/write on `/supportThreads/otherUid/messages/m1` -> PERMISSION_DENIED
15. Non-admin read of unpublished deck (`published: false`) on `/presentations/deck1` -> PERMISSION_DENIED

