import React, { useState } from 'react';
import {
  Database,
  Code2,
  Play,
  CheckCircle2,
  Send,
  AlertTriangle,
  Copy,
} from 'lucide-react';
import { api } from '../../utils/api.js';
import { getRoleBadge } from '../../utils/colorMap.js';

export default function Stage3Sqli({ sessionId, data, isCompleted, onVerify, submitting }) {
  const [activeTab, setActiveTab] = useState('portal');
  const [queryInput, setQueryInput] = useState('m.hamza_lab');
  const [sqlResult, setSqlResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [c2Payload, setC2Payload] = useState('');

  const handleRunQuery = async (e) => {
    e.preventDefault();
    setRunning(true);
    try {
      const res = await api.runSqli(sessionId, queryInput);
      setSqlResult(res);
    } catch (err) {
      setSqlResult({
        executedSql: '',
        rows: [],
        error: err.message,
      });
    } finally {
      setRunning(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify({ c2Payload: c2Payload.trim() });
  };

  const rowCountColor = (count) => {
    if (count === 0) return 'bg-zinc-900 text-zinc-400 border-zinc-700';
    if (count === 1) return 'bg-sky-950 text-sky-300 border-sky-800';
    return 'bg-emerald-950 text-emerald-300 border-emerald-800';
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-amber-950/80 text-amber-300 border border-amber-800/70">
              STAGE 03
            </span>
            <span className="text-xs font-mono text-slate-400">
              Database Security &amp; Live SQLite SQL Injection
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">Legacy Registrar Lookup Console (Sandboxed SQLite)</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          The attacker used <span className="font-mono text-slate-200">{data?.targetAccount}</span>{' '}
          to hide an encrypted C2 drop inside a separate database table. Inspect the vulnerable SQL
          handler in <strong className="text-slate-200">Backend DevTools</strong>, then run a real
          SQL Injection query against this isolated in-memory SQLite database to dump{' '}
          <span className="font-mono text-amber-300">exfil_notes</span>.
        </p>
      </div>

      {/* Console Panel */}
      <div className="soc-card rounded-lg overflow-hidden">
        <div className="flex items-center justify-between border-b border-[#232936] bg-[#0e1117] px-4 pt-2.5">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setActiveTab('portal')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium border-b-2 transition cursor-pointer ${
                activeTab === 'portal'
                  ? 'border-blue-500 text-white'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Database className="w-3.5 h-3.5" /> Query Console
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('devtools')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-medium border-b-2 transition cursor-pointer ${
                activeTab === 'devtools'
                  ? 'border-amber-500 text-amber-300'
                  : 'border-transparent text-slate-500 hover:text-slate-300'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" /> Backend DevTools / Logs
            </button>
          </div>
          <span className="hidden sm:inline text-[10px] font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-900 px-2 py-0.5 rounded mb-2">
            SQLITE3 IN-MEMORY • READ-ONLY
          </span>
        </div>

        <div className="p-5 space-y-4">
          {activeTab === 'devtools' ? (
            <div className="space-y-4">
              <div className="rounded-md bg-[#0b0d11] border border-amber-900/60 p-4 space-y-2.5">
                <div className="text-xs font-mono text-amber-400 font-semibold">
                  routes/registrar.js — Unsanitized SQL Concatenation
                </div>
                <pre className="text-xs font-mono text-slate-200 overflow-x-auto p-3 rounded bg-[#12151c] border border-[#232936]">
{`// VULNERABLE: User input concatenated directly into SQL string
${data?.vulnerableSnippet}
const rows = db.prepare(sql).all();
res.json({ executedSql: sql, rows });`}
                </pre>
                <p className="text-xs text-slate-400 leading-relaxed">
                  The base query projects <strong className="text-slate-200">5 columns</strong>:{' '}
                  <code className="text-sky-400">id, username, role, department, notes</code>.
                  Single quotes are not escaped, enabling <code className="text-amber-300">&apos; OR 1=1 --</code>{' '}
                  and <code className="text-emerald-400">&apos; UNION SELECT ... --</code> payloads.
                </p>
              </div>

              {sqlResult?.executedSql && (
                <div className="rounded-md bg-[#0b0d11] border border-[#232936] p-3.5 space-y-1">
                  <div className="text-[11px] font-mono text-slate-500 uppercase">
                    Last Executed Statement
                  </div>
                  <div className="font-mono text-xs text-sky-300 break-all">
                    {sqlResult.executedSql}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <>
              <form onSubmit={handleRunQuery} className="space-y-2.5">
                <label className="block text-xs font-mono text-slate-400">
                  Lookup Input (<code className="text-slate-300">WHERE username = &apos;INPUT&apos;</code>)
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    value={queryInput}
                    onChange={(e) => setQueryInput(e.target.value)}
                    placeholder="Enter username or SQLi payload..."
                    className="soc-input flex-1 px-3 py-2 rounded-md font-mono text-xs"
                  />
                  <button
                    type="submit"
                    disabled={running}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-semibold text-xs font-mono transition cursor-pointer"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    {running ? 'Running...' : 'Run Query'}
                  </button>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[11px] font-mono">
                  <span className="text-slate-500">Examples:</span>
                  <button
                    type="button"
                    onClick={() => setQueryInput('m.hamza_lab')}
                    className="px-2 py-0.5 rounded bg-[#0d1016] border border-[#2b3342] text-slate-300 hover:border-slate-500 cursor-pointer"
                  >
                    m.hamza_lab
                  </button>
                  <button
                    type="button"
                    onClick={() => setQueryInput("' OR 1=1 --")}
                    className="px-2 py-0.5 rounded bg-[#0d1016] border border-amber-900/70 text-amber-300 hover:border-amber-600 cursor-pointer"
                  >
                    &apos; OR 1=1 --
                  </button>
                </div>
              </form>

              {sqlResult?.executedSql && (
                <div className="rounded-md bg-[#0b0d11] border border-[#232936] px-3 py-2 text-[11px] font-mono flex flex-wrap items-center justify-between gap-2">
                  <div className="text-slate-300 break-all">
                    <span className="text-sky-400 font-semibold">SQL&gt; </span>
                    {sqlResult.executedSql}
                  </div>
                  {!sqlResult.error && (
                    <span className={`shrink-0 px-2 py-0.5 rounded border text-[10px] ${rowCountColor(sqlResult.rows.length)}`}>
                      {sqlResult.rows.length} {sqlResult.rows.length === 1 ? 'row' : 'rows'}
                    </span>
                  )}
                </div>
              )}

              {sqlResult?.error && (
                <div
                  className={`rounded-md px-3.5 py-2.5 text-xs font-mono flex items-start gap-2 border ${
                    sqlResult.blocked
                      ? 'bg-orange-950/60 border-orange-800 text-orange-300'
                      : 'bg-red-950/60 border-red-800 text-red-300'
                  }`}
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{sqlResult.error}</span>
                </div>
              )}

              {sqlResult && !sqlResult.error && (
                <div className="rounded-md border border-[#232936] overflow-x-auto bg-[#0b0d11]">
                  {sqlResult.rows.length === 0 ? (
                    <div className="p-4 text-xs font-mono text-slate-500">0 rows returned.</div>
                  ) : (
                    <table className="w-full text-left border-collapse font-mono text-[11px]">
                      <thead className="bg-[#141821] text-slate-400 border-b border-[#232936]">
                        <tr>
                          {Object.keys(sqlResult.rows[0]).map((col) => (
                            <th key={col} className="py-2 px-3 font-medium uppercase">
                              {col}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1a1f29]">
                        {sqlResult.rows.map((row, rIdx) => (
                          <tr key={rIdx} className="hover:bg-[#191f2b] text-slate-200">
                            {Object.entries(row).map(([k, val]) => {
                              const strVal = String(val);
                              const isBase64Like = strVal.length > 40 && !strVal.includes(' ');
                              return (
                                <td key={k} className="py-2 px-3 align-top break-all max-w-md">
                                  {k === 'role' && !isBase64Like ? (
                                    <span className={`px-1.5 py-0.5 rounded text-[10px] ${getRoleBadge(strVal)}`}>
                                      {strVal}
                                    </span>
                                  ) : (
                                    <div className="flex items-start gap-1.5">
                                      <span className={isBase64Like ? 'text-emerald-300' : ''}>
                                        {strVal}
                                      </span>
                                      {isBase64Like && (
                                        <button
                                          type="button"
                                          onClick={() => setC2Payload(strVal)}
                                          className="shrink-0 text-slate-400 hover:text-emerald-300 cursor-pointer"
                                          title="Copy to Stage 3 answer box"
                                        >
                                          <Copy className="w-3.5 h-3.5" />
                                        </button>
                                      )}
                                    </div>
                                  )}
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Verification Form */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200 uppercase">
            <Database className="w-4 h-4 text-amber-400" /> Submit Extracted C2 Payload
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={c2Payload}
              onChange={(e) => setC2Payload(e.target.value)}
              placeholder="Paste the exact Base64 C2_DROP_01 payload from exfil_notes..."
              className="soc-input flex-1 px-3 py-2 rounded-md font-mono text-xs"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Verifying...' : 'Verify & Unlock Stage 4'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
