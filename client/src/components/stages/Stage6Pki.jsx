import React, { useState } from 'react';
import {
  FileCheck2,
  ShieldCheck,
  ShieldX,
  CheckCircle2,
  Zap,
  SearchCheck,
} from 'lucide-react';

export default function Stage6Pki({ data, isCompleted, onVerify, submitting }) {
  const [verifiedMap, setVerifiedMap] = useState({});
  const [selectedPatch, setSelectedPatch] = useState('');
  const [authCode, setAuthCode] = useState('NUTECH-ABORT-9472');

  const certs = data?.certificates || [];
  const incidentDate = data?.incidentDate || '2026-12-04';
  const trustedCA = data?.trustedCA || 'NUTECH-ROOT-CA-2026';

  const runCertAudit = (cert) => {
    const caValid = cert.issuerCA === trustedCA;
    const dateValid = cert.validFrom <= incidentDate && incidentDate <= cert.validTo;
    const digestValid = cert.payloadSha256 === cert.signedDigestSha256;

    setVerifiedMap((prev) => ({
      ...prev,
      [cert.patchId]: {
        caValid,
        dateValid,
        digestValid,
        allValid: caValid && dateValid && digestValid,
      },
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onVerify({ patchId: selectedPatch, authCode: authCode.trim() });
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="soc-card rounded-lg p-5 space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-mono font-semibold px-2 py-0.5 rounded bg-emerald-950/80 text-emerald-300 border border-emerald-800/70">
              STAGE 06
            </span>
            <span className="text-xs font-mono text-slate-400">
              PKI, X.509 Certificates &amp; Digital Signatures
            </span>
          </div>
          {isCompleted && (
            <span className="inline-flex items-center gap-1 text-xs font-mono text-emerald-400 bg-emerald-950/60 border border-emerald-800/70 px-2 py-0.5 rounded">
              <CheckCircle2 className="w-3.5 h-3.5" /> Wiper Neutralized
            </span>
          )}
        </div>
        <h2 className="text-lg font-semibold text-white">X.509 Certificate &amp; Signed Patch Verifier</h2>
        <p className="text-sm text-slate-400 leading-relaxed">
          Verify the 3 candidate emergency patches for{' '}
          <code className="text-sky-400">{data?.killSwitchEndpoint}</code> against the trusted root
          CA (<code className="text-emerald-400">{trustedCA}</code>), system date (
          <code className="text-amber-300">{incidentDate}</code>), and RSA-2048 SHA-256 signature
          digests. Deploy the single valid patch to abort the wiper.
        </p>
      </div>

      {/* 3 X.509 Certificate Inspector Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {certs.map((cert) => {
          const audit = verifiedMap[cert.patchId];
          const isSelected = selectedPatch === cert.patchId;

          return (
            <div
              key={cert.patchId}
              onClick={() => !isCompleted && setSelectedPatch(cert.patchId)}
              className={`rounded-lg p-4 flex flex-col justify-between gap-4 border transition cursor-pointer ${
                isSelected
                  ? 'bg-[#161c28] border-blue-500'
                  : 'soc-card hover:border-slate-600'
              }`}
            >
              <div className="space-y-3">
                <div className="flex items-start justify-between gap-2 border-b border-[#232936] pb-2.5">
                  <div>
                    <div className="font-mono text-sm font-bold text-white">{cert.patchId}</div>
                    <div className="font-mono text-[11px] text-slate-400">{cert.fileName}</div>
                  </div>
                  <input
                    type="radio"
                    name="selectedPatch"
                    checked={isSelected}
                    onChange={() => setSelectedPatch(cert.patchId)}
                    className="w-4 h-4 accent-blue-500 mt-0.5"
                  />
                </div>

                {/* Tabular X.509 Fields */}
                <dl className="space-y-1.5 text-[11px] font-mono bg-[#0b0d11] border border-[#232936] rounded-md p-3">
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Subject CN</dt>
                    <dd className="text-slate-200 text-right">{cert.subjectCN}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Issuer CA</dt>
                    <dd
                      className={`text-right font-medium ${
                        audit
                          ? audit.caValid
                            ? 'text-emerald-400'
                            : 'text-red-400'
                          : 'text-slate-200'
                      }`}
                    >
                      {cert.issuerCA}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Validity</dt>
                    <dd
                      className={`text-right ${
                        audit
                          ? audit.dateValid
                            ? 'text-emerald-400'
                            : 'text-red-400'
                          : 'text-slate-300'
                      }`}
                    >
                      {cert.validFrom} → {cert.validTo}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-slate-500">Algorithm</dt>
                    <dd className="text-slate-400 text-right">{cert.signatureAlgorithm}</dd>
                  </div>
                  <div className="pt-1.5 border-t border-[#1c212b]">
                    <dt className="text-slate-500 mb-0.5">Payload SHA-256</dt>
                    <dd className="text-[10px] text-slate-300 break-all">{cert.payloadSha256}</dd>
                  </div>
                  <div>
                    <dt className="text-slate-500 mb-0.5">Signed RSA Digest</dt>
                    <dd
                      className={`text-[10px] break-all ${
                        audit
                          ? audit.digestValid
                            ? 'text-emerald-400'
                            : 'text-red-400'
                          : 'text-slate-300'
                      }`}
                    >
                      {cert.signedDigestSha256}
                    </dd>
                  </div>
                </dl>

                <p className="text-[11px] text-slate-500">{cert.notes}</p>
              </div>

              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    runCertAudit(cert);
                  }}
                  className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-md bg-[#161a23] hover:bg-[#1e2432] border border-[#2b3342] text-xs font-mono text-slate-200 transition cursor-pointer"
                >
                  <SearchCheck className="w-3.5 h-3.5 text-sky-400" />
                  Run X.509 &amp; RSA Verification
                </button>

                {audit && (
                  <div
                    className={`rounded-md p-2.5 text-[11px] font-mono space-y-1 border ${
                      audit.allValid
                        ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                        : 'bg-red-950/50 border-red-800 text-red-300'
                    }`}
                  >
                    <div className="font-bold flex items-center gap-1.5">
                      {audit.allValid ? (
                        <>
                          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> CERTIFICATE VALID
                        </>
                      ) : (
                        <>
                          <ShieldX className="w-3.5 h-3.5 text-red-400" /> VERIFICATION FAILED
                        </>
                      )}
                    </div>
                    <div className={audit.caValid ? 'text-emerald-400' : 'text-red-400'}>
                      • CA Trust: {audit.caValid ? 'PASS' : 'FAIL (Untrusted Issuer)'}
                    </div>
                    <div className={audit.dateValid ? 'text-emerald-400' : 'text-red-400'}>
                      • Validity Window: {audit.dateValid ? 'PASS' : 'FAIL (Expired)'}
                    </div>
                    <div className={audit.digestValid ? 'text-emerald-400' : 'text-red-400'}>
                      • RSA SHA-256: {audit.digestValid ? 'PASS' : 'FAIL (Digest Mismatch)'}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Execute Kill-Switch */}
      {!isCompleted && (
        <form onSubmit={handleSubmit} className="soc-card rounded-lg p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-semibold text-emerald-400 uppercase">
            <FileCheck2 className="w-4 h-4" /> Execute Emergency Wiper Kill-Switch
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Selected Signed Patch
              </label>
              <input
                type="text"
                readOnly
                value={selectedPatch || 'Select a verified patch card above...'}
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm text-slate-200"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-slate-400 mb-1.5">
                Kill-Switch Auth Code (from Stage 5)
              </label>
              <input
                type="text"
                required
                value={authCode}
                onChange={(e) => setAuthCode(e.target.value)}
                className="soc-input w-full px-3 py-2 rounded-md font-mono text-sm uppercase"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={submitting || !selectedPatch}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 text-white font-semibold text-sm transition cursor-pointer"
          >
            <Zap className="w-4 h-4" />
            {submitting ? 'Deploying Patch...' : 'Deploy Verified Patch & Abort Wiper'}
          </button>
        </form>
      )}
    </div>
  );
}
