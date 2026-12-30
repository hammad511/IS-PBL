import React, { useEffect, useRef, useState } from 'react';
import {
  Lightbulb,
  CheckCircle2,
  AlertTriangle,
  X,
  Box,
  Compass,
  Terminal as TerminalIcon,
  ArrowRight,
  Crosshair,
} from 'lucide-react';
import { api } from './utils/api.js';
import { sfx, setSoundMuted, isSoundMuted } from './utils/sound.js';
import MissionBriefing from './components/MissionBriefing.jsx';
import TopBar from './components/TopBar.jsx';
import EvidenceLocker from './components/EvidenceLocker.jsx';
import VictoryScreen from './components/VictoryScreen.jsx';
import AdminDashboard from './components/AdminDashboard.jsx';
import SocRoom3D, { STATIONS_3D } from './components/SocRoom3D.jsx';
import Stage1Network from './components/stages/Stage1Network.jsx';
import Stage2Rbac from './components/stages/Stage2Rbac.jsx';
import Stage3Sqli from './components/stages/Stage3Sqli.jsx';
import Stage4Terminal from './components/stages/Stage4Terminal.jsx';
import Stage5Crypto from './components/stages/Stage5Crypto.jsx';

const STORAGE_KEY = 'soc_escape_session_id';
const HUD_SIZE_KEY = 'soc_escape_hud_size';
const DEFAULT_HUD_WIDTH = 555;
const MIN_HUD_WIDTH = 340;
const MIN_HUD_HEIGHT = 280;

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
  const [remainingSeconds, setRemainingSeconds] = useState(2700);
  const [activeStage, setActiveStage] = useState(1);
  const [focusedStage, setFocusedStage] = useState(null);
  const [terminalOpen, setTerminalOpen] = useState(false);
  const [externalPick, setExternalPick] = useState(null);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [hintLoading, setHintLoading] = useState(false);
  const [banner, setBanner] = useState(null);
  const [bootError, setBootError] = useState('');
  const [muted, setMuted] = useState(isSoundMuted());
  const [lockerOpen, setLockerOpen] = useState(false);
  const [tour3D, setTour3D] = useState(false);
  const viewportRef = useRef(null);
  const [hudSize, setHudSize] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem(HUD_SIZE_KEY) || 'null');
      if (saved && typeof saved.width === 'number') {
        return {
          width: Math.max(MIN_HUD_WIDTH, saved.width),
          height: typeof saved.height === 'number' ? Math.max(MIN_HUD_HEIGHT, saved.height) : null,
        };
      }
    } catch {}
    return { width: DEFAULT_HUD_WIDTH, height: null };
  });
  const [resizingEdge, setResizingEdge] = useState(null);

  const startHudResize = (edge) => (e) => {
    e.preventDefault();
    e.stopPropagation();
    const container = viewportRef.current;
    if (!container) return;
    const rect = container.getBoundingClientRect();
    const maxW = Math.max(MIN_HUD_WIDTH, rect.width - 24);
    const maxH = Math.max(MIN_HUD_HEIGHT, rect.height - 24);
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = Math.min(hudSize.width, maxW);
    const startHeight = hudSize.height != null ? Math.min(hudSize.height, maxH) : maxH;

    const cursorMap = {
      left: 'ew-resize',
      bottom: 'ns-resize',
      'bottom-left': 'nesw-resize',
    };
    setResizingEdge(edge);
    document.body.style.userSelect = 'none';
    document.body.style.cursor = cursorMap[edge] || 'default';

    let latest = { width: startWidth, height: hudSize.height };

    const onMove = (ev) => {
      const next = { ...latest };
      if (edge === 'left' || edge === 'bottom-left') {
        const dx = startX - ev.clientX;
        next.width = Math.round(Math.min(maxW, Math.max(MIN_HUD_WIDTH, startWidth + dx)));
      }
      if (edge === 'bottom' || edge === 'bottom-left') {
        const dy = ev.clientY - startY;
        const clampedH = Math.round(Math.min(maxH, Math.max(MIN_HUD_HEIGHT, startHeight + dy)));
        next.height = clampedH >= maxH - 6 ? null : clampedH;
      }
      latest = next;
      setHudSize(next);
    };

    const onUp = () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      document.body.style.userSelect = '';
      document.body.style.cursor = '';
      setResizingEdge(null);
      try {
        localStorage.setItem(HUD_SIZE_KEY, JSON.stringify(latest));
      } catch {}
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
  };

  const resetHudSize = () => {
    const next = { width: DEFAULT_HUD_WIDTH, height: null };
    setHudSize(next);
    try {
      localStorage.removeItem(HUD_SIZE_KEY);
    } catch {}
  };

  useEffect(() => {
    const savedId = localStorage.getItem(STORAGE_KEY);
    if (!savedId) return;
    api
      .getStatus(savedId)
      .then((data) => {
        setSession(data);
        setRemainingSeconds(data.remainingSeconds);
        setActiveStage(data.currentStage);
        setFocusedStage(data.currentStage);
      })
      .catch(() => {
        localStorage.removeItem(STORAGE_KEY);
      });
  }, []);

  // Press Escape to collapse right-side Station HUD and walk freely around the 3D Hacker Vault
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape' && terminalOpen) {
        setTerminalOpen(false);
        setFocusedStage(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [terminalOpen]);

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
      setFocusedStage(null);
      setTerminalOpen(false);
      setExternalPick(null);
      setBanner({
        type: 'success',
        text: 'Welcome to the 3D Hacker Vault! Move your 3D Analyst with WASD/Arrows or click any glowing 3D station/object to walk there and hack.',
      });
      sfx.unlock();
    } catch (err) {
      setBootError(err.message || 'Unable to connect to SOC backend API.');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenStation = (stageNum) => {
    if (!session) return;
    if (stageNum > session.currentStage) {
      sfx.error();
      setBanner({
        type: 'error',
        text: `Station 0${stageNum} is LOCKED. Complete Event 0${session.currentStage} first to energize its green Matrix conduit.`,
      });
      return;
    }
    setActiveStage(stageNum);
    setFocusedStage(stageNum);
    setTerminalOpen(true);
    sfx.unlock();
  };

  const handleDirect3DAction = (hit) => {
    if (!session || !hit) return;
    const stageNum = hit.stationId;
    if (stageNum > session.currentStage) {
      sfx.error();
      setBanner({
        type: 'error',
        text: `3D Object locked — complete Event 0${session.currentStage} first before accessing Station 0${stageNum}.`,
      });
      return;
    }
    setActiveStage(stageNum);
    setFocusedStage(stageNum);
    setTerminalOpen(true);
    setExternalPick({
      action: hit.action,
      value: hit.value,
      ts: Date.now(),
    });
    setBanner({
      type: 'success',
      text: `3D Target Acquired: ${hit.title || hit.value} — synced directly into Station 0${stageNum} HUD!`,
    });
    sfx.unlock();
  };

  const handleBackToRoom = () => {
    setTerminalOpen(false);
    setFocusedStage(null);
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
        setTerminalOpen(false);
        setFocusedStage(null);
      } else {
        sfx.unlock();
        const nextStage = res.session.currentStage;
        setActiveStage(nextStage);
        // Collapse HUD briefly so player watches their 3D Hero walk along the green conduit to the next 3D station & NPCs!
        setTerminalOpen(false);
        setFocusedStage(nextStage);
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
    setFocusedStage(null);
    setTerminalOpen(false);
    setExternalPick(null);
    setLockerOpen(false);
    setTour3D(false);
  };

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    setSoundMuted(next);
  };

  const phase = !session
    ? 'briefing'
    : session.status === 'VICTORY' || session.status === 'EXPIRED'
      ? 'victory'
      : 'playing';

  const currentHints = session?.unlockedHints?.[activeStage] || [];
  const isStageCompleted = session?.completedStages?.includes(activeStage) || false;
  const currentStationMeta = STATIONS_3D.find((s) => s.id === (session?.currentStage || 1)) || STATIONS_3D[0];
  const activeStationMeta = STATIONS_3D.find((s) => s.id === activeStage) || STATIONS_3D[0];

  return (
    <div className="h-screen flex flex-col bg-[#030504] overflow-hidden">
      {phase === 'playing' && (
        <TopBar
          session={session}
          remainingSeconds={remainingSeconds}
          activeStage={activeStage}
          terminalOpen={terminalOpen}
          onToggleView={() => {
            if (terminalOpen) {
              handleBackToRoom();
            } else {
              handleOpenStation(activeStage <= session.currentStage ? activeStage : session.currentStage);
            }
          }}
          onSelectStage={handleOpenStation}
          onRequestHint={handleRequestHint}
          hintLoading={hintLoading}
          muted={muted}
          onToggleMute={handleToggleMute}
          lockerOpen={lockerOpen}
          onToggleLocker={() => setLockerOpen((v) => !v)}
          onRestart={handleRestart}
        />
      )}

      <div className="flex-1 flex min-h-0 relative overflow-hidden">
        {/* ONE Persistent Full-Time Live 3D Hacker Vault Viewport (Zero reload flicker!) */}
        <div ref={viewportRef} className="flex-1 relative min-w-0 h-full">
          <SocRoom3D
            ambientMode={phase === 'briefing' || (phase === 'victory' && !tour3D)}
            currentStage={session?.currentStage || 1}
            completedStages={session?.completedStages || []}
            remainingSeconds={remainingSeconds}
            status={session?.status || 'ACTIVE'}
            focusedStage={phase === 'playing' ? focusedStage : null}
            hudOpen={phase === 'playing' && terminalOpen}
            onSelectStation={handleOpenStation}
            onDirect3DAction={handleDirect3DAction}
          />

          {phase === 'briefing' && (
            <MissionBriefing onStart={handleStart} loading={loading} error={bootError} />
          )}

          {phase === 'victory' && (
            <VictoryScreen
              session={session}
              onRestart={handleRestart}
              tour3D={tour3D}
              onToggleTour3D={() => setTour3D((v) => !v)}
            />
          )}

          {/* Active Gameplay Floating HUD Elements */}
          {phase === 'playing' && banner && (
            <div
              className={`absolute top-3 z-20 transition-all ${
                terminalOpen
                  ? 'left-3 hidden lg:block w-[420px]'
                  : 'left-1/2 -translate-x-1/2 w-[min(92%,680px)]'
              }`}
              style={
                terminalOpen
                  ? { maxWidth: `max(200px, calc(100% - ${hudSize.width + 30}px))` }
                  : undefined
              }
            >
              <div
                role="status"
                className={`rounded-lg px-3.5 py-2.5 text-xs flex items-start justify-between gap-3 border backdrop-blur-md shadow-2xl ${
                  banner.type === 'success'
                    ? 'bg-[#031609]/92 border-[#00ff41]/55 text-[#d9ffe2]'
                    : banner.type === 'hint'
                      ? 'bg-[#1c1202]/92 border-[#ffaa00]/55 text-[#ffe7b3]'
                      : 'bg-[#21040b]/92 border-[#ff003c]/60 text-[#ffd6e0]'
                }`}
              >
                <div className="flex items-start gap-2.5">
                  {banner.type === 'success' ? (
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-[#00ff41]" />
                  ) : banner.type === 'hint' ? (
                    <Lightbulb className="w-4 h-4 shrink-0 mt-0.5 text-[#ffaa00]" />
                  ) : (
                    <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#ff003c]" />
                  )}
                  <span className="leading-relaxed font-mono text-[11px]">{banner.text}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBanner(null)}
                  className="text-current opacity-70 hover:opacity-100 p-0.5 cursor-pointer shrink-0"
                  aria-label="Dismiss notification"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {/* Bottom-Left 3D Controls Pill (Always visible in playing mode!) */}
          {phase === 'playing' && (
            <div className="absolute bottom-4 left-4 z-20 flex flex-wrap items-center gap-2 pointer-events-auto">
              <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg hacker-glass text-[11px] font-mono text-[#86d99a]">
                <Box className="w-3.5 h-3.5 text-[#00ff41] shrink-0" />
                <span className="text-[#00ff41] font-bold">WASD</span>
                <span>Walk</span>
                <span className="text-[#184a25]">·</span>
                <span className="text-[#00e5ff] font-bold">Drag</span>
                <span>Orbit</span>
                <span className="text-[#184a25]">·</span>
                <span className="text-[#ffaa00] font-bold">Click 3D Objects</span>
                <span>{terminalOpen ? 'Syncs HUD' : 'Walk & Hack'}</span>
              </div>

              <button
                type="button"
                onClick={() => {
                  setTerminalOpen(false);
                  setFocusedStage(null);
                }}
                className="btn-secondary inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-mono font-medium cursor-pointer shadow-lg"
                title="Reset camera and walk freely around the 3D Hacker Vault"
              >
                <Compass className="w-3.5 h-3.5 text-[#00ff41]" />
                <span>{terminalOpen ? 'Walk Free' : 'Room Overview'}</span>
              </button>
            </div>
          )}

          {/* Bottom-Right Active Objective Quick-Launch CTA when HUD is collapsed */}
          {phase === 'playing' && !terminalOpen && (
            <div className="absolute bottom-4 right-4 z-20">
              <button
                type="button"
                onClick={() => handleOpenStation(session.currentStage)}
                className="btn-primary inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-xs sm:text-sm font-mono font-bold shadow-2xl cursor-pointer"
              >
                <TerminalIcon className="w-4 h-4 shrink-0" />
                <span>
                  Open Station {currentStationMeta.code}: {currentStationMeta.name}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0" />
              </button>
            </div>
          )}

          {/* Non-Blocking Right-Side Translucent 3D Hacker Station HUD (Cursor-Resizable) */}
          {phase === 'playing' && terminalOpen && (
            <aside
              aria-label={`Station 0${activeStage} Hacker HUD`}
              style={{
                width: `min(${hudSize.width}px, calc(100% - 1.5rem))`,
                height:
                  hudSize.height != null
                    ? `min(${hudSize.height}px, calc(100% - 1.5rem))`
                    : 'calc(100% - 1.5rem)',
              }}
              className={`absolute top-3 right-3 z-30 rounded-xl hacker-glass flex flex-col overflow-hidden ${
                resizingEdge ? 'ring-1 ring-[#00ff41]/70' : ''
              }`}
            >
              {/* Left Edge Resize Handle (Width) */}
              <div
                role="separator"
                aria-orientation="vertical"
                aria-label="Resize HUD width"
                onPointerDown={startHudResize('left')}
                onDoubleClick={resetHudSize}
                title="Drag to resize width (double-click to reset)"
                className="group absolute top-2 bottom-4 left-0 w-2.5 z-40 cursor-ew-resize flex items-center justify-start pl-0.5 touch-none"
              >
                <div
                  className={`w-1 h-12 rounded-full transition-colors ${
                    resizingEdge === 'left' || resizingEdge === 'bottom-left'
                      ? 'bg-[#00ff41] shadow-[0_0_8px_#00ff41]'
                      : 'bg-[#00ff41]/25 group-hover:bg-[#00ff41]/80'
                  }`}
                />
              </div>

              {/* Bottom Edge Resize Handle (Height) */}
              <div
                role="separator"
                aria-orientation="horizontal"
                aria-label="Resize HUD height"
                onPointerDown={startHudResize('bottom')}
                onDoubleClick={resetHudSize}
                title="Drag to resize height (double-click to reset)"
                className="group absolute left-4 right-2 bottom-0 h-2.5 z-40 cursor-ns-resize flex items-end justify-center pb-0.5 touch-none"
              >
                <div
                  className={`h-1 w-12 rounded-full transition-colors ${
                    resizingEdge === 'bottom' || resizingEdge === 'bottom-left'
                      ? 'bg-[#00ff41] shadow-[0_0_8px_#00ff41]'
                      : 'bg-[#00ff41]/25 group-hover:bg-[#00ff41]/80'
                  }`}
                />
              </div>

              {/* Bottom-Left Corner Resize Handle (Width + Height) */}
              <div
                role="separator"
                aria-label="Resize HUD width and height"
                onPointerDown={startHudResize('bottom-left')}
                onDoubleClick={resetHudSize}
                title="Drag corner to resize width & height (double-click to reset)"
                className="group absolute left-0 bottom-0 w-4 h-4 z-50 cursor-nesw-resize flex items-end justify-start p-1 touch-none"
              >
                <div
                  className={`w-2 h-2 border-l-2 border-b-2 rounded-bl-[2px] transition-colors ${
                    resizingEdge === 'bottom-left'
                      ? 'border-[#00ff41]'
                      : 'border-[#00ff41]/40 group-hover:border-[#00ff41]'
                  }`}
                />
              </div>

              {/* Slim Hacker HUD Header */}
              <div className="px-4 py-2.5 border-b border-[#00ff41]/30 bg-[#020804]/90 flex items-center justify-between gap-2 shrink-0">
                <div className="flex items-center gap-2 min-w-0 font-mono text-[11px]">
                  <Crosshair className="w-3.5 h-3.5 text-[#00ff41] shrink-0" />
                  <span className="text-[#00ff41] font-bold truncate">
                    NODE {activeStationMeta.code} · {activeStationMeta.short.toUpperCase()}
                  </span>
                  <span className="hidden sm:inline text-[#4d8f5d] shrink-0">
                    ({activeStationMeta.npcName})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleBackToRoom}
                  className="btn-secondary inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono font-semibold cursor-pointer shrink-0"
                  title="Collapse HUD and walk freely around the 3D room (ESC)"
                >
                  <Box className="w-3 h-3 text-[#00ff41]" />
                  <span>Hide HUD</span>
                  <span className="text-[10px] text-[#4d8f5d]">(ESC)</span>
                </button>
              </div>

              {/* Scrollable Stage Body */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {/* Inline Banner for mobile / small viewports when left toast is hidden */}
                {banner && (
                  <div
                    role="status"
                    className={`lg:hidden rounded-md px-3 py-2 text-xs flex items-start justify-between gap-2 border font-mono ${
                      banner.type === 'success'
                        ? 'bg-[#00ff41]/12 border-[#00ff41]/45 text-[#d9ffe2]'
                        : banner.type === 'hint'
                          ? 'bg-[#ffaa00]/12 border-[#ffaa00]/45 text-[#ffe7b3]'
                          : 'bg-[#ff003c]/15 border-[#ff003c]/50 text-[#ffd6e0]'
                    }`}
                  >
                    <span className="leading-relaxed text-[11px]">{banner.text}</span>
                    <button
                      type="button"
                      onClick={() => setBanner(null)}
                      className="text-current opacity-70 hover:opacity-100 p-0.5 cursor-pointer shrink-0"
                      aria-label="Dismiss notification"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}

                {currentHints.length > 0 && (
                  <div className="rounded-md bg-[#ffaa00]/10 border border-[#ffaa00]/40 px-3.5 py-2.5 space-y-1.5">
                    <div className="text-[11px] font-mono font-bold text-[#ffaa00] uppercase tracking-wider flex items-center gap-1.5">
                      <Lightbulb className="w-3.5 h-3.5" />
                      Event 0{activeStage} Analyst Hints
                    </div>
                    <div className="space-y-1">
                      {currentHints.map((h, i) => (
                        <div key={i} className="text-xs text-[#ffe7b3] leading-relaxed">
                          <span className="font-mono text-[#ffaa00] font-bold mr-1.5">#{i + 1}</span>
                          {h}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {activeStage === 1 && (
                  <Stage1Network
                    data={session.artifacts?.stage1}
                    isCompleted={isStageCompleted}
                    onVerify={(ans) => handleVerifyStage(1, ans)}
                    submitting={submitting}
                    externalPick={externalPick}
                  />
                )}
                {activeStage === 2 && (
                  <Stage2Rbac
                    data={session.artifacts?.stage2}
                    isCompleted={isStageCompleted}
                    onVerify={(ans) => handleVerifyStage(2, ans)}
                    submitting={submitting}
                    externalPick={externalPick}
                  />
                )}
                {activeStage === 3 && (
                  <Stage3Sqli
                    sessionId={session.sessionId}
                    data={session.artifacts?.stage3}
                    isCompleted={isStageCompleted}
                    onVerify={(ans) => handleVerifyStage(3, ans)}
                    submitting={submitting}
                    externalPick={externalPick}
                  />
                )}
                {activeStage === 4 && (
                  <Stage4Terminal
                    sessionId={session.sessionId}
                    data={session.artifacts?.stage4}
                    isCompleted={isStageCompleted}
                    onVerify={(ans) => handleVerifyStage(4, ans)}
                    submitting={submitting}
                    externalPick={externalPick}
                  />
                )}
                {activeStage === 5 && (
                  <Stage5Crypto
                    data={session.artifacts?.stage5}
                    isCompleted={isStageCompleted}
                    onVerify={(ans) => handleVerifyStage(5, ans)}
                    submitting={submitting}
                    externalPick={externalPick}
                  />
                )}
              </div>
            </aside>
          )}
        </div>

        {phase === 'playing' && (
          <EvidenceLocker
            evidence={session.evidence}
            open={lockerOpen}
            onClose={() => setLockerOpen(false)}
          />
        )}
      </div>
    </div>
  );
}
