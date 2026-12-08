import React, { useEffect, useState } from 'react';
import { Music, Pause, Play, SkipForward, Volume2, VolumeX } from 'lucide-react';
import { hanukkahAudio } from '../utils/hanukkahAudio';

export const MusicControls: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const [status, setStatus] = useState(() => hanukkahAudio.getStatus());

  useEffect(() => {
    return hanukkahAudio.subscribe(setStatus);
  }, []);

  return (
    <div className="flex items-center gap-2 bg-[#112042]/90 border border-white/10 rounded-xl px-3 py-1.5">
      <button
        type="button"
        onClick={() => hanukkahAudio.toggleMusic()}
        className="flex items-center gap-2 text-xs sm:text-sm font-medium text-amber-300 hover:text-amber-200 transition-colors min-h-[36px] px-2 rounded-lg hover:bg-white/5 whitespace-nowrap shrink-0 cursor-pointer"
        aria-label={status.isPlaying ? 'השהה מנגינת חנוכה' : 'הפעל מנגינת חנוכה'}
      >
        {status.isPlaying ? <Pause className="w-4 h-4 shrink-0" /> : <Play className="w-4 h-4 shrink-0" />}
        <span>{status.isPlaying ? 'מנגינה פעילה' : 'הפעל מנגינה'}</span>
      </button>

      {!compact && (
        <>
          <span className="hidden md:inline-flex items-center gap-1.5 text-xs text-slate-300 border-r border-white/10 pr-3 max-w-[170px] truncate">
            <Music className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            <span className="truncate">{status.trackTitle}</span>
          </span>

          <button
            type="button"
            onClick={() => hanukkahAudio.nextTrack()}
            className="hidden sm:inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors cursor-pointer shrink-0"
            title="החלף שיר חנוכה"
            aria-label="החלף שיר חנוכה"
          >
            <SkipForward className="w-4 h-4" />
          </button>

          <div className="hidden lg:flex items-center gap-1.5 pr-1">
            <button
              type="button"
              onClick={() => hanukkahAudio.setVolume(status.volume === 0 ? 0.45 : 0)}
              className="text-slate-300 hover:text-white transition-colors cursor-pointer"
              aria-label={status.volume === 0 ? 'בטל השתקה' : 'השתק'}
            >
              {status.volume === 0 ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
            <input
              type="range"
              min={0}
              max={1}
              step={0.05}
              value={status.volume}
              onChange={(e) => hanukkahAudio.setVolume(Number(e.target.value))}
              className="w-16 accent-amber-400 cursor-pointer"
              aria-label="עוצמת מנגינה"
            />
          </div>
        </>
      )}
    </div>
  );
};
