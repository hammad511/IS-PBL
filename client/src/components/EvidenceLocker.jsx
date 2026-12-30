import React, { useState } from 'react';
import { Briefcase, Copy, Check, X } from 'lucide-react';
import { getStageAccent } from '../utils/colorMap.js';

export default function EvidenceLocker({ evidence = [], open, onClose }) {
  const [copiedIdx, setCopiedIdx] = useState(null);

  if (!open) return null;

  const copyValue = (val, idx) => {
    navigator.clipboard?.writeText(val).catch(() => {});
    setCopiedIdx(idx);
    setTimeout(() => setCopiedIdx(null), 1500);
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-[#010402]/65 z-40"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside
        aria-label="Evidence Locker"
        className="fixed inset-y-0 right-0 z-50 w-80 sm:w-96 max-w-[90vw] hacker-glass border-l border-[#00ff41]/35 flex flex-col shadow-2xl"
      >
        <div className="px-4 py-3.5 border-b border-[#113019] bg-[#020804]/90 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Briefcase className="w-4 h-4 text-[#00e5ff]" />
            <h2 className="text-xs font-mono font-bold uppercase tracking-wider text-[#00ff41]">
              Evidence Locker
            </h2>
            <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-[#030b05] text-[#00ff41] border border-[#184a25]">
              {evidence.length}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-[#86d99a] hover:text-white p-1 rounded-md hover:bg-[#0a2211] transition cursor-pointer"
            aria-label="Close Evidence Locker"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-4 py-2.5 border-b border-[#113019] bg-[#040c06]">
          <p className="text-[11px] text-[#86d99a] leading-relaxed">
            Verified clues captured in the 3D Hacker Vault are logged here automatically. Click copy
            to reuse in downstream tools.
          </p>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-[#113019]">
          {evidence.length === 0 ? (
            <div className="p-6 text-center text-xs font-mono text-[#4d8f5d]">
              No artifacts logged yet.
            </div>
          ) : (
            evidence.map((item, idx) => {
              const accent =
                item.stage === 0
                  ? { badge: 'bg-[#00ff41]/15 text-[#00ff41] border-[#00ff41]/40' }
                  : getStageAccent(item.stage);
              const isCopied = copiedIdx === idx;

              return (
                <div
                  key={`${item.stage}-${item.label}-${idx}`}
                  className="px-4 py-3.5 space-y-2 hover:bg-[#07180c]/70 transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${accent.badge}`}
                      >
                        {item.stage === 0 ? 'INIT' : `E0${item.stage}`}
                      </span>
                      <span className="text-xs font-medium text-[#d9ffe2] truncate">
                        {item.label}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => copyValue(item.value, idx)}
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[11px] font-mono font-medium transition cursor-pointer shrink-0 ${
                        isCopied
                          ? 'text-[#00ff41] bg-[#00ff41]/20'
                          : 'text-[#86d99a] hover:text-white hover:bg-[#0c2614]'
                      }`}
                      title="Copy value"
                    >
                      {isCopied ? (
                        <>
                          <Check className="w-3 h-3" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <Copy className="w-3 h-3" />
                      )}
                    </button>
                  </div>

                  <div className="font-mono text-xs text-[#00ff41] bg-[#020603] border border-[#184a25] rounded-md px-2.5 py-1.5 break-all select-all">
                    {item.value}
                  </div>

                  {item.detail && (
                    <p className="text-[11px] text-[#86d99a] leading-snug">{item.detail}</p>
                  )}
                </div>
              );
            })
          )}
        </div>
      </aside>
    </>
  );
}
