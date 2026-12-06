import React, { useState } from 'react';
import {
  ShieldAlert,
  Clock,
  Terminal,
  Lock,
  Database,
  KeyRound,
  FileCheck2,
  Network,
  ArrowRight,
  Monitor,
  AlertTriangle,
} from 'lucide-react';

const STAGES_PREVIEW = [
  { num: 1, title: 'Network Intruder', topic: 'Firewalls, IDS & CIA Triad', icon: Network, color: 'text-sky-400 border-sky-900/70' },
  { num: 2, title: 'Who Has Access?', topic: 'Authentication & RBAC', icon: Lock, color: 'text-purple-400 border-purple-900/70' },
  { num: 3, title: 'Database Under Attack', topic: 'Live SQLite SQLi Sandbox', icon: Database, color: 'text-amber-400 border-amber-900/70' },
  { num: 4, title: 'File Integrity & Malware', topic: 'SHA-256 & Linux Terminal', icon: Terminal, color: 'text-orange-400 border-orange-900/70' },
  { num: 5, title: 'Crack the Code', topic: 'Layered Cipher Workbench', icon: KeyRound, color: 'text-indigo-400 border-indigo-900/70' },
  { num: 6, title: 'Digital Identity', topic: 'PKI, X.509 & Kill-Switch', icon: FileCheck2, color: 'text-emerald-400 border-emerald-900/70' },
];

export default function MissionBriefing({ onStart, loading, error }) {
  const [teamName, setTeamName] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onStart(teamName.trim() || 'BlueTeam-Alpha');
  };

  return (
    <div className="min-h-screen flex flex-col justify-center items-center px-4 py-10">
      <div className="w-full max-w-5xl space-y-5">
        {/* Top institutional bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs font-mono text-slate-400 border-b border-[#232936] pb-3">
          <div className="flex items-center gap-2.5">
            <span className="inline-block w-2 h-2 rounded-full bg-red-500" />
            <span className="text-red-400 font-semibold">SEV-1 INCIDENT</span>
            <span className="text-slate-600">|</span>
            <span className="text-slate-300">INC-2026-0214</span>
          </div>
          <div className="flex items-center gap-4">
            <span>NUTECH • CS290 Information Security</span>
            <a
              href="/admin"
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-[#161a23] border border-[#2b3342] text-slate-200 hover:border-slate-500 transition"
            >
              <Monitor className="w-3.5 h-3.5 text-slate-400" />
              Instructor View
            </a>
          </div>
        </div>

        {/* Main Incident Dossier */}
        <div className="soc-card rounded-lg p-6 md:p-8 space-y-7">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-8 space-y-4">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded bg-red-950/70 border border-red-800/80 text-red-300 text-xs font-mono">
                <ShieldAlert className="w-3.5 h-3.5" />
                REGISTRAR CORE BREACH — ACTIVE WIPER COUNTDOWN
              </div>
              <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-white">
                Operation Blackout: The Registrar Breach
              </h1>
              <p className="text-slate-300 text-sm leading-relaxed">
                At <span className="font-mono text-amber-300">02:14 AM</span>, an unauthorized actor
                pivoted inside the campus network, exfiltrated Fall 2026 exam records from{' '}
                <span className="font-mono text-sky-400">registrar-core (10.42.0.10)</span>, locked
                out system administrators, and deployed a destructive wiper armed on a{' '}
                <span className="text-red-400 font-semibold">30-minute timer</span>.
              </p>
              <p className="text-slate-400 text-sm leading-relaxed">
                Your Incident Response team must investigate the 6-stage kill chain sequentially.
                Each verified artifact unlocks the next forensic console until the signed kill-switch
                patch is deployed.
              </p>
            </div>

            {/* Rules Box */}
            <div className="lg:col-span-4 rounded-md bg-[#0d1016] border border-[#232936] p-4 space-y-3 text-xs">
              <div className="font-mono text-slate-200 font-semibold uppercase tracking-wide flex items-center gap-2 border-b border-[#232936] pb-2">
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Engagement Parameters
              </div>
              <dl className="space-y-2.5 text-slate-400">
                <div className="flex justify-between gap-2">
                  <dt>Countdown Limit</dt>
                  <dd className="font-mono text-emerald-400 font-semibold">30:00</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Red Alert Threshold</dt>
                  <dd className="font-mono text-red-400 font-semibold">&lt; 05:00</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Hint Penalty</dt>
                  <dd className="font-mono text-amber-400 font-semibold">-02:00 / -35 pts</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt>Validation Mode</dt>
                  <dd className="font-mono text-sky-400">Server-Side API</dd>
                </div>
              </dl>
            </div>
          </div>

          {/* 6-Stage Investigation Pipeline */}
          <div className="pt-5 border-t border-[#232936]">
            <div className="text-[11px] font-mono uppercase tracking-wider text-slate-500 mb-3">
              Investigation Kill Chain (6 Interconnected Stages)
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-2.5">
              {STAGES_PREVIEW.map(({ num, title, topic, icon: Icon, color }) => (
                <div
                  key={num}
                  className={`rounded-md bg-[#0d1016] border p-3 flex flex-col gap-1.5 ${color.split(' ')[1]}`}
                >
                  <div className={`flex items-center justify-between ${color.split(' ')[0]}`}>
                    <span className="font-mono text-[11px] font-semibold">0{num}</span>
                    <Icon className="w-3.5 h-3.5" />
                  </div>
                  <div className="text-xs font-semibold text-slate-100 leading-tight">{title}</div>
                  <div className="text-[11px] text-slate-500 leading-snug">{topic}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Start Form */}
          <form onSubmit={handleSubmit} className="pt-2 flex flex-col sm:flex-row gap-3">
            <input
              id="teamName"
              type="text"
              maxLength={40}
              value={teamName}
              onChange={(e) => setTeamName(e.target.value)}
              placeholder="Responder team name (e.g., BlueTeam-Alpha, Group-04)..."
              className="soc-input flex-1 px-3.5 py-2.5 rounded-md font-mono text-sm placeholder:text-slate-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
            >
              {loading ? 'Initializing...' : 'Start Investigation'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {error && (
            <div className="flex items-center gap-2 text-xs font-mono text-red-300 bg-red-950/70 border border-red-800 rounded-md px-3 py-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
