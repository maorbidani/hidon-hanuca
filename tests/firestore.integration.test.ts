import { describe, expect, it } from 'vitest';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocFromServer,
  getDocs,
  limit,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../src/firebase';
import { HANUKKAH_QUESTIONS, QUESTION_DURATION_MS } from '../src/shared/quizData';
import {
  calculateAnswerScore,
  FirestorePlayerDoc,
  FirestoreRoomDoc,
  generatePinCandidate,
  generateSessionId,
} from '../src/utils/quizLogic';

async function expectPermissionDenied(promise: Promise<unknown>) {
  let failed = false;
  try {
    await promise;
  } catch (err) {
    failed = true;
    const msg = err instanceof Error ? err.message : String(err);
    expect(msg.toLowerCase()).toMatch(/permission|insufficient|missing|invalid/);
  }
  expect(failed).toBe(true);
}

describe('Live Firestore Database Integration, 10-Player E2E & Security Rules Regression', () => {
  const testPin = generatePinCandidate();
  const hostId = generateSessionId('host');
  const playerIds = Array.from({ length: 10 }, (_, idx) => generateSessionId(`plr${idx + 1}`));

  it('connects to the live Firestore database instance', async () => {
    const snap = await getDocFromServer(doc(db, 'test', 'connection'));
    expect(snap).toBeDefined();
  });

  it('runs a full 10-player concurrent E2E quiz lifecycle (Create -> Join 10 Phones -> Answer -> Skip -> Reveal -> Restart)', async () => {
    // 1. Host creates room
    await setDoc(doc(db, 'rooms', testPin), {
      pin: testPin,
      hostId,
      phase: 'LOBBY',
      questionIndex: 0,
      questionStartedAt: 0,
      questionEndsAt: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    const roomSnap = await getDoc(doc(db, 'rooms', testPin));
    expect(roomSnap.exists()).toBe(true);
    expect((roomSnap.data() as FirestoreRoomDoc).phase).toBe('LOBBY');

    // 2. 10 players on separate phones join concurrently using the 6-digit PIN
    await Promise.all(
      playerIds.map((pid, idx) =>
        setDoc(doc(db, 'rooms', testPin, 'players', pid), {
          id: pid,
          roomPin: testPin,
          name: `מתחרה ${idx + 1}`,
          avatar: 'dreidel',
          score: 0,
          streak: 0,
          correctCount: 0,
          lastAnswerQuestionIndex: -1,
          lastAnswerIndex: -1,
          lastAnswerCorrect: false,
          lastAnswerPoints: 0,
          connected: true,
          joinedAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      )
    );

    const playersListSnap = await getDocs(
      query(collection(db, 'rooms', testPin, 'players'), where('roomPin', '==', testPin), limit(100))
    );
    expect(playersListSnap.size).toBe(10);

    // 3. Host starts Question 0 (20s timer)
    const q0Start = Date.now();
    await updateDoc(doc(db, 'rooms', testPin), {
      phase: 'QUESTION',
      questionIndex: 0,
      questionStartedAt: q0Start,
      questionEndsAt: q0Start + QUESTION_DURATION_MS,
      updatedAt: serverTimestamp(),
    });

    // 4. All 10 players tap colored buttons concurrently on their phones
    const correctIdx0 = HANUKKAH_QUESTIONS[0].correctIndex;
    await Promise.all(
      playerIds.map((pid, idx) => {
        const chosenIdx = idx < 6 ? correctIdx0 : ((correctIdx0 + 1) % 4);
        const isCorrect = chosenIdx === correctIdx0;
        const playerRef = doc(db, 'rooms', testPin, 'players', pid);

        return runTransaction(db, async (tx) => {
          const snap = await tx.get(playerRef);
          const cur = snap.data() as FirestorePlayerDoc;
          const { points, nextStreak } = calculateAnswerScore({
            isCorrect,
            elapsedMs: (idx + 1) * 1200,
            currentStreak: cur.streak,
          });
          tx.update(playerRef, {
            score: cur.score + points,
            streak: nextStreak,
            correctCount: isCorrect ? cur.correctCount + 1 : cur.correctCount,
            lastAnswerQuestionIndex: 0,
            lastAnswerIndex: chosenIdx,
            lastAnswerCorrect: isCorrect,
            lastAnswerPoints: points,
            connected: true,
            updatedAt: serverTimestamp(),
          });
        });
      })
    );

    const afterQ0Snap = await getDocs(
      query(collection(db, 'rooms', testPin, 'players'), where('roomPin', '==', testPin), limit(100))
    );
    const allPlayersAfterQ0 = afterQ0Snap.docs.map((d) => d.data() as FirestorePlayerDoc);
    const correctPlayers = allPlayersAfterQ0.filter((p) => p.lastAnswerCorrect);
    expect(correctPlayers).toHaveLength(6);
    expect(allPlayersAfterQ0.every((p) => p.lastAnswerQuestionIndex === 0)).toBe(true);

    // 5. Security Regression: Player cannot double-score on Question 0!
    await expectPermissionDenied(
      updateDoc(doc(db, 'rooms', testPin, 'players', playerIds[0]), {
        score: 1800,
        streak: 2,
        correctCount: 2,
        lastAnswerQuestionIndex: 0,
        lastAnswerIndex: correctIdx0,
        lastAnswerCorrect: true,
        lastAnswerPoints: 900,
        connected: true,
        updatedAt: serverTimestamp(),
      })
    );

    // 6. Host transitions to REVEAL, then tests SKIP directly to Question 2
    await updateDoc(doc(db, 'rooms', testPin), {
      phase: 'REVEAL',
      questionEndsAt: 0,
      updatedAt: serverTimestamp(),
    });

    const q2Start = Date.now();
    await updateDoc(doc(db, 'rooms', testPin), {
      phase: 'QUESTION',
      questionIndex: 2,
      questionStartedAt: q2Start,
      questionEndsAt: q2Start + QUESTION_DURATION_MS,
      updatedAt: serverTimestamp(),
    });
    const skippedSnap = await getDoc(doc(db, 'rooms', testPin));
    expect((skippedSnap.data() as FirestoreRoomDoc).questionIndex).toBe(2);

    // 7. Host restarts round (batch reset for all 10 players)
    const batch = writeBatch(db);
    batch.update(doc(db, 'rooms', testPin), {
      phase: 'LOBBY',
      questionIndex: 0,
      questionStartedAt: 0,
      questionEndsAt: 0,
      updatedAt: serverTimestamp(),
    });
    for (const pid of playerIds) {
      batch.update(doc(db, 'rooms', testPin, 'players', pid), {
        score: 0,
        streak: 0,
        correctCount: 0,
        lastAnswerQuestionIndex: -1,
        lastAnswerIndex: -1,
        lastAnswerCorrect: false,
        lastAnswerPoints: 0,
        updatedAt: serverTimestamp(),
      });
    }
    await batch.commit();

    const resetPlayersSnap = await getDocs(
      query(collection(db, 'rooms', testPin, 'players'), where('roomPin', '==', testPin), limit(100))
    );
    expect(resetPlayersSnap.docs.every((d) => (d.data() as FirestorePlayerDoc).score === 0)).toBe(true);
  }, 20_000);

  it('enforces Firestore security rules against adversarial ("Dirty Dozen") attacks', async () => {
    // 1. Invalid non-numeric PIN
    await expectPermissionDenied(
      setDoc(doc(db, 'rooms', 'abc123'), {
        pin: 'abc123',
        hostId,
        phase: 'LOBBY',
        questionIndex: 0,
        questionStartedAt: 0,
        questionEndsAt: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // 2. Listing all rooms is blocked (prevents PIN scraping)
    await expectPermissionDenied(getDocs(query(collection(db, 'rooms'), limit(10))));

    // 3. Ghost / shadow field injection on room create
    const badPin = generatePinCandidate();
    await expectPermissionDenied(
      setDoc(doc(db, 'rooms', badPin), {
        pin: badPin,
        hostId,
        phase: 'LOBBY',
        questionIndex: 0,
        questionStartedAt: 0,
        questionEndsAt: 0,
        isAdmin: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // 4. Host hijack attempt (changing immutable hostId)
    await expectPermissionDenied(
      updateDoc(doc(db, 'rooms', testPin), {
        hostId: 'attacker_99999999',
        updatedAt: serverTimestamp(),
      })
    );

    // 5. Orphaned player creation on nonexistent room
    await expectPermissionDenied(
      setDoc(doc(db, 'rooms', '000001', 'players', generateSessionId('plr')), {
        id: 'plr_orphan1234',
        roomPin: '000001',
        name: 'Orphan',
        avatar: 'dreidel',
        score: 0,
        streak: 0,
        correctCount: 0,
        lastAnswerQuestionIndex: -1,
        lastAnswerIndex: -1,
        lastAnswerCorrect: false,
        lastAnswerPoints: 0,
        connected: true,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // 6. Score tampering on player join
    const cheatPid = generateSessionId('plr');
    await expectPermissionDenied(
      setDoc(doc(db, 'rooms', testPin, 'players', cheatPid), {
        id: cheatPid,
        roomPin: testPin,
        name: 'Cheater',
        avatar: 'dreidel',
        score: 50000,
        streak: 0,
        correctCount: 0,
        lastAnswerQuestionIndex: -1,
        lastAnswerIndex: -1,
        lastAnswerCorrect: false,
        lastAnswerPoints: 0,
        connected: true,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // 7. Oversized player name (>24 chars)
    const longPid = generateSessionId('plr');
    await expectPermissionDenied(
      setDoc(doc(db, 'rooms', testPin, 'players', longPid), {
        id: longPid,
        roomPin: testPin,
        name: 'א'.repeat(30),
        avatar: 'dreidel',
        score: 0,
        streak: 0,
        correctCount: 0,
        lastAnswerQuestionIndex: -1,
        lastAnswerIndex: -1,
        lastAnswerCorrect: false,
        lastAnswerPoints: 0,
        connected: true,
        joinedAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      })
    );

    // 8. Delete room is denied
    await expectPermissionDenied(deleteDoc(doc(db, 'rooms', testPin)));
  }, 20_000);
});
