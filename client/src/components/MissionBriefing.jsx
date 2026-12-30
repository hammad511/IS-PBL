import React, { useState } from 'react';
import {
  ShieldAlert,
  ArrowRight,
  Monitor,
  AlertTriangle,
  Network,
  Lock,
  Database,
  Terminal,
  KeyRound,
  Users,
  Box,
} from 'lucide-react';

const KILL_CHAIN_STAGES = [
  { num: '01', title: 'Network Intruder', topic: '3D SIEM Wall + NetOps NPC', owner: 'Hammad Ali Tariq', icon: Network, color: 'text-[#00ff41]' },
  { num: '02', title: 'Who Has Access?', topic: '3D Suspect Bay + 3 Staff NPCs', owner: 'Fahad Abbas', icon: Lock, color: 'text-[#00e5ff]' },
  { num: '03', title: 'Database Under Attack', topic: '3D SQLite Vault + Guided SQLi', owner: 'Tanseer Hayat', icon: Database, color: 'text-[#ffaa00]' },
  { num: '04', title: 'File Integrity & Malware', topic: '3D Quarantine Lab + Auto-Hash Diff', owner: 'Malik Abdullah Ali', icon: Terminal, color: 'text-[#ff6688]' },
  { num: '05', title: 'Crack the Code & PKI Kill-Switch', topic: '3D Kill-Switch Altar + Guided Crypto', owner: 'Anza Tariq', icon: KeyRound, color: 'text-[#00ff41]' },
];

const GROUP_MEMBERS = [
  { id: 'f25605121', name: 'Hammad Ali Tariq', role: 'Team Lead · Event 01' },
  { id: 'f25605131', name: 'Fahad Abbas', role: 'Event 02' },
  { id: 'f25605133', name: 'Tanseer Hayat', role: 'Event 03' },
  { id: 'f25605134', name: 'Malik Abdullah Ali', role: 'Event 04' },
  { id: 'f25605159', name: 'Anza Tariq', role: 'Event 05' },
];

