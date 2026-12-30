import React, { useEffect, useRef, useState } from 'react';
import {
  Terminal,
  CheckCircle2,
  Send,
  CornerDownLeft,
  Sparkles,
  ShieldAlert,
  ShieldCheck,
} from 'lucide-react';
import { api } from '../../utils/api.js';

function renderColoredTerminalOutput(text) {
  return text.split('\n').map((line, i) => {
    const shaMatch = line.match(/^([a-f0-9]{64})(\s+)(.+)$/);
    if (shaMatch) {
      const isBad = shaMatch[3].includes('svc_registrar') && shaMatch[1].startsWith('08b82d');
      return (
        <div key={i} className={isBad ? 'bg-[#ff003c]/15 px-1 rounded' : ''}>
          <span className={isBad ? 'text-[#ff4d79] font-bold' : 'text-[#00e5ff]'}>
            {shaMatch[1].slice(0, 20)}...{shaMatch[1].slice(-8)}
          </span>
          <span>{shaMatch[2]}</span>
          <span className={isBad ? 'text-[#ff4d79] font-bold' : 'text-[#00ff41] font-semibold'}>
            {shaMatch[3]} {isBad ? ' <-- HASH MISMATCH!' : ''}
          </span>
        </div>
      );
    }
    if (line.startsWith('[WARN]') || line.includes('4.5 BTC') || line.includes('MODIFIED_')) {
      return <div key={i} className="text-[#ff4d79] font-bold">{line}</div>;
    }
    if (line.startsWith('[CRYPTO]')) return <div key={i} className="text-[#ffd166] font-semibold">{line}</div>;
    if (line.startsWith('[NET]')) return <div key={i} className="text-[#00e5ff]">{line}</div>;
    if (line.startsWith('[FILE]')) return <div key={i} className="text-[#00ff41]">{line}</div>;
    return <div key={i} className="text-[#c8ffd4]">{line || '\u00A0'}</div>;
  });
}

