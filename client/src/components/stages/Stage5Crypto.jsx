import React, { useMemo, useState } from 'react';
import { KeyRound, Plus, Trash2, CheckCircle2, Send, ArrowDown } from 'lucide-react';

function applyBase64Decode(str) {
  try {
    return atob(str.trim());
  } catch {
    return '[Base64 Decode Error: Input is not valid Base64]';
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
    if (code >= 65 && code <= 90) {
      out += String.fromCharCode(((code - 65 - s + 26) % 26) + 65);
    } else if (code >= 97 && code <= 122) {
      out += String.fromCharCode(((code - 97 - s + 26) % 26) + 97);
    } else {
      out += ch;
    }
  }
  return out;
}

const OP_META = {
  from_base64: { label: 'From Base64', tag: 'ENCODING', badge: 'bg-sky-950 text-sky-300 border-sky-800' },
  vigenere: { label: 'Vigenère Decrypt', tag: 'POLY-CIPHER', badge: 'bg-purple-950 text-purple-300 border-purple-800' },
  caesar: { label: 'Caesar Decrypt', tag: 'SHIFT', badge: 'bg-amber-950 text-amber-300 border-amber-800' },
  rot13: { label: 'ROT13', tag: 'SHIFT-13', badge: 'bg-orange-950 text-orange-300 border-orange-800' },
};

