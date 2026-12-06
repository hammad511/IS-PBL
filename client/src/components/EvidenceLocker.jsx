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
    <aside className="w-full lg:w-80 shrink-0 soc-card rounded-lg p-4 flex flex-col gap-3 h-fit lg:sticky lg:top-16">
      <div className="flex items-center justify-between border-b border-[#232936] pb-2.5">
        <div className="flex items-center gap-2 text-slate-200 font-mono text-xs font-semibold uppercase tracking-wide">
          <Briefcase className="w-3.5 h-3.5 text-slate-400" />
          Evidence Locker ({evidence.length})
        </div>
        <button
          type="button"
          onClick={onClose}
          className="text-slate-500 hover:text-white p-0.5 rounded cursor-pointer"
          aria-label="Close Evidence Locker"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      <p className="text-[11px] text-slate-500 leading-relaxed">
        Verified artifacts are logged here automatically. Click the copy icon to reuse values in
        later stages.
      </p>

      <div className="space-y-2 max-h-[68vh] overflow-y-auto pr-1">
        {evidence.map((item, idx) => {
          const accent = item.stage === 0 ? { badge: 'bg-slate-800 text-slate-300 border-slate-700' } : getStageAccent(item.stage);
          return (
            <div
              key={`${item.stage}-${item.label}-${idx}`}
              className="rounded-md bg-[#0d1016] border border-[#232936] p-2.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <span
                  className={`text-[10px] font-mono px-1.5 py-0.5 rounded border ${accent.badge}`}
                >
                  {item.stage === 0 ? 'INIT' : `S0${item.stage}`} • {item.label}
                </span>
                <button
                  type="button"
                  onClick={() => copyValue(item.value, idx)}
                  className="text-slate-500 hover:text-slate-200 transition cursor-pointer"
                  title="Copy value"
                >
                  {copiedIdx === idx ? (
                    <Check className="w-3.5 h-3.5 text-emerald-400" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>
              <div className="font-mono text-xs text-slate-100 bg-[#12151c] border border-[#1f2532] rounded px-2 py-1.5 break-all select-all">
                {item.value}
              </div>
              {item.detail && (
                <div className="text-[11px] text-slate-500 leading-snug">{item.detail}</div>
              )}
            </div>
          );
        })}
      </div>
    </aside>
  );
}
