import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';

function makeStation(id, code, name, short, topic, owner, npcName, accentHex, accentInt, pos) {
  const [x, , z] = pos;
  // Face inward toward room center-south (0, 0, 1.8)
  const rotY = Math.atan2(-x, 1.8 - z);
  const nx = Math.sin(rotY);
  const nz = Math.cos(rotY);
  // Hero stands 2.35 units in front of the workstation facing it
  const standPos = [x + nx * 2.45, 0, z + nz * 2.45];
  // Over-the-shoulder 3D camera pulled back & shifted right so the ENTIRE 3D station, props, Hero & NPC sit cleanly in the open left 60% beside the right HUD!
  const sideX = Math.cos(rotY);
  const sideZ = -Math.sin(rotY);
  return {
    id,
    code,
    name,
    short,
    topic,
    owner,
    npcName,
    accentHex,
    accentInt,
    pos,
    rotY,
    standPos,
    camPos: [x + nx * 6.5 + sideX * 0.65, 3.05, z + nz * 6.5 + sideZ * 0.65],
    camTarget: [x + sideX * 1.95, 1.55, z + sideZ * 1.95],
  };
}

export const STATIONS_3D = [
  makeStation(1, '01', 'Network Intruder', 'SIEM Cyber Wall', 'Firewalls, IDS & CIA Triad', 'Hammad Ali Tariq', 'Ahmed · NetOps', '#00ff41', 0x00ff41, [-6.8, 0, 2.6]),
  makeStation(2, '02', 'Who Has Access?', 'IAM Suspect Bay', 'Authentication & RBAC', 'Fahad Abbas', '3 Staff / Suspects', '#00e5ff', 0x00e5ff, [-6.6, 0, -4.0]),
  makeStation(3, '03', 'Database Under Attack', 'SQLite Data Vault', 'Database Security & SQLi', 'Tanseer Hayat', 'Usman · DBA', '#ffaa00', 0xffaa00, [0, 0, -7.2]),
  makeStation(4, '04', 'File Integrity & Malware', 'Quarantine Lab', 'SHA-256 & Malware', 'Malik Abdullah Ali', 'Dr. Sara · Forensics', '#ff003c', 0xff003c, [6.6, 0, -4.0]),
  makeStation(5, '05', 'Crack the Code & PKI', 'Kill-Switch Altar', 'Crypto & X.509 PKI', 'Anza Tariq', 'Prof. Zahra · CISO', '#00ff41', 0x00ff41, [6.8, 0, 2.6]),
];

function formatClock(sec) {
  const s = Math.max(0, Math.floor(sec || 0));
  const m = String(Math.floor(s / 60)).padStart(2, '0');
  const r = String(s % 60).padStart(2, '0');
  return `${m}:${r}`;
}

// ---------------------------------------------------------------------------
// Articulated 3D Cyber-Person Factory (Hero Hacker + Stage NPCs + Suspects!)
// ---------------------------------------------------------------------------
function makeNameplateSprite(title, subtitle, accentHex = '#00ff41', bgHex = 'rgba(2, 10, 4, 0.9)') {
  const c = document.createElement('canvas');
  c.width = 420;
  c.height = 104;
  const ctx = c.getContext('2d');
  ctx.fillStyle = bgHex;
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(6, 6, 408, 92, 14);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 26px monospace';
  ctx.fillStyle = accentHex;
  ctx.fillText(title, 210, 44);
  ctx.font = '20px monospace';
  ctx.fillStyle = '#e2ffe8';
  ctx.fillText(subtitle, 210, 78);

  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }));
  sp.scale.set(1.85, 0.46, 1);
  return { sprite: sp, tex };
}

