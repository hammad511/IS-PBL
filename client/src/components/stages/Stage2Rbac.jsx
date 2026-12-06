import React, { useMemo, useState } from 'react';
import { Lock, Search, CheckCircle2, Send, UserCheck } from 'lucide-react';
import { getRoleBadge, getIpColor } from '../../utils/colorMap.js';

export default function Stage2Rbac({ data, isCompleted, onVerify, submitting }) {
  const [search, setSearch] = useState('');
  const [onlyAnomalies, setOnlyAnomalies] = useState(false);
  const [username, setUsername] = useState(isCompleted ? 'm.hamza_lab' : '');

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
    onVerify({ username: username.trim() });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-purple-950/80 text-purple-300 border border-purple-800/70">
              STAGE 02
            </span>
            <span className="text-xs font-mono text-slate-400">
              Authentication &amp; Role-Based Access Control (RBAC)
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">IAM Permission Matrix &amp; Privilege Audit</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Cross-reference the attacker IP (<span className="font-mono text-amber-300">10.42.8.19</span>)
          against the university RBAC directory and IAM audit trail. Locate the low-privilege
          account escalated to <span className="font-mono text-red-400">SUPER_ADMIN</span> at 02:15
          AM with no change approval ticket.
        </p>
      </div>

      {/* RBAC Matrix */}
      <div className="soc-card rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-xs font-mono font-semibold text-slate-200 uppercase flex items-center gap-2">
            <UserCheck className="w-4 h-4 text-purple-400" /> Active Directory / IAM Accounts
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Filter user, IP, ticket..."
                className="soc-input pl-8 pr-3 py-1.5 rounded-md text-xs font-mono"
              />
            </div>
            <label className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 cursor-pointer select-none">
              <input
                type="checkbox"
                checked={onlyAnomalies}
                onChange={(e) => setOnlyAnomalies(e.target.checked)}
                className="accent-purple-500"
              />
              Role Mismatches Only
            </label>
          </div>
        </div>

        <div className="rounded-md border border-[#232936] overflow-x-auto bg-[#0b0d11]">
          <table className="w-full text-left border-collapse font-mono text-[11px]">
            <thead className="bg-[#141821] text-slate-400 border-b border-[#232936]">
              <tr>
                <th className="py-2 px-3 font-medium">USERNAME</th>
                <th className="py-2 px-3 font-medium">DEPARTMENT</th>
                <th className="py-2 px-3 font-medium">BASE ROLE</th>
                <th className="py-2 px-3 font-medium">CURRENT ROLE</th>
                <th className="py-2 px-3 font-medium">PERMISSIONS</th>
                <th className="py-2 px-3 font-medium">MFA</th>
                <th className="py-2 px-3 font-medium">TICKET</th>
                <th className="py-2 px-3 font-medium">LAST IP / TIME</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1f29]">
              {filteredAccounts.map((acc) => {
                const escalated = acc.baseRole !== acc.currentRole;
                return (
                  <tr
                    key={acc.username}
                    onClick={() => !isCompleted && setUsername(acc.username)}
                    title="Click row to select username"
                    className={`cursor-pointer transition hover:bg-[#191f2b] ${
                      escalated ? 'bg-red-950/20' : ''
                    }`}
                  >
                    <td className="py-2 px-3 font-semibold text-slate-100">{acc.username}</td>
                    <td className="py-2 px-3 text-slate-400">{acc.department}</td>
                    <td className="py-2 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${getRoleBadge(acc.baseRole)}`}>
                        {acc.baseRole}
                      </span>
                    </td>
                    <td className="py-2 px-3">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${getRoleBadge(acc.currentRole)}`}>
                        {acc.currentRole}
                      </span>
                    </td>
                    <td className="py-2 px-3 text-slate-400">{acc.permissions.join(', ')}</td>
                    <td className="py-2 px-3">
                      {acc.mfaEnabled ? (
                        <span className="text-emerald-400 font-semibold">ON</span>
                      ) : (
                        <span className="text-amber-400 font-semibold">OFF</span>
                      )}
                    </td>
                    <td className="py-2 px-3">
                      {acc.approvalTicket === 'NONE' ? (
                        <span className="px-1.5 py-0.5 rounded bg-red-950 text-red-300 border border-red-800 font-bold text-[10px]">
                          NONE
                        </span>
                      ) : acc.approvalTicket.startsWith('CHG-') ? (
                        <span className="text-emerald-400">{acc.approvalTicket}</span>
                      ) : (
                        <span className="text-slate-600">{acc.approvalTicket}</span>
                      )}
                    </td>
                    <td className="py-2 px-3 whitespace-nowrap">
                      <span className={getIpColor(acc.lastLoginIp)}>{acc.lastLoginIp}</span>{' '}
                      <span className="text-slate-600">@ {acc.lastLoginTime}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Audit Stream */}
      <div className="soc-card rounded-lg p-4 space-y-2.5">
        <div className="text-xs font-mono font-semibold text-slate-200 uppercase">
          IAM Role-Change &amp; Session Audit Log
        </div>
        <div className="rounded-md border border-[#232936] overflow-x-auto bg-[#0b0d11]">
          <table className="w-full text-left border-collapse font-mono text-[11px]">
            <thead className="bg-[#141821] text-slate-400 border-b border-[#232936]">
              <tr>
                <th className="py-2 px-3 font-medium">TIME</th>
                <th className="py-2 px-3 font-medium">ACTOR</th>
                <th className="py-2 px-3 font-medium">ACTION</th>
                <th className="py-2 px-3 font-medium">TARGET</th>
                <th className="py-2 px-3 font-medium">SOURCE IP</th>
                <th className="py-2 px-3 font-medium">TICKET</th>
                <th className="py-2 px-3 font-medium">STATUS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1a1f29]">
              {auditLogs.map((row, idx) => (
                <tr key={idx} className={row.status === 'CRITICAL' ? 'bg-red-950/15' : ''}>
                  <td className="py-1.5 px-3 text-slate-400">{row.timestamp}</td>
                  <td className="py-1.5 px-3 text-slate-100 font-medium">{row.actor}</td>
                  <td className="py-1.5 px-3 text-slate-300">{row.action}</td>
                  <td className="py-1.5 px-3 text-slate-400">{row.target}</td>
                  <td className={`py-1.5 px-3 ${getIpColor(row.sourceIp)}`}>{row.sourceIp}</td>
                  <td className="py-1.5 px-3">
                    {row.ticket === 'NONE' ? (
                      <span className="text-red-400 font-semibold">NONE</span>
                    ) : (
                      <span className="text-emerald-400">{row.ticket}</span>
                    )}
                  </td>
                  <td className="py-1.5 px-3">
                    <span
                      className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${
                        row.status === 'CRITICAL'
                          ? 'bg-red-950 text-red-300 border border-red-800'
                          : row.status === 'ANOMALY'
                            ? 'bg-amber-950 text-amber-300 border border-amber-800'
                            : 'bg-emerald-950/60 text-emerald-400 border border-emerald-900'
                      }`}
                    >
                      {row.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Verification Form */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200 uppercase">
            <Lock className="w-4 h-4 text-purple-400" /> Submit Compromised Account
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="Enter compromised username (e.g., x.name_role)..."
              className="soc-input flex-1 px-3 py-2 rounded-md font-mono text-sm"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Verifying...' : 'Verify & Unlock Stage 3'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
