import React, { useEffect, useState } from 'react';
import {
  Database,
  Code2,
  Play,
  CheckCircle2,
  Send,
  AlertTriangle,
  Copy,
  Check,
  Sparkles,
} from 'lucide-react';
import { api } from '../../utils/api.js';
import { getRoleBadge } from '../../utils/colorMap.js';

const UNION_QUERY = "' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --";

export default function Stage3Sqli({ sessionId, data, isCompleted, onVerify, submitting, externalPick }) {
  const [activeTab, setActiveTab] = useState('portal');
  const [queryInput, setQueryInput] = useState('m.hamza_lab');
  const [sqlResult, setSqlResult] = useState(null);
  const [running, setRunning] = useState(false);
  const [c2Payload, setC2Payload] = useState('');
  const [copiedPayload, setCopiedPayload] = useState(false);

  const runSqlNow = async (rawSql) => {
    setQueryInput(rawSql);
    setActiveTab('portal');
    setRunning(true);
    try {
      const res = await api.runSqli(sessionId, rawSql);
      setSqlResult(res);
      // Easy UX: if C2_DROP_01 appears, auto-fill the payload box so players see it clearly!
      const dropRow = (res.rows || []).find((r) => r.username === 'C2_DROP_01');
      if (dropRow?.role && !isCompleted) {
        setC2Payload(String(dropRow.role));
      }
    } catch (err) {
      setSqlResult({ executedSql: '', rows: [], error: err.message });
    } finally {
      setRunning(false);
    }
  };

  useEffect(() => {
    if (externalPick?.action === 'run_union_sqli' && externalPick.value) {
      runSqlNow(externalPick.value);
    }
  }, [externalPick]);

  const handleRunQuery = (e) => {
    e.preventDefault();
    runSqlNow(queryInput);
  };

  const handleUsePayload = (val) => {
    setC2Payload(val);
    setCopiedPayload(true);
    setTimeout(() => setCopiedPayload(false), 1500);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!c2Payload.trim()) return;
    onVerify({ c2Payload: c2Payload.trim() });
  };

  return (
    <div className="space-y-4">
      <header className="pb-3 border-b border-[#184a25] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#ffaa00]/18 text-[#ffd166] border border-[#ffaa00]/45">
              EVENT 03 · 3D SQL VAULT
            </span>
            <span className="text-[#86d99a]">Database Security &amp; Guided SQLi</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#e2ffe8] font-mono">
            SQLite Sandbox — Extract Hidden exfil_notes
          </h1>
          <p className="text-xs text-[#86d99a] leading-relaxed">
            Use the <span className="text-[#00ff41] font-semibold">3 guided SQLi steps</span> below
            (or click the glowing green <strong className="text-[#00ff41]">EXFIL_NOTES 3D crystal</strong>{' '}
            beside Usman DBA!) to dump the hidden table &amp; extract{' '}
            <code className="text-[#ffd166]">C2_DROP_01</code>.
          </p>
        </div>

        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/45 px-2.5 py-1 rounded shrink-0 self-start">
            <CheckCircle2 className="w-3.5 h-3.5" />
            CLEARED
          </span>
        )}
      </header>

      {/* Guided 1-Click SQLi Helper Bar (Easy Mode!) */}
      <div className="rounded-lg border border-[#184a25] bg-[#030905] p-3 space-y-2">
        <div className="text-[11px] font-mono font-semibold text-[#00ff41] flex items-center gap-1.5 uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          Guided 3-Step SQL Injection (Click in Order or Type Manually)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={running}
            onClick={() => runSqlNow('m.hamza_lab')}
            className="btn-secondary px-2.5 py-1.5 rounded font-mono text-[11px] cursor-pointer"
          >
            1. Inspect m.hamza_lab
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => runSqlNow("' OR 1=1 --")}
            className="btn-important px-2.5 py-1.5 rounded font-mono text-[11px] font-semibold cursor-pointer"
          >
            2. Dump All (&apos; OR 1=1 --)
          </button>
          <button
            type="button"
            disabled={running}
            onClick={() => runSqlNow(UNION_QUERY)}
            className="btn-primary px-2.5 py-1.5 rounded font-mono text-[11px] font-bold cursor-pointer"
          >
            3. UNION Extract exfil_notes
          </button>
        </div>
      </div>

      {/* Database IDE Workbench */}
      <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#113019] bg-[#030804] px-3.5">
          <div role="tablist" className="flex items-center gap-1">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'portal'}
              onClick={() => setActiveTab('portal')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 transition cursor-pointer ${
                activeTab === 'portal'
                  ? 'border-[#00ff41] text-[#00ff41]'
                  : 'border-transparent text-[#4d8f5d] hover:text-[#e2ffe8]'
              }`}
            >
              <Database className="w-3.5 h-3.5" />
              Query Console
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'devtools'}
              onClick={() => setActiveTab('devtools')}
              className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-mono font-semibold border-b-2 transition cursor-pointer ${
                activeTab === 'devtools'
                  ? 'border-[#ffaa00] text-[#ffd166]'
                  : 'border-transparent text-[#4d8f5d] hover:text-[#e2ffe8]'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              Backend DevTools
            </button>
          </div>

          <span className="text-[10px] font-mono text-[#00ff41] bg-[#00ff41]/10 border border-[#00ff41]/30 px-2 py-0.5 rounded">
            SQLITE3 · SELECT ONLY
          </span>
        </div>

        <div className="p-3.5 space-y-3">
          {activeTab === 'devtools' ? (
            <div className="space-y-3">
              <div className="rounded bg-[#020503] border border-[#184a25] p-3 font-mono text-[11px] text-[#00ff41] overflow-x-auto">
                <div className="text-[#ffd166] mb-1">// VULNERABLE STRING CONCATENATION (5 COLUMNS):</div>
                {data?.vulnerableSnippet}
              </div>
              <p className="text-xs text-[#86d99a] leading-relaxed">
                Because single quotes are unescaped, injecting{' '}
                <code className="text-[#00ff41]">{UNION_QUERY}</code> appends the hidden{' '}
                <code className="text-[#ffd166]">exfil_notes</code> table directly to the query results!
              </p>
            </div>
          ) : (
            <>
              <form onSubmit={handleRunQuery} className="flex flex-col sm:flex-row gap-2">
                <input
                  id="sqli-input"
                  type="text"
                  value={queryInput}
                  onChange={(e) => setQueryInput(e.target.value)}
                  placeholder="Enter username or SQLi payload..."
                  className="soc-input flex-1 px-3 py-2 rounded font-mono text-xs"
                />
                <button
                  type="submit"
                  disabled={running}
                  className="btn-primary inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded font-bold text-xs font-mono cursor-pointer shrink-0"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  {running ? 'Running...' : 'Execute'}
                </button>
              </form>

              {sqlResult?.executedSql && (
                <div className="rounded bg-[#020503] border border-[#113019] px-3 py-1.5 text-[10px] font-mono text-[#86d99a] break-all">
                  <span className="text-[#00ff41] font-bold mr-1">SQL&gt;</span>
                  {sqlResult.executedSql}
                </div>
              )}

              {sqlResult?.error && (
                <div
                  role="alert"
                  className="rounded px-3 py-2 text-xs font-mono flex items-start gap-2 border bg-[#ff003c]/15 border-[#ff003c]/45 text-[#ff7a99]"
                >
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{sqlResult.error}</span>
                </div>
              )}

              {sqlResult && !sqlResult.error && (
                <div className="rounded border border-[#113019] max-h-[200px] overflow-auto bg-[#020503]">
                  <table className="w-full text-left border-collapse font-mono text-[10.5px]">
                    <thead className="sticky top-0 bg-[#08170d] text-[#00ff41] border-b border-[#184a25]">
                      <tr>
                        {Object.keys(sqlResult.rows[0] || {}).map((col) => (
                          <th key={col} className="py-1.5 px-2.5 font-bold uppercase">
                            {col}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#0d2413]">
                      {sqlResult.rows.map((row, rIdx) => (
                        <tr key={rIdx} className="hover:bg-[#07150b] text-[#e2ffe8]">
                          {Object.entries(row).map(([k, val]) => {
                            const strVal = String(val);
                            const isBase64Like = strVal.length > 40 && !strVal.includes(' ');
                            return (
                              <td key={k} className="py-1.5 px-2.5 align-top break-all max-w-xs">
                                {k === 'role' && !isBase64Like ? (
                                  <span className={`inline-block px-1.5 py-0.5 rounded text-[10px] ${getRoleBadge(strVal)}`}>
                                    {strVal}
                                  </span>
                                ) : (
                                  <div className="flex items-start gap-1.5">
                                    <span className={isBase64Like ? 'text-[#00ff41] font-bold' : ''}>
                                      {isBase64Like ? `${strVal.slice(0, 42)}...` : strVal}
                                    </span>
                                    {isBase64Like && (
                                      <button
                                        type="button"
                                        onClick={() => handleUsePayload(strVal)}
                                        className="shrink-0 inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#00ff41]/20 border border-[#00ff41]/50 text-[10px] text-[#00ff41] font-bold cursor-pointer"
                                      >
                                        {copiedPayload ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                                        <span>{copiedPayload ? 'Filled' : 'Use'}</span>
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
                </div>
              )}
            </>
          )}
        </div>

        {!isCompleted && (
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#184a25] bg-[#030804] p-3.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5"
          >
            <input
              type="text"
              required
              value={c2Payload}
              onChange={(e) => setC2Payload(e.target.value)}
              placeholder="C2_DROP_01 Base64 payload (auto-fills on Step 3!)..."
              aria-label="Extracted C2 Payload"
              className="soc-input flex-1 px-3 py-2 rounded font-mono text-xs"
            />
            <button
              type="submit"
              disabled={submitting || !c2Payload.trim()}
              className="btn-primary inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded font-bold text-xs font-mono cursor-pointer shrink-0"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Verifying...' : 'Unlock Stage 4'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
