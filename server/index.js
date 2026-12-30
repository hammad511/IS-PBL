import express from 'express';
import cors from 'cors';
import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import {
  INCIDENT_META,
  LEARNING_SUMMARY,
  STAGE1_LOGS,
  STAGE2_RBAC,
  STAGE3_C2_PAYLOAD,
  STAGE5_KEY,
  STAGE5_CERTIFICATES,
  STAGE_HINTS,
} from './artifacts.js';
import { executeSandboxedQuery, getSandboxDb } from './sqliteSandbox.js';
import { runTerminalCommand } from './terminalEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize SQLite sandbox eagerly so first query is instant
getSandboxDb();

const SESSION_COOKIE = 'soc_session';
const SESSION_SECRET = crypto
  .createHash('sha256')
  .update(process.env.SESSION_SECRET || process.env.VERCEL_PROJECT_ID || 'operation-blackout-nutech-cs290-soc-2026')
  .digest();

const STAGE_EVIDENCE = {
  0: [
    {
      stage: 0,
      label: 'Incident Target',
      value: '10.42.0.10 (registrar-core)',
      detail: 'Breach detected at 02:14 AM — Wiper armed on 45m timer',
    },
  ],
  1: [
    { stage: 1, label: 'Attacker Pivot IP', value: '10.42.8.19', detail: 'Internal lab host performing SYN scan, SSH brute-force & data exfil' },
    { stage: 1, label: 'CIA Pillar Breached', value: 'Confidentiality', detail: 'Unauthorized exfiltration of fall2026_exam_records.tar.gz' },
  ],
  2: [
    { stage: 2, label: 'Compromised Account', value: 'm.hamza_lab', detail: 'Escalated LAB_ASSISTANT -> SUPER_ADMIN at 02:15:08 (Ticket: NONE)' },
  ],
  3: [
    { stage: 3, label: 'Encrypted C2 Payload', value: STAGE3_C2_PAYLOAD, detail: 'Extracted via UNION SELECT from hidden exfil_notes table' },
    { stage: 3, label: 'File System Lead', value: '/var/registrar/bin/', detail: 'Check binary SHA-256 hashes against known_good.sha256' },
  ],
  4: [
    { stage: 4, label: 'Tampered Binary', value: 'svc_registrar.bin', detail: 'SHA-256 mismatch against known_good.sha256' },
    { stage: 4, label: 'Malware Type', value: 'Ransomware', detail: 'AES-256 encryption + 4.5 BTC ransom note + SMB/445 spread' },
    { stage: 4, label: 'C2 Decryption Key', value: STAGE5_KEY, detail: 'Use with Vigenère Decrypt after From Base64 in Stage 5' },
  ],
  5: [
    { stage: 5, label: 'Kill-Switch Endpoint', value: '/api/v1/emergency/abort-wiper', detail: 'Decrypted from C2 message via Base64 + Vigenère (key: BLACKOUT)' },
    { stage: 5, label: 'Kill-Switch Auth Code', value: 'NUTECH-ABORT-9472', detail: 'Verified authorization token for wiper abort' },
    { stage: 5, label: 'Verified Patch', value: 'PATCH-GAMMA (nutech_killswitch_v2.6.pkg)', detail: 'Valid NUTECH-ROOT-CA-2026 X.509 signature & SHA-256 digest match' },
  ],
};

// In-memory session store (persists for the lifetime of a warm server process)
const sessions = new Map();