export default function MissionBriefing({ onStart, loading, error }) {
  const [teamName, setTeamName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onStart(teamName.trim() || 'BlueTeam-Alpha');
  };

  return (
    <div className="absolute inset-0 z-20 flex flex-col overflow-y-auto bg-gradient-to-b from-[#030504]/72 via-[#030504]/55 to-[#030504]/88">
      {/* Slim Top Hacker Header */}
      <header className="relative z-10 border-b border-[#113019] bg-[#040a06]/85 backdrop-blur-md">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-13 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2.5 text-xs">
            <span className="inline-flex items-center gap-1.5 font-mono font-bold text-[#ff6688]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff003c] animate-pulse" />
              SEV-1 BREACH
            </span>
            <span className="text-[#184a25]">/</span>
            <span className="font-mono text-[#00ff41]">INC-2026-0214</span>
          </div>

          <div className="flex items-center gap-4">
            <span className="hidden sm:inline text-xs font-mono text-[#86d99a]">
              NUTECH <span className="text-[#184a25]">·</span> CS290 Information Security
            </span>
            <a
              href="/admin"
              className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-mono font-medium"
            >
              <Monitor className="w-3.5 h-3.5 text-[#00ff41]" />
              Instructor Console
            </a>
          </div>
        </div>
      </header>

      {/* Main Split Editorial Layout */}
      <main className="relative z-10 flex-1 flex items-center">
        <div className="max-w-5xl w-full mx-auto px-4 sm:px-6 py-10 lg:py-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
            {/* Left Column: Narrative + 3D Kill Chain Index */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-4">
                <div className="flex flex-wrap items-center gap-2">
                  <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-[#ff003c]/18 border border-[#ff003c]/50 text-[#ff8aa3] text-xs font-mono font-bold backdrop-blur-sm">
                    <ShieldAlert className="w-3.5 h-3.5 text-[#ff003c]" />
                    ACTIVE WIPER — REGISTRAR CORE
                  </div>
                  <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#00ff41]/15 border border-[#00ff41]/50 text-[#00ff41] text-xs font-mono font-bold backdrop-blur-sm">
                    <Box className="w-3.5 h-3.5 text-[#00ff41]" />
                    3D WALKABLE HACKER VAULT
                  </div>
                </div>

                <h1 className="text-2xl sm:text-3xl font-mono font-bold tracking-tight text-[#e2ffe8]">
                  OPERATION BLACKOUT: <span className="text-[#00ff41]">THE 3D REGISTRAR BREACH</span>
                </h1>

                <div className="space-y-2.5 text-sm text-[#c8ffd4] leading-relaxed">
                  <p>
                    At <span className="font-mono font-bold text-[#ffaa00]">02:14 AM</span>, a rogue
                    actor infiltrated{' '}
                    <code className="text-[#00ff41] bg-[#041007] px-1.5 py-0.5 rounded border border-[#184a25] text-[13px]">
                      registrar-core (10.42.0.10)
                    </code>
                    , escalated privileges, and armed a destructive wiper on a{' '}
                    <span className="text-[#ff6688] font-bold">45-minute countdown</span>.
                  </p>
                  <p className="text-[#86d99a] text-xs sm:text-sm">
                    Walk your 3D SOC Analyst around the live Matrix Vault, meet the 3D specialists &amp;
                    suspects at all 5 interactive 3D stations, click 3D evidence directly in the room,
                    and shut down the wiper before zero.
                  </p>
                </div>
              </div>

              {/* Kill Chain Sequence */}
              <div className="rounded-xl hacker-glass p-4 space-y-2.5">
                <h2 className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00ff41]">
                  5 Interactive 3D Events
                </h2>
                <div className="border-t border-[#113019] divide-y divide-[#113019]">
                  {KILL_CHAIN_STAGES.map(({ num, title, topic, icon: Icon, color }) => (
                    <div
                      key={num}
                      className="py-2 flex items-center justify-between gap-3 text-xs sm:text-sm"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="font-mono text-xs text-[#4d8f5d] w-5 shrink-0">{num}</span>
                        <Icon className={`w-4 h-4 shrink-0 ${color}`} />
                        <span className="font-mono font-semibold text-[#e2ffe8] truncate">{title}</span>
                      </div>
                      <span className="text-[11px] font-mono text-[#86d99a] text-right shrink-0">
                        {topic}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Group 9 Authors Strip */}
              <div className="rounded-xl hacker-glass p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono font-bold uppercase tracking-wider text-[#00ff41]">
                  <span className="inline-flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#00e5ff]" />
                    Group 9 · CS290 Fall 2026
                  </span>
                  <span className="text-[#86d99a] normal-case font-normal">
                    Instructor: Syeda Wajiha Zahra
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  {GROUP_MEMBERS.map((m, idx) => (
                    <div
                      key={m.id}
                      className={`flex items-center justify-between gap-2 px-3 py-1.5 rounded bg-[#020704] border border-[#113019] ${
                        idx === 0 ? 'sm:col-span-2 border-[#00ff41]/35' : ''
                      }`}
                    >
                      <span className="text-[#e2ffe8] font-medium">{m.name}</span>
                      <span className="font-mono text-[10px] text-[#86d99a] shrink-0">
                        {m.id} · {m.role}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right Column: Launch Panel */}
            <div className="lg:col-span-5">
              <div className="rounded-xl hacker-glass overflow-hidden shadow-2xl">
                <div className="p-6 space-y-5">
                  <div>
                    <h2 className="text-base font-mono font-bold text-[#00ff41]">
                      &gt;_ SPAWN INTO 3D VAULT
                    </h2>
                    <p className="text-xs text-[#86d99a] mt-1">
                      Enter your team name to deploy your 3D Analyst avatar and start the 45:00 timer.
                    </p>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="teamName"
                        className="block text-xs font-mono font-medium text-[#c8ffd4] mb-1.5"
                      >
                        Responder Team Name
                      </label>
                      <input
                        id="teamName"
                        type="text"
                        maxLength={40}
                        value={teamName}
                        onChange={(e) => setTeamName(e.target.value)}
                        placeholder="e.g., Group-09 or CyberSquad"
                        className="soc-input w-full px-3 py-2 rounded-md text-sm font-mono placeholder:text-[#3d734b]"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={loading}
                      className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-md font-mono font-bold text-sm cursor-pointer"
                    >
                      {loading ? 'Spawning 3D Vault...' : 'Enter 3D Hacker Vault'}
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>

                  {error && (
                    <div
                      role="alert"
                      className="flex items-start gap-2 text-xs text-[#ffd6e0] bg-[#ff003c]/18 border border-[#ff003c]/50 rounded-md px-3 py-2.5"
                    >
                      <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff6688]" />
                      <span>{error}</span>
                    </div>
                  )}
                </div>

                {/* Engagement Parameters */}
                <div className="border-t border-[#113019] bg-[#020804]/90 px-6 py-4 space-y-2.5">
                  <div className="text-[11px] font-mono font-bold uppercase tracking-wider text-[#00e5ff]">
                    3D Vault Controls &amp; Rules
                  </div>
                  <dl className="space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#86d99a]">Movement</dt>
                      <dd className="font-mono text-[#00ff41] font-bold">WASD / Arrows / Click</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#86d99a]">Countdown Limit</dt>
                      <dd className="font-mono text-[#00ff41] font-bold">45:00</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#86d99a]">Red Alert Threshold</dt>
                      <dd className="font-mono text-[#ff6688] font-bold">&lt; 05:00</dd>
                    </div>
                    <div className="flex items-center justify-between gap-2">
                      <dt className="text-[#86d99a]">Hint Penalty (2 / event)</dt>
                      <dd className="font-mono text-[#ffaa00] font-bold">-02:00 / -35 pts</dd>
                    </div>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
