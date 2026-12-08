# Hanukkah Quiz Firestore Security Specification

## 1. Data Invariants
1. A room document `/rooms/{pin}` can only exist with a strict 6-digit numeric PIN (`^\d{6}$`) matching its document ID.
2. `rooms` cannot be listed (`allow list: if false`) so active game PINs cannot be scraped. Players must know the exact 6-digit PIN to read or join `/rooms/{pin}`.
3. `hostId`, `pin`, and `createdAt` on `/rooms/{pin}` are immutable after creation; `createdAt` and `updatedAt` must equal `request.time`.
4. A player document `/rooms/{pin}/players/{playerId}` can only be created if the parent room `/rooms/{pin}` exists (`exists(...)`), `id == playerId`, `roomPin == pin`, and initial `score == 0`, `streak == 0`, `correctCount == 0`.
5. No shadow/ghost fields are allowed on either `QuizRoom` or `QuizPlayer` (`keys().hasAll(...) && keys().hasOnly(...)` on create, `affectedKeys().hasOnly(...)` on update).
6. Every string field has strict `.size()` bounds; every numeric field (`questionIndex`, `score`, `streak`, `correctCount`, `lastAnswerIndex`, `lastAnswerPoints`) has strict range bounds.

## 2. Adversarial Payloads Tested ("Dirty Dozen")
1. **Invalid Room PIN**: Creating `/rooms/abc123` -> DENIED (`!isValidPin`)
2. **Room Scraping (`list`)**: Querying `collection(db, 'rooms')` -> DENIED (`allow list: if false`)
3. **Ghost Field on Room Create**: Adding `isAdmin: true` to `/rooms/123456` -> DENIED (`hasOnly`)
4. **Oversized Host ID**: `hostId` > 64 chars -> DENIED (`size() <= 64`)
5. **Invalid Phase Enum**: `phase: 'HACKED'` -> DENIED
6. **Out-of-Bounds Question Index**: `questionIndex: 99` -> DENIED (`0..29`)
7. **Host Hijack Update**: Changing `hostId` on `/rooms/123456` update -> DENIED (`incoming().hostId == existing().hostId`)
8. **Client-Forged Timestamp**: Setting `createdAt` to past date instead of `request.time` -> DENIED
9. **Orphaned Player**: Creating `/rooms/999999/players/p1` when room does not exist -> DENIED (`exists(...)`)
10. **Score Injection on Join**: Creating player with `score: 50000` -> DENIED (`score == 0`)
11. **Oversized Player Name**: `name` > 24 chars -> DENIED (`size() <= 24`)
12. **Out-of-Bounds Answer Index**: Updating `lastAnswerIndex: 7` -> DENIED (`-1..3`)
