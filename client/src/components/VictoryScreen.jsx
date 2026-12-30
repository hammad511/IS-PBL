import React from 'react';
import {
  ShieldCheck,
  Skull,
  RotateCcw,
  BookOpen,
  Monitor,
  Box,
  Eye,
} from 'lucide-react';
import { formatTime } from './TopBar.jsx';
import { getScoreColor, getStageAccent } from '../utils/colorMap.js';

export default function VictoryScreen({ session, onRestart, tour3D, onToggleTour3D }) {
  const isVictory = session.status === 'VICTORY';

  return (
    <div
      className={`absolute inset-0 z-20 flex flex-col ${
        tour3D
          ? 'pointer-events-none'
          : 'overflow-y-auto bg-gradient-to-b from-[#030504]/72 via-[#030504]/60 to-[#030504]/92'
      }`}
    >
      <header className="pointer-events-auto relative z-20 border-b border-[#113019] bg-[#040a06]/88 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs font-mono text-[#86d99a]">
            <span className="text-[#00ff41] font-bold text-sm">
              OPERATION BLACKOUT 3D
            </span>
            <span className="text-[#184a25]">/</span>
            <span>Post-Incident Report</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleTour3D}
              className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium cursor-pointer"
            >
              {tour3D ? (
                <>
                  <Eye className="w-3.5 h-3.5 text-[#00ff41]" />
                  Show Report
                </>
              ) : (
                <>
                  <Box className="w-3.5 h-3.5 text-[#00ff41]" />
                  Walk Restored 3D Vault
                </>
              )}
            </button>
            <a
              href="/admin"
              className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium"
            >
              <Monitor className="w-3.5 h-3.5 text-[#00e5ff]" />
              Instructor Console
            </a>
          </div>
        </div>
      </header>

      {tour3D ? (
        <div className="relative z-10 flex-1 pointer-events-none flex items-end justify-between p-5">
          <div className="pointer-events-auto px-3.5 py-2 rounded-lg hacker-glass text-xs font-mono text-[#00ff41]">
            {isVictory
              ? 'VAULT DOOR OPEN — Use WASD to walk your 3D Analyst past the cheering NPCs!'
              : 'BREACH SCENE — Use WASD and drag to inspect the 3D Hacker Vault.'}
          </div>
          <button
            type="button"
            onClick={onToggleTour3D}
            className="pointer-events-auto btn-primary px-4 py-2 rounded-lg text-xs font-mono font-bold cursor-pointer"
          >
            Return to Post-Incident Report
          </button>
        </div>
      ) : (
        <main className="relative z-10 flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 space-y-8">
          {/* Outcome Summary Banner */}
          <section className="space-y-5">
            <div
              className={`inline-flex items-center gap-2 px-3 py-1 rounded-md text-xs font-mono font-bold border ${
                isVictory
                  ? 'bg-[#00ff41]/18 border-[#00ff41]/55 text-[#00ff41]'
                  : 'bg-[#ff003c]/18 border-[#ff003c]/55 text-[#ff6688]'
              }`}
            >
              {isVictory ? (
                <>
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00ff41]" />
                  SYSTEM RESTORED — 3D VAULT ESCAPE COMPLETE
                </>
              ) : (
                <>
                  <Skull className="w-3.5 h-3.5 text-[#ff6688]" />
                  COUNTDOWN EXPIRED — WIPER DETONATED
                </>
              )}
            </div>

            <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-2 max-w-2xl">
                <h1 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-[#e2ffe8]">
                  {isVictory
                    ? `Incident Contained — ${session.teamName}`
                    : `Incident Uncontained — ${session.teamName}`}
                </h1>
                <p className="text-sm text-[#86d99a] leading-relaxed">
                  {isVictory
                    ? 'Your Incident Response team traced all 5 events in the 3D Hacker Vault, decrypted the C2 abort code, verified the authentic NUTECH-ROOT-CA-2026 signature, neutralized the wiper, and unlocked the Vault Escape Door.'
                    : 'The 45-minute countdown elapsed before the kill-switch patch was deployed. Review the CS290 post-incident breakdown below and run a fresh drill.'}
                </p>
              </div>

              <div className="flex items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={onRestart}
                  className="btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-md font-mono font-bold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" />
                  New Investigation
                </button>
              </div>
            </div>

            {/* Unified 5-Column Metric Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-5 hacker-glass rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#113019]">
              <div className="p-4">
                <div className="text-xs font-mono text-[#4d8f5d]">Final Score</div>
                <div className={`font-mono text-2xl font-bold mt-1 ${getScoreColor(session.score)}`}>
                  {session.score}
                  <span className="text-xs text-[#4d8f5d] font-normal"> / 1000</span>
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-[#4d8f5d]">Time Remaining</div>
                <div
                  className={`font-mono text-2xl font-bold mt-1 ${
                    session.remainingSeconds > 600
                      ? 'text-[#00ff41]'
                      : session.remainingSeconds > 0
                        ? 'text-[#ffaa00]'
                        : 'text-[#ff6688]'
                  }`}
                >
                  {formatTime(session.remainingSeconds)}
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-[#4d8f5d]">Events Cleared</div>
                <div
                  className={`font-mono text-2xl font-bold mt-1 ${
                    session.completedStages?.length === 5 ? 'text-[#00ff41]' : 'text-[#ffaa00]'
                  }`}
                >
                  {session.completedStages?.length || 0}
                  <span className="text-xs text-[#4d8f5d] font-normal"> / 5</span>
                </div>
              </div>
              <div className="p-4">
                <div className="text-xs font-mono text-[#4d8f5d]">Hints Used</div>
                <div
                  className={`font-mono text-2xl font-bold mt-1 ${
                    session.hintsUsedCount === 0 ? 'text-[#00ff41]' : 'text-[#ffaa00]'
                  }`}
                >
                  {session.hintsUsedCount}
                </div>
              </div>
              <div className="p-4 col-span-2 lg:col-span-1">
                <div className="text-xs font-mono text-[#4d8f5d]">Failed Attempts</div>
                <div
                  className={`font-mono text-2xl font-bold mt-1 ${
                    session.failedAttempts === 0 ? 'text-[#00ff41]' : 'text-[#ff6688]'
                  }`}
                >
                  {session.failedAttempts}
                </div>
              </div>
            </div>
          </section>

          {/* Post-Incident CS290 Learning Summary */}
          {session.learningSummary && (
            <section className="space-y-3">
              <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase tracking-wider text-[#00ff41]">
                <BookOpen className="w-4 h-4 text-[#00e5ff]" />
                Post-Incident Summary — CS290 Syllabus Mapping
              </div>
              <div className="hacker-glass rounded-xl divide-y divide-[#113019]">
                {session.learningSummary.map((item) => {
                  const accent = getStageAccent(item.stage);
                  return (
                    <div
                      key={item.stage}
                      className="p-4 sm:px-5 grid grid-cols-1 md:grid-cols-12 gap-2 md:gap-6 items-baseline"
                    >
                      <div className="md:col-span-4 flex items-center gap-2.5">
                        <span className="font-mono text-xs text-[#4d8f5d]">0{item.stage}</span>
                        <span className="text-sm font-mono font-semibold text-[#e2ffe8]">
                          {item.title}
                        </span>
                      </div>
                      <div className="md:col-span-3">
                        <span
                          className={`inline-block text-[11px] font-mono px-2 py-0.5 rounded border ${accent.badge}`}
                        >
                          {item.topic}
                        </span>
                      </div>
                      <p className="md:col-span-5 text-xs text-[#86d99a] leading-relaxed">
                        {item.takeaway}
                      </p>
                    </div>
                  );
                })}
              </div>
            </section>
          )}
        </main>
      )}
    </div>
  );
}
