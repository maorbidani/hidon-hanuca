import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  collection,
  doc,
  getDoc,
  limit,
  onSnapshot,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, testFirestoreConnection } from '../firebase';
import {
  AnswerIndex,
  HANUKKAH_QUESTIONS,
  QUESTION_DURATION_MS,
} from '../shared/quizData';
import {
  buildPlayerLastResult,
  buildRoomPublicState,
  calculateAnswerScore,
  FirestorePlayerDoc,
  FirestoreRoomDoc,
  generatePinCandidate,
  generateSessionId,
  isValidPinFormat,
  sanitizeAvatar,
  sanitizePlayerName,
} from '../utils/quizLogic';

const HOST_SESSION_KEY = 'hanukkah_quiz_host_session_v2';
const PLAYER_SESSION_KEY = 'hanukkah_quiz_player_session_v2';

export interface QuizSession {
  role: 'host' | 'player' | null;
  pin: string | null;
  hostId: string | null;
  playerId: string | null;
}

export function useQuizRoom() {
  const [dbReady, setDbReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [session, setSession] = useState<QuizSession>({
    role: null,
    pin: null,
    hostId: null,
    playerId: null,
  });

  const [roomDoc, setRoomDoc] = useState<FirestoreRoomDoc | null>(null);
  const [playerDocs, setPlayerDocs] = useState<FirestorePlayerDoc[]>([]);
  const [lockedAnswer, setLockedAnswer] = useState<AnswerIndex | null>(null);

  const clockOffsetRef = useRef<number>(0);
  const autoRevealTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const expireTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Boot connection check
  useEffect(() => {
    let active = true;
    void testFirestoreConnection().then((res) => {
      if (!active) return;
      setDbReady(true);
      if (!res.ok) {
        setErrorMsg('לא ניתן להתחבר למסד הנתונים כרגע. בדקו חיבור אינטרנט ונסו שוב.');
      }
    });
    return () => {
      active = false;
    };
  }, []);

  // Subscribe to live room document and players subcollection
  useEffect(() => {
    if (!session.pin || !session.role) {
      setRoomDoc(null);
      setPlayerDocs([]);
      return;
    }

    const pin = session.pin;
    const roomPath = `rooms/${pin}`;
    const playersPath = `rooms/${pin}/players`;

    const unsubRoom = onSnapshot(
      doc(db, 'rooms', pin),
      (snap) => {
        if (!snap.exists()) {
          sessionStorage.removeItem(HOST_SESSION_KEY);
          sessionStorage.removeItem(PLAYER_SESSION_KEY);
          setSession({ role: null, pin: null, hostId: null, playerId: null });
          setErrorMsg('החדר לא נמצא או נסגר.');
          setRoomDoc(null);
          return;
        }
        const data = snap.data() as FirestoreRoomDoc;
        setRoomDoc((prev) => {
          if (
            prev?.questionIndex !== data.questionIndex ||
            (prev?.phase !== 'QUESTION' && data.phase === 'QUESTION')
          ) {
            setLockedAnswer(null);
          }
          return data;
        });
      },
      (err) => {
        setErrorMsg('שגיאת סנכרון בחדר המשחק.');
        handleFirestoreError(err, OperationType.GET, roomPath);
      }
    );

    const playersQuery = query(
      collection(db, 'rooms', pin, 'players'),
      where('roomPin', '==', pin),
      limit(100)
    );

    const unsubPlayers = onSnapshot(
      playersQuery,
      (snap) => {
        const list: FirestorePlayerDoc[] = [];
        snap.forEach((d) => {
          list.push(d.data() as FirestorePlayerDoc);
        });
        setPlayerDocs(list);
      },
      (err) => {
        setErrorMsg('שגיאה בטעינת רשימת השחקנים.');
        handleFirestoreError(err, OperationType.LIST, playersPath);
      }
    );

    return () => {
      unsubRoom();
      unsubPlayers();
    };
  }, [session.pin, session.role]);

  // Derived public state
  const roomState = useMemo(() => {
    if (!roomDoc) return null;
    return buildRoomPublicState(roomDoc, playerDocs);
  }, [roomDoc, playerDocs]);

  const currentPlayerDoc = useMemo(() => {
    if (!session.playerId) return undefined;
    return playerDocs.find((p) => p.id === session.playerId);
  }, [playerDocs, session.playerId]);

  // Keep lockedAnswer synced if player already answered this question (e.g. after refresh)
  useEffect(() => {
    if (
      roomDoc &&
      currentPlayerDoc &&
      roomDoc.phase === 'QUESTION' &&
      currentPlayerDoc.lastAnswerQuestionIndex === roomDoc.questionIndex &&
      currentPlayerDoc.lastAnswerIndex >= 0 &&
      currentPlayerDoc.lastAnswerIndex <= 3
    ) {
      setLockedAnswer(currentPlayerDoc.lastAnswerIndex as AnswerIndex);
    } else if (roomDoc && roomDoc.phase !== 'QUESTION') {
      setLockedAnswer(null);
    }
  }, [roomDoc, currentPlayerDoc]);

  const yourResult = useMemo(() => {
    if (!roomState || session.role !== 'player') return null;
    return buildPlayerLastResult(roomState, currentPlayerDoc);
  }, [roomState, session.role, currentPlayerDoc]);

  // Host-side authoritative timer & auto-reveal when all players answer
  useEffect(() => {
    if (expireTimerRef.current) {
      clearTimeout(expireTimerRef.current);
      expireTimerRef.current = null;
    }
    if (autoRevealTimerRef.current) {
      clearTimeout(autoRevealTimerRef.current);
      autoRevealTimerRef.current = null;
    }

    if (
      session.role !== 'host' ||
      !roomDoc ||
      roomDoc.hostId !== session.hostId ||
      roomDoc.phase !== 'QUESTION'
    ) {
      return;
    }

    const pin = roomDoc.pin;
    const currentIdx = roomDoc.questionIndex;
    const remainingMs = Math.max(0, roomDoc.questionEndsAt - Date.now());

    expireTimerRef.current = setTimeout(() => {
      void updateDoc(doc(db, 'rooms', pin), {
        phase: 'REVEAL',
        questionEndsAt: 0,
        updatedAt: serverTimestamp(),
      }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `rooms/${pin}`));
    }, remainingMs + 150);

    const activePlayers = playerDocs.filter((p) => p.connected);
    const allAnswered =
      activePlayers.length > 0 &&
      activePlayers.every((p) => p.lastAnswerQuestionIndex === currentIdx);

    if (allAnswered) {
      autoRevealTimerRef.current = setTimeout(() => {
        void updateDoc(doc(db, 'rooms', pin), {
          phase: 'REVEAL',
          questionEndsAt: 0,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `rooms/${pin}`));
      }, 650);
    }

    return () => {
      if (expireTimerRef.current) clearTimeout(expireTimerRef.current);
      if (autoRevealTimerRef.current) clearTimeout(autoRevealTimerRef.current);
    };
  }, [session.role, session.hostId, roomDoc, playerDocs]);

  // --- Host Actions ---
  const createRoom = useCallback(async () => {
    setErrorMsg(null);
    setBusy(true);
    try {
      let pin = generatePinCandidate();
      for (let attempt = 0; attempt < 5; attempt += 1) {
        const existingSnap = await getDoc(doc(db, 'rooms', pin));
        if (!existingSnap.exists()) break;
        pin = generatePinCandidate();
      }

      const hostId = generateSessionId('host');
      await setDoc(doc(db, 'rooms', pin), {
        pin,
        hostId,
        phase: 'LOBBY',
        questionIndex: 0,
        questionStartedAt: 0,
        questionEndsAt: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      sessionStorage.setItem(HOST_SESSION_KEY, JSON.stringify({ pin, hostId }));
      setSession({ role: 'host', pin, hostId, playerId: null });
    } catch (err) {
      setErrorMsg('לא הצלחנו ליצור חדר חדש. נסו שוב בעוד רגע.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  }, []);

  const startQuestionAt = useCallback(
    async (pin: string, index: number) => {
      if (index >= HANUKKAH_QUESTIONS.length) {
        await updateDoc(doc(db, 'rooms', pin), {
          phase: 'PODIUM',
          questionStartedAt: 0,
          questionEndsAt: 0,
          updatedAt: serverTimestamp(),
        });
        return;
      }
      const now = Date.now();
      await updateDoc(doc(db, 'rooms', pin), {
        phase: 'QUESTION',
        questionIndex: index,
        questionStartedAt: now,
        questionEndsAt: now + QUESTION_DURATION_MS,
        updatedAt: serverTimestamp(),
      });
    },
    []
  );

  const startQuiz = useCallback(async () => {
    if (session.role !== 'host' || !session.pin) return;
    try {
      await startQuestionAt(session.pin, 0);
    } catch (err) {
      setErrorMsg('שגיאה בהתחלת החידון.');
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${session.pin}`);
    }
  }, [session, startQuestionAt]);

  const revealAnswer = useCallback(async () => {
    if (session.role !== 'host' || !session.pin) return;
    try {
      await updateDoc(doc(db, 'rooms', session.pin), {
        phase: 'REVEAL',
        questionEndsAt: 0,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${session.pin}`);
    }
  }, [session]);

  const skipQuestion = useCallback(async () => {
    if (session.role !== 'host' || !session.pin || !roomDoc) return;
    try {
      const nextIdx = roomDoc.phase === 'LOBBY' ? 0 : roomDoc.questionIndex + 1;
      await startQuestionAt(session.pin, nextIdx);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${session.pin}`);
    }
  }, [session, roomDoc, startQuestionAt]);

  const nextStep = useCallback(async () => {
    if (session.role !== 'host' || !session.pin || !roomDoc) return;
    try {
      if (roomDoc.phase === 'QUESTION') {
        await revealAnswer();
      } else if (roomDoc.phase === 'REVEAL') {
        if (roomDoc.questionIndex + 1 >= HANUKKAH_QUESTIONS.length) {
          await updateDoc(doc(db, 'rooms', session.pin), {
            phase: 'PODIUM',
            questionStartedAt: 0,
            questionEndsAt: 0,
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'rooms', session.pin), {
            phase: 'LEADERBOARD',
            updatedAt: serverTimestamp(),
          });
        }
      } else if (roomDoc.phase === 'LEADERBOARD') {
        await startQuestionAt(session.pin, roomDoc.questionIndex + 1);
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `rooms/${session.pin}`);
    }
  }, [session, roomDoc, revealAnswer, startQuestionAt]);

  const restartQuiz = useCallback(async () => {
    if (session.role !== 'host' || !session.pin) return;
    const pin = session.pin;
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'rooms', pin), {
        phase: 'LOBBY',
        questionIndex: 0,
        questionStartedAt: 0,
        questionEndsAt: 0,
        updatedAt: serverTimestamp(),
      });
      for (const p of playerDocs) {
        batch.update(doc(db, 'rooms', pin, 'players', p.id), {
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
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `rooms/${pin}`);
    }
  }, [session, playerDocs]);

  // --- Player Actions ---
  const joinRoom = useCallback(async (rawPin: string, rawName: string, rawAvatar: string) => {
    setErrorMsg(null);
    const cleanPin = rawPin.trim();
    const cleanName = sanitizePlayerName(rawName);
    const cleanAvatar = sanitizeAvatar(rawAvatar);

    if (!isValidPinFormat(cleanPin)) {
      setErrorMsg('קוד המשחק חייב להכיל בדיוק 6 ספרות.');
      return;
    }
    if (!cleanName) {
      setErrorMsg('אנא הזינו שם לפני ההצטרפות.');
      return;
    }

    setBusy(true);
    try {
      const roomSnap = await getDoc(doc(db, 'rooms', cleanPin));
      if (!roomSnap.exists()) {
        setErrorMsg('קוד המשחק לא נמצא. בדקו שהקוד נכון ונסו שוב.');
        return;
      }

      const playerId = generateSessionId('plr');
      await setDoc(doc(db, 'rooms', cleanPin, 'players', playerId), {
        id: playerId,
        roomPin: cleanPin,
        name: cleanName,
        avatar: cleanAvatar,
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
      });

      sessionStorage.setItem(PLAYER_SESSION_KEY, JSON.stringify({ pin: cleanPin, playerId }));
      setSession({ role: 'player', pin: cleanPin, hostId: null, playerId });
      setLockedAnswer(null);
    } catch (err) {
      setErrorMsg('לא ניתן להצטרף לחדר כרגע. נסו שוב.');
      console.error(err);
    } finally {
      setBusy(false);
    }
  }, []);

  const submitAnswer = useCallback(
    async (answerIndex: AnswerIndex) => {
      if (
        session.role !== 'player' ||
        !session.pin ||
        !session.playerId ||
        !roomDoc ||
        roomDoc.phase !== 'QUESTION' ||
        lockedAnswer !== null
      ) {
        return;
      }

      const pin = session.pin;
      const playerId = session.playerId;
      const qIdx = roomDoc.questionIndex;
      const q = HANUKKAH_QUESTIONS[qIdx];
      if (!q) return;

      // Optimistic instant lock-in in UI
      setLockedAnswer(answerIndex);

      const elapsedMs = Math.max(0, Date.now() - roomDoc.questionStartedAt);
      const isCorrect = answerIndex === q.correctIndex;
      const playerRef = doc(db, 'rooms', pin, 'players', playerId);

      try {
        await runTransaction(db, async (tx) => {
          const snap = await tx.get(playerRef);
          if (!snap.exists()) return;
          const cur = snap.data() as FirestorePlayerDoc;
          if (cur.lastAnswerQuestionIndex >= qIdx) {
            return; // Already answered this question
          }

          const { points, nextStreak } = calculateAnswerScore({
            isCorrect,
            elapsedMs,
            durationMs: QUESTION_DURATION_MS,
            currentStreak: cur.streak,
          });

          tx.update(playerRef, {
            score: Math.min(100000, cur.score + points),
            streak: nextStreak,
            correctCount: isCorrect ? Math.min(30, cur.correctCount + 1) : cur.correctCount,
            lastAnswerQuestionIndex: qIdx,
            lastAnswerIndex: answerIndex,
            lastAnswerCorrect: isCorrect,
            lastAnswerPoints: points,
            connected: true,
            updatedAt: serverTimestamp(),
          });
        });
      } catch (err) {
        setErrorMsg('שגיאה בשמירת התשובה.');
        handleFirestoreError(err, OperationType.UPDATE, `rooms/${pin}/players/${playerId}`);
      }
    },
    [session, roomDoc, lockedAnswer]
  );

  const leaveSession = useCallback(() => {
    sessionStorage.removeItem(HOST_SESSION_KEY);
    sessionStorage.removeItem(PLAYER_SESSION_KEY);
    setSession({ role: null, pin: null, hostId: null, playerId: null });
    setRoomDoc(null);
    setPlayerDocs([]);
    setLockedAnswer(null);
    setErrorMsg(null);
  }, []);

  const restoreHostSession = useCallback(() => {
    const raw = sessionStorage.getItem(HOST_SESSION_KEY);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw) as { pin: string; hostId: string };
      if (parsed.pin && parsed.hostId) {
        setSession({ role: 'host', pin: parsed.pin, hostId: parsed.hostId, playerId: null });
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }, []);

  const restorePlayerSession = useCallback(() => {
    const raw = sessionStorage.getItem(PLAYER_SESSION_KEY);
    if (!raw) return false;
    try {
      const parsed = JSON.parse(raw) as { pin: string; playerId: string };
      if (parsed.pin && parsed.playerId) {
        setSession({ role: 'player', pin: parsed.pin, hostId: null, playerId: parsed.playerId });
        return true;
      }
    } catch {
      return false;
    }
    return false;
  }, []);

  return {
    dbReady,
    busy,
    roomState,
    yourResult,
    lockedAnswer,
    errorMsg,
    clearError: () => setErrorMsg(null),
    session,
    clockOffsetRef,
    createRoom,
    joinRoom,
    startQuiz,
    skipQuestion,
    revealAnswer,
    nextStep,
    restartQuiz,
    submitAnswer,
    leaveSession,
    restoreHostSession,
    restorePlayerSession,
  };
}
