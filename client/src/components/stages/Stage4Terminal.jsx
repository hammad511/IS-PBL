import React, { useEffect, useRef, useState } from 'react';
import { Terminal, CheckCircle2, Send } from 'lucide-react';
import { api } from '../../utils/api.js';

function renderColoredTerminalOutput(text) {
  return text.split('\n').map((line, i) => {
    // Highlight SHA-256 lines: <64 hex chars>  <filename>
    const shaMatch = line.match(/^([a-f0-9]{64})(\s+)(.+)$/);
    if (shaMatch) {
      return (
        <div key={i}>
          <span className="text-amber-300">{shaMatch[1]}</span>
          <span>{shaMatch[2]}</span>
          <span className="text-sky-300 font-semibold">{shaMatch[3]}</span>
        </div>
      );
    }
    // Highlight EDR behavior trace tags by type
    if (line.startsWith('[WARN]')) {
      return <div key={i} className="text-red-400 font-semibold">{line}</div>;
    }
    if (line.startsWith('[CRYPTO]')) {
      return <div key={i} className="text-purple-300">{line}</div>;
    }
    if (line.startsWith('[NET]')) {
      return <div key={i} className="text-sky-300">{line}</div>;
    }
    if (line.startsWith('[FILE]')) {
      return <div key={i} className="text-amber-300">{line}</div>;
    }
    if (line.startsWith('[PROC]')) {
      return <div key={i} className="text-emerald-300">{line}</div>;
    }
    if (line.startsWith('ransom_demand=') || line.includes('MODIFIED_')) {
      return <div key={i} className="text-red-300">{line}</div>;
    }
    return <div key={i} className="text-slate-300">{line || '\u00A0'}</div>;
  });
}