function encodeSessionToken(session) {
  const compact = {
    i: session.id,
    t: session.teamName,
    s: session.status,
    sa: session.startedAt,
    ea: session.endedAt,
    fr: session.finalRemainingSeconds,
    ps: session.penaltySeconds,
    cs: session.currentStage,
    cp: session.completedStages,
    fa: session.failedAttempts,
    hc: [1, 2, 3, 4, 5].map((st) => (session.unlockedHints?.[st] || []).length),
    sq: session.sqliQueriesCount || 0,
  };
  const payload = Buffer.from(JSON.stringify(compact), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  return `${payload}.${sig}`;
}

function decodeSessionToken(token) {
  if (!token || typeof token !== 'string') return null;
  const dotIdx = token.indexOf('.');
  if (dotIdx <= 0) return null;
  const payload = token.slice(0, dotIdx);
  const sig = token.slice(dotIdx + 1);
  const expectedSig = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('base64url');
  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }
  try {
    const c = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!c?.i || !Array.isArray(c.cp)) return null;
    const unlockedHints = { 1: [], 2: [], 3: [], 4: [], 5: [] };
    let hintsUsedCount = 0;
    for (let st = 1; st <= 5; st++) {
      const count = Number(c.hc?.[st - 1] || 0);
      unlockedHints[st] = (STAGE_HINTS[st] || []).slice(0, count);
      hintsUsedCount += unlockedHints[st].length;
    }
    const evidence = [...STAGE_EVIDENCE[0]];
    for (const st of c.cp) {
      if (STAGE_EVIDENCE[st]) evidence.push(...STAGE_EVIDENCE[st]);
    }
    return {
      id: c.i,
      teamName: c.t,
      status: c.s,
      startedAt: c.sa,
      endedAt: c.ea ?? null,
      finalRemainingSeconds: c.fr ?? null,
      penaltySeconds: c.ps || 0,
      currentStage: c.cs || 1,
      completedStages: c.cp,
      failedAttempts: c.fa || 0,
      hintsUsedCount,
      unlockedHints,
      evidence,
      events: [],
      sqliQueriesCount: c.sq || 0,
    };
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader) {
  const out = {};
  if (!cookieHeader) return out;
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      const key = part.slice(0, idx).trim();
      const val = part.slice(idx + 1).trim();
      out[key] = decodeURIComponent(val);
    }
  }
  return out;
}

