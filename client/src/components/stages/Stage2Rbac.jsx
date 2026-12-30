import React, { useEffect, useMemo, useState } from 'react';
import { Lock, Search, CheckCircle2, Send, UserCheck, X, RotateCcw } from 'lucide-react';
import { getRoleBadge, getIpColor } from '../../utils/colorMap.js';

export default function Stage2Rbac({ data, isCompleted, onVerify, submitting, externalPick }) {
  const [search, setSearch] = useState('');
  const [onlyAnomalies, setOnlyAnomalies] = useState(false);
  const [username, setUsername] = useState(isCompleted ? 'm.hamza_lab' : '');

  useEffect(() => {
    if (externalPick?.action === 'pick_user' && externalPick.value && !isCompleted) {
      setUsername(externalPick.value);
    }
  }, [externalPick, isCompleted]);

  const accounts = data?.accounts || [];
  const auditLogs = data?.auditLogs || [];

  const filteredAccounts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return accounts.filter((acc) => {
      if (onlyAnomalies && acc.baseRole === acc.currentRole && acc.approvalTicket !== 'NONE') {
        return false;
      }
      if (!q) return true;
      return (
        acc.username.toLowerCase().includes(q) ||
        acc.fullName.toLowerCase().includes(q) ||
        acc.currentRole.toLowerCase().includes(q) ||
        acc.lastLoginIp.toLowerCase().includes(q) ||
        acc.approvalTicket.toLowerCase().includes(q)
      );
    });
  }, [accounts, search, onlyAnomalies]);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!username.trim()) return;
    onVerify({ username: username.trim() });
  };

  return (
    <div className="space-y-5">
      {/* Editorial Stage Header */}
      <header className="pb-3 border-b border-[#184a25] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#00e5ff]/15 text-[#00e5ff] border border-[#00e5ff]/45">
              EVENT 02 · 3D SUSPECT BAY
            </span>
            <span className="text-[#86d99a]">Authentication &amp; RBAC Audit</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#e2ffe8] font-mono">
            IAM Matrix — Catch the Rogue Escalated User
          </h1>
          <p className="text-xs text-[#86d99a] leading-relaxed">
            Inspect the <span className="text-[#ff6688] font-semibold">3D suspects on the left</span>{' '}
            (click the glowing red hooded suspect directly!) or toggle{' '}
            <span className="text-[#00e5ff] font-semibold">Role Mismatches Only</span> to spot who
            escalated to <code className="text-[#ff6688]">SUPER_ADMIN</code> from{' '}
            <code className="text-[#ffaa00]">10.42.8.19</code> with Ticket = NONE.
          </p>
        </div>

        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/45 px-2.5 py-1 rounded shrink-0 self-start">
            <CheckCircle2 className="w-3.5 h-3.5" />
            CLEARED
          </span>
        )}
      </header>

      {/* Stacked / Responsive Hacker Layout for Side HUD */}
      <div className="space-y-4">
        {/* IAM Accounts Table */}
        <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
          <div className="p-3 border-b border-[#113019] flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00e5ff]">
              <UserCheck className="w-4 h-4 text-[#00e5ff]" />
              IAM Directory
              <span className="text-[11px] text-[#4d8f5d] font-normal">
                ({filteredAccounts.length}/{accounts.length})
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#4d8f5d] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Filter user, IP..."
                  aria-label="Filter IAM accounts"
                  className="soc-input pl-8 pr-7 py-1 rounded-md text-xs font-mono w-40 sm:w-48"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-[#4d8f5d] hover:text-white cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={onlyAnomalies}
                onClick={() => setOnlyAnomalies((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium border transition cursor-pointer ${
                  onlyAnomalies
                    ? 'bg-[#ffaa00]/18 border-[#ffaa00]/55 text-[#ffcc44]'
                    : 'bg-[#08180d] border-[#184a25] text-[#86d99a] hover:text-white'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    onlyAnomalies ? 'bg-[#ffaa00]' : 'bg-[#3d734b]'
                  }`}
                />
                Role Mismatches Only
              </button>
            </div>
          </div>

          <div className="bg-[#020603] overflow-x-auto max-h-[250px] overflow-y-auto">
            {filteredAccounts.length === 0 ? (
              <div className="py-8 px-4 text-center space-y-2">
                <p className="text-xs text-[#86d99a]">No directory accounts match your filter.</p>
                <button
                  type="button"
                  onClick={() => {
                    setSearch('');
                    setOnlyAnomalies(false);
                  }}
                  className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Reset Filter
                </button>
              </div>
            ) : (
              <table className="w-full text-left border-collapse font-mono text-[11px]">
                <thead className="sticky top-0 bg-[#07180c] text-[#86d99a] border-b border-[#113019]">
                  <tr>
                    <th className="py-2 px-2.5 font-semibold">USER</th>
                    <th className="py-2 px-2.5 font-semibold">BASE → ROLE</th>
                    <th className="py-2 px-2.5 font-semibold">TICKET</th>
                    <th className="py-2 px-2.5 font-semibold">IP</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0d2213]">
                  {filteredAccounts.map((acc) => {
                    const escalated = acc.baseRole !== acc.currentRole;
                    const isPicked = !isCompleted && username === acc.username;
                    return (
                      <tr
                        key={acc.username}
                        onClick={() => !isCompleted && setUsername(acc.username)}
                        title={isCompleted ? undefined : 'Click row to select username'}
                        className={`transition-colors ${!isCompleted ? 'cursor-pointer' : ''} ${
                          isPicked
                            ? 'bg-[#00ff41]/18'
                            : escalated
                              ? 'bg-[#ff003c]/[0.09] hover:bg-[#ff003c]/[0.18]'
                              : 'hover:bg-[#07180c]'
                        }`}
                      >
                        <td className="py-2 px-2.5">
                          <div className="font-bold text-[#e2ffe8]">{acc.username}</div>
                          <div className="font-sans text-[10px] text-[#4d8f5d]">
                            MFA: {acc.mfaEnabled ? 'ON' : 'OFF'}
                          </div>
                        </td>
                        <td className="py-2 px-2.5">
                          <div className="flex flex-wrap items-center gap-1">
                            <span className={`px-1.5 py-0.5 rounded text-[10px] ${getRoleBadge(acc.baseRole)}`}>
                              {acc.baseRole}
                            </span>
                            {escalated && (
                              <>
                                <span className="text-[#4d8f5d]">→</span>
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${getRoleBadge(
                                    acc.currentRole
                                  )}`}
                                >
                                  {acc.currentRole}
                                </span>
                              </>
                            )}
                          </div>
                        </td>
                        <td className="py-2 px-2.5">
                          {acc.approvalTicket === 'NONE' ? (
                            <span className="px-1.5 py-0.5 rounded bg-[#ff003c]/20 text-[#ff6688] border border-[#ff003c]/50 font-bold text-[10px]">
                              NONE
                            </span>
                          ) : acc.approvalTicket.startsWith('CHG-') ? (
                            <span className="text-[#00ff41] font-medium">{acc.approvalTicket}</span>
                          ) : (
                            <span className="text-[#4d8f5d]">{acc.approvalTicket}</span>
                          )}
                        </td>
                        <td className="py-2 px-2.5 whitespace-nowrap">
                          <div className={getIpColor(acc.lastLoginIp)}>{acc.lastLoginIp}</div>
                          <div className="text-[10px] text-[#4d8f5d]">@ {acc.lastLoginTime}</div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            )}
          </div>

          {!isCompleted && (
            <form
              onSubmit={handleSubmit}
              className="border-t border-[#184a25] bg-[#040c06] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
            >
              <div className="flex items-center gap-1.5 text-xs font-mono font-bold text-[#00e5ff] shrink-0">
                <Lock className="w-4 h-4 text-[#00e5ff]" />
                <span>Suspect</span>
              </div>
              <input
                type="text"
                required
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Click red 3D suspect or row..."
                aria-label="Compromised username"
                className="soc-input flex-1 px-3 py-2 rounded-md font-mono text-xs"
              />
              <button
                type="submit"
                disabled={submitting}
                className="btn-primary inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-mono font-bold text-xs cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Verifying...' : 'Unlock Event 03'}
              </button>
            </form>
          )}
        </section>

        {/* IAM Audit Timeline Feed */}
        <aside className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
          <div className="px-4 py-2.5 border-b border-[#113019] bg-[#030905] flex items-center justify-between">
            <h2 className="text-xs font-mono font-semibold text-[#00ff41] uppercase tracking-wider">
              IAM Audit Stream
            </h2>
            <span className="font-mono text-[11px] text-[#4d8f5d]">{auditLogs.length} events</span>
          </div>

          <div className="divide-y divide-[#113019] max-h-[210px] overflow-y-auto">
            {auditLogs.map((row, idx) => (
              <div
                key={idx}
                className={`px-4 py-3 space-y-1.5 text-xs ${
                  row.status === 'CRITICAL' ? 'bg-red-500/[0.08]' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] text-[#6BA388]">{row.timestamp}</span>
                  <span
                    className={`font-mono text-[10px] font-semibold px-1.5 py-0.5 rounded border ${
                      row.status === 'CRITICAL'
                        ? 'bg-red-500/20 text-red-200 border-red-400/45'
                        : row.status === 'ANOMALY'
                          ? 'bg-orange-500/20 text-orange-200 border-orange-400/40'
                          : 'bg-emerald-500/15 text-emerald-200 border-emerald-400/30'
                    }`}
                  >
                    {row.status}
                  </span>
                </div>

                <div className="font-mono text-[11px] text-[#ECFDF5]">
                  <span className="font-semibold">{row.actor}</span>{' '}
                  <span className="text-[#6BA388]">·</span>{' '}
                  <span className="text-[#A7D7C0]">{row.action}</span>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 font-mono text-[11px] text-[#6BA388]">
                  <span>
                    target: <span className="text-[#ECFDF5] font-medium">{row.target}</span>
                  </span>
                  <span className={getIpColor(row.sourceIp)}>{row.sourceIp}</span>
                </div>

                <div className="font-mono text-[10px] text-[#6BA388]">
                  Ticket:{' '}
                  {row.ticket === 'NONE' ? (
                    <span className="text-red-300 font-semibold">NONE</span>
                  ) : (
                    <span className="text-emerald-300 font-medium">{row.ticket}</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </aside>
      </div>
    </div>
  );
}
