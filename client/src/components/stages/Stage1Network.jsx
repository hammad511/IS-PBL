import React, { useMemo, useState } from 'react';
import { Network, Search, CheckCircle2, Send } from 'lucide-react';
import {
  getSeverityBadge,
  getActionColor,
  getServiceBadge,
  getIpColor,
} from '../../utils/colorMap.js';

export default function Stage1Network({ data, isCompleted, onVerify, submitting }) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [attackerIp, setAttackerIp] = useState(isCompleted ? '10.42.8.19' : '');
  const [ciaPillar, setCiaPillar] = useState(isCompleted ? 'Confidentiality' : '');

  const logs = data?.logs || [];

  const filteredLogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return logs.filter((log) => {
      if (severityFilter !== 'ALL' && log.severity !== severityFilter) return false;
      if (actionFilter !== 'ALL' && log.action !== actionFilter) return false;
      if (!q) return true;
      return (
        log.srcIp.toLowerCase().includes(q) ||
        log.dstIp.toLowerCase().includes(q) ||
        log.service.toLowerCase().includes(q) ||
        log.message.toLowerCase().includes(q) ||
        String(log.port).includes(q) ||
        String(log.id).includes(q)
      );
    });
  }, [logs, search, severityFilter, actionFilter]);

  const counts = useMemo(() => {
    let crit = 0;
    let warn = 0;
    let info = 0;
    for (const l of logs) {
      if (l.severity === 'CRITICAL') crit++;
      else if (l.severity === 'WARN') warn++;
      else info++;
    }
    return { crit, warn, info };
  }, [logs]);

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify({ attackerIp: attackerIp.trim(), ciaPillar: ciaPillar.trim() });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-sky-950/80 text-sky-300 border border-sky-800/70">
              STAGE 01
            </span>
            <span className="text-xs font-mono text-slate-400">
              Firewalls, IDS &amp; CIA Triad
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">SIEM Log Viewer — Identify the Internal Pivot IP</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Review the firewall, IDS, and DLP events targeting{' '}
          <span className="font-mono text-sky-400">{data?.targetHost}</span>. Filter out routine
          campus traffic and external internet scans to pinpoint the{' '}
          <strong className="text-slate-200">internal attacker pivot IP</strong> behind the port
          scan, SSH brute-force, and exam record exfiltration, then identify the violated{' '}
          <strong className="text-slate-200">CIA Triad pillar</strong>.
        </p>
      </div>

      {/* SIEM Controls + Legend + Table */}
      <div className="soc-card rounded-lg p-4 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search IP, port, service, or log message..."
              className="soc-input w-full pl-8 pr-3 py-1.5 rounded-md text-xs font-mono placeholder:text-slate-600"
            />
          </div>

          {/* Severity filter buttons colored by value */}
          <div className="flex items-center gap-1 text-[11px] font-mono">
            {[
              { val: 'ALL', label: `ALL (${logs.length})`, active: 'bg-slate-700 text-white border-slate-500' },
              { val: 'CRITICAL', label: `CRIT (${counts.crit})`, active: 'bg-red-950 text-red-300 border-red-700' },
              { val: 'WARN', label: `WARN (${counts.warn})`, active: 'bg-amber-950 text-amber-300 border-amber-700' },
              { val: 'INFO', label: `INFO (${counts.info})`, active: 'bg-slate-800 text-slate-200 border-slate-600' },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                onClick={() => setSeverityFilter(item.val)}
                className={`px-2 py-1.5 rounded border transition cursor-pointer ${
                  severityFilter === item.val
                    ? item.active
                    : 'bg-[#0d1016] border-[#232936] text-slate-500 hover:text-slate-200'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Action filter buttons */}
          <div className="flex items-center gap-1 text-[11px] font-mono">
            {['ALL', 'ALERT', 'BLOCK', 'ALLOW'].map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActionFilter(act)}
                className={`px-2 py-1.5 rounded border transition cursor-pointer ${
                  actionFilter === act
                    ? act === 'ALERT'
                      ? 'bg-red-950/70 text-red-300 border-red-800'
                      : act === 'BLOCK'
                        ? 'bg-orange-950/70 text-orange-300 border-orange-800'
                        : act === 'ALLOW'
                          ? 'bg-emerald-950/70 text-emerald-300 border-emerald-800'
                          : 'bg-slate-700 text-white border-slate-500'
                    : 'bg-[#0d1016] border-[#232936] text-slate-500 hover:text-slate-200'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        {/* Subnet Color Legend */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-slate-500 px-1">
          <div className="flex flex-wrap items-center gap-3">
            <span>IP Legend:</span>
            <span className="text-sky-400">● 10.42.0.x Core</span>
            <span className="text-amber-300">● 10.42.8.x Lab Subnet</span>
            <span className="text-rose-400">● External WAN</span>
            <span className="text-slate-300">● Campus LAN</span>
          </div>
          <span>
            Showing <strong className="text-slate-300">{filteredLogs.length}</strong> / {logs.length} events
          </span>
        </div>

        {/* SIEM Table */}
        <div className="rounded-md border border-[#232936] overflow-hidden bg-[#0b0d11]">
          <div className="max-h-[380px] overflow-auto">
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead className="sticky top-0 bg-[#141821] text-slate-400 border-b border-[#232936] z-10">
                <tr>
                  <th className="py-2 px-2.5 font-medium">ID</th>
                  <th className="py-2 px-2.5 font-medium">TIME</th>
                  <th className="py-2 px-2.5 font-medium">SEV</th>
                  <th className="py-2 px-2.5 font-medium">ACTION</th>
                  <th className="py-2 px-2.5 font-medium">SRC IP</th>
                  <th className="py-2 px-2.5 font-medium">DST IP:PORT</th>
                  <th className="py-2 px-2.5 font-medium">SERVICE</th>
                  <th className="py-2 px-2.5 font-medium">EVENT MESSAGE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a1f29]">
                {filteredLogs.map((log) => (
                  <tr
                    key={log.id}
                    onClick={() => !isCompleted && setAttackerIp(log.srcIp)}
                    title="Click row to copy Source IP to answer input"
                    className={`cursor-pointer transition hover:bg-[#191f2b] ${
                      log.severity === 'CRITICAL'
                        ? 'bg-red-950/20'
                        : log.severity === 'WARN'
                          ? 'bg-amber-950/10'
                          : ''
                    }`}
                  >
                    <td className="py-1.5 px-2.5 text-slate-600">{log.id}</td>
                    <td className="py-1.5 px-2.5 text-slate-400 whitespace-nowrap">{log.timestamp}</td>
                    <td className="py-1.5 px-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] font-semibold ${getSeverityBadge(log.severity)}`}>
                        {log.severity}
                      </span>
                    </td>
                    <td className={`py-1.5 px-2.5 ${getActionColor(log.action)}`}>{log.action}</td>
                    <td className={`py-1.5 px-2.5 whitespace-nowrap font-medium ${getIpColor(log.srcIp)}`}>
                      {log.srcIp}
                    </td>
                    <td className="py-1.5 px-2.5 whitespace-nowrap">
                      <span className={getIpColor(log.dstIp)}>{log.dstIp}</span>
                      <span className="text-slate-600">:</span>
                      <span className="text-slate-400">{log.port}</span>
                    </td>
                    <td className="py-1.5 px-2.5">
                      <span className={`px-1.5 py-0.5 rounded text-[10px] ${getServiceBadge(log.service)}`}>
                        {log.service}
                      </span>
                    </td>
                    <td className="py-1.5 px-2.5 text-slate-300">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Verification Form */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200 uppercase">
            <Network className="w-4 h-4 text-sky-400" /> Submit Stage 1 Findings
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Attacker Internal Pivot IP
              </label>
              <input
                type="text"
                required
                value={attackerIp}
                onChange={(e) => setAttackerIp(e.target.value)}
                placeholder="e.g., 10.42.x.x"
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                CIA Triad Pillar Violated by Exam Data Exfiltration
              </label>
              <select
                required
                value={ciaPillar}
                onChange={(e) => setCiaPillar(e.target.value)}
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm"
              >
                <option value="">-- Select CIA Pillar --</option>
                <option value="Confidentiality">Confidentiality</option>
                <option value="Integrity">Integrity</option>
                <option value="Availability">Availability</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? 'Verifying...' : 'Verify & Unlock Stage 2'}
          </button>
        </form>
      )}
    </div>
  );
}