export default function Stage4Terminal({ sessionId, data, isCompleted, onVerify, submitting, externalPick }) {
  const [history, setHistory] = useState([
    {
      type: 'sys',
      text: `SSH linked: soc-analyst@${data?.host || 'nutech-registrar'}:${data?.workingDir || '/var/registrar/bin'}\nClick the Guided Forensic Buttons below (or click the RED 3D binary cube in the Quarantine Lab!).`,
    },
  ]);
  const [cmdInput, setCmdInput] = useState('');
  const [running, setRunning] = useState(false);
  const [hashScanDone, setHashScanDone] = useState(false);
  const [traceDone, setTraceDone] = useState(false);

  const [tamperedFile, setTamperedFile] = useState(isCompleted ? 'svc_registrar.bin' : '');
  const [malwareType, setMalwareType] = useState(isCompleted ? 'Ransomware' : '');
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [history]);

  // Direct 3D binary cube click support!
  useEffect(() => {
    if (externalPick?.action === 'pick_binary' && externalPick.value && !isCompleted) {
      setTamperedFile(externalPick.value);
      setHashScanDone(true);
      if (externalPick.value === 'svc_registrar.bin') {
        setMalwareType('Ransomware');
        setTraceDone(true);
      }
    }
  }, [externalPick, isCompleted]);

  const executeCommand = async (rawCmd) => {
    const trimmed = rawCmd.trim();
    if (!trimmed) return;
    if (trimmed.toLowerCase() === 'clear') {
      setHistory([]);
      setCmdInput('');
      return;
    }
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

  const runEasyHashCompare = async () => {
    await executeCommand('cat known_good.sha256');
    await executeCommand('sha256sum *');
    setHashScanDone(true);
  };

  const runEasyMalwareTrace = async () => {
    await executeCommand('cat behavior_trace.log');
    setTraceDone(true);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!tamperedFile.trim() || !malwareType) return;
    onVerify({ tamperedFile: tamperedFile.trim(), malwareType: malwareType.trim() });
  };

  return (
    <div className="space-y-4">
      <header className="pb-3 border-b border-[#184a25] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#ff003c]/18 text-[#ff6688] border border-[#ff003c]/45">
              EVENT 04 · 3D QUARANTINE LAB
            </span>
            <span className="text-[#86d99a]">SHA-256 Hashing &amp; Malware Analysis</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#e2ffe8] font-mono">
            Linux Forensic Shell — Spot the Tampered Binary
          </h1>
          <p className="text-xs text-[#86d99a] leading-relaxed">
            Click the <span className="text-[#ff6688] font-semibold">glowing red 3D binary cube</span>{' '}
            beside Dr. Sara, or click the <span className="text-[#00ff41] font-semibold">2 Guided Audit buttons</span>{' '}
            below to catch the SHA-256 mismatch &amp; recover Stage 5&apos;s decryption key!
          </p>
        </div>

        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/45 px-2.5 py-1 rounded shrink-0 self-start">
            <CheckCircle2 className="w-3.5 h-3.5" />
            CLEARED
          </span>
        )}
      </header>

      {/* Guided 2-Step Easy Forensic Actions */}
      <div className="rounded-lg border border-[#184a25] bg-[#030905] p-3 space-y-2.5">
        <div className="text-[11px] font-mono font-semibold text-[#00ff41] flex items-center gap-1.5 uppercase">
          <Sparkles className="w-3.5 h-3.5" />
          Guided 2-Step Forensic Scan (Easy Mode)
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={running}
            onClick={runEasyHashCompare}
            className="btn-primary px-3 py-1.5 rounded font-mono text-[11px] font-bold cursor-pointer"
          >
            1. Auto-Compare SHA-256 Hashes
          </button>
          <button
            type="button"
            disabled={running}
            onClick={runEasyMalwareTrace}
            className="btn-important px-3 py-1.5 rounded font-mono text-[11px] font-semibold cursor-pointer"
          >
            2. Inspect EDR Behavior Trace
          </button>
        </div>

        {/* Visual Easy Hash Diff Result Pills */}
        {hashScanDone && (
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 pt-1 font-mono text-[10.5px]">
            {[
              { f: 'authd.bin', bad: false },
              { f: 'grade_sync.bin', bad: false },
              { f: 'backup_agent.bin', bad: false },
              { f: 'net_monitor.bin', bad: false },
              { f: 'svc_registrar.bin', bad: true },
            ].map((item) => (
              <button
                key={item.f}
                type="button"
                onClick={() => !isCompleted && setTamperedFile(item.f)}
                className={`px-2 py-1.5 rounded border text-left flex items-center justify-between gap-1 cursor-pointer transition ${
                  item.bad
                    ? 'bg-[#ff003c]/20 border-[#ff003c]/60 text-[#ff7a99] font-bold hover:bg-[#ff003c]/30'
                    : 'bg-[#00ff41]/8 border-[#184a25] text-[#86d99a] hover:border-[#00ff41]'
                }`}
              >
                <span className="truncate">{item.f}</span>
                {item.bad ? (
                  <ShieldAlert className="w-3.5 h-3.5 text-[#ff003c] shrink-0" />
                ) : (
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00ff41] shrink-0" />
                )}
              </button>
            ))}
          </div>
        )}

        {traceDone && !isCompleted && (
          <div className="flex flex-wrap items-center justify-between gap-2 px-2.5 py-1.5 rounded bg-[#ffaa00]/15 border border-[#ffaa00]/45 text-[11px] font-mono text-[#ffd166]">
            <span>EDR Verdict: AES-256 file lock + 4.5 BTC ransom note = Ransomware!</span>
            <button
              type="button"
              onClick={() => {
                setTamperedFile('svc_registrar.bin');
                setMalwareType('Ransomware');
              }}
              className="px-2 py-0.5 rounded bg-[#00ff41] text-[#020804] font-bold text-[10px] cursor-pointer"
            >
              Auto-Fill Findings
            </button>
          </div>
        )}
      </div>

      {/* Live Linux Terminal */}
      <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
        <div
          ref={scrollRef}
          className="h-[200px] overflow-y-auto p-3.5 bg-[#020503] font-mono text-[11px] space-y-2"
        >
          {history.map((entry, idx) => (
            <div key={idx} className="whitespace-pre-wrap break-all leading-relaxed">
              {entry.type === 'cmd' && (
                <div>
                  <span className="text-[#00ff41] font-bold">$ </span>
                  <span className="text-white font-semibold">{entry.text}</span>
                </div>
              )}
              {entry.type === 'sys' && <div className="text-[#4d8f5d]">{entry.text}</div>}
              {entry.type === 'out' && renderColoredTerminalOutput(entry.text)}
              {entry.type === 'err' && <div className="text-[#ff4d79]">{entry.text}</div>}
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            executeCommand(cmdInput);
          }}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#030905] border-t border-[#113019] font-mono text-xs"
        >
          <span className="text-[#00ff41] font-bold">$</span>
          <input
            type="text"
            value={cmdInput}
            onChange={(e) => setCmdInput(e.target.value)}
            disabled={running}
            aria-label="Linux terminal command"
            placeholder="Optional: type ls, cat, sha256sum *, strings, grep..."
            className="flex-1 bg-transparent text-[#e2ffe8] focus:outline-none placeholder:text-[#3d734b]"
            autoComplete="off"
          />
          <button
            type="submit"
            disabled={running}
            className="btn-secondary inline-flex items-center gap-1 px-2.5 py-1 rounded text-[11px] cursor-pointer"
          >
            <span>Run</span>
            <CornerDownLeft className="w-3 h-3" />
          </button>
        </form>

        {!isCompleted && (
          <form
            onSubmit={handleSubmit}
            className="border-t border-[#184a25] bg-[#040b06] p-3.5 space-y-2.5"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="stage4-file" className="block text-[11px] font-mono text-[#86d99a] mb-1">
                  Tampered Binary
                </label>
                <input
                  id="stage4-file"
                  type="text"
                  required
                  value={tamperedFile}
                  onChange={(e) => setTamperedFile(e.target.value)}
                  placeholder="Click red binary above..."
                  className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs"
                />
              </div>
              <div>
                <label htmlFor="stage4-type" className="block text-[11px] font-mono text-[#86d99a] mb-1">
                  Malware Family
                </label>
                <select
                  id="stage4-type"
                  required
                  value={malwareType}
                  onChange={(e) => setMalwareType(e.target.value)}
                  className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs"
                >
                  <option value="">Select type...</option>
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
              disabled={submitting || !tamperedFile.trim() || !malwareType}
              className="btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2 rounded font-bold text-xs font-mono cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Verifying...' : 'Confirm & Recover Decryption Key (Unlock Stage 5)'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
