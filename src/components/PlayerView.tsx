import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { Check, Clock, Flame, Trophy, X } from 'lucide-react';
import {
  ANSWER_THEMES,
  AnswerIndex,
  PlayerLastResult,
  QUESTION_DURATION_MS,
  RoomPublicState,
} from '../shared/quizData';
import { hanukkahAudio } from '../utils/hanukkahAudio';
import { AvatarIcon, ShapeIcon } from './HanukkahIcons';

interface PlayerViewProps {
  roomState: RoomPublicState;
  playerId: string;
  yourResult: PlayerLastResult | null;
  lockedAnswer: AnswerIndex | null;
  clockOffsetRef: React.MutableRefObject<number>;
  onSubmitAnswer: (idx: AnswerIndex) => void;
}

export const PlayerView: React.FC<PlayerViewProps> = ({
  roomState,
  playerId,
  yourResult,
  lockedAnswer,
  clockOffsetRef,
  onSubmitAnswer,
}) => {
  const [remainingMs, setRemainingMs] = useState(QUESTION_DURATION_MS);
  const lastFeedbackQuestionRef = useRef<number | null>(null);

  const me = roomState.players.find((p) => p.id === playerId);
  const myRank = roomState.players.findIndex((p) => p.id === playerId) + 1;

  useEffect(() => {
    if (roomState.phase !== 'QUESTION' || !roomState.questionEndsAt) {
      setRemainingMs(0);
      return;
    }

    const tick = () => {
      const serverNowApprox = Date.now() + clockOffsetRef.current;
      const left = Math.min(
        QUESTION_DURATION_MS,
        Math.max(0, (roomState.questionEndsAt ?? 0) - serverNowApprox)
      );
      setRemainingMs(left);
    };

    tick();
    const id = setInterval(tick, 100);
    return () => clearInterval(id);
  }, [roomState.phase, roomState.questionEndsAt, roomState.questionIndex, clockOffsetRef]);

  useEffect(() => {
    if (
      roomState.phase === 'REVEAL' &&
      yourResult &&
      lastFeedbackQuestionRef.current !== yourResult.questionIndex
    ) {
      lastFeedbackQuestionRef.current = yourResult.questionIndex;
      if (yourResult.isCorrect) {
        hanukkahAudio.playCorrect();
      } else {
        hanukkahAudio.playWrong();
      }
    }
  }, [roomState.phase, yourResult]);

  useEffect(() => {
    if (roomState.phase === 'PODIUM' && myRank > 0 && myRank <= 3) {
      void confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.65 },
      });
    }
  }, [roomState.phase, myRank]);

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timerPercent = Math.max(0, Math.min(100, (remainingMs / QUESTION_DURATION_MS) * 100));

  const handleTapAnswer = (idx: AnswerIndex) => {
    if (lockedAnswer !== null) return;
    hanukkahAudio.playLockIn();
    onSubmitAnswer(idx);
  };

  // ---------------- LOBBY ----------------
  if (roomState.phase === 'LOBBY') {
    return (
      <div className="max-w-xl mx-auto px-4 py-10">
        <div className="bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-8 text-center">
          <div className="w-16 h-16 rounded-2xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center mx-auto mb-4">
            <AvatarIcon avatarId={me?.avatar ?? 'dreidel'} className="w-9 h-9" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            שלום {me?.name ?? 'שחקן'}, את/ה בפנים!
          </h1>
          <p className="text-slate-300 text-sm mb-6">
            חדר משחק <span className="font-mono-num text-amber-400 font-bold" dir="ltr">{roomState.pin}</span>
            <span className="mx-2 text-slate-500">·</span>
            <span>{roomState.players.length} שחקנים מחוברים</span>
          </p>

          <div className="bg-[#081229] border border-white/10 rounded-2xl p-5 text-sm text-slate-300 leading-relaxed">
            השאירו את המסך פתוח — ברגע שהמנחה יתחיל את החידון, יופיעו כאן הכפתורים הצבעוניים עם התשובות.
          </div>
        </div>
      </div>
    );
  }

  // ---------------- QUESTION ----------------
  if (roomState.phase === 'QUESTION' && roomState.question) {
    const q = roomState.question;

    if (lockedAnswer !== null) {
      const pickedTheme = ANSWER_THEMES[lockedAnswer];
      return (
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="bg-[#112042] border border-white/10 rounded-3xl p-8 text-center">
            <div
              className={`w-16 h-16 rounded-2xl ${pickedTheme.bg} text-white flex items-center justify-center mx-auto mb-5 shadow-lg`}
            >
              <ShapeIcon shape={pickedTheme.shape} className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-display font-bold text-white mb-2">התשובה שלך נקלטה!</h2>
            <p className="text-slate-300 text-sm mb-6">
              בחרת: <span className="font-semibold text-white">{q.options[lockedAnswer]}</span>
            </p>
            <div className="inline-flex items-center gap-2 text-xs text-amber-300 bg-[#081229] border border-white/10 rounded-xl px-4 py-2.5">
              <Clock className="w-4 h-4" />
              <span>ממתינים לסיום הטיימר או לשאר המתחרים ({secondsLeft} שנ׳)</span>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div className="max-w-4xl mx-auto px-3 sm:px-6 py-4 flex flex-col gap-4 min-h-[calc(100dvh-76px)]">
        {/* Compact Status Strip */}
        <div className="bg-[#112042] border border-white/10 rounded-2xl px-4 py-3">
          <div className="flex items-center justify-between gap-2 text-xs sm:text-sm mb-2">
            <span className="font-mono-num font-bold text-amber-400">
              שאלה {q.index + 1} / {q.total}
            </span>
            <span
              className={`font-mono-num font-bold text-base ${
                secondsLeft <= 5 ? 'text-rose-400' : 'text-white'
              }`}
            >
              {secondsLeft} שניות
            </span>
            <span className="font-mono-num font-semibold text-slate-300">
              {(me?.score ?? 0).toLocaleString('he-IL')} נק׳
            </span>
          </div>
          <div className="w-full h-2 bg-[#081229] rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-100 rounded-full ${
                secondsLeft <= 5 ? 'bg-rose-500' : 'bg-amber-400'
              }`}
              style={{ width: `${timerPercent}%` }}
            />
          </div>
        </div>

        {/* Question Prompt */}
        <div className="bg-[#112042] border border-white/10 rounded-2xl p-4 sm:p-6 text-center">
          <p className="text-xs text-amber-300 mb-1">{q.category}</p>
          <h1 className="text-lg sm:text-2xl font-display font-bold text-white leading-snug text-balance">
            {q.question}
          </h1>
        </div>

        {/* 4 Colored Kahoot Answer Buttons with Answer Text */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {ANSWER_THEMES.map((theme) => (
            <button
              key={theme.index}
              type="button"
              onClick={() => handleTapAnswer(theme.index)}
              className={`min-h-[82px] sm:min-h-[132px] rounded-2xl p-4 sm:p-5 border text-right flex items-center gap-4 text-white shadow-md active:scale-[0.98] transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-4 ${theme.bg} ${theme.hoverBg} ${theme.border} ${theme.ring}`}
            >
              <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-xl bg-black/20 flex items-center justify-center shrink-0">
                <ShapeIcon shape={theme.shape} className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
              <span className="font-display font-bold text-base sm:text-xl leading-snug flex-1">
                {q.options[theme.index]}
              </span>
            </button>
          ))}
        </div>
      </div>
    );
  }

  // ---------------- REVEAL / LEADERBOARD ----------------
  if ((roomState.phase === 'REVEAL' || roomState.phase === 'LEADERBOARD') && roomState.question) {
    const isCorrect = yourResult?.isCorrect ?? false;
    const timedOut = yourResult?.selectedIndex === null;
    const correctOption =
      roomState.reveal !== null
        ? roomState.question.options[roomState.reveal.correctIndex]
        : '';

    return (
      <div className="max-w-xl mx-auto px-4 py-8">
        <div
          className={`rounded-3xl p-6 sm:p-8 text-center border ${
            isCorrect
              ? 'bg-emerald-950/70 border-emerald-500/40'
              : 'bg-rose-950/60 border-rose-500/40'
          }`}
        >
          <div
            className={`w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-4 ${
              isCorrect ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
            }`}
          >
            {isCorrect ? <Check className="w-9 h-9 stroke-[3]" /> : <X className="w-9 h-9 stroke-[3]" />}
          </div>

          <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">
            {isCorrect
              ? 'כל הכבוד! תשובה נכונה'
              : timedOut
              ? 'נגמר הזמן לשאלה זו'
              : 'לא מדויק, בפעם הבאה!'}
          </h2>

          {isCorrect && yourResult ? (
            <p className="font-mono-num text-xl font-bold text-emerald-300 mb-4">
              +{yourResult.pointsEarned.toLocaleString('he-IL')} נקודות
              {yourResult.streak >= 2 && (
                <span className="text-amber-300 text-sm font-sans mr-2">
                  · רצף של {yourResult.streak}!
                </span>
              )}
            </p>
          ) : (
            <p className="text-sm text-slate-200 mb-4">
              התשובה הנכונה: <span className="font-bold text-white">{correctOption}</span>
            </p>
          )}

          <div className="bg-[#081229]/75 border border-white/10 rounded-2xl p-4 grid grid-cols-2 gap-4 text-center mb-4">
            <div>
              <span className="block text-xs text-slate-400">הניקוד שלך</span>
              <span className="font-mono-num text-2xl font-bold text-amber-400">
                {(me?.score ?? 0).toLocaleString('he-IL')}
              </span>
            </div>
            <div>
              <span className="block text-xs text-slate-400">דירוג נוכחי</span>
              <span className="font-mono-num text-2xl font-bold text-white">
                {myRank > 0 ? `${myRank} / ${roomState.players.length}` : '-'}
              </span>
            </div>
          </div>

          <p className="text-xs text-slate-300">
            ממתינים שהמנחה יעבור לשאלה הבאה...
          </p>
        </div>
      </div>
    );
  }

  // ---------------- PODIUM ----------------
  return (
    <div className="max-w-xl mx-auto px-4 py-10">
      <div className="bg-[#112042] border border-amber-400/30 rounded-3xl p-8 text-center">
        <div className="w-16 h-16 rounded-2xl bg-amber-400/15 text-amber-400 flex items-center justify-center mx-auto mb-4">
          {myRank <= 3 ? <Trophy className="w-9 h-9" /> : <Flame className="w-9 h-9" />}
        </div>
        <h1 className="text-3xl font-display font-bold text-white mb-2">החידון הסתיים!</h1>
        <p className="text-lg text-amber-300 font-semibold mb-6">
          סיימת במקום {myRank} מתוך {roomState.players.length}
        </p>

        <div className="bg-[#081229] border border-white/10 rounded-2xl p-5 grid grid-cols-2 gap-4">
          <div>
            <span className="block text-xs text-slate-400">ניקוד סופי</span>
            <span className="font-mono-num text-2xl font-bold text-amber-400">
              {(me?.score ?? 0).toLocaleString('he-IL')}
            </span>
          </div>
          <div>
            <span className="block text-xs text-slate-400">תשובות נכונות</span>
            <span className="font-mono-num text-2xl font-bold text-white">
              {me?.correctCount ?? 0} / {roomState.totalQuestions}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
