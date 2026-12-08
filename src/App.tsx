import React, { useEffect, useState } from 'react';
import { Flame, LogOut, Monitor, Smartphone } from 'lucide-react';
import { PLAYER_AVATARS } from './shared/quizData';
import { useQuizRoom } from './hooks/useQuizRoom';
import { hanukkahAudio } from './utils/hanukkahAudio';
import { AvatarIcon } from './components/HanukkahIcons';
import { MusicControls } from './components/MusicControls';
import { HostView } from './components/HostView';
import { PlayerView } from './components/PlayerView';
import { PWAInstallButton } from './components/PWAInstallButton';
import { OfflineIndicator } from './components/OfflineIndicator';

export default function App() {
  const {
    busy,
    roomState,
    yourResult,
    lockedAnswer,
    errorMsg,
    clearError,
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
  } = useQuizRoom();

  const [pinInput, setPinInput] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('dreidel');
  const [backdropError, setBackdropError] = useState(false);

  // Check URL ?pin=xxxxxx or previous session on load
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const urlPin = params.get('pin');
    if (urlPin && /^\d{6}$/.test(urlPin.trim())) {
      setPinInput(urlPin.trim());
    } else if (!session.role) {
      if (!restorePlayerSession()) {
        restoreHostSession();
      }
    }
  }, [session.role, restorePlayerSession, restoreHostSession]);

  const handleJoinSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void joinRoom(pinInput, nameInput, selectedAvatar);
  };

  const handleHostCreate = () => {
    hanukkahAudio.startMusic();
    void createRoom();
  };

  return (
    <div className="min-h-[100dvh] landscape:h-[100dvh] bg-[#081229] text-slate-50 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#081229]/90 backdrop-blur-md border-b border-white/10 shrink-0">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 h-14 short-landscape:h-11 flex items-center justify-between gap-3 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-8 h-8 short-landscape:w-7 short-landscape:h-7 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <span className="font-display font-bold text-base sm:text-xl text-white whitespace-nowrap shrink-0">
              חידון חנוכה
            </span>
          </div>

          {/* Zone 2: Continuous Hanukkah Music Bar */}
          <div className="flex items-center justify-center min-w-0">
            <MusicControls compact={session.role === 'player'} />
          </div>

          {/* Zone 3: Single Primary Action */}
          <div className="flex items-center shrink-0">
            {session.role ? (
              <button
                type="button"
                onClick={() => {
                  hanukkahAudio.stopMusic();
                  leaveSession();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>יציאה</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHostCreate}
                disabled={busy}
                className="inline-flex items-center gap-1.5 px-3 sm:px-4 py-1.5 sm:py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Monitor className="w-4 h-4" />
                <span>{busy ? 'פותח חדר...' : 'פתח חידון כמנחה'}</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Error Banner */}
      {errorMsg && (
        <div className="max-w-2xl mx-auto w-full px-4 pt-2 shrink-0">
          <div
            role="alert"
            className="bg-rose-950/90 border border-rose-500/40 rounded-2xl px-4 py-2.5 flex items-center justify-between gap-4 text-xs sm:text-sm text-rose-100"
          >
            <span>{errorMsg}</span>
            <button
              type="button"
              onClick={clearError}
              className="text-xs font-bold text-rose-300 hover:text-white px-2 py-1 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            >
              סגור
            </button>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1 min-h-0 flex flex-col overflow-y-auto">
        {session.role === 'host' && roomState ? (
          <HostView
            roomState={roomState}
            clockOffsetRef={clockOffsetRef}
            onStart={() => void startQuiz()}
            onSkip={() => void skipQuestion()}
            onReveal={() => void revealAnswer()}
            onNext={() => void nextStep()}
            onRestart={() => void restartQuiz()}
          />
        ) : session.role === 'player' && roomState && session.playerId ? (
          <PlayerView
            roomState={roomState}
            playerId={session.playerId}
            yourResult={yourResult}
            lockedAnswer={lockedAnswer}
            clockOffsetRef={clockOffsetRef}
            onSubmitAnswer={(idx) => void submitAnswer(idx)}
          />
        ) : session.role && !roomState ? (
          <div className="flex-1 flex items-center justify-center px-4">
            <div className="max-w-md w-full bg-[#112042] border border-white/15 rounded-3xl p-6 sm:p-8 text-center">
              <p className="text-lg font-display font-bold text-white mb-2">מתחבר לחדר {session.pin}...</p>
              <p className="text-sm text-slate-300 mb-5">טוען את נתוני החידון ממסד הנתונים</p>
              <button
                type="button"
                onClick={leaveSession}
                className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-sm font-medium text-white cursor-pointer"
              >
                חזור למסך הראשי
              </button>
            </div>
          </div>
        ) : (
          /* Landing Screen: Fits Landscape Without Scroll */
          <div className="relative flex-1 min-h-0 flex flex-col justify-center overflow-hidden">
            {/* Hero Visual Backdrop */}
            <div className="absolute inset-0 pointer-events-none">
              {!backdropError ? (
                <img
                  src="/src/assets/images/hanukkah_menorah_backdrop_1796714240871.jpg"
                  alt="חנוכייה מוזהבת וסביבון באווירת חנוכה"
                  referrerPolicy="no-referrer"
                  onError={() => setBackdropError(true)}
                  className="w-full h-full object-cover opacity-35"
                />
              ) : (
                <div className="w-full h-full bg-gradient-to-br from-[#0B1B40] via-[#081229] to-[#1A140A]" />
              )}
              <div className="absolute inset-0 bg-gradient-to-b from-[#081229]/70 via-[#081229]/80 to-[#081229]" />
            </div>

            <div className="relative max-w-6xl w-full mx-auto px-4 sm:px-6 py-4 sm:py-6 short-landscape:py-2 flex flex-col justify-center gap-4 sm:gap-6 short-landscape:gap-2.5">
              {/* Hero Title + Install Action */}
              <div className="text-center max-w-3xl mx-auto">
                <p className="text-xs sm:text-sm font-medium text-amber-300 mb-1.5 short-landscape:hidden">
                  30 שאלות חנוכה · 20 שניות לשאלה · מנגינת חג רציפה
                </p>
                <div className="flex flex-wrap items-center justify-center gap-3 mb-1.5 short-landscape:mb-1">
                  <h1 className="text-2xl sm:text-4xl lg:text-5xl short-landscape:text-xl font-display font-extrabold text-white leading-tight text-balance">
                    חידון חנוכה המשפחתי בשידור חי
                  </h1>
                  <PWAInstallButton variant="hero" />
                </div>
                <p className="text-sm sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto hidden sm:block short-landscape:hidden">
                  מציגים את השאלות על המסך המרכזי, מתחברים מהנייד עם קוד משחק בן 6 ספרות, ועונים בעזרת כפתורים צבעוניים בזמן אמת.
                </p>
              </div>

              {/* Dual Entry Split: Player Join + Host Create */}
              <div className="grid grid-cols-1 landscape:grid-cols-12 lg:grid-cols-12 gap-4 sm:gap-6 items-stretch max-w-5xl w-full mx-auto">
                {/* Player Join Card */}
                <div className="landscape:col-span-7 lg:col-span-7 bg-[#112042]/95 backdrop-blur-md border border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-6 short-landscape:p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 mb-3 sm:mb-4 short-landscape:mb-2">
                      <div className="w-9 h-9 short-landscape:w-7 short-landscape:h-7 rounded-xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
                        <Smartphone className="w-5 h-5 short-landscape:w-4 short-landscape:h-4" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-2xl short-landscape:text-base font-display font-bold text-white">
                          הצטרפות למשחק
                        </h2>
                        <p className="text-xs text-slate-300 short-landscape:hidden">
                          הזינו את קוד המשחק שמוצג על מסך המנחה
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleJoinSubmit} className="space-y-3 sm:space-y-4 short-landscape:space-y-2">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <div>
                          <label htmlFor="pin-input" className="block text-xs sm:text-sm font-medium text-slate-200 mb-1">
                            קוד משחק (6 ספרות)
                          </label>
                          <input
                            id="pin-input"
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={6}
                            value={pinInput}
                            onChange={(e) => setPinInput(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            placeholder="123456"
                            dir="ltr"
                            className="w-full min-h-[46px] short-landscape:min-h-[38px] px-3 rounded-xl bg-[#081229] border border-white/15 focus:border-amber-400 focus:outline-none text-white font-mono-num text-lg sm:text-xl font-bold text-center tracking-[0.2em] placeholder:text-slate-600"
                          />
                        </div>

                        <div>
                          <label htmlFor="name-input" className="block text-xs sm:text-sm font-medium text-slate-200 mb-1">
                            השם שלך במשחק
                          </label>
                          <input
                            id="name-input"
                            type="text"
                            maxLength={24}
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="למשל: דוד המכבי"
                            className="w-full min-h-[46px] short-landscape:min-h-[38px] px-3 rounded-xl bg-[#081229] border border-white/15 focus:border-amber-400 focus:outline-none text-white text-sm sm:text-base font-medium placeholder:text-slate-500"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-slate-200 mb-1.5 short-landscape:hidden">
                          בחרו סמל חנוכה
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 sm:gap-2">
                          {PLAYER_AVATARS.map((av) => {
                            const active = selectedAvatar === av.id;
                            return (
                              <button
                                key={av.id}
                                type="button"
                                onClick={() => setSelectedAvatar(av.id)}
                                className={`min-h-[50px] short-landscape:min-h-[36px] rounded-xl border flex flex-col items-center justify-center gap-0.5 p-1.5 transition-all cursor-pointer ${
                                  active
                                    ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                    : 'bg-[#081229]/70 border-white/10 text-slate-300 hover:border-white/25'
                                }`}
                              >
                                <AvatarIcon avatarId={av.id} className="w-4 h-4 sm:w-5 sm:h-5" />
                                <span className="text-[10px] sm:text-[11px] font-medium whitespace-nowrap short-landscape:hidden">
                                  {av.label}
                                </span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full min-h-[48px] short-landscape:min-h-[40px] rounded-xl sm:rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-display text-base sm:text-lg font-bold transition-all active:scale-[0.99] cursor-pointer"
                      >
                        {busy ? 'מתחבר לחדר...' : 'הצטרף לחידון'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Host Create Card */}
                <div className="landscape:col-span-5 lg:col-span-5 bg-[#112042]/95 backdrop-blur-md border border-white/15 rounded-2xl sm:rounded-3xl p-4 sm:p-6 short-landscape:p-3 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2.5 mb-3 sm:mb-4 short-landscape:mb-2">
                      <div className="w-9 h-9 short-landscape:w-7 short-landscape:h-7 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                        <Monitor className="w-5 h-5 short-landscape:w-4 short-landscape:h-4" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-2xl short-landscape:text-base font-display font-bold text-white">
                          אירוח החידון
                        </h2>
                        <p className="text-xs text-slate-300 short-landscape:hidden">
                          למקרן, טלוויזיה או מחשב מרכזי
                        </p>
                      </div>
                    </div>

                    <ul className="space-y-2.5 sm:space-y-3 text-xs sm:text-sm text-slate-200 mb-4 short-landscape:space-y-1.5 short-landscape:mb-3">
                      <li className="pb-2 border-b border-white/10">
                        <strong className="text-white block">קוד הצטרפות וברקוד QR</strong>
                        <span className="text-slate-300 short-landscape:hidden">
                          מקבלים מיד קוד בן 6 ספרות שכל 10+ המשתתפים מזינים בפלאפון.
                        </span>
                      </li>
                      <li className="pb-2 border-b border-white/10">
                        <strong className="text-white block">30 שאלות · 20 שניות · כפתור דילוג</strong>
                        <span className="text-slate-300 short-landscape:hidden">
                          מעקב זמנים אוטומטי ואפשרות לדלג לשאלה הבאה בכל רגע בלחיצה.
                        </span>
                      </li>
                      <li>
                        <strong className="text-white block">פסקול חנוכה רציף</strong>
                        <span className="text-slate-300 short-landscape:hidden">
                          מחרוזת שירי חנוכה (מעוז צור, ימי החנוכה, סביבון, באנו חושך) לכל אורך המשחק.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={handleHostCreate}
                    disabled={busy}
                    className="w-full min-h-[48px] short-landscape:min-h-[40px] rounded-xl sm:rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 disabled:opacity-60 text-white font-display text-base sm:text-lg font-bold transition-colors cursor-pointer"
                  >
                    {busy ? 'יוצר חדר חידון...' : 'צור חדר חידון חדש'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <OfflineIndicator />
    </div>
  );
}
