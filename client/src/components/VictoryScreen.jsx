import React from 'react';
import {
  ShieldCheck,
  Skull,
  Trophy,
  Clock,
  Lightbulb,
  AlertTriangle,
  RotateCcw,
  BookOpen,
  Monitor,
} from 'lucide-react';
import { formatTime } from './TopBar.jsx';
import { getScoreColor, getStageAccent } from '../utils/colorMap.js';

export default function VictoryScreen({ session, onRestart }) {
  const isVictory = session.status === 'VICTORY';

  return (
    <div className="min-h-screen px-4 py-10 flex items-center justify-center">
      <div className="w-full max-w-5xl space-y-5">
        {/* Outcome Card */}
        <div
          className={`rounded-lg p-6 md:p-8 border ${
            isVictory ? 'soc-card border-emerald-800/80' : 'soc-card-danger border-red-800'
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-3">
              <div
                className={`inline-flex items-center gap-2 px-2.5 py-1 rounded text-xs font-mono font-semibold border ${
                  isVictory
                    ? 'bg-emerald-950/70 border-emerald-800 text-emerald-300'
                    : 'bg-red-950/70 border-red-800 text-red-300'
                }`}
              >
                {isVictory ? (
                  <>
                    <ShieldCheck className="w-4 h-4" /> SYSTEM RESTORED — INVESTIGATION COMPLETE
                  </>
                ) : (
                  <>
                    <Skull className="w-4 h-4" /> COUNTDOWN EXPIRED — WIPER DETONATED
                  </>
                )}
              </div>
              <h1 className="text-2xl md:text-3xl font-bold text-white">
                {isVictory
                  ? `Incident Contained — ${session.teamName}`
                  : `Incident Uncontained — ${session.teamName}`}
              </h1>
              <p className="text-sm text-slate-400 max-w-2xl leading-relaxed">
                {isVictory
                  ? 'Your Incident Response team traced the 6-stage kill chain, verified the authentic NUTECH-ROOT-CA-2026 patch signature, neutralized the wiper, and preserved university exam records.'
                  : 'The 30-minute countdown elapsed before the kill-switch patch was deployed. Review the CS290 post-incident summary below and run a fresh drill.'}
              </p>
            </div>

            <div className="shrink-0 rounded-md bg-[#0b0d11] border border-[#232936] px-6 py-4 text-center">
              <div className="text-[11px] font-mono uppercase text-slate-500 flex items-center justify-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 text-amber-400" /> Final Score
              </div>
              <div className={`text-4xl font-bold font-mono mt-1 ${getScoreColor(session.score)}`}>
                {session.score}
                <span className="text-sm text-slate-600">/1000</span>
              </div>
            </div>
          </div>

          {/* Metrics colored by value */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-6">
            <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3.5">
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> Time Remaining
              </div>
              <div
                className={`font-mono text-xl font-bold mt-1 ${
                  session.remainingSeconds > 600
                    ? 'text-emerald-400'
                    : session.remainingSeconds > 0
                      ? 'text-amber-400'
                      : 'text-red-400'
                }`}
              >
                {formatTime(session.remainingSeconds)}
              </div>
            </div>
            <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3.5">
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5" /> Stages Cleared
              </div>
              <div
                className={`font-mono text-xl font-bold mt-1 ${
                  session.completedStages?.length === 6 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {session.completedStages?.length || 0} / 6
              </div>
            </div>
            <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3.5">
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" /> Hints Used
              </div>
              <div
                className={`font-mono text-xl font-bold mt-1 ${
                  session.hintsUsedCount === 0 ? 'text-emerald-400' : 'text-amber-400'
                }`}
              >
                {session.hintsUsedCount}
              </div>
            </div>
            <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3.5">
              <div className="text-[11px] font-mono text-slate-500 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5" /> Failed Attempts
              </div>
              <div
                className={`font-mono text-xl font-bold mt-1 ${
                  session.failedAttempts === 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {session.failedAttempts}
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onRestart}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 text-white font-semibold text-sm transition cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" /> Start New Investigation
            </button>
            <a
              href="/admin"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#161a23] hover:bg-[#1e2432] border border-[#2b3342] text-slate-200 font-medium text-sm transition"
            >
              <Monitor className="w-4 h-4 text-slate-400" /> Instructor Dashboard
            </a>
          </div>
        </div>

        {/* Post-Incident CS290 Learning Summary */}
        {session.learningSummary && (
          <div className="soc-card rounded-lg p-6 space-y-4">
            <div className="flex items-center gap-2 text-slate-200 font-mono text-xs font-semibold uppercase tracking-wide">
              <BookOpen className="w-4 h-4 text-slate-400" />
              Post-Incident Learning Summary — CS290 Syllabus Mapping
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {session.learningSummary.map((item) => {
                const accent = getStageAccent(item.stage);
                return (
                  <div
                    key={item.stage}
                    className="rounded-md bg-[#0b0d11] border border-[#232936] p-4 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-semibold text-slate-100">
                        Stage 0{item.stage}: {item.title}
                      </span>
                      <span className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${accent.badge}`}>
                        {item.topic}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 leading-relaxed">{item.takeaway}</p>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
