import {
  AnswerIndex,
  GamePhase,
  HANUKKAH_QUESTIONS,
  PLAYER_AVATARS,
  PlayerLastResult,
  PlayerPublic,
  QUESTION_DURATION_MS,
  RevealData,
  RoomPublicState,
} from '../shared/quizData';

export interface FirestoreRoomDoc {
  pin: string;
  hostId: string;
  phase: GamePhase;
  questionIndex: number;
  questionStartedAt: number;
  questionEndsAt: number;
}

export interface FirestorePlayerDoc {
  id: string;
  roomPin: string;
  name: string;
  avatar: string;
  score: number;
  streak: number;
  correctCount: number;
  lastAnswerQuestionIndex: number;
  lastAnswerIndex: number;
  lastAnswerCorrect: boolean;
  lastAnswerPoints: number;
  connected: boolean;
}

export const PIN_REGEX = /^\d{6}$/;
export const ID_REGEX = /^[a-zA-Z0-9_-]{8,64}$/;
export const MAX_PLAYER_NAME_LENGTH = 24;
export const ALLOWED_AVATARS = new Set(PLAYER_AVATARS.map((a) => a.id));

export function isValidPinFormat(pin: string): boolean {
  return PIN_REGEX.test(pin.trim());
}

export function sanitizePlayerName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, MAX_PLAYER_NAME_LENGTH);
}

export function sanitizeAvatar(avatar: string): string {
  return ALLOWED_AVATARS.has(avatar) ? avatar : 'dreidel';
}

export function generatePinCandidate(): string {
  return String(Math.floor(100000 + Math.random() * 900000));
}

export function generateSessionId(prefix: string): string {
  const rand =
    typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 16)
      : Math.random().toString(36).slice(2, 14) + Date.now().toString(36);
  return `${prefix}_${rand}`;
}

export function calculateAnswerScore(params: {
  isCorrect: boolean;
  elapsedMs: number;
  durationMs?: number;
  currentStreak: number;
}): {
  points: number;
  nextStreak: number;
  streakBonus: number;
} {
  const durationMs = params.durationMs ?? QUESTION_DURATION_MS;
  if (!params.isCorrect) {
    return { points: 0, nextStreak: 0, streakBonus: 0 };
  }

  const clampedElapsed = Math.max(0, Math.min(durationMs, params.elapsedMs));
  const remainingRatio = Math.max(0, 1 - clampedElapsed / durationMs);
  const speedPoints = Math.round(500 + 500 * remainingRatio);
  const nextStreak = Math.min(30, params.currentStreak + 1);
  const streakBonus = nextStreak >= 2 ? Math.min(500, (nextStreak - 1) * 100) : 0;

  return {
    points: Math.min(2000, speedPoints + streakBonus),
    nextStreak,
    streakBonus,
  };
}

export function buildRoomPublicState(
  room: FirestoreRoomDoc,
  playerDocs: FirestorePlayerDoc[],
  nowMs = Date.now()
): RoomPublicState {
  const q =
    room.phase === 'QUESTION' || room.phase === 'REVEAL' || room.phase === 'LEADERBOARD'
      ? HANUKKAH_QUESTIONS[room.questionIndex] ?? null
      : null;

  const sortedPlayers = [...playerDocs].sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.correctCount !== a.correctCount) return b.correctCount - a.correctCount;
    return a.name.localeCompare(b.name, 'he');
  });

  let answeredCount = 0;
  const counts: [number, number, number, number] = [0, 0, 0, 0];

  const players: PlayerPublic[] = sortedPlayers.map((p) => {
    const hasAnswered = p.lastAnswerQuestionIndex === room.questionIndex;
    if (hasAnswered) {
      answeredCount += 1;
      if (p.lastAnswerIndex >= 0 && p.lastAnswerIndex <= 3) {
        counts[p.lastAnswerIndex] += 1;
      }
    }
    return {
      id: p.id,
      name: p.name,
      avatar: p.avatar,
      score: p.score,
      streak: p.streak,
      correctCount: p.correctCount,
      connected: p.connected,
      hasAnswered,
    };
  });

  let reveal: RevealData | null = null;
  if ((room.phase === 'REVEAL' || room.phase === 'LEADERBOARD') && q) {
    reveal = {
      correctIndex: q.correctIndex,
      explanation: q.explanation,
      counts,
    };
  }

  return {
    pin: room.pin,
    phase: room.phase,
    questionIndex: room.questionIndex,
    totalQuestions: HANUKKAH_QUESTIONS.length,
    question: q
      ? {
          index: room.questionIndex,
          total: HANUKKAH_QUESTIONS.length,
          category: q.category,
          question: q.question,
          options: q.options,
        }
      : null,
    questionEndsAt: room.phase === 'QUESTION' ? room.questionEndsAt : null,
    serverNow: nowMs,
    answeredCount,
    players,
    reveal,
  };
}

export function buildPlayerLastResult(
  roomState: RoomPublicState,
  playerDoc: FirestorePlayerDoc | undefined
): PlayerLastResult | null {
  if (!playerDoc) return null;
  if (roomState.phase !== 'REVEAL' && roomState.phase !== 'LEADERBOARD') return null;

  const rank = roomState.players.findIndex((p) => p.id === playerDoc.id) + 1;
  const answeredThisQuestion = playerDoc.lastAnswerQuestionIndex === roomState.questionIndex;

  return {
    questionIndex: roomState.questionIndex,
    selectedIndex: answeredThisQuestion ? (playerDoc.lastAnswerIndex as AnswerIndex) : null,
    isCorrect: answeredThisQuestion ? playerDoc.lastAnswerCorrect : false,
    pointsEarned: answeredThisQuestion ? playerDoc.lastAnswerPoints : 0,
    streak: playerDoc.streak,
    rank: rank > 0 ? rank : roomState.players.length,
    totalPlayers: roomState.players.length,
  };
}
