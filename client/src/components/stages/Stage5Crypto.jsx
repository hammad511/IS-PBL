import React, { useEffect, useMemo, useState } from 'react';
import {
  KeyRound,
  Plus,
  Trash2,
  CheckCircle2,
  Sparkles,
  FileCheck2,
  ShieldCheck,
  ShieldX,
  Zap,
  SearchCheck,
} from 'lucide-react';

function applyBase64Decode(str) {
  try {
    return atob(str.trim());
  } catch {
    return '[Base64 Decode Error]';
  }
}

function applyVigenereDecrypt(text, key) {
  const cleanKey = (key || '').toUpperCase().replace(/[^A-Z]/g, '');
  if (!cleanKey) return text;
  let kIdx = 0;
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) {
      const shift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
      out += String.fromCharCode(((code - 65 - shift + 26) % 26) + 65);
      kIdx++;
    } else if (code >= 97 && code <= 122) {
      const shift = cleanKey.charCodeAt(kIdx % cleanKey.length) - 65;
      out += String.fromCharCode(((code - 97 - shift + 26) % 26) + 97);
      kIdx++;
    } else {
      out += ch;
    }
  }
  return out;
}

function applyCaesarShift(text, shiftVal) {
  const s = ((Number(shiftVal) % 26) + 26) % 26;
  let out = '';
  for (const ch of text) {
    const code = ch.charCodeAt(0);
    if (code >= 65 && code <= 90) out += String.fromCharCode(((code - 65 - s + 26) % 26) + 65);
    else if (code >= 97 && code <= 122) out += String.fromCharCode(((code - 97 - s + 26) % 26) + 97);
    else out += ch;
  }
  return out;
}

