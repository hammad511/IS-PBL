import React, { useEffect, useRef, useState } from 'react';
import {
  ShieldAlert,
  Clock,
  Lightbulb,
  Volume2,
  VolumeX,
  Briefcase,
  Check,
  Lock,
  Monitor,
  X,
  RotateCcw,
  Box,
  Terminal,
} from 'lucide-react';
import { getScoreColor, getTimerStyle, getStageAccent } from '../utils/colorMap.js';

const STAGE_ITEMS = [
  { num: 1, short: 'Network' },
  { num: 2, short: 'RBAC' },
  { num: 3, short: 'SQLi' },
  { num: 4, short: 'Hashing' },
  { num: 5, short: 'Crypto & PKI' },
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
  terminalOpen,
  onToggleView,
  onSelectStage,
  onRequestHint,
  hintLoading,
  muted,
  onToggleMute,
  lockerOpen,
  onToggleLocker,
  onRestart,
}) {
  const [confirmHint, setConfirmHint] = useState(false);
  const popoverRef = useRef(null);

  const isRedAlert = remainingSeconds <= 300 && session.status === 'ACTIVE';
  const stageHints = session.unlockedHints?.[session.currentStage] || [];
  const hintsLeft = Math.max(0, 2 - stageHints.length);

  useEffect(() => {
    if (!confirmHint) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setConfirmHint(false);
    };
    const onClickOutside = (e) => {
      if (popoverRef.current && !popoverRef.current.contains(e.target)) {
        setConfirmHint(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    document.addEventListener('mousedown', onClickOutside);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('mousedown', onClickOutside);
    };
  }, [confirmHint]);

  const handleConfirmHint = async () => {
    setConfirmHint(false);
    await onRequestHint(session.currentStage);
  };

  return (
    <header
      className={`sticky top-0 z-40 border-b transition-colors ${
        isRedAlert
          ? 'bg-[#1a0308] border-[#ff003c]/50'
          : 'bg-[#040a06] border-[#113019]'
      }`}
    >
      <div className="px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        {/* Left: Workspace Identity */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className={`w-8 h-8 rounded-md flex items-center justify-center border shrink-0 ${
              isRedAlert
                ? 'bg-[#ff003c]/20 border-[#ff003c]/55 text-[#ff6688]'
                : 'bg-[#07180c] border-[#00ff41]/40 text-[#00ff41]'
            }`}
          >
            <ShieldAlert className="w-4 h-4" />
          </div>

          <div className="min-w-0">
            <div className="flex items-center gap-2 whitespace-nowrap">
              <span className="font-mono font-bold text-sm tracking-tight text-[#e2ffe8] whitespace-nowrap">
                OPERATION BLACKOUT
              </span>
              <span className="hidden 2xl:inline-block text-[11px] font-mono text-[#4d8f5d] whitespace-nowrap">
                {session.meta?.incidentId || 'INC-2026-0214'}
              </span>
            </div>
            <div className="flex items-center gap-2 text-xs text-[#4d8f5d] truncate">
              <span className="truncate font-mono font-medium text-[#86d99a]">{session.teamName}</span>
              <span className="text-[#184a25]">/</span>
              <span className="font-mono text-[11px] shrink-0">
                <span className={`font-bold ${getScoreColor(session.score)}`}>
                  {session.score}
                </span>
                <span className="text-[#4d8f5d]"> pts</span>
              </span>
            </div>
          </div>
        </div>

        {/* Center: 5-Stage Stepper (Desktop) */}
        <nav
          aria-label="Investigation stages"
          className="hidden xl:flex items-center bg-[#020603] border border-[#113019] rounded-md p-0.5 gap-0.5"
        >
          {STAGE_ITEMS.map(({ num, short }) => {
            const isCompleted = session.completedStages.includes(num);
            const isLocked = num > session.currentStage;
            const isViewing = activeStage === num;
            const accent = getStageAccent(num);

            return (
              <button
                key={num}
                type="button"
                disabled={isLocked}
                aria-current={isViewing ? 'step' : undefined}
                onClick={() => !isLocked && onSelectStage(num)}
                className={`flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-mono font-medium transition ${
                  isViewing
                    ? 'bg-[#0a2612] text-[#00ff41] border border-[#00ff41]/55 shadow-[0_0_10px_rgba(0,255,65,0.18)]'
                    : isCompleted
                      ? 'text-[#00ff41] hover:bg-[#081c0e] border border-transparent cursor-pointer'
                      : !isLocked
                        ? 'text-[#86d99a] hover:bg-[#081c0e] border border-transparent cursor-pointer'
                        : 'text-[#285434] border border-transparent cursor-not-allowed'
                }`}
              >
                {isCompleted ? (
                  <Check className="w-3.5 h-3.5 text-[#00ff41] shrink-0" />
                ) : isLocked ? (
                  <Lock className="w-3 h-3 text-[#285434] shrink-0" />
                ) : (
                  <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${accent.dot}`} />
                )}
                <span className="text-[11px] opacity-75">0{num}</span>
                <span>{short}</span>
              </button>
            );
          })}
        </nav>

        {/* Right: Timer & Hacker Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {onToggleView && (
            <button
              type="button"
              onClick={onToggleView}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-bold border transition cursor-pointer ${
                !terminalOpen
                  ? 'bg-[#00ff41]/18 border-[#00ff41]/55 text-[#00ff41]'
                  : 'bg-[#08180d] hover:bg-[#0d2815] border-[#184a25] text-[#d9ffe2]'
              }`}
              title={terminalOpen ? 'Hide right HUD and walk freely in 3D' : 'Open Station Hacker HUD'}
            >
              {terminalOpen ? (
                <>
                  <Box className="w-3.5 h-3.5 text-[#00ff41]" />
                  <span className="hidden md:inline">Walk 3D</span>
                </>
              ) : (
                <>
                  <Terminal className="w-3.5 h-3.5 text-[#00ff41]" />
                  <span className="hidden md:inline">Station HUD</span>
                </>
              )}
            </button>
          )}

          <div
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded-md font-mono font-bold text-sm border ${getTimerStyle(
              remainingSeconds,
              session.status
            )}`}
            title="Time remaining before wiper detonation"
          >
            <Clock className="w-3.5 h-3.5 opacity-80" />
            <span>{formatTime(remainingSeconds)}</span>
            {isRedAlert && (
              <span className="text-[10px] font-bold uppercase tracking-wider bg-[#ff003c] text-white px-1.5 py-0.5 rounded">
                CRIT
              </span>
            )}
          </div>

          {/* Hint Trigger */}
          <div className="relative" ref={popoverRef}>
            <button
              type="button"
              disabled={hintLoading || hintsLeft === 0 || session.status !== 'ACTIVE'}
              onClick={() => setConfirmHint((v) => !v)}
              aria-expanded={confirmHint}
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium border transition ${
                hintsLeft > 0 && session.status === 'ACTIVE'
                  ? 'bg-[#ffaa00]/15 hover:bg-[#ffaa00]/25 border-[#ffaa00]/50 text-[#ffcc44] cursor-pointer'
                  : 'bg-[#060f08] border-[#113019] text-[#285434] cursor-not-allowed'
              }`}
            >
              <Lightbulb className="w-3.5 h-3.5 text-[#ffaa00]" />
              <span className="hidden sm:inline">Hint</span>
              <span className="text-[11px] opacity-85">{hintsLeft}</span>
            </button>

            {confirmHint && (
              <div
                role="dialog"
                aria-label="Confirm hint unlock"
                className="absolute right-0 mt-2 w-72 rounded-lg hacker-glass p-4 z-50 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="text-xs font-mono font-bold text-[#e2ffe8] flex items-center gap-1.5">
                    <Lightbulb className="w-3.5 h-3.5 text-[#ffaa00]" />
                    Unlock Event {session.currentStage} Hint
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmHint(false)}
                    className="text-[#86d99a] hover:text-white p-0.5 rounded cursor-pointer"
                    aria-label="Close"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
                <p className="text-xs text-[#86d99a] leading-relaxed">
                  Requesting a hint deducts{' '}
                  <span className="text-[#ff6688] font-mono font-bold">02:00</span> from your
                  countdown and <span className="text-[#ff6688] font-mono font-bold">-35 pts</span>{' '}
                  from your final score.
                </p>
                <div className="flex items-center justify-end gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setConfirmHint(false)}
                    className="btn-secondary px-2.5 py-1.5 rounded-md text-xs font-medium cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleConfirmHint}
                    className="btn-important px-3 py-1.5 rounded-md text-xs font-bold cursor-pointer"
                  >
                    Unlock Hint
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleLocker}
            aria-pressed={lockerOpen}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium border transition cursor-pointer ${
              lockerOpen
                ? 'bg-[#00e5ff]/20 border-[#00e5ff]/55 text-[#00e5ff]'
                : 'bg-[#08180d] hover:bg-[#0d2815] border-[#184a25] text-[#86d99a]'
            }`}
          >
            <Briefcase className="w-3.5 h-3.5 text-[#00e5ff]" />
            <span className="hidden md:inline">Loot</span>
            <span className="text-[11px] px-1.5 rounded bg-[#020603] text-[#00ff41] border border-[#184a25]">
              {session.evidence?.length || 0}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleMute}
            className={`p-1.5 rounded-md border transition cursor-pointer ${
              muted
                ? 'bg-[#ff003c]/20 border-[#ff003c]/50 text-[#ff6688]'
                : 'bg-[#08180d] hover:bg-[#0d2815] border-[#184a25] text-[#86d99a] hover:text-[#00ff41]'
            }`}
            title={muted ? 'Unmute audio cues' : 'Mute audio cues'}
            aria-label={muted ? 'Unmute audio cues' : 'Mute audio cues'}
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          <a
            href="/admin"
            target="_blank"
            rel="noreferrer"
            className="hidden sm:inline-flex p-1.5 rounded-md bg-[#08180d] hover:bg-[#0d2815] border border-[#184a25] text-[#86d99a] hover:text-[#00ff41] transition"
            title="Open Instructor Console"
            aria-label="Open Instructor Console"
          >
            <Monitor className="w-4 h-4" />
          </a>

          {onRestart && (
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium bg-[#08180d] hover:bg-[#ff003c]/20 border border-[#184a25] hover:border-[#ff003c]/50 text-[#86d99a] hover:text-[#ff6688] transition cursor-pointer"
              title="Restart Investigation"
              aria-label="Restart Investigation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span className="hidden md:inline">Restart</span>
            </button>
          )}
        </div>
      </div>

      {/* Tablet / Mobile Stage Strip */}
      <nav
        aria-label="Investigation stages mobile"
        className="xl:hidden px-4 sm:px-6 pb-2 flex items-center gap-1.5 overflow-x-auto border-t border-[#113019] pt-2 bg-[#020704]"
      >
        {STAGE_ITEMS.map(({ num, short }) => {
          const isCompleted = session.completedStages.includes(num);
          const isLocked = num > session.currentStage;
          const isViewing = activeStage === num;
          const accent = getStageAccent(num);

          return (
            <button
              key={num}
              type="button"
              disabled={isLocked}
              aria-current={isViewing ? 'step' : undefined}
              onClick={() => !isLocked && onSelectStage(num)}
              className={`shrink-0 flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium border transition ${
                isViewing
                  ? 'bg-[#0a2612] border-[#00ff41]/55 text-[#00ff41]'
                  : isCompleted
                    ? 'bg-[#00ff41]/12 border-[#00ff41]/35 text-[#00ff41] cursor-pointer'
                    : !isLocked
                      ? 'bg-[#061209] border-[#184a25] text-[#86d99a] cursor-pointer'
                      : 'bg-[#020603] border-[#113019] text-[#285434] cursor-not-allowed'
              }`}
            >
              {isCompleted ? (
                <Check className="w-3 h-3 text-[#00ff41]" />
              ) : isLocked ? (
                <Lock className="w-3 h-3 text-[#285434]" />
              ) : (
                <span className={`w-1.5 h-1.5 rounded-full ${accent.dot}`} />
              )}
              <span className="text-[10px] opacity-75">0{num}</span>
              <span>{short}</span>
            </button>
          );
        })}
      </nav>
    </header>
  );
}
