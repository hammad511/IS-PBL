import React, { useEffect, useMemo, useState } from 'react';
import { Network, Search, CheckCircle2, Send, X, RotateCcw } from 'lucide-react';
import {
  getSeverityBadge,
  getActionColor,
  getServiceBadge,
  getIpColor,
} from '../../utils/colorMap.js';

const CIA_PILLARS = ['Confidentiality', 'Integrity', 'Availability'];

export default function Stage1Network({ data, isCompleted, onVerify, submitting, externalPick }) {
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [actionFilter, setActionFilter] = useState('ALL');
  const [attackerIp, setAttackerIp] = useState(isCompleted ? '10.42.8.19' : '');
  const [ciaPillar, setCiaPillar] = useState(isCompleted ? 'Confidentiality' : '');
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (externalPick?.action === 'pick_ip' && externalPick.value && !isCompleted) {
      setAttackerIp(externalPick.value);
      setSeverityFilter('CRITICAL');
      setFormError('');
    }
  }, [externalPick, isCompleted]);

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

  const resetFilters = () => {
    setSearch('');
    setSeverityFilter('ALL');
    setActionFilter('ALL');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!attackerIp.trim()) {
      setFormError('Enter or click an attacker source IP from the log table.');
      return;
    }
    if (!ciaPillar) {
      setFormError('Select the violated CIA Triad pillar.');
      return;
    }
    setFormError('');
    onVerify({ attackerIp: attackerIp.trim(), ciaPillar });
  };

  return (
    <div className="space-y-5">
      {/* Editorial Stage Header */}
      <header className="pb-3 border-b border-[#184a25] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#00ff41]/15 text-[#00ff41] border border-[#00ff41]/45">
              EVENT 01 · 3D SIEM WALL
            </span>
            <span className="text-[#86d99a]">Firewalls, IDS &amp; CIA Triad</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#e2ffe8] font-mono">
            SIEM Explorer — Isolate the Attacker IP
          </h1>
          <p className="text-xs text-[#86d99a] leading-relaxed">
            Click <span className="text-[#ff6688] font-semibold">CRIT 7</span> (or click the{' '}
            <span className="text-[#ff6688] font-semibold">red 3D attacker node</span> in the room)
            to isolate the internal host attacking{' '}
            <code className="text-[#00ff41] bg-[#041007] px-1 rounded border border-[#184a25]">
              10.42.0.10
            </code>{' '}
            and pick the violated CIA pillar.
          </p>
        </div>

        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/45 px-2.5 py-1 rounded shrink-0 self-start">
            <CheckCircle2 className="w-3.5 h-3.5" />
            CLEARED
          </span>
        )}
      </header>

      {/* SIEM Workbench Surface */}
      <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
        {/* Filter Toolbar */}
        <div className="p-3 border-b border-[#113019] flex flex-wrap items-center gap-2">
          <div className="relative flex-1 min-w-[180px]">
            <Search className="w-3.5 h-3.5 text-[#4d8f5d] absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter IP, port, service..."
              aria-label="Filter SIEM logs"
              className="soc-input w-full pl-8 pr-7 py-1.5 rounded-md text-xs font-mono placeholder:text-[#3d734b]"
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

          {/* Segmented Severity Filter */}
          <div
            role="group"
            aria-label="Severity filter"
            className="inline-flex items-center rounded-md bg-[#020603] border border-[#113019] p-0.5 text-[11px] font-mono"
          >
            {[
              { val: 'ALL', label: `ALL ${logs.length}`, active: 'bg-[#0a2612] text-[#00ff41] border border-[#00ff41]/50' },
              { val: 'CRITICAL', label: `CRIT ${counts.crit}`, active: 'bg-[#ff003c]/20 text-[#ff6688] border border-[#ff003c]/50' },
              { val: 'WARN', label: `WARN ${counts.warn}`, active: 'bg-[#ffaa00]/20 text-[#ffcc44] border border-[#ffaa00]/50' },
              { val: 'INFO', label: `INFO ${counts.info}`, active: 'bg-[#00e5ff]/18 text-[#66f0ff] border border-[#00e5ff]/45' },
            ].map((item) => (
              <button
                key={item.val}
                type="button"
                onClick={() => setSeverityFilter(item.val)}
                className={`px-2 py-1 rounded transition cursor-pointer ${
                  severityFilter === item.val
                    ? `${item.active} font-bold`
                    : 'text-[#4d8f5d] hover:text-[#e2ffe8] border border-transparent'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {/* Segmented Action Filter */}
          <div
            role="group"
            aria-label="Action filter"
            className="inline-flex items-center rounded-md bg-[#020603] border border-[#113019] p-0.5 text-[11px] font-mono"
          >
            {['ALL', 'ALERT', 'BLOCK', 'ALLOW'].map((act) => (
              <button
                key={act}
                type="button"
                onClick={() => setActionFilter(act)}
                className={`px-2 py-1 rounded transition cursor-pointer ${
                  actionFilter === act
                    ? act === 'ALERT'
                      ? 'bg-[#ff003c]/20 text-[#ff6688] border border-[#ff003c]/50 font-bold'
                      : act === 'BLOCK'
                        ? 'bg-[#ffaa00]/20 text-[#ffcc44] border border-[#ffaa00]/50 font-bold'
                        : act === 'ALLOW'
                          ? 'bg-[#00ff41]/18 text-[#00ff41] border border-[#00ff41]/50 font-bold'
                          : 'bg-[#0a2612] text-[#00ff41] border border-[#00ff41]/50 font-bold'
                    : 'text-[#4d8f5d] hover:text-[#e2ffe8] border border-transparent'
                }`}
              >
                {act}
              </button>
            ))}
          </div>
        </div>

        {/* Subnet Legend + Row Counter */}
        <div className="px-3.5 py-2 border-b border-[#113019] bg-[#030905] flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#4d8f5d]">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex items-center gap-1 text-[#00ff41]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00ff41]" />
              .0.x Core
            </span>
            <span className="inline-flex items-center gap-1 text-[#ffaa00]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ffaa00]" />
              .8.x Lab
            </span>
            <span className="inline-flex items-center gap-1 text-[#ff6688]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#ff003c]" />
              WAN
            </span>
          </div>
          <div>
            Showing <span className="text-[#00ff41] font-bold">{filteredLogs.length}</span> / {logs.length}
          </div>
        </div>

        {/* Log Data Table */}
        <div className="bg-[#020603] max-h-[260px] overflow-auto">
          {filteredLogs.length === 0 ? (
            <div className="py-10 px-4 text-center space-y-2.5">
              <p className="text-xs text-[#86d99a]">
                No SIEM events match the current filter.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Reset Filters
              </button>
            </div>
          ) : (
            <table className="w-full text-left border-collapse font-mono text-[11px]">
              <thead className="sticky top-0 bg-[#07180c] text-[#86d99a] border-b border-[#113019] z-10">
                <tr>
                  <th className="py-2 px-2 font-semibold whitespace-nowrap">ID</th>
                  <th className="py-2 px-2 font-semibold whitespace-nowrap">TIME</th>
                  <th className="py-2 px-2 font-semibold">SEV</th>
                  <th className="py-2 px-2 font-semibold">ACT</th>
                  <th className="py-2 px-2 font-semibold whitespace-nowrap">SRC IP</th>
                  <th className="py-2 px-2 font-semibold whitespace-nowrap">DST:PORT</th>
                  <th className="py-2 px-2 font-semibold">MESSAGE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#0d2213]">
                {filteredLogs.map((log) => {
                  const isPicked = !isCompleted && attackerIp === log.srcIp;
                  return (
                    <tr
                      key={log.id}
                      onClick={() => !isCompleted && setAttackerIp(log.srcIp)}
                      title={isCompleted ? undefined : 'Click row to populate Source IP below'}
                      className={`transition-colors ${!isCompleted ? 'cursor-pointer' : ''} ${
                        isPicked
                          ? 'bg-[#00ff41]/18'
                          : log.severity === 'CRITICAL'
                            ? 'bg-[#ff003c]/[0.09] hover:bg-[#ff003c]/[0.18]'
                            : log.severity === 'WARN'
                              ? 'bg-[#ffaa00]/[0.06] hover:bg-[#ffaa00]/[0.13]'
                              : 'hover:bg-[#07180c]'
                      }`}
                    >
                      <td className="py-1.5 px-2 whitespace-nowrap text-[#4d8f5d]">#{log.id}</td>
                      <td className="py-1.5 px-2 whitespace-nowrap text-[#86d99a]">{log.timestamp}</td>
                      <td className="py-1.5 px-2">
                        <span
                          className={`inline-block px-1.5 py-0.5 rounded text-[10px] font-semibold ${getSeverityBadge(
                            log.severity
                          )}`}
                        >
                          {log.severity}
                        </span>
                      </td>
                      <td className={`py-1.5 px-2 ${getActionColor(log.action)}`}>{log.action}</td>
                      <td className={`py-1.5 px-2 whitespace-nowrap ${getIpColor(log.srcIp)}`}>
                        {log.srcIp}
                      </td>
                      <td className="py-1.5 px-2 whitespace-nowrap">
                        <span className={getIpColor(log.dstIp)}>{log.dstIp}</span>
                        <span className="text-[#3d734b]">:</span>
                        <span className="text-[#86d99a]">{log.port}</span>
                      </td>
                      <td className="py-1.5 px-2 text-[#e2ffe8]">{log.message}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>

        {/* Integrated Verification Footer */}
        {!isCompleted && (
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#184a25] bg-[#040c06] p-4 space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00ff41]">
                <Network className="w-4 h-4 text-[#00ff41]" />
                Submit Event 01 Findings
              </div>
              <span className="text-[10px] font-mono text-[#4d8f5d]">
                Click red 3D node or table row
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="stage1-ip"
                  className="block text-xs font-mono text-[#86d99a] mb-1"
                >
                  Attacker Internal Pivot IP
                </label>
                <input
                  id="stage1-ip"
                  type="text"
                  value={attackerIp}
                  onChange={(e) => {
                    setAttackerIp(e.target.value);
                    if (formError) setFormError('');
                  }}
                  placeholder="e.g., 10.42.8.19"
                  className="soc-input w-full px-3 py-2 rounded-md font-mono text-xs"
                />
              </div>

              <div>
                <span className="block text-xs font-mono text-[#86d99a] mb-1">
                  Violated CIA Triad Pillar
                </span>
                <div
                  role="radiogroup"
                  aria-label="Violated CIA Triad Pillar"
                  className="grid grid-cols-3 gap-1.5 bg-[#020603] border border-[#184a25] rounded-md p-1"
                >
                  {CIA_PILLARS.map((pillar) => {
                    const selected = ciaPillar === pillar;
                    return (
                      <button
                        key={pillar}
                        type="button"
                        role="radio"
                        aria-checked={selected}
                        onClick={() => {
                          setCiaPillar(pillar);
                          if (formError) setFormError('');
                        }}
                        className={`py-1.5 px-2 rounded text-xs font-mono font-semibold transition cursor-pointer ${
                          selected
                            ? 'bg-[#00ff41]/20 text-[#00ff41] border border-[#00ff41]/55'
                            : 'text-[#4d8f5d] hover:text-[#e2ffe8] border border-transparent'
                        }`}
                      >
                        {pillar}
                      </button>
                    );
                  })}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md font-mono font-bold text-xs sm:text-sm cursor-pointer"
              >
                <Send className="w-3.5 h-3.5" />
                {submitting ? 'Verifying...' : 'Unlock Event 02'}
              </button>
            </div>

            {formError && (
              <p role="alert" className="text-xs text-red-300 font-medium">
                {formError}
              </p>
            )}
          </form>
        )}
      </section>
    </div>
  );
}