function persistSessionCookie(req, res, session) {
  const isHttps = req.secure || req.headers['x-forwarded-proto'] === 'https';
  const parts = [
    `${SESSION_COOKIE}=${encodeURIComponent(encodeSessionToken(session))}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=86400',
  ];
  if (isHttps) parts.push('Secure');
  res.setHeader('Set-Cookie', parts.join('; '));
}

function resolveSession(req, sessionId) {
  if (!sessionId) return null;
  const mem = sessions.get(sessionId);
  const cookies = parseCookies(req.headers.cookie);
  const fromCookie = decodeSessionToken(cookies[SESSION_COOKIE]);

  if (fromCookie && fromCookie.id === sessionId) {
    if (!mem) {
      sessions.set(sessionId, fromCookie);
      return fromCookie;
    }
    // Prefer whichever copy has advanced further across serverless instances
    const cookieProgress =
      fromCookie.completedStages.length * 100 + fromCookie.hintsUsedCount + fromCookie.failedAttempts;
    const memProgress =
      mem.completedStages.length * 100 + mem.hintsUsedCount + mem.failedAttempts;
    if (cookieProgress > memProgress || (fromCookie.status !== 'ACTIVE' && mem.status === 'ACTIVE')) {
      fromCookie.events = mem.events;
      sessions.set(sessionId, fromCookie);
      return fromCookie;
    }
  }
  return mem || null;
}

function computeRemainingSeconds(session) {
  if (session.status === 'VICTORY') {
    return session.finalRemainingSeconds ?? 0;
  }
  const elapsed = Math.floor((Date.now() - session.startedAt) / 1000);
  const remaining = Math.max(
    0,
    INCIDENT_META.durationSeconds - elapsed - session.penaltySeconds
  );
  if (remaining === 0 && session.status === 'ACTIVE') {
    session.status = 'EXPIRED';
    session.endedAt = Date.now();
    session.finalRemainingSeconds = 0;
    addEvent(session, 'CRITICAL', 'Wiper countdown reached 00:00 — System wiped.');
  }
  return remaining;
}

function computeScore(session) {
  const remaining = computeRemainingSeconds(session);
  const stagePoints = session.completedStages.length * 150; // up to 750 across 5 stages
  const timeBonus = session.status === 'VICTORY' ? Math.round((remaining / INCIDENT_META.durationSeconds) * 250) : 0;
  const hintPenalty = session.hintsUsedCount * 35;
  const failPenalty = session.failedAttempts * 15;
  return Math.max(0, Math.min(1000, stagePoints + timeBonus - hintPenalty - failPenalty));
}

function addEvent(session, level, message) {
  session.events.unshift({
    id: crypto.randomUUID(),
    time: new Date().toLocaleTimeString('en-US', { hour12: false }),
    level,
    message,
  });
  if (session.events.length > 60) {
    session.events.length = 60;
  }
}

function getUnlockedArtifacts(session) {
  const artifacts = {};
  if (session.currentStage >= 1) {
    artifacts.stage1 = {
      logs: STAGE1_LOGS,
      targetHost: '10.42.0.10 (registrar-core.nutech.internal)',
    };
  }
  if (session.currentStage >= 2) {
    artifacts.stage2 = {
      accounts: STAGE2_RBAC.accounts,
      auditLogs: STAGE2_RBAC.auditLogs,
    };
  }
  if (session.currentStage >= 3) {
    artifacts.stage3 = {
      portalName: 'Registrar Legacy Student & Staff Lookup v1.4',
      vulnerableSnippet:
        "const sql = `SELECT id, username, role, department, notes FROM registrar_records WHERE username = '${req.body.query}'`;",
      targetAccount: 'm.hamza_lab',
    };
  }
  if (session.currentStage >= 4) {
    artifacts.stage4 = {
      workingDir: '/var/registrar/bin',
      host: 'nutech-registrar',
    };
  }
  if (session.currentStage >= 5) {
    artifacts.stage5 = {
      ciphertext: STAGE3_C2_PAYLOAD,
      recoveredKey: STAGE5_KEY,
      incidentDate: INCIDENT_META.incidentDate,
      killSwitchEndpoint: '/api/v1/emergency/abort-wiper',
      expectedCN: 'patch.nutech.edu.pk',
      trustedCA: 'NUTECH-ROOT-CA-2026',
      certificates: STAGE5_CERTIFICATES,
    };
  }
  return artifacts;
}

function serializeSession(session) {
  const remainingSeconds = computeRemainingSeconds(session);
  const elapsedSeconds =
    session.status === 'ACTIVE'
      ? Math.floor((Date.now() - session.startedAt) / 1000)
      : Math.floor(((session.endedAt || Date.now()) - session.startedAt) / 1000);

  return {
    sessionId: session.id,
    teamName: session.teamName,
    status: session.status,
    currentStage: session.currentStage,
    completedStages: session.completedStages,
    remainingSeconds,
    elapsedSeconds,
    penaltySeconds: session.penaltySeconds,
    hintsUsedCount: session.hintsUsedCount,
    unlockedHints: session.unlockedHints,
    failedAttempts: session.failedAttempts,
    evidence: session.evidence,
    score: computeScore(session),
    meta: INCIDENT_META,
    artifacts: getUnlockedArtifacts(session),
    learningSummary: session.status !== 'ACTIVE' ? LEARNING_SUMMARY : undefined,
  };
}

// ---------------------------------------------------------------------------
// API Routes
// ---------------------------------------------------------------------------

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, incident: INCIDENT_META.incidentId });
});

app.post('/api/session/start', (req, res) => {
  const rawTeam = typeof req.body?.teamName === 'string' ? req.body.teamName.trim() : '';
  const teamName = rawTeam.slice(0, 40) || `SOC-Unit-${Math.floor(100 + Math.random() * 900)}`;
  const id = crypto.randomBytes(6).toString('hex');

  const session = {
    id,
    teamName,
    status: 'ACTIVE',
    startedAt: Date.now(),
    endedAt: null,
    finalRemainingSeconds: null,
    penaltySeconds: 0,
    currentStage: 1,
    completedStages: [],
    failedAttempts: 0,
    hintsUsedCount: 0,
    unlockedHints: { 1: [], 2: [], 3: [], 4: [], 5: [] },
    evidence: [...STAGE_EVIDENCE[0]],
    events: [],
    sqliQueriesCount: 0,
  };

  addEvent(session, 'INFO', `Team "${teamName}" initiated Operation Blackout investigation.`);
  sessions.set(id, session);
  persistSessionCookie(req, res, session);
  res.json(serializeSession(session));
});

app.get('/api/session/:id/status', (req, res) => {
  const session = resolveSession(req, req.params.id);
  if (!session) {
    return res.status(404).json({ error: 'Session not found. Please start a new investigation.' });
  }
  res.json(serializeSession(session));
});

app.post('/api/stage/:stageId/hint', (req, res) => {
  const stageId = Number(req.params.stageId);
  const { sessionId } = req.body || {};
  const session = resolveSession(req, sessionId);

  if (!session) return res.status(404).json({ error: 'Session not found.' });
  if (session.status !== 'ACTIVE') {
    return res.status(400).json({ error: 'Session is no longer active.' });
  }
  if (stageId !== session.currentStage) {
    return res.status(403).json({ error: 'Hints can only be requested for your current stage.' });
  }

  const stageHints = STAGE_HINTS[stageId] || [];
  const alreadyUnlocked = session.unlockedHints[stageId] || [];
  if (alreadyUnlocked.length >= stageHints.length) {
    return res.status(400).json({ error: 'All hints for this stage are already unlocked.' });
  }

  const nextHint = stageHints[alreadyUnlocked.length];
  alreadyUnlocked.push(nextHint);
  session.unlockedHints[stageId] = alreadyUnlocked;
  session.hintsUsedCount += 1;
  session.penaltySeconds += INCIDENT_META.hintPenaltySeconds;

  addEvent(
    session,
    'WARN',
    `Stage ${stageId} Hint #${alreadyUnlocked.length} unlocked (-02:00 time penalty).`
  );

  persistSessionCookie(req, res, session);
  res.json({
    hint: nextHint,
    hintIndex: alreadyUnlocked.length,
    session: serializeSession(session),
  });
});

