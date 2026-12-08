import { describe, expect, it } from 'vitest';
import {
  ANSWER_THEMES,
  HANUKKAH_QUESTIONS,
  QUESTION_DURATION_MS,
  QUESTION_DURATION_SECONDS,
} from '../src/shared/quizData';
import {
  buildPlayerLastResult,
  buildRoomPublicState,
  calculateAnswerScore,
  FirestorePlayerDoc,
  FirestoreRoomDoc,
  generatePinCandidate,
  generateSessionId,
  ID_REGEX,
  isValidPinFormat,
  PIN_REGEX,
  sanitizeAvatar,
  sanitizePlayerName,
} from '../src/utils/quizLogic';

describe('Hanukkah Quiz Data & Regression Checks', () => {
  it('contains exactly 30 unique Hanukkah questions with valid options and answers', () => {
    expect(HANUKKAH_QUESTIONS).toHaveLength(30);
    const seenQuestions = new Set<string>();

    HANUKKAH_QUESTIONS.forEach((q, idx) => {
      expect(q.id).toBe(idx + 1);
      expect(q.category.trim().length).toBeGreaterThan(0);
      expect(q.question.trim().length).toBeGreaterThan(5);
      expect(seenQuestions.has(q.question)).toBe(false);
      seenQuestions.add(q.question);

      expect(q.options).toHaveLength(4);
      const uniqueOptions = new Set(q.options.map((o) => o.trim()));
      expect(uniqueOptions.size).toBe(4);
      q.options.forEach((opt) => expect(opt.trim().length).toBeGreaterThan(0));

      expect([0, 1, 2, 3]).toContain(q.correctIndex);
      expect(q.explanation.trim().length).toBeGreaterThan(5);
    });
  });

  it('uses 20 seconds per question and 4 distinct Kahoot color/shape themes', () => {
    expect(QUESTION_DURATION_SECONDS).toBe(20);
    expect(QUESTION_DURATION_MS).toBe(20_000);
    expect(ANSWER_THEMES).toHaveLength(4);

    const shapes = new Set(ANSWER_THEMES.map((t) => t.shape));
    const names = new Set(ANSWER_THEMES.map((t) => t.name));
    expect(shapes.size).toBe(4);
    expect(names.size).toBe(4);
  });
});

describe('Input Sanitization & Blueprint Alignment', () => {
  it('validates 6-digit PIN format strictly', () => {
    expect(isValidPinFormat('123456')).toBe(true);
    expect(isValidPinFormat(' 654321 ')).toBe(true);
    expect(isValidPinFormat('12345')).toBe(false);
    expect(isValidPinFormat('1234567')).toBe(false);
    expect(isValidPinFormat('12ab56')).toBe(false);
  });

  it('generates valid PINs and session IDs matching Firestore rules regex', () => {
    for (let i = 0; i < 20; i += 1) {
      const pin = generatePinCandidate();
      expect(PIN_REGEX.test(pin)).toBe(true);
      const hostId = generateSessionId('host');
      const playerId = generateSessionId('plr');
      expect(ID_REGEX.test(hostId)).toBe(true);
      expect(ID_REGEX.test(playerId)).toBe(true);
    }
  });

  it('sanitizes player names to <= 24 chars and validates avatar allowlist', () => {
    expect(sanitizePlayerName('  דוד   המכבי  ')).toBe('דוד המכבי');
    expect(sanitizePlayerName('א'.repeat(40)).length).toBe(24);
    expect(sanitizePlayerName('   ')).toBe('');

    expect(sanitizeAvatar('menorah')).toBe('menorah');
    expect(sanitizeAvatar('unknown_icon')).toBe('dreidel');
  });
});

describe('Scoring Engine & 10-Player State Projection', () => {
  it('computes speed-based points and streak bonuses accurately', () => {
    const instant = calculateAnswerScore({
      isCorrect: true,
      elapsedMs: 0,
      currentStreak: 0,
    });
    expect(instant.points).toBe(1000);
    expect(instant.nextStreak).toBe(1);

    const halfTime = calculateAnswerScore({
      isCorrect: true,
      elapsedMs: 10_000,
      currentStreak: 1,
    });
    // 750 speed + 100 streak bonus (streak=2)
    expect(halfTime.points).toBe(850);
    expect(halfTime.nextStreak).toBe(2);

    const slowAnswer = calculateAnswerScore({
      isCorrect: true,
      elapsedMs: 25_000, // clamped to 20s
      currentStreak: 0,
    });
    expect(slowAnswer.points).toBe(500);

    const wrong = calculateAnswerScore({
      isCorrect: false,
      elapsedMs: 1500,
      currentStreak: 4,
    });
    expect(wrong.points).toBe(0);
    expect(wrong.nextStreak).toBe(0);
  });

  it('aggregates 10 simultaneous players, sorts leaderboard, and hides correctIndex during QUESTION', () => {
    const room: FirestoreRoomDoc = {
      pin: '482910',
      hostId: 'host_12345678',
      phase: 'QUESTION',
      questionIndex: 2,
      questionStartedAt: 1000,
      questionEndsAt: 21000,
    };

    const players: FirestorePlayerDoc[] = Array.from({ length: 10 }, (_, i) => ({
      id: `plr_player_${i + 1}`,
      roomPin: '482910',
      name: `שחקן ${i + 1}`,
      avatar: 'dreidel',
      score: (i + 1) * 500,
      streak: i % 3,
      correctCount: i,
      lastAnswerQuestionIndex: i < 8 ? 2 : 1, // 8 answered Q2, 2 haven't yet
      lastAnswerIndex: i % 4,
      lastAnswerCorrect: i % 2 === 0,
      lastAnswerPoints: 800,
      connected: true,
    }));

    const questionState = buildRoomPublicState(room, players);
    expect(questionState.players).toHaveLength(10);
    expect(questionState.players[0].score).toBe(5000); // highest score first
    expect(questionState.answeredCount).toBe(8);
    expect(questionState.reveal).toBeNull(); // hidden during QUESTION!

    const revealRoom: FirestoreRoomDoc = { ...room, phase: 'REVEAL' };
    const revealState = buildRoomPublicState(revealRoom, players);
    expect(revealState.reveal).not.toBeNull();
    expect(revealState.reveal?.correctIndex).toBe(HANUKKAH_QUESTIONS[2].correctIndex);
    const totalCounted = revealState.reveal!.counts.reduce((a, b) => a + b, 0);
    expect(totalCounted).toBe(8);

    const resultForTop = buildPlayerLastResult(revealState, players[9]);
    expect(resultForTop?.rank).toBe(1);
    expect(resultForTop?.totalPlayers).toBe(10);
  });
});
