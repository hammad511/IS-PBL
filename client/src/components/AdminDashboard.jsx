import React, { useEffect, useState } from 'react';
import {
  Monitor,
  Radio,
  Trash2,
  Clock,
  Trophy,
  Lightbulb,
  AlertTriangle,
  ArrowLeft,
  Activity,
} from 'lucide-react';
import { api } from '../utils/api.js';
import { formatTime } from './TopBar.jsx';
import { getScoreColor, getTimerStyle } from '../utils/colorMap.js';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [resetting, setResetting] = useState(false);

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

  const handleReset = async () => {
    if (!window.confirm('Clear all active and completed sessions from the scoreboard?')) return;
    setResetting(true);
    try {
      await api.resetAdminSessions();
      await fetchSessions();
    } finally {
      setResetting(false);
    }
  };

  const sessions = data?.sessions || [];

  return (
    <div className="min-h-screen px-4 md:px-8 py-6 max-w-[1600px] mx-auto space-y-5">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs font-mono text-emerald-400 font-semibold uppercase tracking-wide">
            <Radio className="w-3.5 h-3.5" /> Live Spectator Feed (1.5s poll)
          </div>
          <h1 className="text-xl md:text-2xl font-bold text-white flex items-center gap-2.5">
            <Monitor className="w-6 h-6 text-slate-400" />
            Instructor SOC Dashboard — Operation Blackout
          </h1>
          <p className="text-xs font-mono text-slate-500">
            NUTECH • CS290 Information Security • Live Classroom Projector View
          </p>
        </div>

        <div className="flex items-center gap-2">
          <a
            href="/"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#161a23] hover:bg-[#1e2432] border border-[#2b3342] text-xs font-mono text-slate-200 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Player Console
          </a>
          <button
            type="button"
            disabled={resetting}
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-red-950/60 hover:bg-red-950 border border-red-800/80 text-xs font-mono text-red-300 transition cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" /> Reset Sessions
          </button>
        </div>
      </div>

      {error && (
        <div className="rounded-md bg-red-950/60 border border-red-800 p-3.5 text-xs font-mono text-red-300">
          API Error: {error}
        </div>
      )}

      {sessions.length === 0 ? (
        <div className="soc-card rounded-lg p-12 text-center space-y-2.5">
          <Activity className="w-8 h-8 text-slate-500 mx-auto" />
          <div className="text-base font-semibold text-white">No Active Sessions</div>
          <p className="text-sm text-slate-400 max-w-md mx-auto">
            Have the competing group open <code className="text-sky-400">/</code>, enter their team
            name, and click <strong>Start Investigation</strong>. Telemetry will stream here live.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {sessions.map((s) => {
            const pct = Math.round((s.completedStages.length / 6) * 100);
            const isCritical = s.remainingSeconds <= 300 && s.status === 'ACTIVE';

            return (
              <div
                key={s.sessionId}
                className={`rounded-lg p-5 space-y-4 border ${
                  s.status === 'VICTORY'
                    ? 'soc-card border-emerald-800/80'
                    : isCritical || s.status === 'EXPIRED'
                      ? 'soc-card-danger border-red-800'
                      : 'soc-card'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <h2 className="text-lg font-bold text-white">{s.teamName}</h2>
                      <span
                        className={`text-[10px] font-mono font-semibold px-2 py-0.5 rounded border ${
                          s.status === 'VICTORY'
                            ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                            : s.status === 'EXPIRED'
                              ? 'bg-red-950 text-red-300 border-red-800'
                              : 'bg-sky-950 text-sky-300 border-sky-800'
                        }`}
                      >
                        {s.status}
                      </span>
                    </div>
                    <div className="text-[11px] font-mono text-slate-500 mt-0.5">
                      ID: {s.sessionId} • Stage {s.currentStage}/6
                    </div>
                  </div>

                  <div
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-md font-mono text-xl font-bold border ${getTimerStyle(
                      s.remainingSeconds,
                      s.status
                    )}`}
                  >
                    <Clock className="w-4 h-4" />
                    {formatTime(s.remainingSeconds)}
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-slate-400">
                      Kill-Chain Progress ({s.completedStages.length}/6 stages)
                    </span>
                    <span className="text-slate-200 font-semibold">{pct}%</span>
                  </div>
                  <div className="h-2.5 rounded bg-[#0b0d11] border border-[#232936] overflow-hidden">
                    <div
                      className={`h-full transition-all duration-500 ${
                        s.status === 'VICTORY'
                          ? 'bg-emerald-500'
                          : pct >= 50
                            ? 'bg-sky-500'
                            : 'bg-blue-600'
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>

                {/* Value-Colored Metrics */}
                <div className="grid grid-cols-3 gap-2.5 text-center">
                  <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-2.5">
                    <div className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
                      <Trophy className="w-3 h-3" /> SCORE
                    </div>
                    <div className={`font-mono text-lg font-bold ${getScoreColor(s.score)}`}>
                      {s.score}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-2.5">
                    <div className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
                      <Lightbulb className="w-3 h-3" /> HINTS
                    </div>
                    <div
                      className={`font-mono text-lg font-bold ${
                        s.hintsUsedCount === 0 ? 'text-slate-300' : 'text-amber-400'
                      }`}
                    >
                      {s.hintsUsedCount}
                    </div>
                  </div>
                  <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-2.5">
                    <div className="text-[10px] font-mono text-slate-500 flex items-center justify-center gap-1">
                      <AlertTriangle className="w-3 h-3" /> FAILED
                    </div>
                    <div
                      className={`font-mono text-lg font-bold ${
                        s.failedAttempts === 0 ? 'text-slate-300' : 'text-red-400'
                      }`}
                    >
                      {s.failedAttempts}
                    </div>
                  </div>
                </div>

                {/* Live Activity Feed */}
                <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3 space-y-1.5">
                  <div className="text-[10px] font-mono uppercase tracking-wider text-slate-500">
                    Live SOC Event Log
                  </div>
                  <div className="max-h-40 overflow-y-auto space-y-1 font-mono text-[11px]">
                    {s.events.map((ev) => (
                      <div key={ev.id} className="flex items-start gap-2">
                        <span className="text-slate-600 shrink-0">[{ev.time}]</span>
                        <span
                          className={
                            ev.level === 'SUCCESS'
                              ? 'text-emerald-400'
                              : ev.level === 'WARN'
                                ? 'text-amber-400'
                                : ev.level === 'CRITICAL'
                                  ? 'text-red-400 font-semibold'
                                  : 'text-slate-400'
                          }
                        >
                          {ev.message}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
