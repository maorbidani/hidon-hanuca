import React, { useEffect, useRef, useState } from 'react';
import confetti from 'canvas-confetti';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  Check,
  Copy,
  Crown,
  ExternalLink,
  Flame,
  Play,
  RotateCcw,
  SkipForward,
  Trophy,
  Users,
} from 'lucide-react';
import {
  ANSWER_THEMES,
  QUESTION_DURATION_MS,
  RoomPublicState,
} from '../shared/quizData';
import { hanukkahAudio } from '../utils/hanukkahAudio';
import { AvatarIcon, ShapeIcon } from './HanukkahIcons';

interface HostViewProps {
  roomState: RoomPublicState;
  clockOffsetRef: React.MutableRefObject<number>;
  onStart: () => void;
  onSkip: () => void;
  onReveal: () => void;
  onNext: () => void;
  onRestart: () => void;
}

export const HostView: React.FC<HostViewProps> = ({
  roomState,
  clockOffsetRef,
  onStart,
  onSkip,
  onReveal,
  onNext,
  onRestart,
}) => {
  const [copied, setCopied] = useState(false);
  const [remainingMs, setRemainingMs] = useState(QUESTION_DURATION_MS);
  const lastTickSecRef = useRef<number | null>(null);
  const lastPhaseRef = useRef(roomState.phase);

  const joinUrl = `${window.location.origin}/?pin=${roomState.pin}`;

  // Sync 20-second countdown timer smoothly
  useEffect(() => {
    if (roomState.phase !== 'QUESTION' || !roomState.questionEndsAt) {
      setRemainingMs(0);
      lastTickSecRef.current = null;
      return;
    }

    const updateTimer = () => {
      const serverNowApprox = Date.now() + clockOffsetRef.current;
      const left = Math.min(
        QUESTION_DURATION_MS,
        Math.max(0, (roomState.questionEndsAt ?? 0) - serverNowApprox)
      );
      setRemainingMs(left);

      const sec = Math.ceil(left / 1000);
      if (sec <= 5 && sec >= 1 && lastTickSecRef.current !== sec) {
        lastTickSecRef.current = sec;
        hanukkahAudio.playTick(sec <= 2);
      }
    };

    updateTimer();
    const interval = setInterval(updateTimer, 100);
    return () => clearInterval(interval);
  }, [roomState.phase, roomState.questionEndsAt, roomState.questionIndex, clockOffsetRef]);

  // Play phase transition SFX & victory confetti
  useEffect(() => {
    if (lastPhaseRef.current !== roomState.phase) {
      if (roomState.phase === 'PODIUM') {
        hanukkahAudio.playPodiumFanfare();
        void confetti({
          particleCount: 110,
          spread: 85,
          origin: { y: 0.6 },
          colors: ['#F59E0B', '#FBBF24', '#2563EB', '#E11D48', '#10B981'],
        });
      }
      lastPhaseRef.current = roomState.phase;
    }
  }, [roomState.phase]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(joinUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleStartClick = () => {
    hanukkahAudio.startMusic();
    onStart();
  };

  const secondsLeft = Math.ceil(remainingMs / 1000);
  const timerPercent = Math.max(0, Math.min(100, (remainingMs / QUESTION_DURATION_MS) * 100));

  // ---------------- LOBBY ----------------
  if (roomState.phase === 'LOBBY') {
    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Join PIN & QR Card */}
          <div className="lg:col-span-5 bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <p className="text-sm font-medium text-amber-300 mb-2">
                התחברו מהפלאפון עם קוד החדר
              </p>
              <div className="bg-[#081229] border border-amber-400/30 rounded-2xl p-5 text-center mb-6">
                <span className="block text-xs text-slate-400 mb-1">קוד משחק (PIN)</span>
                <div
                  className="font-mono-num text-4xl sm:text-5xl font-bold tracking-[0.18em] text-amber-400 select-all"
                  dir="ltr"
                >
                  {roomState.pin}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row items-center gap-5 bg-[#081229]/60 border border-white/10 rounded-2xl p-4 mb-6">
                <div className="bg-white p-2.5 rounded-xl shrink-0">
                  <QRCodeSVG value={joinUrl} size={112} level="M" />
                </div>
                <div className="text-center sm:text-right space-y-2 min-w-0 flex-1">
                  <p className="text-sm font-semibold text-white">סרקו עם המצלמה בנייד</p>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    או היכנסו לאתר והקלידו את הקוד בן 6 הספרות כדי לבחור שם ולהצטרף.
                  </p>
                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2 pt-1">
                    <button
                      type="button"
                      onClick={handleCopyLink}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-medium text-white transition-colors cursor-pointer whitespace-nowrap"
                    >
                      {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copied ? 'הקישור הועתק' : 'העתק קישור'}</span>
                    </button>
                    <a
                      href={`/?pin=${roomState.pin}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-400/15 hover:bg-amber-400/25 text-xs font-medium text-amber-300 transition-colors whitespace-nowrap"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      <span>פתח מסך שחקן לבדיקה</span>
                    </a>
                  </div>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartClick}
              className="w-full min-h-[56px] rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-xl font-bold flex items-center justify-center gap-3 shadow-lg shadow-amber-500/20 active:scale-[0.99] transition-all cursor-pointer"
            >
              <Play className="w-6 h-6 fill-current" />
              <span>התחל חידון (30 שאלות)</span>
            </button>
          </div>

          {/* Connected Players Grid */}
          <div className="lg:col-span-7 bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-8 flex flex-col">
            <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/10 mb-6">
              <div>
                <h2 className="text-2xl font-display font-bold text-white">חדר ההמתנה לשחקנים</h2>
                <p className="text-sm text-slate-300 mt-1">
                  30 שאלות חנוכה · 20 שניות לשאלה · מנגינת חג רציפה
                </p>
              </div>
              <div className="flex items-center gap-2 bg-[#081229] border border-white/10 rounded-xl px-4 py-2.5 shrink-0">
                <Users className="w-5 h-5 text-amber-400" />
                <span className="font-mono-num text-xl font-bold text-white">
                  {roomState.players.length}
                </span>
                <span className="text-xs text-slate-300">מחוברים</span>
              </div>
            </div>

            {roomState.players.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-center py-12 px-4">
                <div className="w-16 h-16 rounded-2xl bg-amber-400/10 border border-amber-400/20 flex items-center justify-center text-amber-400 mb-4">
                  <Flame className="w-8 h-8" />
                </div>
                <p className="text-lg font-semibold text-white mb-1">ממתינים למתחרים הראשונים</p>
                <p className="text-sm text-slate-400 max-w-md">
                  שתפו את קוד המשחק או סרקו את הברקוד מהטלפון. אפשר להתחיל גם לבד לבדיקה מהירה!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 content-start">
                {roomState.players.map((player) => (
                  <div
                    key={player.id}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border transition-opacity ${
                      player.connected
                        ? 'bg-[#172A54] border-white/15 text-white'
                        : 'bg-[#081229]/60 border-white/5 text-slate-500 opacity-60'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-amber-400/15 text-amber-300 flex items-center justify-center shrink-0">
                      <AvatarIcon avatarId={player.avatar} className="w-5 h-5" />
                    </div>
                    <span className="font-semibold text-sm truncate">{player.name}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- QUESTION & REVEAL ----------------
  if ((roomState.phase === 'QUESTION' || roomState.phase === 'REVEAL') && roomState.question) {
    const q = roomState.question;
    const isReveal = roomState.phase === 'REVEAL';
    const reveal = roomState.reveal;
    const maxVotes = reveal ? Math.max(1, ...reveal.counts) : 1;

    return (
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-6 flex flex-col gap-6">
        {/* Top Question HUD */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-[#112042] border border-white/10 rounded-2xl px-5 py-3.5">
          <div className="flex items-center gap-3 text-sm">
            <span className="font-mono-num font-bold text-amber-400 text-base">
              שאלה {q.index + 1} / {q.total}
            </span>
            <span className="text-slate-500" aria-hidden="true">·</span>
            <span className="text-slate-200 font-medium">{q.category}</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-2 text-sm text-slate-200 pl-2">
              <Users className="w-4 h-4 text-amber-400" />
              <span className="font-mono-num font-bold">
                {roomState.answeredCount} / {roomState.players.length}
              </span>
              <span className="text-xs text-slate-400">ענו</span>
            </div>

            {!isReveal ? (
              <>
                <button
                  type="button"
                  onClick={onReveal}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>הצג תשובה עכשיו</span>
                </button>
                <button
                  type="button"
                  onClick={onSkip}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>דלג לשאלה הבאה</span>
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={onSkip}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-white text-sm font-semibold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <SkipForward className="w-4 h-4" />
                  <span>דלג ישר לשאלה הבאה</span>
                </button>
                <button
                  type="button"
                  onClick={onNext}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-bold transition-colors whitespace-nowrap cursor-pointer"
                >
                  <span>{q.index + 1 >= q.total ? 'לתוצאות הסופיות' : 'טבלת ניקוד'}</span>
                  <ArrowLeft className="w-4 h-4" />
                </button>
              </>
            )}
          </div>
        </div>

        {/* 20-Second Timer Bar + Question Box */}
        <div className="bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-10 text-center relative overflow-hidden">
          {!isReveal && (
            <div className="mb-6">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-medium text-slate-300">זמן שנותר לשאלה</span>
                <span
                  className={`font-mono-num text-2xl sm:text-3xl font-bold ${
                    secondsLeft <= 5 ? 'text-rose-400' : 'text-amber-400'
                  }`}
                >
                  {secondsLeft} שניות
                </span>
              </div>
              <div className="w-full h-3 bg-[#081229] rounded-full overflow-hidden">
                <div
                  className={`h-full transition-all duration-100 rounded-full ${
                    secondsLeft <= 5 ? 'bg-rose-500' : 'bg-amber-400'
                  }`}
                  style={{ width: `${timerPercent}%` }}
                />
              </div>
            </div>
          )}

          <h1 className="text-2xl sm:text-4xl font-display font-bold text-white leading-snug max-w-4xl mx-auto text-balance">
            {q.question}
          </h1>

          {isReveal && reveal && (
            <div className="mt-6 max-w-3xl mx-auto bg-[#081229]/80 border border-amber-400/25 rounded-2xl p-4 text-sm sm:text-base text-amber-100">
              <span className="font-bold text-amber-400 ml-2">הסבר קצר:</span>
              {reveal.explanation}
            </div>
          )}
        </div>

        {/* Answer Distribution Chart on Reveal */}
        {isReveal && reveal && (
          <div className="grid grid-cols-4 gap-3 bg-[#112042] border border-white/10 rounded-2xl p-4 sm:p-5">
            {ANSWER_THEMES.map((theme) => {
              const count = reveal.counts[theme.index];
              const isCorrect = reveal.correctIndex === theme.index;
              const barHeight = Math.round((count / maxVotes) * 100);
              return (
                <div key={theme.index} className="flex flex-col items-center gap-2">
                  <span className="font-mono-num text-sm font-bold text-white flex items-center gap-1">
                    {count}
                    {isCorrect && <Check className="w-4 h-4 text-emerald-400" />}
                  </span>
                  <div className="w-full h-16 bg-[#081229] rounded-xl flex items-end p-1.5 overflow-hidden">
                    <div
                      className={`w-full rounded-lg transition-all duration-500 ${theme.bg} ${
                        isCorrect ? 'opacity-100' : 'opacity-45'
                      }`}
                      style={{ height: `${Math.max(12, barHeight)}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* 4 Kahoot Colored Answer Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {ANSWER_THEMES.map((theme) => {
            const isCorrect = isReveal && reveal?.correctIndex === theme.index;
            const isWrong = isReveal && reveal?.correctIndex !== theme.index;

            return (
              <div
                key={theme.index}
                className={`rounded-2xl p-5 sm:p-6 border flex items-center gap-4 transition-all ${
                  theme.bg
                } ${theme.border} ${
                  isWrong ? 'opacity-35 grayscale-[30%]' : 'opacity-100 shadow-lg'
                } ${isCorrect ? 'ring-4 ring-white scale-[1.01]' : ''}`}
              >
                <div className="w-12 h-12 rounded-xl bg-black/20 flex items-center justify-center text-white shrink-0">
                  <ShapeIcon shape={theme.shape} className="w-7 h-7" />
                </div>
                <span className="text-lg sm:text-2xl font-display font-bold text-white leading-snug flex-1">
                  {q.options[theme.index]}
                </span>
                {isCorrect && (
                  <div className="w-10 h-10 rounded-full bg-white text-emerald-700 flex items-center justify-center shrink-0">
                    <Check className="w-6 h-6 stroke-[3]" />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // ---------------- LEADERBOARD ----------------
  if (roomState.phase === 'LEADERBOARD') {
    const topPlayers = roomState.players.slice(0, 6);
    const maxScore = Math.max(1000, topPlayers[0]?.score ?? 1000);

    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
        <div className="bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10 mb-6">
            <div>
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white">טבלת המובילים</h2>
              <p className="text-sm text-slate-300 mt-1">
                אחרי שאלה {roomState.questionIndex + 1} מתוך {roomState.totalQuestions}
              </p>
            </div>
            <button
              type="button"
              onClick={onNext}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>לשאלה הבאה</span>
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>

          <div className="space-y-3">
            {topPlayers.map((player, idx) => {
              const widthPct = Math.max(10, Math.round((player.score / maxScore) * 100));
              return (
                <div
                  key={player.id}
                  className="bg-[#081229]/80 border border-white/10 rounded-2xl p-4 flex items-center gap-4"
                >
                  <div
                    className={`w-10 h-10 rounded-xl font-mono-num font-bold text-lg flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-amber-400 text-slate-950'
                        : idx === 1
                        ? 'bg-slate-300 text-slate-950'
                        : idx === 2
                        ? 'bg-amber-700 text-white'
                        : 'bg-white/10 text-slate-300'
                    }`}
                  >
                    {idx + 1}
                  </div>
                  <div className="w-9 h-9 rounded-lg bg-white/10 text-amber-300 flex items-center justify-center shrink-0">
                    <AvatarIcon avatarId={player.avatar} className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="font-bold text-white truncate">{player.name}</span>
                      <div className="flex items-center gap-3 shrink-0">
                        {player.streak >= 2 && (
                          <span className="text-xs font-semibold text-amber-300">
                            רצף {player.streak}
                          </span>
                        )}
                        <span className="font-mono-num font-bold text-amber-400 text-lg">
                          {player.score.toLocaleString('he-IL')}
                        </span>
                      </div>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-amber-400 rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // ---------------- PODIUM ----------------
  const first = roomState.players[0];
  const second = roomState.players[1];
  const third = roomState.players[2];

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <div className="bg-[#112042] border border-white/10 rounded-3xl p-6 sm:p-10 text-center">
        <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-amber-400/15 text-amber-400 mb-4">
          <Trophy className="w-8 h-8" />
        </div>
        <h1 className="text-3xl sm:text-4xl font-display font-bold text-white mb-2">
          סיום חידון חנוכה!
        </h1>
        <p className="text-slate-300 mb-10">כל הכבוד לכל המשתתפים שהאירו את הערב</p>

        {/* Podium Columns */}
        {roomState.players.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-end max-w-3xl mx-auto mb-10">
            {/* 2nd Place */}
            <div className="order-2 sm:order-1 bg-[#172A54] border border-white/15 rounded-2xl p-5 flex flex-col items-center sm:min-h-[190px] justify-end">
              {second ? (
                <>
                  <div className="w-11 h-11 rounded-xl bg-slate-300 text-slate-950 font-mono-num font-bold text-xl flex items-center justify-center mb-3">
                    2
                  </div>
                  <div className="font-display font-bold text-lg text-white mb-1 truncate max-w-full">
                    {second.name}
                  </div>
                  <div className="font-mono-num text-amber-300 font-bold text-xl">
                    {second.score.toLocaleString('he-IL')}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{second.correctCount} תשובות נכונות</div>
                </>
              ) : (
                <span className="text-sm text-slate-500">מקום 2</span>
              )}
            </div>

            {/* 1st Place */}
            <div className="order-1 sm:order-2 bg-gradient-to-b from-amber-400/25 to-[#172A54] border border-amber-400/50 rounded-2xl p-6 flex flex-col items-center sm:min-h-[240px] justify-end">
              {first && (
                <>
                  <Crown className="w-8 h-8 text-amber-400 mb-2" />
                  <div className="w-12 h-12 rounded-xl bg-amber-400 text-slate-950 font-mono-num font-bold text-2xl flex items-center justify-center mb-3">
                    1
                  </div>
                  <div className="font-display font-bold text-2xl text-white mb-1 truncate max-w-full">
                    {first.name}
                  </div>
                  <div className="font-mono-num text-amber-400 font-bold text-2xl">
                    {first.score.toLocaleString('he-IL')}
                  </div>
                  <div className="text-xs text-amber-100/80 mt-1">{first.correctCount} תשובות נכונות</div>
                </>
              )}
            </div>

            {/* 3rd Place */}
            <div className="order-3 bg-[#172A54] border border-white/15 rounded-2xl p-5 flex flex-col items-center sm:min-h-[160px] justify-end">
              {third ? (
                <>
                  <div className="w-10 h-10 rounded-xl bg-amber-700 text-white font-mono-num font-bold text-lg flex items-center justify-center mb-3">
                    3
                  </div>
                  <div className="font-display font-bold text-lg text-white mb-1 truncate max-w-full">
                    {third.name}
                  </div>
                  <div className="font-mono-num text-amber-300 font-bold text-xl">
                    {third.score.toLocaleString('he-IL')}
                  </div>
                  <div className="text-xs text-slate-400 mt-1">{third.correctCount} תשובות נכונות</div>
                </>
              ) : (
                <span className="text-sm text-slate-500">מקום 3</span>
              )}
            </div>
          </div>
        )}

        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-display text-lg font-bold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" />
          <span>שחקו סיבוב חדש עם אותם שחקנים</span>
        </button>
      </div>
    </div>
  );
};