function createCyberPerson({
  coatColor = 0x0d1b12,
  accentColor = 0x00ff41,
  visorColor = 0x00ff41,
  hooded = false,
  isSuspect = false,
  labelTitle = '',
  labelSub = '',
  labelHex = '#00ff41',
  scale = 1,
}) {
  const root = new THREE.Group();
  root.scale.setScalar(scale);

  const coatMat = new THREE.MeshStandardMaterial({ color: coatColor, roughness: 0.55, metalness: 0.35 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: 0x090f0b, roughness: 0.7, metalness: 0.25 });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xd9a78b, roughness: 0.6 });
  const accentMat = new THREE.MeshStandardMaterial({
    color: accentColor,
    emissive: accentColor,
    emissiveIntensity: isSuspect ? 1.7 : 1.1,
  });
  const visorMat = new THREE.MeshStandardMaterial({
    color: visorColor,
    emissive: visorColor,
    emissiveIntensity: 1.9,
  });

  // Legs (pivoted at hip y = 0.82)
  const leftLegPivot = new THREE.Group();
  leftLegPivot.position.set(-0.14, 0.82, 0);
  const leftLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.2), pantsMat);
  leftLeg.position.y = -0.39;
  const leftBoot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.28), accentMat);
  leftBoot.position.set(0, -0.75, 0.04);
  leftLegPivot.add(leftLeg, leftBoot);

  const rightLegPivot = new THREE.Group();
  rightLegPivot.position.set(0.14, 0.82, 0);
  const rightLeg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.78, 0.2), pantsMat);
  rightLeg.position.y = -0.39;
  const rightBoot = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.14, 0.28), accentMat);
  rightBoot.position.set(0, -0.75, 0.04);
  rightLegPivot.add(rightLeg, rightBoot);
  root.add(leftLegPivot, rightLegPivot);

  // Torso
  const torso = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.68, 0.28), coatMat);
  torso.position.y = 1.18;
  root.add(torso);

  // Glowing chest cyber stripe / badge
  const stripe = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.07, 0.3), accentMat);
  stripe.position.set(0, 1.32, 0);
  root.add(stripe);

  // Cyber backpack for hero
  if (hooded && !isSuspect) {
    const pack = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.44, 0.14), pantsMat);
    pack.position.set(0, 1.22, -0.2);
    const packLed = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.03), accentMat);
    packLed.position.set(0, 1.34, -0.28);
    root.add(pack, packLed);
  }

  // Arms (pivoted at shoulder y = 1.46)
  const leftArmPivot = new THREE.Group();
  leftArmPivot.position.set(-0.35, 1.46, 0);
  const leftArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.16), coatMat);
  leftArm.position.y = -0.26;
  const leftCuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.17), accentMat);
  leftCuff.position.y = -0.52;
  leftArmPivot.add(leftArm, leftCuff);

  const rightArmPivot = new THREE.Group();
  rightArmPivot.position.set(0.35, 1.46, 0);
  const rightArm = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.62, 0.16), coatMat);
  rightArm.position.y = -0.26;
  const rightCuff = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.06, 0.17), accentMat);
  rightCuff.position.y = -0.52;
  rightArmPivot.add(rightArm, rightCuff);

  // Rogue suspect holds glowing stolen keycard!
  if (isSuspect) {
    const stolenCard = new THREE.Mesh(
      new THREE.BoxGeometry(0.14, 0.2, 0.03),
      new THREE.MeshBasicMaterial({ color: 0xff003c })
    );
    stolenCard.position.set(0, -0.58, 0.12);
    rightArmPivot.add(stolenCard);
  }
  root.add(leftArmPivot, rightArmPivot);

  // Head + Glowing Cyber Visor
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 1.72, 0);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.34, 0.32), skinMat);
  headGroup.add(head);

  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.08), visorMat);
  visor.position.set(0, 0.03, 0.15);
  headGroup.add(visor);

  if (hooded) {
    const hood = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.37), coatMat);
    hood.position.set(0, 0.03, -0.03);
    headGroup.add(hood);
  } else {
    const hair = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.12, 0.34), pantsMat);
    hair.position.set(0, 0.15, -0.01);
    headGroup.add(hair);
  }
  root.add(headGroup);

  // Ground halo ring under character
  const halo = new THREE.Mesh(
    new THREE.RingGeometry(0.38, 0.48, 24),
    new THREE.MeshBasicMaterial({ color: accentColor, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
  );
  halo.rotation.x = -Math.PI / 2;
  halo.position.y = 0.03;
  root.add(halo);

  if (labelTitle) {
    const { sprite } = makeNameplateSprite(
      labelTitle,
      labelSub,
      labelHex,
      isSuspect ? 'rgba(42, 4, 14, 0.92)' : 'rgba(2, 12, 5, 0.9)'
    );
    sprite.position.set(0, 2.32, 0);
    root.add(sprite);
  }

  root.userData.rig = { leftLegPivot, rightLegPivot, leftArmPivot, rightArmPivot, headGroup, halo };
  return root;
}

// ---------------------------------------------------------------------------
// Hacker Procedural Textures (Matrix Digital Rain Walls + Neon Grid Floor)
// ---------------------------------------------------------------------------
function makeHackerFloorTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#020603';
  ctx.fillRect(0, 0, 512, 512);

  ctx.strokeStyle = 'rgba(0, 255, 65, 0.24)';
  ctx.lineWidth = 2;
  for (let i = 0; i <= 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(0, 229, 255, 0.08)';
  ctx.lineWidth = 1;
  for (let i = 32; i < 512; i += 64) {
    ctx.beginPath();
    ctx.moveTo(i, 0);
    ctx.lineTo(i, 512);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(0, i);
    ctx.lineTo(512, i);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(0, 255, 65, 0.55)';
  for (let x = 0; x <= 512; x += 128) {
    for (let y = 0; y <= 512; y += 128) {
      ctx.fillRect(x - 3, y - 3, 6, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeMatrixWallTexture() {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#020703';
  ctx.fillRect(0, 0, 512, 512);

  // Hacker hex & binary digital rain columns
  const glyphs = '01ABCDEF#$%<>[]{}@*+=-010110';
  ctx.font = 'bold 16px monospace';
  for (let col = 0; col < 32; col++) {
    const x = col * 16 + 4;
    const len = 8 + ((col * 7) % 18);
    const startRow = (col * 5) % 24;
    for (let k = 0; k < len; k++) {
      const y = ((startRow + k) % 30) * 17 + 16;
      const alpha = k === len - 1 ? 0.95 : (k / len) * 0.42;
      ctx.fillStyle = k === len - 1 ? '#b8ffc8' : `rgba(0, 255, 65, ${alpha.toFixed(2)})`;
      ctx.fillText(glyphs[(col * 3 + k * 5) % glyphs.length], x, y);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(4, 1);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeServerRackTexture() {
  const c = document.createElement('canvas');
  c.width = 256;
  c.height = 512;
  const ctx = c.getContext('2d');
  ctx.fillStyle = '#030a05';
  ctx.fillRect(0, 0, 256, 512);
  for (let y = 12; y < 496; y += 28) {
    ctx.fillStyle = '#07140b';
    ctx.fillRect(14, y, 228, 20);
    ctx.strokeStyle = '#144420';
    ctx.lineWidth = 1;
    ctx.strokeRect(14, y, 228, 20);
    const cols = ['#00ff41', '#00e5ff', '#ffaa00', '#ff003c'];
    for (let lx = 172; lx < 232; lx += 14) {
      ctx.fillStyle = (y + lx) % 4 === 0 ? '#0b2212' : cols[(y + lx) % cols.length];
      ctx.fillRect(lx, y + 7, 6, 6);
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeStationScreenTexture(station, state) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 320;
  const ctx = c.getContext('2d');
  ctx.fillStyle = state === 'LOCKED' ? '#030804' : '#020b05';
  ctx.fillRect(0, 0, 512, 320);

  ctx.fillStyle = state === 'CLEARED' ? '#043814' : state === 'LOCKED' ? '#09150c' : '#071f0e';
  ctx.fillRect(0, 0, 512, 46);
  ctx.fillStyle = state === 'LOCKED' ? '#255231' : station.accentHex;
  ctx.fillRect(0, 44, 512, 3);

  ctx.font = 'bold 19px monospace';
  ctx.fillStyle = state === 'LOCKED' ? '#3f754d' : '#e2ffe8';
  ctx.fillText(`NODE ${station.code} // ${station.short.toUpperCase()}`, 16, 30);

  ctx.font = 'bold 15px monospace';
  ctx.fillStyle = state === 'CLEARED' ? '#00ff41' : state === 'ACTIVE' ? station.accentHex : '#4d6b55';
  ctx.fillText(state === 'CLEARED' ? '[PWNED ✓]' : state === 'ACTIVE' ? '[ONLINE]' : '[LOCKED]', 394, 30);

  const linesByStage = {
    1: ['> SIEM LOG FEED // 10.42.0.10', '1029 WARN IDS 10.42.8.19 SYN_SCAN', '1037 CRIT IDS 25 FAILED SSH AUTH', '1039 CRIT WAF /admin/auth PIVOT', '1042 CRIT DLP 482MB EXAM EXFIL', 'CLICK TO ISOLATE ATTACKER IP'],
    2: ['> IAM SUSPECT LINEUP // 10 USERS', 'a.rehman_sys   SYS_ADMIN   MFA:ON', 'k.tariq_sec    SUPER_ADMIN MFA:ON', 'm.hamza_lab    SUPER_ADMIN MFA:OFF!', 'TICKET: NONE | IP: 10.42.8.19', 'CLICK ROGUE 3D SUSPECT TO ARREST'],
    3: ['> SQLITE3 IN-MEMORY VAULT', "SELECT * FROM registrar_records", "WHERE username = '<INPUT>'", '[!] HIDDEN TABLE: exfil_notes', "RUN UNION SELECT OR CLICK", 'THE 3D EXFIL CRYSTAL!'],
    4: ['> /var/registrar/bin$ sha256sum *', 'authd.bin          [HASH MATCH]', 'grade_sync.bin     [HASH MATCH]', 'svc_registrar.bin  [MISMATCH!!]', 'EDR: AES-256 + 4.5 BTC RANSOMWARE', 'CLICK RED 3D BINARY TO ISOLATE'],
    5: ['> CRYPTO + X.509 KILL-SWITCH', 'BASE64 -> VIGENERE (KEY: BLACKOUT)', 'AUTH_CODE=NUTECH-ABORT-9472', 'PATCH-ALPHA: EXPIRED (2025)', 'PATCH-BETA : UNTRUSTED + FORGED', 'PATCH-GAMMA: VALID -> ABORT WIPER'],
  };

  if (state === 'LOCKED') {
    ctx.fillStyle = '#204a2b';
    ctx.font = 'bold 26px monospace';
    ctx.fillText('NODE LOCKED', 162, 155);
    ctx.font = '15px monospace';
    ctx.fillStyle = '#366b43';
    ctx.fillText(`Clear Event 0${station.id - 1} to unlock`, 145, 192);
  } else {
    ctx.font = 'bold 14px monospace';
    (linesByStage[station.id] || []).forEach((ln, idx) => {
      ctx.fillStyle =
        idx === 0
          ? station.accentHex
          : ln.includes('CRIT') || ln.includes('OFF!') || ln.includes('MISMATCH') || ln.includes('EXPIRED') || ln.includes('FORGED')
            ? '#ff4d79'
            : '#9effb3';
      ctx.fillText(ln, 16, 86 + idx * 35);
    });
  }
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function drawLabelCanvas(canvas, station, state) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  const borderCol = state === 'CLEARED' ? '#00ff41' : state === 'ACTIVE' ? station.accentHex : '#1b4726';
  const bgCol =
    state === 'CLEARED'
      ? 'rgba(2, 34, 12, 0.92)'
      : state === 'ACTIVE'
        ? 'rgba(3, 14, 7, 0.95)'
        : 'rgba(3, 9, 5, 0.82)';

  ctx.fillStyle = bgCol;
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.roundRect(10, 10, canvas.width - 20, canvas.height - 20, 16);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 23px monospace';
  ctx.fillStyle = borderCol;
  const tag =
    state === 'CLEARED'
      ? `EVENT ${station.code} · CLEARED ✓`
      : state === 'ACTIVE'
        ? `EVENT ${station.code} · ACTIVE — WALK OR CLICK`
        : `EVENT ${station.code} · LOCKED`;
  ctx.fillText(tag, canvas.width / 2, 48);

  ctx.font = 'bold 31px monospace';
  ctx.fillStyle = state === 'LOCKED' ? '#4a7a56' : '#e2ffe8';
  ctx.fillText(station.name, canvas.width / 2, 95);

  ctx.font = '20px monospace';
  ctx.fillStyle = '#86d99a';
  ctx.fillText(`${station.topic} · ${station.owner}`, canvas.width / 2, 132);
}

function drawCoreHudCanvas(canvas, remainingSeconds, status, completedCount) {
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const isVictory = status === 'VICTORY';
  const isRed = status === 'EXPIRED' || (status === 'ACTIVE' && remainingSeconds <= 300);
  const borderCol = isVictory ? '#00ff41' : isRed ? '#ff003c' : '#00e5ff';

  ctx.fillStyle = isVictory ? 'rgba(2, 30, 10, 0.94)' : isRed ? 'rgba(35, 3, 12, 0.95)' : 'rgba(2, 12, 6, 0.94)';
  ctx.strokeStyle = borderCol;
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.roundRect(12, 12, canvas.width - 24, canvas.height - 24, 18);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'center';
  ctx.font = 'bold 23px monospace';
  ctx.fillStyle = '#86d99a';
  ctx.fillText('REGISTRAR-CORE // 10.42.0.10', canvas.width / 2, 52);

  ctx.font = 'bold 64px monospace';
  ctx.fillStyle = isVictory ? '#00ff41' : isRed ? '#ff003c' : '#00ff41';
  ctx.fillText(isVictory ? 'SECURED' : formatClock(remainingSeconds), canvas.width / 2, 124);

  ctx.font = 'bold 22px monospace';
  ctx.fillStyle = isVictory ? '#7dff9e' : isRed ? '#ff6688' : '#00e5ff';
  ctx.fillText(
    isVictory
      ? 'WIPER ABORTED · ESCAPE DOOR OPEN'
      : status === 'EXPIRED'
        ? 'WIPER DETONATED · SYSTEM LOST'
        : `WIPER ARMED · ${completedCount}/5 NODES CLEARED`,
    canvas.width / 2,
    166
  );
}

function makeDoorSignTexture(isVictory) {
  const c = document.createElement('canvas');
  c.width = 512;
  c.height = 96;
  const ctx = c.getContext('2d');
  ctx.fillStyle = isVictory ? '#022e10' : '#2a040e';
  ctx.fillRect(0, 0, 512, 96);
  ctx.strokeStyle = isVictory ? '#00ff41' : '#ff003c';
  ctx.lineWidth = 6;
  ctx.strokeRect(4, 4, 504, 88);
  ctx.textAlign = 'center';
  ctx.font = 'bold 32px monospace';
  ctx.fillStyle = isVictory ? '#00ff41' : '#ff4d79';
  ctx.fillText(isVictory ? 'ACCESS GRANTED — EXIT OPEN' : 'VAULT SEALED — BREACH ACTIVE', 256, 60);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ---------------------------------------------------------------------------
// Full 3D Playable Hacker Escape Room (Playable Avatar + Stage NPCs + 3D Props!)
// ---------------------------------------------------------------------------
export default function SocRoom3D({
  currentStage = 1,
  completedStages = [],
  remainingSeconds = 2700,
  status = 'ACTIVE',
  focusedStage = null,
  ambientMode = false,
  hudOpen = false,
  onSelectStation,
  onDirect3DAction,
}) {
  const mountRef = useRef(null);
  const [hoverInfo, setHoverInfo] = useState(null);
  const [nearbyStation, setNearbyStation] = useState(null);
  const [webglError, setWebglError] = useState(false);

  const stateRef = useRef({
    currentStage,
    completedStages,
    remainingSeconds,
    status,
    focusedStage,
    ambientMode,
    hudOpen,
    onSelectStation,
    onDirect3DAction,
  });
  stateRef.current = {
    currentStage,
    completedStages,
    remainingSeconds,
    status,
    focusedStage,
    ambientMode,
    hudOpen,
    onSelectStation,
    onDirect3DAction,
  };

  const sceneObjectsRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      setWebglError(true);
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth || 1280, container.clientHeight || 720);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x020503);
    scene.fog = new THREE.FogExp2(0x020503, 0.028);

    const camera = new THREE.PerspectiveCamera(
      52,
      (container.clientWidth || 1280) / (container.clientHeight || 720),
      0.1,
      90
    );
    camera.position.set(0, 5.2, 11.4);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableDamping = true;
    controls.dampingFactor = 0.08;
    controls.maxPolarAngle = Math.PI * 0.48;
    controls.minPolarAngle = 0.22;
    controls.minDistance = 2.6;
    controls.maxDistance = 15.5;
    controls.target.set(0, 1.4, 3.2);
    controls.update();

    // ---- Matrix Hacker Lighting (Crisp 3D character depth + fast 60fps PBR) ----
    const hemiLight = new THREE.HemisphereLight(0x5dff8a, 0x061a0c, 1.35);
    scene.add(hemiLight);
    const ambientLight = new THREE.AmbientLight(0x1f6632, 0.9);
    scene.add(ambientLight);
    const keyLight = new THREE.DirectionalLight(0xc2ffd2, 1.15);
    keyLight.position.set(4, 10, 8);
    scene.add(keyLight);
    const coreLight = new THREE.PointLight(0x00e5ff, 4.5, 22, 1.3);
    coreLight.position.set(0, 3.6, 0);
    scene.add(coreLight);

    const overheadLights = [];
    for (const [lx, lz] of [[-7, -1], [7, -1]]) {
      const pl = new THREE.PointLight(0x00ff41, 2.2, 18, 1.4);
      pl.position.set(lx, 6.0, lz);
      scene.add(pl);
      overheadLights.push(pl);
    }

    // ---- Room Architecture (26 x 7 x 26 Hacker Cyber Vault) ----
    const floorTex = makeHackerFloorTexture();
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.MeshStandardMaterial({ map: floorTex, roughness: 0.38, metalness: 0.4 })
    );
    floor.rotation.x = -Math.PI / 2;
    scene.add(floor);

    const ceiling = new THREE.Mesh(
      new THREE.PlaneGeometry(26, 26),
      new THREE.MeshStandardMaterial({ color: 0x030905, roughness: 0.85 })
    );
    ceiling.rotation.x = Math.PI / 2;
    ceiling.position.y = 7.0;
    scene.add(ceiling);

    // Ceiling neon strips
    const ceilingStripMat = new THREE.MeshStandardMaterial({
      color: 0x00ff41,
      emissive: 0x00ff41,
      emissiveIntensity: 1.6,
    });
    for (const rz of [-7.5, -2.5, 2.5, 7.5]) {
      const beam = new THREE.Mesh(
        new THREE.BoxGeometry(25.4, 0.16, 0.28),
        new THREE.MeshStandardMaterial({ color: 0x07150b, metalness: 0.7, roughness: 0.35 })
      );
      beam.position.set(0, 6.9, rz);
      scene.add(beam);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(19, 0.05, 0.08), ceilingStripMat);
      strip.position.set(0, 6.8, rz);
      scene.add(strip);
    }

    // Matrix Digital Rain Perimeter Walls!
    const matrixWallTex = makeMatrixWallTexture();
    const wallMat = new THREE.MeshStandardMaterial({
      color: 0x061209,
      map: matrixWallTex,
      emissiveMap: matrixWallTex,
      emissive: new THREE.Color(0x00ff41),
      emissiveIntensity: 0.42,
      roughness: 0.7,
    });
    for (const wc of [
      { pos: [0, 3.5, -12.8], rotY: 0 },
      { pos: [0, 3.5, 12.8], rotY: Math.PI },
      { pos: [-12.8, 3.5, 0], rotY: Math.PI / 2 },
      { pos: [12.8, 3.5, 0], rotY: -Math.PI / 2 },
    ]) {
      const w = new THREE.Mesh(new THREE.PlaneGeometry(26, 7.0), wallMat);
      w.position.set(...wc.pos);
      w.rotation.y = wc.rotY;
      scene.add(w);
    }

    // Perimeter Server Racks
    const rackTex = makeServerRackTexture();
    const rackBodyMat = new THREE.MeshStandardMaterial({ color: 0x06110a, metalness: 0.7, roughness: 0.3 });
    const rackFaceMat = new THREE.MeshStandardMaterial({
      map: rackTex,
      emissiveMap: rackTex,
      emissive: new THREE.Color(0xffffff),
      emissiveIntensity: 0.65,
    });
    for (const [rx, rz, side] of [
      [-11.2, -9.2, 1], [-11.2, -7.2, 1], [-11.2, 7.4, 1], [-11.2, 9.4, 1],
      [11.2, -9.2, -1], [11.2, -7.2, -1], [11.2, 7.4, -1], [11.2, 9.4, -1],
      [-5.8, -11.4, 0], [5.8, -11.4, 0],
    ]) {
      const rack = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(1.3, 4.6, 1.1), rackBodyMat);
      body.position.y = 2.3;
      const face = new THREE.Mesh(new THREE.PlaneGeometry(1.12, 4.3), rackFaceMat);
      face.position.set(0, 2.3, 0.56);
      rack.add(body, face);
      rack.position.set(rx, 0, rz);
      rack.rotation.y = side === 1 ? Math.PI / 2 : side === -1 ? -Math.PI / 2 : 0;
      scene.add(rack);
    }

    // ---- North Wall Emergency Vault Blast Door ----
    const doorGroup = new THREE.Group();
    doorGroup.position.set(0, 0, -12.4);
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0c2414, metalness: 0.75, roughness: 0.3 });
    const fTop = new THREE.Mesh(new THREE.BoxGeometry(5.4, 0.55, 0.45), frameMat);
    fTop.position.set(0, 4.5, 0);
    doorGroup.add(fTop);
    for (const sx of [-2.5, 2.5]) {
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.42, 4.5, 0.45), frameMat);
      pil.position.set(sx, 2.25, 0);
      doorGroup.add(pil);
    }
    const doorPanelMat = new THREE.MeshStandardMaterial({ color: 0x08170d, metalness: 0.8, roughness: 0.25 });
    const leftDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 0.24), doorPanelMat);
    leftDoor.position.set(-1.1, 2.1, 0);
    const rightDoor = new THREE.Mesh(new THREE.BoxGeometry(2.2, 4.2, 0.24), doorPanelMat);
    rightDoor.position.set(1.1, 2.1, 0);
    const exitGlow = new THREE.Mesh(new THREE.PlaneGeometry(4.4, 4.2), new THREE.MeshBasicMaterial({ color: 0x00ff41 }));
    exitGlow.position.set(0, 2.1, -0.15);
    const doorSignMat = new THREE.MeshBasicMaterial({ map: makeDoorSignTexture(false) });
    const doorSign = new THREE.Mesh(new THREE.PlaneGeometry(4.0, 0.72), doorSignMat);
    doorSign.position.set(0, 5.15, 0.16);
    doorGroup.add(leftDoor, rightDoor, exitGlow, doorSign);
    scene.add(doorGroup);

    // ---- Central Registrar-Core Reactor (10.42.0.10) ----
    const coreGroup = new THREE.Group();
    const pedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.65, 1.95, 0.42, 8),
      new THREE.MeshStandardMaterial({ color: 0x091c0f, metalness: 0.75, roughness: 0.3 })
    );
    pedestal.position.y = 0.21;
    const glassTube = new THREE.Mesh(
      new THREE.CylinderGeometry(1.1, 1.1, 2.4, 24, 1, true),
      new THREE.MeshStandardMaterial({
        color: 0x00ff41,
        transparent: true,
        opacity: 0.16,
        roughness: 0.15,
        metalness: 0.3,
        side: THREE.DoubleSide,
      })
    );
    glassTube.position.y = 1.6;
    const innerCoreMat = new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.6,
      wireframe: true,
    });
    const innerCore = new THREE.Mesh(new THREE.IcosahedronGeometry(0.62, 1), innerCoreMat);
    innerCore.position.y = 1.6;
    const ring1 = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.032, 12, 48),
      new THREE.MeshStandardMaterial({ color: 0x00ff41, emissive: 0x00ff41, emissiveIntensity: 1.5 })
    );
    ring1.position.y = 1.6;
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(1.16, 0.025, 12, 48), innerCoreMat);
    ring2.position.y = 1.6;

    const coreHudCanvas = document.createElement('canvas');
    coreHudCanvas.width = 640;
    coreHudCanvas.height = 200;
    drawCoreHudCanvas(coreHudCanvas, stateRef.current.remainingSeconds, stateRef.current.status, 0);
    const coreHudTex = new THREE.CanvasTexture(coreHudCanvas);
    coreHudTex.colorSpace = THREE.SRGBColorSpace;
    const coreHudSprite = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: coreHudTex, transparent: true, depthWrite: false })
    );
    coreHudSprite.position.set(0, 3.8, 0);
    coreHudSprite.scale.set(4.0, 1.25, 1);
    coreGroup.add(pedestal, glassTube, innerCore, ring1, ring2, coreHudSprite);
    scene.add(coreGroup);

    // ---- PLAYABLE 3D HERO CHARACTER (White-Hat Hacker / SOC Analyst) ----
    const hero = createCyberPerson({
      coatColor: 0x0b1d12,
      accentColor: 0x00ff41,
      visorColor: 0x00ff41,
      hooded: true,
      labelTitle: 'YOU · SOC ANALYST',
      labelSub: 'WASD / CLICK TO MOVE',
      labelHex: '#00ff41',
      scale: 1.05,
    });
    hero.position.set(0, 0, 5.8);
    hero.rotation.y = Math.PI; // Facing into the vault
    scene.add(hero);

    // ---- 5 FULL 3D INTERACTIVE STAGE ZONES + 3D PEOPLE IN EVERY STAGE ----
    const stationEntries = {};
    const clickableMeshes = [];
    const npcList = [];
    let suspectCageMesh = null;
    let attackPacketMesh = null;
    let attackBeamMat = null;

    const registerClick = (mesh, payload) => {
      mesh.userData.clickPayload = payload;
      clickableMeshes.push(mesh);
    };

    for (const st of STATIONS_3D) {
      const group = new THREE.Group();
      group.position.set(...st.pos);
      group.rotation.y = st.rotY;

      const padRingMat = new THREE.MeshStandardMaterial({
        color: st.accentInt,
        emissive: st.accentInt,
        emissiveIntensity: 0.75,
      });
      const padRing = new THREE.Mesh(new THREE.RingGeometry(1.7, 1.88, 36), padRingMat);
      padRing.rotation.x = -Math.PI / 2;
      padRing.position.y = 0.025;
      group.add(padRing);

      const deskMat = new THREE.MeshStandardMaterial({ color: 0x07140c, metalness: 0.65, roughness: 0.35 });
      const desk = new THREE.Mesh(new THREE.BoxGeometry(2.35, 0.9, 1.0), deskMat);
      desk.position.set(0, 0.45, 0);
      group.add(desk);
      registerClick(desk, { type: 'station', stationId: st.id, title: `Event ${st.code}: ${st.name}`, hint: 'Walk here & open console' });

      const edgeBar = new THREE.Mesh(new THREE.BoxGeometry(2.38, 0.06, 1.04), padRingMat);
      edgeBar.position.set(0, 0.91, 0);
      group.add(edgeBar);

      const bezel = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.32, 0.12), deskMat);
      bezel.position.set(0, 1.68, -0.22);
      group.add(bezel);
      registerClick(bezel, { type: 'station', stationId: st.id, title: `Event ${st.code}: ${st.name}`, hint: 'Walk here & open console' });

      const screenTex = makeStationScreenTexture(st, st.id === 1 ? 'ACTIVE' : 'LOCKED');
      const screenMat = new THREE.MeshBasicMaterial({ map: screenTex });
      const screenMesh = new THREE.Mesh(new THREE.PlaneGeometry(1.96, 1.18), screenMat);
      screenMesh.position.set(0, 1.68, -0.15);
      group.add(screenMesh);
      registerClick(screenMesh, { type: 'station', stationId: st.id, title: `Event ${st.code}: ${st.name}`, hint: 'Walk here & open console' });

      // Stage-Specific 3D Props + 3D Human NPCs!
      const propGroup = new THREE.Group();

      if (st.id === 1) {
        // Curved SIEM wing screens
        for (const side of [-1, 1]) {
          const wing = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.05, 0.08), deskMat);
          wing.position.set(side * 1.44, 1.65, 0.08);
          wing.rotation.y = -side * 0.42;
          propGroup.add(wing);
        }
        // 3D Person: NetOps Engineer pointing at SIEM attack!
        const netNpc = createCyberPerson({
          coatColor: 0x0b2216,
          accentColor: 0x00ff41,
          visorColor: 0x00e5ff,
          labelTitle: 'AHMED · NETOPS',
          labelSub: 'TRACKING 10.42.8.19',
          labelHex: '#00ff41',
          scale: 0.95,
        });
        netNpc.position.set(-1.65, 0, 1.05);
        netNpc.rotation.y = 0.65;
        propGroup.add(netNpc);
        npcList.push({ mesh: netNpc, role: 'friendly', phase: 0.2 });

        // Clickable Red 3D Attacker Pivot Node (10.42.8.19) shooting red packets toward Core!
        const rogueNode = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.32, 0),
          new THREE.MeshStandardMaterial({ color: 0xff003c, emissive: 0xff003c, emissiveIntensity: 1.8 })
        );
        rogueNode.position.set(1.55, 1.35, 0.55);
        propGroup.add(rogueNode);
        propGroup.userData.spinTarget = rogueNode;
        registerClick(rogueNode, {
          type: 'direct',
          stationId: 1,
          action: 'pick_ip',
          value: '10.42.8.19',
          title: 'RED ATTACKER NODE: 10.42.8.19',
          hint: 'Click to flag IP 10.42.8.19 in SIEM console!',
        });

        // Glowing attack beam from Station 1 rogue node toward center core
        attackBeamMat = new THREE.MeshBasicMaterial({ color: 0xff003c, transparent: true, opacity: 0.75 });
        attackPacketMesh = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), attackBeamMat);
        scene.add(attackPacketMesh);
      } else if (st.id === 2) {
        // 3D Stage 2: 3 Physical 3D People in the IAM Suspect Bay!
        const suspects = [
          {
            u: 'a.rehman_sys',
            sub: 'SYS_ADMIN · MFA ON',
            x: -1.55,
            z: 1.05,
            isRogue: false,
            coat: 0x0a2117,
            acc: 0x00ff41,
            hex: '#00ff41',
          },
          {
            u: 'k.tariq_sec',
            sub: 'SUPER_ADMIN · CHG-0004',
            x: 1.55,
            z: 1.05,
            isRogue: false,
            coat: 0x091d26,
            acc: 0x00e5ff,
            hex: '#00e5ff',
          },
          {
            u: 'm.hamza_lab',
            sub: 'MFA OFF · TICKET: NONE!',
            x: 0,
            z: 1.25,
            isRogue: true,
            coat: 0x260711,
            acc: 0xff003c,
            hex: '#ff003c',
          },
        ];

        for (const sp of suspects) {
          const person = createCyberPerson({
            coatColor: sp.coat,
            accentColor: sp.acc,
            visorColor: sp.acc,
            hooded: sp.isRogue,
            isSuspect: sp.isRogue,
            labelTitle: sp.u.toUpperCase(),
            labelSub: sp.sub,
            labelHex: sp.hex,
            scale: sp.isRogue ? 1.02 : 0.92,
          });
          person.position.set(sp.x, 0, sp.z);
          person.rotation.y = sp.x < 0 ? 0.35 : sp.x > 0 ? -0.35 : 0;
          propGroup.add(person);
          npcList.push({ mesh: person, role: sp.isRogue ? 'suspect' : 'friendly', phase: sp.x + 1 });

          // Invisible clickable hitbox around each 3D person!
          const pHit = new THREE.Mesh(
            new THREE.BoxGeometry(0.95, 2.3, 0.95),
            new THREE.MeshBasicMaterial({ visible: false })
          );
          pHit.position.set(sp.x, 1.15, sp.z);
          propGroup.add(pHit);
          registerClick(pHit, {
            type: 'direct',
            stationId: 2,
            action: 'pick_user',
            value: sp.u,
            title: `3D SUSPECT: ${sp.u}`,
            hint: sp.isRogue
              ? 'Click to flag Rogue Escalated Account m.hamza_lab!'
              : `Inspect ${sp.u} (${sp.sub})`,
          });
        }

        // Neon Laser Containment Cage around m.hamza_lab (drops when Stage 2 is cleared!)
        suspectCageMesh = new THREE.Mesh(
          new THREE.CylinderGeometry(0.65, 0.65, 2.35, 12, 1, true),
          new THREE.MeshBasicMaterial({ color: 0x00ff41, wireframe: true, transparent: true, opacity: 0.85 })
        );
        suspectCageMesh.position.set(0, 1.2, 1.25);
        suspectCageMesh.visible = false;
        propGroup.add(suspectCageMesh);
      } else if (st.id === 3) {
        // 3D Stage 3: DBA NPC + 3 Giant Spinning SQLite Cylinders + Clickable Hidden 'exfil_notes' Crystal!
        const dbaNpc = createCyberPerson({
          coatColor: 0x1c1507,
          accentColor: 0xffaa00,
          visorColor: 0xffaa00,
          labelTitle: 'USMAN · DBA',
          labelSub: 'SQLITE VAULT GUARD',
          labelHex: '#ffaa00',
          scale: 0.96,
        });
        dbaNpc.position.set(-1.75, 0, 1.0);
        dbaNpc.rotation.y = 0.6;
        propGroup.add(dbaNpc);
        npcList.push({ mesh: dbaNpc, role: 'friendly', phase: 1.5 });

        const dbStack = new THREE.Group();
        dbStack.position.set(0, 1.12, 0.25);
        for (let k = 0; k < 3; k++) {
          const disk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.32, 0.32, 0.11, 20),
            new THREE.MeshStandardMaterial({ color: 0xffaa00, emissive: 0xffaa00, emissiveIntensity: 1.0 })
          );
          disk.position.y = k * 0.15;
          dbStack.add(disk);
        }
        propGroup.add(dbStack);
        propGroup.userData.spinTarget = dbStack;

        // Clickable 3D Hidden Table Crystal (exfil_notes)
        const exfilCrystal = new THREE.Mesh(
          new THREE.OctahedronGeometry(0.34, 0),
          new THREE.MeshStandardMaterial({ color: 0x00ff41, emissive: 0x00ff41, emissiveIntensity: 1.8 })
        );
        exfilCrystal.position.set(1.65, 1.35, 0.65);
        propGroup.add(exfilCrystal);
        const { sprite: exSp } = makeNameplateSprite('EXFIL_NOTES', 'CLICK TO UNION-EXTRACT', '#00ff41');
        exSp.position.set(1.65, 2.02, 0.65);
        exSp.scale.set(1.5, 0.38, 1);
        propGroup.add(exSp);
        registerClick(exfilCrystal, {
          type: 'direct',
          stationId: 3,
          action: 'run_union_sqli',
          value: "' UNION SELECT id, tag, payload, hint, timestamp FROM exfil_notes --",
          title: 'HIDDEN TABLE: exfil_notes',
          hint: 'Click to run live UNION SELECT SQLi & extract C2_DROP_01!',
        });
      } else if (st.id === 4) {
        // 3D Stage 4: Forensic Specialist NPC + 5 Physical Floating 3D Binary Cubes (4 Green OK, 1 Red Tampered!)
        const malNpc = createCyberPerson({
          coatColor: 0x220810,
          accentColor: 0xff003c,
          visorColor: 0x00e5ff,
          hooded: true,
          labelTitle: 'DR. SARA · FORENSICS',
          labelSub: 'SHA-256 MALWARE LAB',
          labelHex: '#ff4d79',
          scale: 0.96,
        });
        malNpc.position.set(-1.72, 0, 1.05);
        malNpc.rotation.y = 0.65;
        propGroup.add(malNpc);
        npcList.push({ mesh: malNpc, role: 'friendly', phase: 2.3 });

        const bins = [
          { name: 'authd.bin', bad: false, bx: -1.1 },
          { name: 'grade_sync.bin', bad: false, bx: -0.55 },
          { name: 'backup_agent.bin', bad: false, bx: 0.0 },
          { name: 'net_monitor.bin', bad: false, bx: 0.55 },
          { name: 'svc_registrar.bin', bad: true, bx: 1.1 },
        ];
        const binSpinGroup = new THREE.Group();
        for (const b of bins) {
          const cube = new THREE.Mesh(
            new THREE.BoxGeometry(b.bad ? 0.34 : 0.24, b.bad ? 0.34 : 0.24, b.bad ? 0.34 : 0.24),
            new THREE.MeshStandardMaterial({
              color: b.bad ? 0xff003c : 0x00ff41,
              emissive: b.bad ? 0xff003c : 0x00ff41,
              emissiveIntensity: b.bad ? 2.0 : 0.9,
              wireframe: b.bad,
            })
          );
          cube.position.set(b.bx, b.bad ? 1.25 : 1.12, 0.34);
          propGroup.add(cube);
          if (b.bad) {
            const qRing = new THREE.Mesh(
              new THREE.TorusGeometry(0.32, 0.024, 8, 24),
              new THREE.MeshBasicMaterial({ color: 0xff003c })
            );
            qRing.position.set(b.bx, 1.25, 0.34);
            binSpinGroup.add(qRing);
          }
          registerClick(cube, {
            type: 'direct',
            stationId: 4,
            action: 'pick_binary',
            value: b.name,
            title: b.bad ? `TAMPERED BINARY: ${b.name}` : `CLEAN BINARY: ${b.name}`,
            hint: b.bad
              ? 'SHA-256 MISMATCH! Click to flag svc_registrar.bin (Ransomware)!'
              : 'SHA-256 matches known_good.sha256',
          });
        }
        propGroup.add(binSpinGroup);
        propGroup.userData.spinTarget = binSpinGroup;
      } else if (st.id === 5) {
        // 3D Stage 5: CISO NPC + 3 Clickable 3D Certificate Monoliths + Physical Red Kill-Switch Button!
        const cisoNpc = createCyberPerson({
          coatColor: 0x072115,
          accentColor: 0x00ff41,
          visorColor: 0x00ff41,
          labelTitle: 'PROF. ZAHRA · CISO',
          labelSub: 'AUTHORIZING KILL-SWITCH',
          labelHex: '#00ff41',
          scale: 0.98,
        });
        cisoNpc.position.set(-1.72, 0, 1.05);
        cisoNpc.rotation.y = 0.65;
        propGroup.add(cisoNpc);
        npcList.push({ mesh: cisoNpc, role: 'friendly', phase: 3.1 });

        const certs3D = [
          { id: 'PATCH-ALPHA', sub: 'EXPIRED 2025', col: 0xffaa00, hex: '#ffaa00', cx: -1.1 },
          { id: 'PATCH-BETA', sub: 'FORGED CA!', col: 0xff003c, hex: '#ff003c', cx: 0.0 },
          { id: 'PATCH-GAMMA', sub: 'VALID CA ✓', col: 0x00ff41, hex: '#00ff41', cx: 1.1 },
        ];
        const certGroup = new THREE.Group();
        for (const c3 of certs3D) {
          const crystal = new THREE.Mesh(
            new THREE.OctahedronGeometry(0.28, 0),
            new THREE.MeshStandardMaterial({ color: c3.col, emissive: c3.col, emissiveIntensity: 1.6 })
          );
          crystal.position.set(c3.cx, 2.55, 0.25);
          certGroup.add(crystal);
          registerClick(crystal, {
            type: 'direct',
            stationId: 5,
            action: 'pick_patch',
            value: c3.id,
            title: `3D X.509 CERT: ${c3.id}`,
            hint: `Click to audit & select ${c3.id} (${c3.sub})`,
          });
        }
        propGroup.add(certGroup);

        // Physical Glowing Red Emergency Abort Button on Desk
        const killBtn = new THREE.Mesh(
          new THREE.CylinderGeometry(0.22, 0.26, 0.16, 20),
          new THREE.MeshStandardMaterial({ color: 0xff003c, emissive: 0xff003c, emissiveIntensity: 1.9 })
        );
        killBtn.position.set(0, 1.0, 0.3);
        propGroup.add(killBtn);
        registerClick(killBtn, {
          type: 'direct',
          stationId: 5,
          action: 'pick_patch',
          value: 'PATCH-GAMMA',
          title: 'EMERGENCY KILL-SWITCH BUTTON',
          hint: 'Click to prep PATCH-GAMMA & open Kill-Switch Console!',
        });
      }

      group.add(propGroup);

      // Floating Holographic Label
      const lblCanvas = document.createElement('canvas');
      lblCanvas.width = 560;
      lblCanvas.height = 160;
      drawLabelCanvas(lblCanvas, st, st.id === 1 ? 'ACTIVE' : 'LOCKED');
      const lblTex = new THREE.CanvasTexture(lblCanvas);
      lblTex.colorSpace = THREE.SRGBColorSpace;
      const lblSprite = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: lblTex, transparent: true, depthWrite: false })
      );
      lblSprite.position.set(0, 3.35, -0.1);
      lblSprite.scale.set(2.9, 0.84, 1);
      group.add(lblSprite);
      registerClick(lblSprite, { type: 'station', stationId: st.id, title: `Event ${st.code}: ${st.name}`, hint: 'Walk here & open console' });

      scene.add(group);
      stationEntries[st.id] = {
        meta: st,
        group,
        padRingMat,
        screenMat,
        lblCanvas,
        lblTex,
        propGroup,
        lastState: '',
      };
    }

    // ---- Glowing Matrix Floor Fiber Conduits ----
    const conduitSegments = [];
    const conduitNodes = [
      new THREE.Vector3(...STATIONS_3D[0].pos),
      new THREE.Vector3(...STATIONS_3D[1].pos),
      new THREE.Vector3(...STATIONS_3D[2].pos),
      new THREE.Vector3(...STATIONS_3D[3].pos),
      new THREE.Vector3(...STATIONS_3D[4].pos),
      new THREE.Vector3(0, 0, -12.0),
    ];
    for (let i = 0; i < 5; i++) {
      const start = conduitNodes[i].clone().setY(0.03);
      const end = conduitNodes[i + 1].clone().setY(0.03);
      const mid = start.clone().lerp(end, 0.5);
      const dist = start.distanceTo(end);
      const mat = new THREE.MeshStandardMaterial({ color: 0x0f381c, emissive: 0x00ff41, emissiveIntensity: 0.14 });
      const bar = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.025, dist), mat);
      bar.position.copy(mid);
      bar.lookAt(end);
      scene.add(bar);

      const pulse = new THREE.Mesh(
        new THREE.SphereGeometry(0.12, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0x00ff41 })
      );
      pulse.visible = false;
      scene.add(pulse);
      conduitSegments.push({ stageReq: i + 1, start, end, mat, pulse });
    }

    // Matrix Green floating particles
    const pCount = 160;
    const pGeo = new THREE.BufferGeometry();
    const pPos = new Float32Array(pCount * 3);
    for (let i = 0; i < pCount; i++) {
      pPos[i * 3] = (Math.random() - 0.5) * 23;
      pPos[i * 3 + 1] = 0.4 + Math.random() * 6.0;
      pPos[i * 3 + 2] = (Math.random() - 0.5) * 23;
    }
    pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
    const particles = new THREE.Points(
      pGeo,
      new THREE.PointsMaterial({ color: 0x00ff41, size: 0.06, transparent: true, opacity: 0.5 })
    );
    scene.add(particles);

    // ---- Hero Movement, Auto-Walk & Over-The-Shoulder Camera ----
    const heroNav = {
      autoTarget: null, // THREE.Vector3 when auto-walking to a station
      facePoint: null,  // THREE.Vector3 to face when arriving
      walkPhase: 0,
      camGoalPos: new THREE.Vector3(0, 5.2, 11.4),
      camGoalTarget: new THREE.Vector3(0, 1.4, 3.2),
      camLerpActive: false,
    };

    const keys = new Set();
    const onKeyDown = (e) => {
      if (stateRef.current.ambientMode) return;
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      const k = e.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        keys.add(k);
        heroNav.autoTarget = null;
        heroNav.camLerpActive = false;
      }
    };
    const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const onControlStart = () => {
      heroNav.camLerpActive = false;
    };
    controls.addEventListener('start', onControlStart);

    // ---- Raycasting (Hover & Click 3D Stations, NPCs, Crystals & Kill-Switch!) ----
    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    let pointerDown = { x: 0, y: 0 };
    let lastHoverKey = '';

    const pickHit = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickableMeshes, false);
      return hits.length > 0 ? hits[0].object.userData.clickPayload : null;
    };

    const onPointerMove = (e) => {
      if (stateRef.current.ambientMode) return;
      const hit = pickHit(e.clientX, e.clientY);
      const key = hit ? `${hit.type}:${hit.stationId}:${hit.value || ''}` : '';
      if (key !== lastHoverKey) {
        lastHoverKey = key;
        setHoverInfo(hit);
      }
      renderer.domElement.style.cursor = hit ? 'pointer' : 'grab';
    };

    const onPointerDown = (e) => {
      pointerDown = { x: e.clientX, y: e.clientY };
    };

    const onPointerUp = (e) => {
      if (stateRef.current.ambientMode) return;
      if (Math.hypot(e.clientX - pointerDown.x, e.clientY - pointerDown.y) > 7) return;
      const hit = pickHit(e.clientX, e.clientY);
      if (!hit) return;

      if (hit.type === 'direct' && stateRef.current.onDirect3DAction) {
        stateRef.current.onDirect3DAction(hit);
      } else if (hit.stationId && stateRef.current.onSelectStation) {
        stateRef.current.onSelectStation(hit.stationId);
      }
    };

    renderer.domElement.addEventListener('pointermove', onPointerMove);
    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    renderer.domElement.addEventListener('pointerup', onPointerUp);

    sceneObjectsRef.current = {
      stationEntries,
      conduitSegments,
      coreHudCanvas,
      coreHudTex,
      doorSignMat,
      hero,
      heroNav,
      suspectCageMesh,
      lastDoorVictory: false,
    };

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || 1280;
      const h = container.clientHeight || 720;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    const resizeObs = new ResizeObserver(onResize);
    resizeObs.observe(container);

    // ---- Main 60FPS Animation Loop (performance.now avoids THREE.Clock deprecation) ----
    let prevTimeMs = performance.now();
    const startTimeMs = prevTimeMs;
    const fwd = new THREE.Vector3();
    const right = new THREE.Vector3();
    const moveVec = new THREE.Vector3();
    let lastNearId = null;
    let rafId = 0;

    const animate = () => {
      rafId = requestAnimationFrame(animate);
      const nowMs = performance.now();
      const dt = Math.min((nowMs - prevTimeMs) / 1000, 0.05);
      prevTimeMs = nowMs;
      const t = (nowMs - startTimeMs) / 1000;
      const stNow = stateRef.current;

      // Scroll Matrix rain gently downward along the walls
      matrixWallTex.offset.y = (t * 0.14) % 1;

      if (stNow.ambientMode) {
        const radius = 11.4;
        camera.position.set(Math.sin(t * 0.15) * radius, 4.7 + Math.sin(t * 0.3) * 0.35, Math.cos(t * 0.15) * radius);
        controls.target.set(0, 1.5, -0.8);
      } else {
        let isWalking = false;

        // 1) Manual WASD / Arrow Keys moves the 3D Hero Character directly!
        if (keys.size > 0) {
          camera.getWorldDirection(fwd);
          fwd.y = 0;
          fwd.normalize();
          right.crossVectors(fwd, camera.up).normalize();
          moveVec.set(0, 0, 0);
          if (keys.has('w') || keys.has('arrowup')) moveVec.add(fwd);
          if (keys.has('s') || keys.has('arrowdown')) moveVec.sub(fwd);
          if (keys.has('d') || keys.has('arrowright')) moveVec.add(right);
          if (keys.has('a') || keys.has('arrowleft')) moveVec.sub(right);

          if (moveVec.lengthSq() > 0.001) {
            isWalking = true;
            moveVec.normalize().multiplyScalar(5.8 * dt);
            const nextX = THREE.MathUtils.clamp(hero.position.x + moveVec.x, -10.2, 10.2);
            const nextZ = THREE.MathUtils.clamp(hero.position.z + moveVec.z, -9.8, 10.2);
            // Keep hero outside central reactor core radius (2.4m)
            if (Math.hypot(nextX, nextZ) > 2.35) {
              const dx = nextX - hero.position.x;
              const dz = nextZ - hero.position.z;
              hero.position.x = nextX;
              hero.position.z = nextZ;
              // Camera smoothly follows third-person hero!
              camera.position.x += dx;
              camera.position.z += dz;
              controls.target.set(hero.position.x, 1.45, hero.position.z);
              const desiredAngle = Math.atan2(moveVec.x, moveVec.z);
              let diff = desiredAngle - hero.rotation.y;
              while (diff > Math.PI) diff -= Math.PI * 2;
              while (diff < -Math.PI) diff += Math.PI * 2;
              hero.rotation.y += diff * Math.min(1, dt * 10);
            }
          }
        } else if (heroNav.autoTarget) {
          // 2) Auto-walk hero smoothly across the floor to clicked workstation!
          const toDest = new THREE.Vector3().subVectors(heroNav.autoTarget, hero.position);
          toDest.y = 0;
          const dist = toDest.length();
          if (dist > 0.14) {
            isWalking = true;
            const step = Math.min(dist, 6.8 * dt);
            toDest.normalize();
            hero.position.addScaledVector(toDest, step);
            const desiredAngle = Math.atan2(toDest.x, toDest.z);
            let diff = desiredAngle - hero.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            hero.rotation.y += diff * Math.min(1, dt * 10);
          } else {
            heroNav.autoTarget = null;
            if (heroNav.facePoint) {
              hero.rotation.y = Math.atan2(
                heroNav.facePoint.x - hero.position.x,
                heroNav.facePoint.z - hero.position.z
              );
            }
          }
        }

        // Animate Hero Legs & Arms!
        const rig = hero.userData.rig;
        if (isWalking) {
          heroNav.walkPhase += dt * 12;
          const swing = Math.sin(heroNav.walkPhase) * 0.62;
          rig.leftLegPivot.rotation.x = swing;
          rig.rightLegPivot.rotation.x = -swing;
          rig.leftArmPivot.rotation.x = -swing * 0.7;
          rig.rightArmPivot.rotation.x = swing * 0.7;
          hero.position.y = Math.abs(Math.sin(heroNav.walkPhase)) * 0.06;
        } else {
          rig.leftLegPivot.rotation.x *= 0.85;
          rig.rightLegPivot.rotation.x *= 0.85;
          rig.leftArmPivot.rotation.x *= 0.85;
          rig.rightArmPivot.rotation.x *= 0.85;
          hero.position.y = 0;
        }

        // Camera smooth fly-to workstation or follow
        if (heroNav.camLerpActive) {
          camera.position.lerp(heroNav.camGoalPos, 1 - Math.exp(-4.5 * dt));
          controls.target.lerp(heroNav.camGoalTarget, 1 - Math.exp(-4.8 * dt));
          if (
            camera.position.distanceTo(heroNav.camGoalPos) < 0.08 &&
            controls.target.distanceTo(heroNav.camGoalTarget) < 0.08
          ) {
            heroNav.camLerpActive = false;
          }
        }

        // Proximity detection so walking near a station pops a live "Press E / Click to Hack" prompt
        let closest = null;
        let bestDist = 4.2;
        for (const st of STATIONS_3D) {
          const d = Math.hypot(hero.position.x - st.pos[0], hero.position.z - st.pos[2]);
          if (d < bestDist) {
            bestDist = d;
            closest = st;
          }
        }
        const nearId = closest ? closest.id : null;
        if (nearId !== lastNearId) {
          lastNearId = nearId;
          setNearbyStation(closest);
        }
      }

      controls.update();

      // Animate all 3D NPCs (breathing, typing gestures, celebrating on Victory!)
      const isVictory = stNow.status === 'VICTORY';
      const isRedAlert =
        stNow.status === 'EXPIRED' || (stNow.status === 'ACTIVE' && stNow.remainingSeconds <= 300);

      for (const npc of npcList) {
        const rig = npc.mesh.userData.rig;
        if (isVictory && npc.role === 'friendly') {
          // Victory cheer!
          rig.leftArmPivot.rotation.x = -2.6 + Math.sin(t * 6 + npc.phase) * 0.25;
          rig.rightArmPivot.rotation.x = -2.6 + Math.cos(t * 6 + npc.phase) * 0.25;
        } else if (npc.role === 'suspect') {
          rig.headGroup.rotation.y = Math.sin(t * 2.2) * 0.35;
          rig.rightArmPivot.rotation.x = -0.65 + Math.sin(t * 3) * 0.12;
        } else {
          rig.leftArmPivot.rotation.x = -0.55 + Math.sin(t * 3.5 + npc.phase) * 0.14;
          rig.rightArmPivot.rotation.x = -0.55 + Math.cos(t * 3.5 + npc.phase) * 0.14;
          rig.headGroup.rotation.y = Math.sin(t * 1.1 + npc.phase) * 0.2;
        }
      }

      // Stage 1 Attack Packet Beam flying from Rogue Node -> Core until Stage 1 cleared!
      if (attackPacketMesh && attackBeamMat) {
        const stage1Cleared = stNow.completedStages.includes(1);
        attackPacketMesh.visible = !stage1Cleared;
        if (!stage1Cleared) {
          const frac = (t * 0.85) % 1;
          attackPacketMesh.position.set(
            THREE.MathUtils.lerp(-5.6, 0, frac),
            1.45 + Math.sin(frac * Math.PI) * 0.6,
            THREE.MathUtils.lerp(2.2, 0, frac)
          );
        }
      }

      // Stage 2 Rogue Suspect Laser Cage appears once Stage 2 is cleared!
      if (suspectCageMesh) {
        const s2Cleared = stNow.completedStages.includes(2);
        suspectCageMesh.visible = s2Cleared;
        if (s2Cleared) suspectCageMesh.rotation.y = t * 1.2;
      }

      // Central Reactor Core + Lighting Mood
      innerCore.rotation.y = t * (isVictory ? 0.5 : 1.4);
      innerCore.rotation.x = Math.sin(t * 0.9) * 0.4;
      ring1.rotation.x = t * 0.7;
      ring1.rotation.y = t * 0.45;
      ring2.rotation.z = -t * 0.9;

      const coreHex = isVictory ? 0x00ff41 : isRedAlert ? 0xff003c : 0x00e5ff;
      innerCoreMat.color.setHex(coreHex);
      innerCoreMat.emissive.setHex(coreHex);
      coreLight.color.setHex(coreHex);
      coreLight.intensity = isRedAlert ? 3.5 + Math.sin(t * 8) * 2.0 : 4.0;

      const stripHex = isRedAlert ? 0xff003c : 0x00ff41;
      ceilingStripMat.color.setHex(stripHex);
      ceilingStripMat.emissive.setHex(stripHex);
      for (const pl of overheadLights) pl.color.setHex(stripHex);

      // Blast Door slides open on Victory!
      const targetDoorX = isVictory ? 3.0 : 1.1;
      leftDoor.position.x += (-targetDoorX - leftDoor.position.x) * Math.min(1, dt * 3.0);
      rightDoor.position.x += (targetDoorX - rightDoor.position.x) * Math.min(1, dt * 3.0);

      // Animate stations & conduits
      for (const st of STATIONS_3D) {
        const entry = stationEntries[st.id];
        const cleared = stNow.completedStages.includes(st.id);
        const active = stNow.currentStage === st.id && !cleared && stNow.status === 'ACTIVE';
        if (entry.propGroup.userData.spinTarget) {
          entry.propGroup.userData.spinTarget.rotation.y = t * (active ? 1.7 : 0.7);
        }
        entry.padRingMat.emissiveIntensity = active ? 1.5 + Math.sin(t * 5) * 0.65 : cleared ? 1.1 : 0.22;
      }

      for (const seg of conduitSegments) {
        const unlocked = stNow.completedStages.includes(seg.stageReq);
        seg.mat.emissiveIntensity = unlocked ? 1.6 : 0.1;
        seg.pulse.visible = unlocked;
        if (unlocked) {
          const frac = (t * 0.6 + seg.stageReq * 0.2) % 1;
          seg.pulse.position.lerpVectors(seg.start, seg.end, frac);
          seg.pulse.position.y = 0.08;
        }
      }

      particles.rotation.y = t * 0.025;
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(rafId);
      resizeObs.disconnect();
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      controls.removeEventListener('start', onControlStart);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      controls.dispose();
      renderer.forceContextLoss();
      renderer.dispose();
    };
  }, []);

  // Reactive HUD & Screen Texture updates
  useEffect(() => {
    const objs = sceneObjectsRef.current;
    if (!objs) return;

    drawCoreHudCanvas(objs.coreHudCanvas, remainingSeconds, status, completedStages.length);
    objs.coreHudTex.needsUpdate = true;

    const isVictory = status === 'VICTORY';
    if (isVictory !== objs.lastDoorVictory) {
      objs.lastDoorVictory = isVictory;
      objs.doorSignMat.map?.dispose();
      objs.doorSignMat.map = makeDoorSignTexture(isVictory);
      objs.doorSignMat.needsUpdate = true;
    }

    for (const st of STATIONS_3D) {
      const entry = objs.stationEntries[st.id];
      const nextState = completedStages.includes(st.id)
        ? 'CLEARED'
        : st.id <= currentStage
          ? 'ACTIVE'
          : 'LOCKED';
      if (entry.lastState !== nextState) {
        entry.lastState = nextState;
        drawLabelCanvas(entry.lblCanvas, st, nextState);
        entry.lblTex.needsUpdate = true;
        entry.screenMat.map?.dispose();
        entry.screenMat.map = makeStationScreenTexture(st, nextState);
        entry.screenMat.needsUpdate = true;
      }
    }
  }, [currentStage, completedStages, remainingSeconds, status]);

  // Walk Hero & Glide Over-the-Shoulder Camera when focusedStage or ambientMode changes!
  useEffect(() => {
    const objs = sceneObjectsRef.current;
    if (!objs || ambientMode) return;
    if (focusedStage) {
      const st = STATIONS_3D.find((s) => s.id === focusedStage);
      if (st) {
        objs.heroNav.autoTarget = new THREE.Vector3(...st.standPos);
        objs.heroNav.facePoint = new THREE.Vector3(...st.pos);
        objs.heroNav.camGoalPos.set(...st.camPos);
        objs.heroNav.camGoalTarget.set(...st.camTarget);
        objs.heroNav.camLerpActive = true;
      }
    } else {
      objs.heroNav.autoTarget = null;
      objs.heroNav.camGoalPos.set(
        objs.hero.position.x,
        5.0,
        THREE.MathUtils.clamp(objs.hero.position.z + 5.6, -4.5, 11.6)
      );
      objs.heroNav.camGoalTarget.set(objs.hero.position.x, 1.45, objs.hero.position.z - 2.6);
      objs.heroNav.camLerpActive = true;
    }
  }, [focusedStage, ambientMode]);

  // Press 'E' when walking near a station to open it!
  useEffect(() => {
    if (ambientMode || !nearbyStation) return;
    const onKey = (e) => {
      const tag = document.activeElement?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key.toLowerCase() === 'e' && onSelectStation) {
        onSelectStation(nearbyStation.id);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [ambientMode, nearbyStation, onSelectStation]);

  if (webglError) {
    return (
      <div className="w-full h-full flex items-center justify-center bg-[#020503] text-[#00ff41] font-mono text-sm p-6 text-center">
        3D WebGL unavailable — use the top node stepper to interact with all 5 stations.
      </div>
    );
  }

  return (
    <div className="relative w-full h-full overflow-hidden select-none">
      <div ref={mountRef} className="w-full h-full" />

      {/* 3D Hover Interactive Tooltip */}
      {hoverInfo && !ambientMode && (
        <div
          className="pointer-events-none fixed bottom-20 left-6 z-20 px-4 py-2.5 rounded-lg hacker-glass flex items-center gap-3 max-w-md"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-[#00ff41] animate-pulse shrink-0" />
          <div className="font-mono text-xs">
            <div className="font-bold text-[#00ff41]">{hoverInfo.title}</div>
            <div className="text-[11px] text-[#c8ffd4]">{hoverInfo.hint}</div>
          </div>
        </div>
      )}

      {/* Proximity Prompt when walking near a 3D Station without HUD open (hidden after Victory) */}
      {nearbyStation && !hudOpen && !ambientMode && !hoverInfo && status === 'ACTIVE' && (
        <div className="fixed bottom-20 left-6 z-20">
          <button
            type="button"
            onClick={() => onSelectStation?.(nearbyStation.id)}
            className="hacker-glass px-4 py-2.5 rounded-lg flex items-center gap-3 font-mono text-xs text-[#e2ffe8] hover:border-[#00ff41] cursor-pointer transition"
          >
            <span className="px-1.5 py-0.5 rounded bg-[#00ff41] text-[#020804] font-bold">E</span>
            <span>
              Interact with <strong className="text-[#00ff41]">{nearbyStation.name}</strong> ({nearbyStation.npcName})
            </span>
          </button>
        </div>
      )}
    </div>
  );
}
