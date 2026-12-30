import React, { useEffect, useMemo, useState } from 'react';
import {
  Monitor,
  Trash2,
  Clock,
  ArrowLeft,
  Activity,
  AlertTriangle,
  X,
} from 'lucide-react';
import { api } from '../utils/api.js';
import { formatTime } from './TopBar.jsx';
import { getScoreColor, getTimerStyle } from '../utils/colorMap.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState(false);
  const [confirmResetOpen, setConfirmResetOpen] = useState(false);

  const fetchSessions = async () => {
    try {
      const res = await api.getAdminSessions();
      setData(res);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  };

  useEffect(() => {
    fetchSessions();
    const interval = setInterval(fetchSessions, 1500);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!confirmResetOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setConfirmResetOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [confirmResetOpen]);

  const handleConfirmReset = async () => {
    setResetting(true);
    try {
      await api.resetAdminSessions();
      await fetchSessions();
      setConfirmResetOpen(false);
    } catch (err) {
      setError(err.message || 'Failed to reset sessions.');
    } finally {
      setResetting(false);
    }
  };

  const sessions = data?.sessions || [];

  const summary = useMemo(() => {
    const active = sessions.filter((s) => s.status === 'ACTIVE').length;
    const victory = sessions.filter((s) => s.status === 'VICTORY').length;
    const critical = sessions.filter(
      (s) => s.status === 'ACTIVE' && s.remainingSeconds <= 300
    ).length;
    const avgScore =
      sessions.length > 0
        ? Math.round(sessions.reduce((sum, s) => sum + s.score, 0) / sessions.length)
        : 0;
    return { active, victory, critical, avgScore };
  }, [sessions]);

  return (
    <div className="min-h-screen flex flex-col bg-[#030504]">
      {/* Slim Top Operational Bar */}
      <header className="sticky top-0 z-30 border-b border-[#113019] bg-[#040a06]">
        <div className="max-w-[1600px] mx-auto px-4 sm:px-6 lg:px-8 h-14 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-md bg-[#07180c] border border-[#00ff41]/40 flex items-center justify-center text-[#00ff41] shrink-0">
              <Monitor className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h1 className="text-sm font-mono font-bold text-[#e2ffe8]">
                  INSTRUCTOR SOC CONSOLE
                </h1>
                <span className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/40 px-2 py-0.5 rounded shrink-0">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#00ff41] animate-pulse" />
                  LIVE 1.5s
                </span>
              </div>
              <p className="text-[11px] font-mono text-[#4d8f5d] hidden sm:block">
                Operation Blackout 3D · NUTECH CS290 Projector Telemetry
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="/"
              className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-medium"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00ff41]" />
              <span className="hidden sm:inline">3D Player Vault</span>
            </a>
            <button
              type="button"
              disabled={resetting || sessions.length === 0}
              onClick={() => setConfirmResetOpen(true)}
              className="btn-danger inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-mono font-bold cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Reset Sessions</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {error && (
          <div
            role="alert"
            className="rounded-md bg-[#ff003c]/18 border border-[#ff003c]/50 px-4 py-3 text-xs font-mono text-[#ffd6e0] flex items-center gap-2"
          >
            <AlertTriangle className="w-4 h-4 shrink-0 text-[#ff6688]" />
            <span>API Error: {error}</span>
          </div>
        )}

        {/* Aggregate Telemetry Strip */}
        <section className="grid grid-cols-2 lg:grid-cols-4 border border-[#184a25] bg-[#060f08] rounded-lg divide-y lg:divide-y-0 lg:divide-x divide-[#113019]">
          <div className="p-4">
            <div className="text-xs font-mono text-[#4d8f5d]">Active Teams</div>
            <div className="font-mono text-2xl font-bold text-[#e2ffe8] mt-1">
              {summary.active}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs font-mono text-[#4d8f5d]">Systems Restored</div>
            <div className="font-mono text-2xl font-bold text-[#00ff41] mt-1">
              {summary.victory}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs font-mono text-[#4d8f5d]">Critical (&lt; 05:00)</div>
            <div
              className={`font-mono text-2xl font-bold mt-1 ${
                summary.critical > 0 ? 'text-[#ff6688]' : 'text-[#4d8f5d]'
              }`}
            >
              {summary.critical}
            </div>
          </div>
          <div className="p-4">
            <div className="text-xs font-mono text-[#4d8f5d]">Mean Score</div>
            <div className="font-mono text-2xl font-bold text-[#e2ffe8] mt-1">
              {summary.avgScore}
              <span className="text-xs text-[#4d8f5d] font-normal"> / 1000</span>
            </div>
          </div>
        </section>

        {/* Sessions Grid or Empty State */}
        {sessions.length === 0 ? (
          <div className="rounded-lg border border-[#184a25] bg-[#060f08] py-16 px-6 text-center space-y-3">
            <Activity className="w-7 h-7 text-[#00ff41] mx-auto" />
            <h2 className="text-sm font-mono font-bold text-[#e2ffe8]">No Active Sessions</h2>
            <p className="text-xs text-[#86d99a] max-w-md mx-auto leading-relaxed">
              Have participating teams open <code className="text-[#00ff41] font-bold">/</code>,
              enter their team name, and enter the 3D Hacker Vault. Live telemetry will stream here
              automatically.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-5">
            {sessions.map((s) => {
              const isCritical = s.remainingSeconds <= 300 && s.status === 'ACTIVE';

              return (
                <article
                  key={s.sessionId}
                  className={`rounded-lg border overflow-hidden flex flex-col ${
                    s.status === 'VICTORY'
                      ? 'bg-[#060f08] border-[#00ff41]/55'
                      : isCritical || s.status === 'EXPIRED'
                        ? 'bg-[#170308] border-[#ff003c]/55'
                        : 'bg-[#060f08] border-[#184a25]'
                  }`}
                >
                  {/* Team Header & Timer */}
                  <div className="p-5 flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2.5">
                        <h2 className="text-base font-mono font-bold text-[#e2ffe8]">{s.teamName}</h2>
                        <span
                          className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                            s.status === 'VICTORY'
                              ? 'bg-[#00ff41]/18 text-[#00ff41] border-[#00ff41]/45'
                              : s.status === 'EXPIRED'
                                ? 'bg-[#ff003c]/18 text-[#ff6688] border-[#ff003c]/50'
                                : 'bg-[#ffaa00]/18 text-[#ffcc44] border-[#ffaa00]/45'
                          }`}
                        >
                          {s.status}
                        </span>
                      </div>
                      <div className="font-mono text-[11px] text-[#4d8f5d]">
                        ID: {s.sessionId} · Event {s.currentStage} of 5
                      </div>
                    </div>

                    <div
                      className={`flex items-center gap-2 px-3 py-1.5 rounded-md font-mono text-lg font-bold border ${getTimerStyle(
                        s.remainingSeconds,
                        s.status
                      )}`}
                    >
                      <Clock className="w-4 h-4 opacity-80" />
                      <span>{formatTime(s.remainingSeconds)}</span>
                    </div>
                  </div>

                  {/* 5-Stage Discrete Kill-Chain Progress */}
                  <div className="px-5 pb-4 space-y-2">
                    <div className="flex items-center justify-between text-[11px] font-mono text-[#86d99a]">
                      <span>Kill-Chain Progression</span>
                      <span className="text-[#00ff41] font-bold">
                        {s.completedStages.length}/5 cleared
                      </span>
                    </div>
                    <div className="grid grid-cols-5 gap-1.5">
                      {[1, 2, 3, 4, 5].map((stageNum) => {
                        const cleared = s.completedStages.includes(stageNum);
                        const active = s.status === 'ACTIVE' && s.currentStage === stageNum;
                        return (
                          <div
                            key={stageNum}
                            className={`h-6 rounded flex items-center justify-center font-mono text-[10px] font-bold border ${
                              cleared
                                ? 'bg-[#00ff41]/18 border-[#00ff41]/50 text-[#00ff41]'
                                : active
                                  ? 'bg-[#ffaa00]/18 border-[#ffaa00]/50 text-[#ffcc44]'
                                  : 'bg-[#020603] border-[#113019] text-[#285434]'
                            }`}
                          >
                            E0{stageNum}
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Inline Telemetry Row */}
                  <div className="grid grid-cols-4 border-t border-[#113019] divide-x divide-[#113019] bg-[#040a06] text-center">
                    <div className="py-2.5 px-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#4d8f5d]">
                        Score
                      </div>
                      <div className={`font-mono text-sm font-bold mt-0.5 ${getScoreColor(s.score)}`}>
                        {s.score}
                      </div>
                    </div>
                    <div className="py-2.5 px-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#4d8f5d]">
                        Hints
                      </div>
                      <div
                        className={`font-mono text-sm font-bold mt-0.5 ${
                          s.hintsUsedCount === 0 ? 'text-[#c8ffd4]' : 'text-[#ffaa00]'
                        }`}
                      >
                        {s.hintsUsedCount}
                      </div>
                    </div>
                    <div className="py-2.5 px-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#4d8f5d]">
                        Failed
                      </div>
                      <div
                        className={`font-mono text-sm font-bold mt-0.5 ${
                          s.failedAttempts === 0 ? 'text-[#c8ffd4]' : 'text-[#ff6688]'
                        }`}
                      >
                        {s.failedAttempts}
                      </div>
                    </div>
                    <div className="py-2.5 px-2">
                      <div className="text-[10px] font-mono uppercase tracking-wider text-[#4d8f5d]">
                        SQLi Probes
                      </div>
                      <div className="font-mono text-sm font-bold text-[#c8ffd4] mt-0.5">
                        {s.sqliQueriesCount || 0}
                      </div>
                    </div>
                  </div>

                  {/* Live SOC Event Log */}
                  <div className="border-t border-[#113019] bg-[#020603] p-4 space-y-2 flex-1">
                    <div className="text-[10px] font-mono font-bold uppercase tracking-wider text-[#4d8f5d]">
                      Live Telemetry Feed
                    </div>
                    <div className="max-h-36 overflow-y-auto space-y-1 font-mono text-[11px]">
                      {s.events.map((ev) => (
                        <div key={ev.id} className="flex items-start gap-2 leading-relaxed">
                          <span className="text-[#3d734b] shrink-0">[{ev.time}]</span>
                          <span
                            className={
                              ev.level === 'SUCCESS'
                                ? 'text-[#00ff41] font-medium'
                                : ev.level === 'WARN'
                                  ? 'text-[#ffaa00]'
                                  : ev.level === 'CRITICAL'
                                    ? 'text-[#ff6688] font-bold'
                                    : 'text-[#86d99a]'
                            }
                          >
                            {ev.message}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* Custom Reset Confirmation Modal */}
      {confirmResetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#010402]/80"
          onClick={() => !resetting && setConfirmResetOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="reset-modal-title"
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-xl hacker-glass overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-[#113019] flex items-center justify-between">
              <h2 id="reset-modal-title" className="text-sm font-mono font-bold text-[#e2ffe8]">
                Reset All Sessions?
              </h2>
              <button
                type="button"
                disabled={resetting}
                onClick={() => setConfirmResetOpen(false)}
                className="text-[#86d99a] hover:text-white p-1 rounded cursor-pointer"
                aria-label="Close dialog"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="px-5 py-4 text-xs text-[#86d99a] leading-relaxed">
              This will permanently clear all active and completed team sessions from the live
              scoreboard. Teams currently in progress will lose their server session state.
            </div>
            <div className="px-5 py-3.5 bg-[#020804] border-t border-[#113019] flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={resetting}
                onClick={() => setConfirmResetOpen(false)}
                className="btn-secondary px-3.5 py-1.5 rounded-md text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={resetting}
                onClick={handleConfirmReset}
                className="btn-danger px-3.5 py-1.5 rounded-md text-xs font-mono font-bold cursor-pointer"
              >
                {resetting ? 'Clearing...' : 'Clear All Sessions'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