export default function Stage4Terminal({ sessionId, data, isCompleted, onVerify, submitting }) {
  const [history, setHistory] = useState([
    {
      type: 'sys',
      text: `SSH session established: soc-analyst@${data?.host || 'nutech-registrar'} (${data?.workingDir || '/var/registrar/bin'})\nType 'help' to list available forensic utilities (ls, cat, sha256sum, strings, grep, clear).`,
    },
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const [cmdLog, setCmdLog] = useState([]);
  const [cmdCursor, setCmdCursor] = useState(-1);
  const [running, setRunning] = useState(false);

  const [tamperedFile, setTamperedFile] = useState(isCompleted ? 'svc_registrar.bin' : '');
  const [malwareType, setMalwareType] = useState(isCompleted ? 'Ransomware' : '');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history]);

  const executeCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;

    if (trimmed.toLowerCase() === 'clear') {
      setHistory([]);
      setCmdInput('');
      return;
    }

    setCmdLog((prev) => [trimmed, ...prev.slice(0, 29)]);
    setCmdCursor(-1);
    setCmdInput('');
    setHistory((prev) => [...prev, { type: 'cmd', text: trimmed }]);

    setRunning(true);
    try {
      const res = await api.runTerminal(sessionId, trimmed);
      setHistory((prev) => [...prev, { type: 'out', text: res.output || '' }]);
    } catch (err) {
      setHistory((prev) => [...prev, { type: 'err', text: err.message }]);
    } finally {
      setRunning(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      const next = Math.min(cmdCursor + 1, cmdLog.length - 1);
      if (cmdLog[next] !== undefined) {
        setCmdCursor(next);
        setCmdInput(cmdLog[next]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = cmdCursor - 1;
      if (next < 0) {
        setCmdCursor(-1);
        setCmdInput('');
      } else if (cmdLog[next] !== undefined) {
        setCmdCursor(next);
        setCmdInput(cmdLog[next]);
      }
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify({ tamperedFile: tamperedFile.trim(), malwareType: malwareType.trim() });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-orange-950/80 text-orange-300 border border-orange-800/70">
              STAGE 04
            </span>
            <span className="text-xs font-mono text-slate-400">
              File Integrity (SHA-256) &amp; Malware Classification
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">Linux Forensic Terminal — Binary Hash Audit</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Inspect <span className="font-mono text-sky-400">/var/registrar/bin/</span>. Compare live{' '}
          <code className="text-amber-300">sha256sum</code> digests against{' '}
          <code className="text-slate-200">known_good.sha256</code> to locate the modified binary,
          then read its EDR behavior trace to classify the malware and recover the Stage 5 key.
        </p>
      </div>

      {/* Authentic Linux Terminal */}
      <div className="rounded-lg overflow-hidden border border-[#2b3342] bg-[#0d1117]">
        <div className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 bg-[#161b22] border-b border-[#2b3342]">
          <div className="flex items-center gap-2 font-mono text-xs text-slate-400">
            <Terminal className="w-3.5 h-3.5 text-emerald-400" />
            <span>soc-analyst@nutech-registrar:/var/registrar/bin</span>
          </div>
          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-mono">
            {['ls -la', 'cat known_good.sha256', 'sha256sum *', 'cat behavior_trace.log'].map(
              (quick) => (
                <button
                  key={quick}
                  type="button"
                  onClick={() => executeCommand(quick)}
                  className="px-2 py-0.5 rounded bg-[#0d1117] hover:bg-[#1f2937] border border-[#30363d] text-slate-300 transition cursor-pointer"
                >
                  {quick}
                </button>
              )
            )}
          </div>
        </div>

        <div
          ref={scrollRef}
          className="h-[340px] overflow-y-auto p-4 font-mono text-xs space-y-2.5"
        >
          {history.map((entry, idx) => (
            <div key={idx} className="whitespace-pre-wrap break-all leading-relaxed">
              {entry.type === 'cmd' && (
                <div>
                  <span className="text-emerald-400 font-semibold">soc-analyst@nutech-registrar</span>
                  <span className="text-slate-500">:</span>
                  <span className="text-sky-400">/var/registrar/bin</span>
                  <span className="text-slate-400">$ </span>
                  <span className="text-white">{entry.text}</span>
                </div>
              )}
              {entry.type === 'sys' && <div className="text-slate-500">{entry.text}</div>}
              {entry.type === 'out' && renderColoredTerminalOutput(entry.text)}
              {entry.type === 'err' && <div className="text-red-400">{entry.text}</div>}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(cmdInput);
          }}
          className="flex items-center gap-2 px-4 py-2.5 bg-[#161b22] border-t border-[#2b3342] font-mono text-xs"
        >
          <span className="text-emerald-400 shrink-0 font-semibold">$</span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={running}
            placeholder="Enter Linux command (ls, cat known_good.sha256, sha256sum *, grep)..."
            className="flex-1 bg-transparent text-white focus:outline-none placeholder:text-slate-600"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={running}
            className="px-2.5 py-1 rounded bg-[#21262d] hover:bg-[#30363d] border border-[#30363d] text-slate-200 cursor-pointer"
          >
            Run
          </button>
        </form>
      </div>

      {/* Verification Form */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200 uppercase">
            <Terminal className="w-4 h-4 text-orange-400" /> Submit Tampered Binary &amp; Malware Classification
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Tampered Binary Filename
              </label>
              <input
                type="text"
                required
                value={tamperedFile}
                onChange={(e) => setTamperedFile(e.target.value)}
                placeholder="e.g., binary_name.bin"
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Malware Type (from Behavior Trace)
              </label>
              <select
                required
                value={malwareType}
                onChange={(e) => setMalwareType(e.target.value)}
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm"
              >
                <option value="">-- Select Malware Family --</option>
                <option value="Ransomware">Ransomware</option>
                <option value="Spyware">Spyware</option>
                <option value="Adware">Adware</option>
                <option value="Rootkit">Rootkit</option>
                <option value="Keylogger">Keylogger</option>
              </select>
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            {submitting ? 'Verifying...' : 'Verify & Unlock Stage 5'}
          </button>
        </form>
      )}
    </div>
  );
}