export default function Stage5Crypto({ data, isCompleted, onVerify, submitting, externalPick }) {
  // Easy Mode: Pre-wire Base64 -> Vigenère pipeline so player only needs to enter/click Key BLACKOUT!
  const [inputText, setInputText] = useState(data?.ciphertext || '');
  const [recipe, setRecipe] = useState([
    { id: 1, op: 'from_base64', key: '', shift: 3 },
    { id: 2, op: 'vigenere', key: isCompleted ? 'BLACKOUT' : '', shift: 3 },
  ]);

  const [verifiedMap, setVerifiedMap] = useState({});
  const [selectedPatch, setSelectedPatch] = useState(isCompleted ? 'PATCH-GAMMA' : '');
  const [authCode, setAuthCode] = useState(isCompleted ? 'NUTECH-ABORT-9472' : '');

  const certs = data?.certificates || [];
  const incidentDate = data?.incidentDate || '2026-12-04';
  const trustedCA = data?.trustedCA || 'NUTECH-ROOT-CA-2026';

  const outputText = useMemo(() => {
    let current = inputText;
    for (const step of recipe) {
      if (step.op === 'from_base64') current = applyBase64Decode(current);
      else if (step.op === 'vigenere') current = applyVigenereDecrypt(current, step.key);
      else if (step.op === 'caesar') current = applyCaesarShift(current, step.shift);
      else if (step.op === 'rot13') current = applyCaesarShift(current, 13);
    }
    return current;
  }, [inputText, recipe]);

  const authMatch = outputText.match(/AUTH_CODE=([A-Z0-9-]+)/);
  const isCleanDecoded = Boolean(authMatch);

  // Auto-fill authCode as soon as player decrypts the C2 message!
  useEffect(() => {
    if (authMatch?.[1] && !isCompleted) {
      setAuthCode(authMatch[1]);
    }
  }, [authMatch?.[1], isCompleted]);

  const runCertAudit = (cert) => {
    const caValid = cert.issuerCA === trustedCA;
    const dateValid = cert.validFrom <= incidentDate && incidentDate <= cert.validTo;
    const digestValid = cert.payloadSha256 === cert.signedDigestSha256;
    setVerifiedMap((prev) => ({
      ...prev,
      [cert.patchId]: { caValid, dateValid, digestValid, allValid: caValid && dateValid && digestValid },
    }));
  };

  const runAuditAll = () => {
    for (const c of certs) runCertAudit(c);
  };

  // Direct 3D Certificate Crystal / 3D Kill-Switch Button click!
  useEffect(() => {
    if (externalPick?.action === 'pick_patch' && externalPick.value && !isCompleted) {
      runAuditAll();
      setSelectedPatch(externalPick.value);
    }
  }, [externalPick, isCompleted, certs.length]);

  const updateKey = (val) => {
    setRecipe((prev) => {
      const hasVig = prev.some((s) => s.op === 'vigenere');
      if (!hasVig) return [...prev, { id: Date.now(), op: 'vigenere', key: val, shift: 3 }];
      return prev.map((s) => (s.op === 'vigenere' ? { ...s, key: val } : s));
    });
  };

  const vigStep = recipe.find((s) => s.op === 'vigenere');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!selectedPatch || !authCode.trim()) return;
    onVerify({ patchId: selectedPatch, authCode: authCode.trim() });
  };

  return (
    <div className="space-y-4">
      <header className="pb-3 border-b border-[#184a25] flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-xs">
            <span className="font-mono font-bold px-2 py-0.5 rounded bg-[#00ff41]/18 text-[#00ff41] border border-[#00ff41]/50">
              EVENT 05 · FINAL 3D KILL-SWITCH
            </span>
            <span className="text-[#86d99a]">Crypto + X.509 PKI (Easy Guided Mode)</span>
          </div>
          <h1 className="text-lg font-bold tracking-tight text-[#e2ffe8] font-mono">
            Decrypt C2 Code &amp; Deploy Valid X.509 Patch
          </h1>
          <p className="text-xs text-[#86d99a] leading-relaxed">
            <strong className="text-[#00ff41]">Step 1:</strong> Apply Stage 4 key{' '}
            <code className="text-[#ffd166]">BLACKOUT</code> to decode the Auth Code.{' '}
            <strong className="text-[#00ff41]">Step 2:</strong> Audit the 3 certificates (or click the{' '}
            <span className="text-[#00ff41] font-semibold">green 3D PATCH-GAMMA crystal</span> beside
            Prof. Zahra!) and hit <strong className="text-[#ff4d79]">Abort Wiper</strong>!
          </p>
        </div>

        {isCompleted && (
          <span className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold text-[#00ff41] bg-[#00ff41]/15 border border-[#00ff41]/45 px-2.5 py-1 rounded shrink-0 self-start">
            <CheckCircle2 className="w-3.5 h-3.5" />
            WIPER ABORTED
          </span>
        )}
      </header>

      {/* PART A — Easy Cipher Decryption */}
      <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 p-3.5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#ffd166]">
            <KeyRound className="w-4 h-4" />
            <span>Part A — Base64 → Vigenère Cipher Workbench</span>
          </div>
          {!isCompleted && (
            <button
              type="button"
              onClick={() => updateKey(data?.recoveredKey || 'BLACKOUT')}
              className="btn-primary inline-flex items-center gap-1 px-2.5 py-1 rounded font-mono text-[11px] font-bold cursor-pointer"
            >
              <Sparkles className="w-3 h-3" />
              Apply Key: {data?.recoveredKey || 'BLACKOUT'}
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-center">
          <div className="sm:col-span-5">
            <label className="block text-[10.5px] font-mono text-[#86d99a] mb-1">
              Vigenère Key (from Stage 4)
            </label>
            <input
              type="text"
              value={vigStep?.key || ''}
              onChange={(e) => updateKey(e.target.value)}
              placeholder="Enter key..."
              className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs text-[#ffd166] font-bold uppercase"
            />
          </div>
          <div className="sm:col-span-7">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10.5px] font-mono text-[#86d99a]">Live Output Buffer</span>
              <span
                className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${
                  isCleanDecoded
                    ? 'bg-[#00ff41]/20 text-[#00ff41] border-[#00ff41]/50'
                    : 'bg-[#09180d] text-[#86d99a] border-[#184a25]'
                }`}
              >
                {isCleanDecoded ? 'PLAINTEXT DETECTED' : 'ENCRYPTED'}
              </span>
            </div>
            <div
              className={`p-2 rounded font-mono text-[10.5px] break-all border leading-snug ${
                isCleanDecoded
                  ? 'bg-[#00ff41]/12 border-[#00ff41]/50 text-[#e2ffe8]'
                  : 'bg-[#020503] border-[#113019] text-[#4d8f5d]'
              }`}
            >
              {outputText}
            </div>
          </div>
        </div>
      </section>

      {/* PART B — Easy X.509 Certificate Audit */}
      <section className="rounded-lg border border-[#184a25] bg-[#050d07]/90 overflow-hidden">
        <div className="px-3.5 py-2.5 border-b border-[#113019] bg-[#030905] flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#00ff41]">
            <FileCheck2 className="w-4 h-4" />
            <span>Part B — X.509 Certificate Verifier ({incidentDate})</span>
          </div>
          <button
            type="button"
            onClick={runAuditAll}
            className="btn-important inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-bold cursor-pointer"
          >
            <SearchCheck className="w-3.5 h-3.5" />
            Audit All 3 Certificates
          </button>
        </div>

        <div className="divide-y divide-[#113019]">
          {certs.map((cert) => {
            const audit = verifiedMap[cert.patchId];
            const isSelected = selectedPatch === cert.patchId;
            return (
              <div
                key={cert.patchId}
                onClick={() => !isCompleted && setSelectedPatch(cert.patchId)}
                className={`p-3 transition cursor-pointer ${
                  isSelected ? 'bg-[#00ff41]/10 border-l-4 border-l-[#00ff41]' : 'hover:bg-[#08170d]'
                }`}
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <input
                      type="radio"
                      name="selectedPatch"
                      checked={isSelected}
                      disabled={isCompleted}
                      onChange={() => setSelectedPatch(cert.patchId)}
                      aria-label={`Select ${cert.patchId}`}
                      className="accent-[#00ff41] cursor-pointer"
                    />
                    <span className="font-mono text-xs font-bold text-[#e2ffe8]">{cert.patchId}</span>
                    <span className="font-mono text-[10px] text-[#4d8f5d]">{cert.fileName}</span>
                  </div>

                  {!audit ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        runCertAudit(cert);
                      }}
                      className="btn-secondary px-2 py-0.5 rounded font-mono text-[10px] cursor-pointer"
                    >
                      Run RSA Audit
                    </button>
                  ) : audit.allValid ? (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#00ff41]/20 border border-[#00ff41]/50 text-[#00ff41] font-mono text-[10px] font-bold">
                      <ShieldCheck className="w-3 h-3" /> VALID · DEPLOY
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-[#ff003c]/20 border border-[#ff003c]/50 text-[#ff6688] font-mono text-[10px] font-bold">
                      <ShieldX className="w-3 h-3" />{' '}
                      {!audit.dateValid ? 'EXPIRED (2025)' : 'UNTRUSTED + TAMPERED'}
                    </span>
                  )}
                </div>

                <div className="mt-1.5 flex flex-wrap gap-x-4 gap-y-1 font-mono text-[10px] text-[#86d99a]">
                  <span>CA: <strong className={audit && !audit.caValid ? 'text-[#ff4d79]' : 'text-[#e2ffe8]'}>{cert.issuerCA}</strong></span>
                  <span>Valid: <strong className={audit && !audit.dateValid ? 'text-[#ff4d79]' : 'text-[#e2ffe8]'}>{cert.validFrom} → {cert.validTo}</strong></span>
                  <span>RSA Digest: <strong className={audit ? (audit.digestValid ? 'text-[#00ff41]' : 'text-[#ff4d79]') : 'text-[#86d99a]'}>{audit ? (audit.digestValid ? 'MATCH' : 'MISMATCH!') : 'Pending'}</strong></span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Emergency Kill-Switch Execution Bar */}
        {!isCompleted && (
          <form onSubmit={handleSubmit} className="border-t border-[#184a25] bg-[#030804] p-3.5 space-y-2.5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="stage5-patch" className="block text-[10.5px] font-mono text-[#86d99a] mb-1">
                  Selected Patch
                </label>
                <input
                  id="stage5-patch"
                  type="text"
                  readOnly
                  value={selectedPatch || 'Select valid patch above...'}
                  className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs"
                />
              </div>
              <div>
                <label htmlFor="stage5-auth" className="block text-[10.5px] font-mono text-[#86d99a] mb-1">
                  Decrypted Auth Code
                </label>
                <input
                  id="stage5-auth"
                  type="text"
                  required
                  value={authCode}
                  onChange={(e) => setAuthCode(e.target.value)}
                  placeholder="Apply key BLACKOUT above..."
                  className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs uppercase"
                />
              </div>
            </div>
            <button
              type="submit"
              disabled={submitting || !selectedPatch || !authCode.trim()}
              className="btn-danger w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded font-bold text-xs sm:text-sm font-mono cursor-pointer"
            >
              <Zap className="w-4 h-4" />
              {submitting ? 'EXECUTING KILL-SWITCH...' : 'ABORT WIPER & UNLOCK 3D VAULT'}
            </button>
          </form>
        )}
      </section>
    </div>
  );
}