export default function Stage5Crypto({ data, isCompleted, onVerify, submitting }) {
  const [inputText, setInputText] = useState(data?.ciphertext || '');
  const [recipe, setRecipe] = useState([{ id: 1, op: 'from_base64', key: '', shift: 3 }]);
  const [authCode, setAuthCode] = useState(isCompleted ? 'NUTECH-ABORT-9472' : '');

  const addOp = (op) => {
    setRecipe((prev) => [
      ...prev,
      { id: Date.now() + Math.random(), op, key: '', shift: op === 'rot13' ? 13 : 3 },
    ]);
  };

  const removeOp = (id) => setRecipe((prev) => prev.filter((item) => item.id !== id));
  const updateOp = (id, patch) =>
    setRecipe((prev) => prev.map((item) => (item.id === id ? { ...item, ...patch } : item)));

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

  const isErrorOut = outputText.startsWith('[Base64 Decode Error');
  const isCleanDecoded = outputText.includes('AUTH_CODE=');

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify({ authCode: authCode.trim() });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-indigo-950/80 text-indigo-300 border border-indigo-800/70">
              STAGE 05
            </span>
            <span className="text-xs font-mono text-slate-400">
              Applied Cryptography &amp; Layered Decryption
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Verified
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">Cipher Workbench — Decode the Intercepted C2 Payload</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Build a decryption recipe below using the C2 ciphertext from Stage 3 and the decryption
          key recovered in Stage 4 (see <strong className="text-slate-200">Evidence Locker</strong>).
          Extract the <code className="text-emerald-400">AUTH_CODE</code> to unlock Stage 6.
        </p>
      </div>

      {/* Workbench */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        {/* Operations + Recipe */}
        <div className="lg:col-span-5 soc-card rounded-lg p-4 space-y-4">
          <div className="space-y-2">
            <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">
              Operations Palette
            </div>
            <div className="grid grid-cols-2 gap-2">
              {Object.entries(OP_META).map(([op, meta]) => (
                <button
                  key={op}
                  type="button"
                  onClick={() => addOp(op)}
                  className="flex items-center justify-between gap-1.5 px-2.5 py-2 rounded-md bg-[#0d1016] hover:bg-[#191f2b] border border-[#2b3342] text-xs font-mono text-slate-200 transition cursor-pointer"
                >
                  <span className="flex items-center gap-1.5">
                    <Plus className="w-3.5 h-3.5 text-slate-400" />
                    {meta.label}
                  </span>
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="text-[11px] font-mono font-semibold text-slate-400 uppercase">
              Active Recipe ({recipe.length} steps)
            </div>
            {recipe.length === 0 ? (
              <div className="text-xs font-mono text-slate-600 border border-dashed border-[#2b3342] rounded-md p-4 text-center">
                No operations selected. Add an operation above.
              </div>
            ) : (
              <div className="space-y-2">
                {recipe.map((step, index) => {
                  const meta = OP_META[step.op];
                  return (
                    <div
                      key={step.id}
                      className="rounded-md bg-[#0d1016] border border-[#2b3342] p-3 space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs text-slate-500">{index + 1}.</span>
                          <span className="font-mono text-xs font-semibold text-slate-100">
                            {meta.label}
                          </span>
                          <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded border ${meta.badge}`}>
                            {meta.tag}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeOp(step.id)}
                          className="text-slate-500 hover:text-red-400 cursor-pointer"
                          title="Remove step"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      {step.op === 'vigenere' && (
                        <div>
                          <label className="block text-[10px] font-mono text-slate-500 mb-1">
                            Vigenère Key (from Stage 4)
                          </label>
                          <input
                            type="text"
                            value={step.key}
                            onChange={(e) => updateOp(step.id, { key: e.target.value })}
                            placeholder="Enter key..."
                            className="soc-input w-full px-2.5 py-1.5 rounded font-mono text-xs text-purple-300 uppercase"
                          />
                        </div>
                      )}

                      {step.op === 'caesar' && (
                        <div className="flex items-center gap-3">
                          <input
                            type="range"
                            min="0"
                            max="25"
                            value={step.shift}
                            onChange={(e) => updateOp(step.id, { shift: Number(e.target.value) })}
                            className="flex-1 accent-amber-500"
                          />
                          <span className="font-mono text-xs text-amber-300 w-14 text-right">
                            Shift {step.shift}
                          </span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Input -> Output */}
        <div className="lg:col-span-7 soc-card rounded-lg p-4 flex flex-col gap-3">
          <div>
            <label className="block text-[11px] font-mono font-semibold text-slate-400 uppercase mb-1.5">
              Input Ciphertext
            </label>
            <textarea
              rows={3}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              className="soc-input w-full p-3 rounded-md font-mono text-xs break-all"
            />
          </div>

          <div className="flex items-center justify-center text-slate-600">
            <ArrowDown className="w-4 h-4" />
          </div>

          <div className="flex-1 flex flex-col">
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-[11px] font-mono font-semibold text-slate-400 uppercase">
                Decoded Output
              </label>
              <span
                className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${
                  isErrorOut
                    ? 'bg-red-950 text-red-300 border-red-800'
                    : isCleanDecoded
                      ? 'bg-emerald-950 text-emerald-300 border-emerald-800'
                      : 'bg-slate-800 text-slate-400 border-slate-700'
                }`}
              >
                {isErrorOut ? 'DECODE ERROR' : isCleanDecoded ? 'PLAINTEXT DETECTED' : 'RAW BUFFER'}
              </span>
            </div>
            <div
              className={`flex-1 min-h-[120px] p-3.5 rounded-md font-mono text-xs break-all whitespace-pre-wrap leading-relaxed select-all border ${
                isErrorOut
                  ? 'bg-red-950/30 border-red-900 text-red-300'
                  : isCleanDecoded
                    ? 'bg-emerald-950/25 border-emerald-800/80 text-emerald-200'
                    : 'bg-[#0b0d11] border-[#232936] text-slate-300'
              }`}
            >
              {outputText}
            </div>
          </div>
        </div>
      </div>

      {/* Verification Form */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-3">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-slate-200 uppercase">
            <KeyRound className="w-4 h-4 text-indigo-400" /> Submit Decrypted Kill-Switch Auth Code
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              required
              value={authCode}
              onChange={(e) => setAuthCode(e.target.value)}
              placeholder="Enter AUTH_CODE (e.g., NUTECH-ABORT-xxxx)..."
              className="soc-input flex-1 px-3 py-2 rounded-md font-mono text-sm uppercase"
            />
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white font-semibold text-sm transition cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              {submitting ? 'Verifying...' : 'Verify & Unlock Stage 6'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