app.post('/api/stage/3/sqli', (req, res) => {
  const { sessionId, query } = req.body || {};
  const session = resolveSession(req, sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found.' });
  if (session.currentStage < 3) {
    return res.status(403).json({ error: 'Stage 3 is locked. Complete Stages 1 and 2 first.' });
  }

  const result = executeSandboxedQuery(query);
  session.sqliQueriesCount += 1;
  if (result.rows.length > 1 || (query || '').toLowerCase().includes('union')) {
    addEvent(session, 'INFO', `Stage 3 SQLi probe executed (${result.rows.length} rows returned).`);
  }
  persistSessionCookie(req, res, session);
  res.json(result);
});

app.post('/api/stage/4/terminal', (req, res) => {
  const { sessionId, command } = req.body || {};
  const session = resolveSession(req, sessionId);
  if (!session) return res.status(404).json({ error: 'Session not found.' });
  if (session.currentStage < 4) {
    return res.status(403).json({ error: 'Stage 4 is locked. Complete Stage 3 first.' });
  }

  const result = runTerminalCommand(command);
  res.json(result);
});

app.post('/api/stage/:stageId/verify', (req, res) => {
  const stageId = Number(req.params.stageId);
  const { sessionId, answer } = req.body || {};
  const session = resolveSession(req, sessionId);

  if (!session) return res.status(404).json({ error: 'Session not found.' });
  const remaining = computeRemainingSeconds(session);
  if (session.status !== 'ACTIVE' || remaining <= 0) {
    return res.status(400).json({ error: 'Countdown expired or session already ended.', session: serializeSession(session) });
  }
  if (stageId !== session.currentStage) {
    return res.status(403).json({ error: `You must solve Stage ${session.currentStage} first.` });
  }

  let passed = false;
  let feedback = 'Verification failed. Inspect the forensic evidence carefully.';
  let newEvidence = [];

  if (stageId === 1) {
    const ip = String(answer?.attackerIp || '').trim();
    const pillar = String(answer?.ciaPillar || '').trim().toLowerCase();
    if (ip === '10.42.8.19' && pillar === 'confidentiality') {
      passed = true;
      feedback = 'Attacker pivot IP (10.42.8.19) and Confidentiality breach confirmed! Admin Auth Portal unlocked.';
      newEvidence = STAGE_EVIDENCE[1];
    } else if (ip === '10.42.8.19') {
      feedback = 'Attacker IP is correct, but re-check which CIA Triad pillar was violated when confidential exam records were exfiltrated.';
    } else if (pillar === 'confidentiality') {
      feedback = 'CIA Pillar is correct, but check the internal 10.42.x.x source IP behind the SYN scan and SSH brute-force.';
    }
  } else if (stageId === 2) {
    const username = String(answer?.username || '').trim().toLowerCase();
    if (username === 'm.hamza_lab') {
      passed = true;
      feedback = 'Unauthorized SUPER_ADMIN escalation on m.hamza_lab confirmed! Database Query Console unlocked.';
      newEvidence = STAGE_EVIDENCE[2];
    } else {
      feedback = 'Incorrect account. Cross-reference IP 10.42.8.19 and Approval Ticket = NONE in the RBAC matrix.';
    }
  } else if (stageId === 3) {
    const c2Payload = String(answer?.c2Payload || '').trim();
    if (c2Payload === STAGE3_C2_PAYLOAD) {
      passed = true;
      feedback = 'Encrypted C2 drop extracted from exfil_notes! Server Linux SOC Terminal unlocked.';
      newEvidence = STAGE_EVIDENCE[3];
    } else {
      feedback = 'Invalid C2 payload. Use UNION SELECT on the hidden exfil_notes table and copy the exact C2_DROP_01 payload string.';
    }
  } else if (stageId === 4) {
    const tamperedFile = String(answer?.tamperedFile || '').trim().toLowerCase();
    const malwareType = String(answer?.malwareType || '').trim().toLowerCase();
    if (tamperedFile === 'svc_registrar.bin' && malwareType === 'ransomware') {
      passed = true;
      feedback = `Tampered binary (svc_registrar.bin) & Ransomware classification confirmed! Decryption Key "${STAGE5_KEY}" recovered for Stage 5.`;
      newEvidence = STAGE_EVIDENCE[4];
    } else if (tamperedFile === 'svc_registrar.bin') {
      feedback = 'Tampered binary is correct! Now inspect behavior_trace.log or strings svc_registrar.bin to classify the malware type.';
    } else {
      feedback = 'Hash mismatch not identified. Run `sha256sum *` and compare every digest against `cat known_good.sha256`.';
    }
  } else if (stageId === 5) {
    const patchId = String(answer?.patchId || '').trim().toUpperCase();
    const authCode = String(answer?.authCode || '').trim().toUpperCase();
    if (patchId === 'PATCH-GAMMA' && authCode === 'NUTECH-ABORT-9472') {
      passed = true;
      feedback = 'C2 command decrypted & valid X.509 signature verified! Emergency Kill-Switch executed — Wiper neutralized and Registrar Server restored!';
      newEvidence = STAGE_EVIDENCE[5];
    } else if (authCode !== 'NUTECH-ABORT-9472') {
      feedback = 'Incorrect Kill-Switch Auth Code. In Part A, apply From Base64 first, then Vigenère Decrypt using key BLACKOUT to recover AUTH_CODE.';
    } else if (patchId === 'PATCH-ALPHA') {
      feedback = 'REJECTED: PATCH-ALPHA certificate EXPIRED on 2025-11-30 (current incident date is 2026-12-04).';
    } else if (patchId === 'PATCH-BETA') {
      feedback = 'REJECTED: PATCH-BETA is issued by an untrusted Self-Signed CA and its SHA-256 payload digest does NOT match the signature!';
    } else {
      feedback = 'Auth Code is valid! Now audit the 3 X.509 certificates in Part B and select the single valid signed patch package.';
    }
  }

  if (!passed) {
    session.failedAttempts += 1;
    addEvent(session, 'WARN', `Stage ${stageId} verification failed (Total failed: ${session.failedAttempts}).`);
    persistSessionCookie(req, res, session);
    return res.status(400).json({
      success: false,
      feedback,
      session: serializeSession(session),
    });
  }

  session.completedStages.push(stageId);
  session.evidence.push(...newEvidence);

  if (stageId === 5) {
    session.finalRemainingSeconds = computeRemainingSeconds(session);
    session.status = 'VICTORY';
    session.endedAt = Date.now();
    addEvent(
      session,
      'SUCCESS',
      `MISSION COMPLETE! Team "${session.teamName}" neutralized the wiper with ${Math.floor(session.finalRemainingSeconds / 60)}m ${session.finalRemainingSeconds % 60}s remaining! Score: ${computeScore(session)}/1000`
    );
  } else {
    session.currentStage = stageId + 1;
    addEvent(session, 'SUCCESS', `Stage ${stageId} cleared! Unlocked Stage ${stageId + 1}.`);
  }

  persistSessionCookie(req, res, session);
  res.json({
    success: true,
    feedback,
    session: serializeSession(session),
  });
});

// ---------------------------------------------------------------------------
// Instructor / Live Spectator Dashboard API (/admin)
// ---------------------------------------------------------------------------
app.get('/api/admin/sessions', (_req, res) => {
  const list = Array.from(sessions.values())
    .map((s) => ({
      sessionId: s.id,
      teamName: s.teamName,
      status: s.status,
      currentStage: s.currentStage,
      completedStages: s.completedStages,
      remainingSeconds: computeRemainingSeconds(s),
      penaltySeconds: s.penaltySeconds,
      hintsUsedCount: s.hintsUsedCount,
      failedAttempts: s.failedAttempts,
      sqliQueriesCount: s.sqliQueriesCount,
      score: computeScore(s),
      startedAt: s.startedAt,
      events: s.events.slice(0, 15),
    }))
    .sort((a, b) => b.startedAt - a.startedAt);

  res.json({
    serverTime: new Date().toISOString(),
    incident: INCIDENT_META,
    sessions: list,
  });
});

app.post('/api/admin/reset', (_req, res) => {
  sessions.clear();
  res.json({ ok: true, message: 'All active and historical sessions cleared.' });
});

// Serve built frontend in production / single-command mode (when not running on Vercel)
if (!process.env.VERCEL) {
  const distDir = path.resolve(__dirname, '../client/dist');
  if (fs.existsSync(distDir)) {
    app.use(express.static(distDir));
    app.get('*', (req, res, next) => {
      if (req.path.startsWith('/api/')) return next();
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, () => {
    console.log(`[SOC-API] Operation Blackout server listening on http://localhost:${PORT}`);
  });
}

export default app;
