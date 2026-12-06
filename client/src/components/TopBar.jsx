import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  Lightbulb,
  Volume2,
  VolumeX,
  Briefcase,
  CheckCircle2,
  Lock,
  Monitor,
} from 'lucide-react';
import { getScoreColor, getTimerStyle, getStageAccent } from '../utils/colorMap.js';

const STAGE_LABELS = [
  '1. Network',
  '2. RBAC',
  '3. SQLi',
  '4. Hashing',
  '5. Crypto',
  '6. PKI',
];

export function formatTime(seconds) {
  const s = Math.max(0, Math.floor(seconds));
  const mins = String(Math.floor(s / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

export default function TopBar({
  session,
  remainingSeconds,
  activeStage,
  onSelectStage,
  onRequestHint,
  hintLoading,
  muted,
  onToggleMute,
  lockerOpen,
  onToggleLocker,
}) {
  const [confirmHint, setConfirmHint] = useState(false);
  const isRedAlert = remainingSeconds <= 300 && session.status === 'ACTIVE';
  const stageHints = session.unlockedHints?.[session.currentStage] || [];
  const hintsLeft = Math.max(0, 2 - stageHints.length);

  const handleConfirmHint = async () => {
    setConfirmHint(false);
    await onRequestHint(session.currentStage);
  };

  return (
    <header
      className={`sticky top-0 z-30 border-b ${
        isRedAlert
          ? 'bg-[#1a1014] border-red-800/80'
          : 'bg-[#101319] border-[#232936]'
      }`}
    >
      <div className="max-w-[1600px] mx-auto px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        {/* Left: Incident Info */}
        <div className="flex items-center gap-3">
          <div
            className={`p-1.5 rounded-md border ${
              isRedAlert
                ? 'bg-red-950 border-red-800 text-red-400'
                : 'bg-[#161a23] border-[#2b3342] text-slate-300'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-semibold text-sm text-white">Operation Blackout</span>
              <span className="hidden sm:inline-block text-[11px] font-mono px-1.5 py-0.5 rounded bg-[#161a23] text-slate-400 border border-[#2b3342]">
                {session.meta?.incidentId || 'INC-2026-0214'}
              </span>
            </div>
            <div className="text-[11px] font-mono text-slate-500 flex items-center gap-2">
              <span>
                TEAM: <span className="text-slate-200">{session.teamName}</span>
              </span>
              <span>•</span>
              <span>
                SCORE:{' '}
                <span className={`font-semibold ${getScoreColor(session.score)}`}>
                  {session.score}
                </span>
              </span>
            </div>
          </div>
        </div>

        {/* Center: 6-Stage Stepper */}
        <nav className="hidden xl:flex items-center gap-1">
          {STAGE_LABELS.map((label, idx) => {
            const stageNum = idx + 1;
            const isCompleted = session.completedStages.includes(stageNum);
            const isLocked = stageNum > session.currentStage;
            const isViewing = activeStage === stageNum;
            const accent = getStageAccent(stageNum);

            return (
              <button
                key={stageNum}
                type="button"
                disabled={isLocked}
                onClick={() => !isLocked && onSelectStage(stageNum)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded text-xs font-mono transition border ${
                  isViewing
                    ? `${accent.badge} font-semibold`
                    : isCompleted
                      ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-400 hover:bg-emerald-950/70 cursor-pointer'
                      : !isLocked
                        ? 'bg-[#161a23] border-[#2b3342] text-slate-200 cursor-pointer'
                        : 'bg-[#0d1016] border-[#1c212b] text-slate-600 cursor-not-allowed'
                }`}
              >
                {isCompleted ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : isLocked ? (
                  <Lock className="w-3 h-3 opacity-60" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
                )}
                {label}
              </button>
            );
          })}
        </nav>

        {/* Right: Value-colored Timer & Controls */}
        <div className="flex items-center gap-2">
          <div
            className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-mono font-bold text-sm border ${getTimerStyle(
              remainingSeconds,
              session.status
            )}`}
            title="Time remaining before wiper detonation"
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{formatTime(remainingSeconds)}</span>
            {isRedAlert && (
              <span className="text-[10px] uppercase bg-red-600 text-white px-1.5 py-0.5 rounded">
                CRIT
              </span>
            )}
          </div>

          {/* Hint Button */}
          <div className="relative">
            <button
              type="button"
              disabled={hintLoading || hintsLeft === 0 || session.status !== 'ACTIVE'}
              onClick={() => setConfirmHint((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono border transition cursor-pointer disabled:opacity-40 ${
                hintsLeft > 0
                  ? 'bg-amber-950/60 hover:bg-amber-950 border-amber-800/80 text-amber-300'
                  : 'bg-[#161a23] border-[#232936] text-slate-500'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Hint</span> ({hintsLeft})
            </button>

            {confirmHint && (
              <div className="absolute right-0 mt-2 w-72 rounded-md bg-[#12151c] border border-amber-800/80 shadow-xl p-3.5 z-50 space-y-2.5">
                <div className="text-xs font-semibold text-amber-300 flex items-center gap-1.5">
                  <Lightbulb className="w-3.5 h-3.5" /> Unlock Stage {session.currentStage} Hint?
                </div>
                <p className="text-[11px] text-slate-400 leading-relaxed">
                  Deducts <span className="text-red-400 font-mono font-semibold">02:00</span> from
                  the timer and <span className="text-red-400 font-mono">-35 pts</span> from your
                  score.
                </p>
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setConfirmHint(false)}
                    className="px-2.5 py-1 rounded text-xs text-slate-400 hover:text-white cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmHint}
                    className="px-3 py-1 rounded text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white cursor-pointer"
                  >
                    Unlock (-02:00)
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLocker}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono border transition cursor-pointer ${
              lockerOpen
                ? 'bg-[#1d2330] border-slate-600 text-white'
                : 'bg-[#161a23] border-[#2b3342] text-slate-400 hover:text-white'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5" />
            <span className="hidden md:inline">Evidence</span>
            <span className="px-1.5 rounded bg-[#0d1016] text-slate-300 text-[10px]">
              {session.evidence?.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className="p-1.5 rounded-md bg-[#161a23] border border-[#2b3342] text-slate-400 hover:text-white transition cursor-pointer"
            title={muted ? 'Unmute audio' : 'Mute audio'}
          >
            {muted ? <VolumeX className="w-4 h-4 text-red-400" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <a
            href="/admin"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex p-1.5 rounded-md bg-[#161a23] border border-[#2b3342] text-slate-400 hover:text-white transition"
            title="Instructor Dashboard"
          >
            <Monitor className="w-4 h-4" />
          </a>
        </div>
      </div>

      {/* Compact mobile stepper */}
      <div className="xl:hidden px-4 pb-2 flex items-center gap-1 overflow-x-auto">
        {STAGE_LABELS.map((label, idx) => {
          const stageNum = idx + 1;
          const isCompleted = session.completedStages.includes(stageNum);
          const isLocked = stageNum > session.currentStage;
          const isViewing = activeStage === stageNum;
          const accent = getStageAccent(stageNum);
          return (
            <button
              key={stageNum}
              type="button"
              disabled={isLocked}
              onClick={() => !isLocked && onSelectStage(stageNum)}
              className={`shrink-0 px-2 py-1 rounded text-[11px] font-mono border ${
                isViewing
                  ? accent.badge
                  : isCompleted
                    ? 'bg-emerald-950/40 border-emerald-900/60 text-emerald-400'
                    : 'bg-[#0d1016] border-[#1c212b] text-slate-600'
              }`}
            >
              {label}
            </button>
          );
        })}
      </div>
    </header>
  );
}
