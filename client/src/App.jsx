import React, { useEffect, useState } from 'react';
import { Lightbulb, CheckCircle2, AlertTriangle } from 'lucide-react';
import { api } from './utils/api.js';
import { sfx, setSoundMuted, isSoundMuted } from './utils/sound.js';
import MissionBriefing from './components/MissionBriefing.jsx';
import TopBar from './components/TopBar.jsx';
import EvidenceLocker from './components/EvidenceLocker.jsx';
import VictoryScreen from './components/VictoryScreen.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import Stage1Network from './components/stages/Stage1Network.jsx';
import Stage2Rbac from './components/stages/Stage2Rbac.jsx';
import Stage3Sqli from './components/stages/Stage3Sqli.jsx';
import Stage4Terminal from './components/stages/Stage4Terminal.jsx';
import Stage5Crypto from './components/stages/Stage5Crypto.jsx';
import Stage6Pki from './components/stages/Stage6Pki.jsx';

const STORAGE_KEY = 'soc_escape_session_id';

export default function App() {
  const isAdminRoute =
    typeof window !== 'undefined' && window.location.pathname.startsWith('/admin');

  if (isAdminRoute) {
    return <AdminDashboard />;
  }

  return <PlayerWorkspace />;
}

function PlayerWorkspace() {
  const [session, setSession] = useState(null);
  const [remainingSeconds, setRemainingSeconds] = useState(1800);
  const [activeStage, setActiveStage] = useState(1);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bootError, setBootError] = useState('');
  const [muted, setMuted] = useState(isSoundMuted());
  const [lockerOpen, setLockerOpen] = useState(true);

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    if (!savedId) return;
    api
      .getStatus(savedId)
      .then((data) => {
        setSession(data);
        setRemainingSeconds(data.remainingSeconds);
        setActiveStage(data.currentStage);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      });
  }, []);

  useEffect(() => {
    if (!session || session.status !== 'ACTIVE') return;

    const tick = setInterval(() => {
      setRemainingSeconds((prev) => {
        const next = Math.max(0, prev - 1);
        if (next <= 300 && next > 0 && next % 10 === 0) {
          sfx.alertTick();
        }
        return next;
      });
    }, 1000);

    const sync = setInterval(() => {
      api
        .getStatus(session.sessionId)
        .then((fresh) => {
          setSession(fresh);
          setRemainingSeconds(fresh.remainingSeconds);
        })
        .catch(() => {});
    }, 5000);

    return () => {
      clearInterval(tick);
      clearInterval(sync);
    };
  }, [session?.sessionId, session?.status]);

  const handleStart = async (teamName) => {
    setLoading(true);
    setBootError('');
    try {
      const data = await api.startSession(teamName);
      localStorage.setItem(STORAGE_KEY, data.sessionId);
      setSession(data);
      setRemainingSeconds(data.remainingSeconds);
      setActiveStage(1);
      setBanner(null);
      sfx.unlock();
    } catch (err) {
      setBootError(err.message || 'Unable to connect to SOC backend API.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyStage = async (stageId, answer) => {
    if (!session) return;
    setSubmitting(true);
    setBanner(null);
    try {
      const res = await api.verifyStage(stageId, session.sessionId, answer);
      setSession(res.session);
      setRemainingSeconds(res.session.remainingSeconds);
      if (res.session.status === 'VICTORY') {
        sfx.victory();
      } else {
        sfx.unlock();
        setActiveStage(res.session.currentStage);
      }
      setBanner({ type: 'success', text: res.feedback });
    } catch (err) {
      sfx.error();
      if (err.data?.session) {
        setSession(err.data.session);
        setRemainingSeconds(err.data.session.remainingSeconds);
      }
      setBanner({ type: 'error', text: err.message });
    } finally {
      setSubmitting(false);
    }
  };

  const handleRequestHint = async (stageId) => {
    if (!session) return;
    setHintLoading(true);
    try {
      const res = await api.requestHint(stageId, session.sessionId);
      setSession(res.session);
      setRemainingSeconds(res.session.remainingSeconds);
      sfx.hint();
      setBanner({
        type: 'hint',
        text: `Hint #${res.hintIndex} unlocked (-02:00 penalty): ${res.hint}`,
      });
    } catch (err) {
      setBanner({ type: 'error', text: err.message });
    } finally {
      setHintLoading(false);
    }
  };

  const handleRestart = () => {
    localStorage.removeItem(STORAGE_KEY);
    setSession(null);
    setBanner(null);
    setActiveStage(1);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  if (!session) {
    return <MissionBriefing onStart={handleStart} loading={loading} error={bootError} />;
  }

  if (session.status === 'VICTORY' || session.status === 'EXPIRED') {
    return <VictoryScreen session={session} onRestart={handleRestart} />;
  }

  const currentHints = session.unlockedHints?.[activeStage] || [];
  const isStageCompleted = session.completedStages.includes(activeStage);

  return (
    <div className="min-h-screen flex flex-col">
      <TopBar
        session={session}
        remainingSeconds={remainingSeconds}
        activeStage={activeStage}
        onSelectStage={setActiveStage}
        onRequestHint={handleRequestHint}
        hintLoading={hintLoading}
        muted={muted}
        onToggleMute={handleToggleMute}
        lockerOpen={lockerOpen}
        onToggleLocker={() => setLockerOpen((v) => !v)}
      />

      <main className="flex-1 max-w-[1600px] w-full mx-auto px-4 py-5 flex flex-col lg:flex-row gap-5">
        <div className="flex-1 min-w-0 space-y-4">
          {banner && (
            <div
              className={`rounded-md px-3.5 py-2.5 text-xs font-mono flex items-start gap-2.5 border ${
                banner.type === 'success'
                  ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                  : banner.type === 'hint'
                    ? 'bg-amber-950/50 border-amber-800 text-amber-200'
                    : 'bg-red-950/50 border-red-800 text-red-300'
              }`}
            >
              {banner.type === 'success' ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
              ) : banner.type === 'hint' ? (
                <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
              ) : (
                <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
              )}
              <span className="leading-relaxed">{banner.text}</span>
            </div>
          )}

          {currentHints.length > 0 && (
            <div className="rounded-md bg-amber-950/30 border border-amber-900/70 p-3.5 space-y-1.5">
              <div className="text-[11px] font-mono font-semibold text-amber-400 uppercase flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5" /> Unlocked Hints (Stage 0{activeStage})
              </div>
              {currentHints.map((h, i) => (
                <div key={i} className="text-xs text-amber-100/90 leading-relaxed font-mono">
                  <span className="text-amber-400 font-semibold">#{i + 1}:</span> {h}
                </div>
              ))}
            </div>
          )}

          {activeStage === 1 && (
            <Stage1Network
              data={session.artifacts?.stage1}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(1, ans)}
              submitting={submitting}
            />
          )}
          {activeStage === 2 && (
            <Stage2Rbac
              data={session.artifacts?.stage2}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(2, ans)}
              submitting={submitting}
            />
          )}
          {activeStage === 3 && (
            <Stage3Sqli
              sessionId={session.sessionId}
              data={session.artifacts?.stage3}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(3, ans)}
              submitting={submitting}
            />
          )}
          {activeStage === 4 && (
            <Stage4Terminal
              sessionId={session.sessionId}
              data={session.artifacts?.stage4}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(4, ans)}
              submitting={submitting}
            />
          )}
          {activeStage === 5 && (
            <Stage5Crypto
              data={session.artifacts?.stage5}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(5, ans)}
              submitting={submitting}
            />
          )}
          {activeStage === 6 && (
            <Stage6Pki
              data={session.artifacts?.stage6}
              isCompleted={isStageCompleted}
              onVerify={(ans) => handleVerifyStage(6, ans)}
              submitting={submitting}
            />
          )}
        </div>

        <EvidenceLocker
          evidence={session.evidence}
          open={lockerOpen}
          onClose={() => setLockerOpen(false)}
        />
      </main>
    </div>
  );
}
