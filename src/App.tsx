import React, { useEffect, useState } from 'react';
import { Flame, LogOut, Monitor, Smartphone } from 'lucide-react';
import { PLAYER_AVATARS } from './shared/quizData';
import { useQuizRoom } from './hooks/useQuizRoom';
import { hanukkahAudio } from './utils/hanukkahAudio';
import { AvatarIcon } from './components/HanukkahIcons';
import { MusicControls } from './components/MusicControls';
import { HostView } from './components/HostView';
import { PlayerView } from './components/PlayerView';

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
    <div className="min-h-screen bg-[#081229] text-slate-50 flex flex-col">
      {/* Strict 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 bg-[#081229]/90 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4 sm:gap-8">
          {/* Zone 1: Brand Wordmark */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="w-9 h-9 rounded-xl bg-amber-400/15 border border-amber-400/30 text-amber-400 flex items-center justify-center">
              <Flame className="w-5 h-5" />
            </div>
            <span className="font-display font-bold text-lg sm:text-xl text-white whitespace-nowrap shrink-0">
              חידון חנוכה
            </span>
          </div>

          {/* Zone 2: Continuous Hanukkah Music Bar */}
          <div className="flex items-center justify-center">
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
                className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white/10 hover:bg-white/15 text-xs sm:text-sm font-medium text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <LogOut className="w-4 h-4" />
                <span>יציאה</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={handleHostCreate}
                disabled={busy}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 text-xs sm:text-sm font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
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
        <div className="max-w-2xl mx-auto w-full px-4 pt-4">
          <div
            role="alert"
            className="bg-rose-950/90 border border-rose-500/40 rounded-2xl px-4 py-3 flex items-center justify-between gap-4 text-sm text-rose-100"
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
      <main className="flex-1">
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
          <div className="max-w-md mx-auto px-4 py-16 text-center">
            <div className="bg-[#112042] border border-white/15 rounded-3xl p-8">
              <p className="text-lg font-display font-bold text-white mb-2">מתחבר לחדר {session.pin}...</p>
              <p className="text-sm text-slate-300 mb-6">טוען את נתוני החידון ממסד הנתונים</p>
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
          /* Landing Screen: Join via Phone PIN or Create Host Room */
          <div className="relative overflow-hidden">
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

            <div className="relative max-w-6xl mx-auto px-4 sm:px-6 py-10 sm:py-16">
              {/* Hero Title */}
              <div className="text-center max-w-3xl mx-auto mb-10 sm:mb-12">
                <p className="text-sm font-medium text-amber-300 mb-3">
                  30 שאלות חנוכה · 20 שניות לשאלה · מנגינת חג רציפה
                </p>
                <h1 className="text-4xl sm:text-5xl lg:text-6xl font-display font-extrabold text-white leading-tight mb-4 text-balance">
                  חידון חנוכה המשפחתי בשידור חי
                </h1>
                <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl mx-auto">
                  מציגים את השאלות על המסך המרכזי, מתחברים מהנייד עם קוד משחק בן 6 ספרות, ועונים בעזרת כפתורים צבעוניים בזמן אמת.
                </p>
              </div>

              {/* Dual Entry Split: Player Join + Host Create */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto">
                {/* Player Join Card */}
                <div className="lg:col-span-7 bg-[#112042]/95 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-6">
                      <div className="w-11 h-11 rounded-2xl bg-amber-400/15 text-amber-400 flex items-center justify-center shrink-0">
                        <Smartphone className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-display font-bold text-white">הצטרפות למשחק</h2>
                        <p className="text-xs sm:text-sm text-slate-300">
                          הזינו את קוד המשחק שמוצג על מסך המנחה
                        </p>
                      </div>
                    </div>

                    <form onSubmit={handleJoinSubmit} className="space-y-5">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="pin-input" className="block text-sm font-medium text-slate-200 mb-2">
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
                            className="w-full min-h-[52px] px-4 rounded-xl bg-[#081229] border border-white/15 focus:border-amber-400 focus:outline-none text-white font-mono-num text-xl font-bold text-center tracking-[0.2em] placeholder:text-slate-600"
                          />
                        </div>

                        <div>
                          <label htmlFor="name-input" className="block text-sm font-medium text-slate-200 mb-2">
                            השם שלך במשחק
                          </label>
                          <input
                            id="name-input"
                            type="text"
                            maxLength={24}
                            value={nameInput}
                            onChange={(e) => setNameInput(e.target.value)}
                            placeholder="למשל: דוד המכבי"
                            className="w-full min-h-[52px] px-4 rounded-xl bg-[#081229] border border-white/15 focus:border-amber-400 focus:outline-none text-white text-base font-medium placeholder:text-slate-500"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-sm font-medium text-slate-200 mb-2.5">
                          בחרו סמל חנוכה
                        </span>
                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
                          {PLAYER_AVATARS.map((av) => {
                            const active = selectedAvatar === av.id;
                            return (
                              <button
                                key={av.id}
                                type="button"
                                onClick={() => setSelectedAvatar(av.id)}
                                className={`min-h-[60px] rounded-xl border flex flex-col items-center justify-center gap-1 p-2 transition-all cursor-pointer ${
                                  active
                                    ? 'bg-amber-400/20 border-amber-400 text-amber-300'
                                    : 'bg-[#081229]/70 border-white/10 text-slate-300 hover:border-white/25'
                                }`}
                              >
                                <AvatarIcon avatarId={av.id} className="w-5 h-5" />
                                <span className="text-[11px] font-medium whitespace-nowrap">{av.label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={busy}
                        className="w-full min-h-[54px] rounded-2xl bg-amber-400 hover:bg-amber-300 disabled:opacity-60 text-slate-950 font-display text-lg font-bold transition-all active:scale-[0.99] cursor-pointer"
                      >
                        {busy ? 'מתחבר לחדר...' : 'הצטרף לחידון'}
                      </button>
                    </form>
                  </div>
                </div>

                {/* Host Create Card */}
                <div className="lg:col-span-5 bg-[#112042]/95 backdrop-blur-md border border-white/15 rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-5">
                      <div className="w-11 h-11 rounded-2xl bg-blue-500/20 text-blue-300 flex items-center justify-center shrink-0">
                        <Monitor className="w-6 h-6" />
                      </div>
                      <div>
                        <h2 className="text-2xl font-display font-bold text-white">אירוח החידון</h2>
                        <p className="text-xs sm:text-sm text-slate-300">למקרן, טלוויזיה או מחשב מרכזי</p>
                      </div>
                    </div>

                    <ul className="space-y-3.5 text-sm text-slate-200 mb-8">
                      <li className="pb-3 border-b border-white/10">
                        <strong className="text-white block mb-0.5">קוד הצטרפות וברקוד QR</strong>
                        <span className="text-slate-300">
                          מקבלים מיד קוד בן 6 ספרות שכל 10+ המשתתפים מזינים בפלאפון.
                        </span>
                      </li>
                      <li className="pb-3 border-b border-white/10">
                        <strong className="text-white block mb-0.5">30 שאלות · 20 שניות · כפתור דילוג</strong>
                        <span className="text-slate-300">
                          מעקב זמנים אוטומטי ואפשרות לדלג לשאלה הבאה בכל רגע בלחיצה.
                        </span>
                      </li>
                      <li>
                        <strong className="text-white block mb-0.5">פסקול חנוכה רציף</strong>
                        <span className="text-slate-300">
                          מחרוזת שירי חנוכה (מעוז צור, ימי החנוכה, סביבון, באנו חושך) לכל אורך המשחק.
                        </span>
                      </li>
                    </ul>
                  </div>

                  <button
                    type="button"
                    onClick={handleHostCreate}
                    disabled={busy}
                    className="w-full min-h-[54px] rounded-2xl bg-white/10 hover:bg-white/15 border border-white/20 disabled:opacity-60 text-white font-display text-lg font-bold transition-colors cursor-pointer"
                  >
                    {busy ? 'יוצר חדר חידון...' : 'צור חדר חידון חדש'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
