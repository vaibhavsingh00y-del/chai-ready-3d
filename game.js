import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.__GAME_BOOTED = true;
const loadBarEl = document.getElementById('loadingBar');
const loadTxtEl = document.getElementById('loadingText');
if (loadBarEl) loadBarEl.style.width = '55%';
if (loadTxtEl) loadTxtEl.textContent = 'Setting up Banaras Tapri...';

// =========================================================
// 1. ALL 26+ .GLB MODELS WITH SMART FALLBACKS (ZERO BOXES)
// =========================================================
const MODEL_SPECS = {
  rupee_bundle:      { file: 'rupee_bundle.glb',      h: 0.24, color: '#22c55e' },
  entrance_arch:     { file: 'entrance_arch.glb',     h: 3.30, color: '#ea580c' },
  prep_counter:      { file: 'prep_counter.glb',      h: 1.08, color: '#ea580c' },
  chai_machine:      { file: 'chai_machine.glb',      h: 1.12, color: '#d97706' },
  kulhad_chai:       { file: 'kulhad_chai.glb',       h: 0.40, color: '#b45309' },
  serving_counter:   { file: 'serving_counter.glb',   h: 1.24, color: '#92400e' },
  table:             { file: 'table.glb',             h: 0.90, color: '#ef4444' },
  chair:             { file: 'chair.glb',             h: 0.95, color: '#2563eb' },
  trash_bin:         { file: 'trash_bin.glb',         h: 0.96, color: '#2563eb' },
  cleaner_cart:      { file: 'cleaner_cart.glb',      h: 1.25, color: '#eab308' },
  potted_plant:      { file: 'potted_plant.glb',      h: 1.40, color: '#16a34a' },
  kadhai_samosa:     { file: 'kadhai_samosa.glb',     h: 1.10, color: '#475569' },
  samosa_plate:      { file: 'samosa_plate.glb',      h: 0.34, color: '#1e3a8a' },
  office_desk:       { file: 'office_desk.glb',       h: 1.22, color: '#78350f' },
  office_bookshelf:  { file: 'office_bookshelf.glb',  h: 2.30, color: '#92400e' },
  cash_safe:         { file: 'cash_safe.glb',         h: 0.92, color: '#475569' },
  bistro_table:      { file: 'bistro_table.glb',      h: 0.95, color: '#0891b2' },
  beverage_cooler:   { file: 'beverage_cooler.glb',   h: 2.20, color: '#0f172a' },
  packaging_table:   { file: 'packaging_table.glb',   h: 1.10, color: '#dc2626' },
  parcel_box:        { file: 'parcel_box.glb',        h: 0.42, color: '#b45309' },
  drivethru_board:   { file: 'drivethru_board.glb',   h: 2.50, color: '#1e293b' },
  drivethru_window:  { file: 'drivethru_window.glb',  h: 2.75, color: '#2563eb' },
  auto_rickshaw:     { file: 'auto_rickshaw.glb',     h: 1.90, color: '#16a34a' },
  indian_car:        { file: 'indian_car.glb',        h: 1.62, color: '#f8fafc' },
  delivery_conveyor: { file: 'delivery_conveyor.glb', h: 1.50, color: '#2563eb' },
  delivery_box:      { file: 'delivery_box.glb',      h: 0.44, color: '#dc2626' },
  pickup_counter:    { file: 'pickup_counter.glb',    h: 1.35, color: '#1d4ed8', fallbackKey: 'serving_counter' },
  money_sack:        { file: 'money_sack.glb',        h: 0.85, color: '#166534', fallbackKey: 'cash_safe' }
};

const CITIES = [
  { id: 'banaras', en: 'Banaras Gali Tapri', hi: 'बनारस गली टपरी', item: 'Kulhad Chai & Samosa', reqLv: 1,  floor: '#f3e5d0', lawn: '#89c779', accent: '#f59e0b' },
  { id: 'delhi',   en: 'Delhi Chandni Chowk', hi: 'दिल्ली चांदनी चौक', item: 'Chole Bhature & Lassi', reqLv: 20, floor: '#f5dfd5', lawn: '#7ec47a', accent: '#ef4444' },
  { id: 'mumbai',  en: 'Mumbai Marine Drive', hi: 'मुंबई मरीन ड्राइव', item: 'Cutting Chai & Vada Pav', reqLv: 20, floor: '#dcecf5', lawn: '#73c2a6', accent: '#0284c7' },
  { id: 'jaipur',  en: 'Jaipur Royal Haveli', hi: 'जयपुर रॉयल हवेली', item: 'Kesar Chai & Kachori', reqLv: 20, floor: '#f7dde5', lawn: '#95c779', accent: '#db2777' }
];

// Staff roster (Priya replaced with Mohan!)
const STAFF_ROSTER = [
  { id: 'raju',     name: 'Raju (Waiter)',    role: 'waiter',  cost: 180, color: '#38bdf8' },
  { id: 'chotu',    name: 'Chotu (Runner)',   role: 'waiter',  cost: 320, color: '#4ade80' },
  { id: 'mohan',    name: 'Mohan (Cashier)',  role: 'cashier', cost: 480, color: '#fb923c' },
  { id: 'vikram',   name: 'Vikram (Cleaner)', role: 'cleaner', cost: 650, color: '#facc15' },
  { id: 'masterji', name: 'Masterji (Chef)',  role: 'waiter',  cost: 950, color: '#a78bfa' }
];

const COUNTER_SKINS = [
  { id: 'wood',  name: 'Desi Wood',   tint: '#ffffff', speedBonus: 0,    costGems: 0,  hot: false, swatch: '#92400e' },
  { id: 'cyan',  name: 'Modern Cyan', tint: '#67e8f9', speedBonus: 0.25, costGems: 0,  hot: false, swatch: '#06b6d4' },
  { id: 'royal', name: 'Royal Gold',  tint: '#fde047', speedBonus: 0.50, costGems: 30, hot: true,  swatch: '#eab308' }
];

const DAILY_REWARDS = [
  { day: 1, cash: 150, gems: 5  },
  { day: 2, cash: 220, gems: 8  },
  { day: 3, cash: 300, gems: 10 },
  { day: 4, cash: 400, gems: 12 },
  { day: 5, cash: 550, gems: 15 },
  { day: 6, cash: 700, gems: 20 },
  { day: 7, cash: 1200, gems: 40 }
];

// =========================================================
// 2. STRICT SYSTEMATIC UNLOCK SEQUENCE (ONE BY ONE!)
// =========================================================
const UNLOCK_CHAIN = [
  { id: 'gate',         en: 'OPEN GATE',    hi: 'गेट खोलें',       cost: 100,  pos: [0, 0, 6.8],     color: '#22c55e', reqServed: 0 },
  { id: 'chaiStation',  en: 'CHAI BHATTI',  hi: 'चाय भट्टी',      cost: 120,  pos: [-5.8, 0, -5.8], color: '#f97316', reqServed: 0 },
  { id: 'billingDesk',  en: 'BILLING DESK', hi: 'बिलिंग काउंटर',  cost: 120,  pos: [-0.6, 0, -5.8], color: '#3b82f6', reqServed: 0 },
  { id: 'table1',       en: 'TABLE 1',      hi: 'टेबल 1',         cost: 150,  pos: [-3.8, 0, 0.8],  color: '#06b6d4', reqServed: 0 },
  { id: 'trashBin',     en: 'DUSTBIN',      hi: 'कूड़ेदान',        cost: 100,  pos: [-8.2, 0, -2.0], color: '#22c55e', reqServed: 2 },
  { id: 'samosa',       en: 'SAMOSA',       hi: 'समोसा कड़ाही',    cost: 240,  pos: [-5.8, 0, -2.4], color: '#f97316', reqServed: 3 },
  { id: 'table2',       en: 'TABLE 2',      hi: 'टेबल 2 (4-Seat)', cost: 320,  pos: [0.6, 0, 0.8],   color: '#06b6d4', reqServed: 5 },
  { id: 'hrOffice',     en: 'HR OFFICE',    hi: 'HR ऑफिस',        cost: 450,  pos: [7.4, 0, -5.5],  color: '#8b5cf6', reqServed: 6 },
  { id: 'upgradeDesk',  en: 'UPGRADES',     hi: 'अपग्रेड डेस्क',   cost: 500,  pos: [7.4, 0, -2.0],  color: '#eab308', reqServed: 7 },
  { id: 'bistro',       en: 'BISTRO',       hi: 'बिस्ट्रो + फ्रिज', cost: 620,  pos: [-3.8, 0, 3.8],  color: '#06b6d4', reqServed: 9 },
  { id: 'packaging',    en: 'PARCEL',       hi: 'पार्सल काउंटर',   cost: 780,  pos: [4.2, 0, -1.2],  color: '#ef4444', reqServed: 11 },
  { id: 'driveThru',    en: 'DRIVE THRU',   hi: 'ड्राइव थ्रू',     cost: 1050, pos: [5.6, 0, 7.6],   color: '#0284c7', reqServed: 13 },
  { id: 'deliveryZone', en: 'DELIVERY',     hi: 'डिलीवरी ज़ोन',    cost: 1400, pos: [7.5, 0, 2.2],   color: '#ea580c', reqServed: 15 }
];

// =========================================================
// 3. CLEAN PERSISTENT STATE (v3 — FRESH START, NO EXPLOITS)
// =========================================================
const SAVE_KEY = 'chai_ready_3d_v3';
const DEFAULT_STATE = {
  lang: 'en',
  sfx: true,
  haptic: true,
  level: 1,
  maxLevel: 20,
  xp: 0,
  cash: 140,
  gems: 50,
  tokens: 10,
  chips: 5,
  cityIndex: 0,
  playerSpeedLv: 1,
  playerCapLv: 1,
  machineLv: 1,
  tableLv: 1,
  counterSkin: 'wood',
  unlockedSkins: ['wood', 'cyan'],
  dailyDay: 1,
  lastDailyClaim: 0,      // Real 24h cooldown!
  lastFreeShopClaim: 0,   // Real 3m cooldown!
  totalServed: 0,
  totalCleaned: 0,
  totalParcels: 0,
  boostUntil: 0,
  staff: [],
  stepIndex: 0,           // Strict 1-by-1 progression pointer!
  stepPaid: 0,
  lastSave: Date.now()
};

const state = JSON.parse(JSON.stringify(DEFAULT_STATE));
try {
  const saved = JSON.parse(localStorage.getItem(SAVE_KEY) || 'null');
  if (saved) Object.assign(state, saved);
} catch (_) {}

function isUnlocked(id) {
  const idx = UNLOCK_CHAIN.findIndex((s) => s.id === id);
  return idx !== -1 && state.stepIndex > idx;
}

function saveState() {
  state.lastSave = Date.now();
  try { localStorage.setItem(SAVE_KEY, JSON.stringify(state)); } catch (_) {}
}

// =========================================================
// 4. WEB AUDIO SFX
// =========================================================
let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function tone(freq, dur = 0.08, type = 'sine', vol = 0.09, slideTo = null) {
  if (!state.sfx || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const g = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
    g.gain.setValueAtTime(vol, audioCtx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(g); g.connect(audioCtx.destination);
    osc.start(); osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

const SFX = {
  cash:   () => { tone(880, 0.06, 'triangle', 0.09, 1320); setTimeout(() => tone(1320, 0.08, 'sine', 0.07), 50); },
  pick:   () => tone(540, 0.05, 'sine', 0.07, 760),
  serve:  () => tone(680, 0.08, 'triangle', 0.09, 1020),
  trash:  () => tone(240, 0.09, 'sawtooth', 0.05, 120),
  pay:    () => tone(460, 0.035, 'sine', 0.045, 560),
  unlock: () => { tone(523, 0.09, 'triangle', 0.1); setTimeout(() => tone(659, 0.09, 'triangle', 0.1), 80); setTimeout(() => tone(880, 0.16, 'triangle', 0.12), 160); },
  level:  () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.13, 'triangle', 0.11), i * 80)); }
};

function buzz(ms = 16) {
  if (state.haptic && navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} }
}

// =========================================================
// 5. THREE.JS BRIGHT DAYLIGHT SCENE & CAMERA
// =========================================================
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(CITIES[state.cityIndex].lawn);

try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
} catch (_) {}

let frustumSize = 15.5;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
function onResize() {
  const asp = window.innerWidth / window.innerHeight;
  frustumSize = asp < 0.7 ? 17.5 : 14.0;
  camera.left = (-frustumSize * asp) / 2;
  camera.right = (frustumSize * asp) / 2;
  camera.top = frustumSize / 2;
  camera.bottom = -frustumSize / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
onResize();
window.addEventListener('resize', onResize);

scene.add(new THREE.HemisphereLight('#fffaf0', '#6b5b4b', 1.05));
const sunLight = new THREE.DirectionalLight('#fff6e5', 1.55);
sunLight.position.set(14, 24, 14);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 22;
sunLight.shadow.camera.bottom = -22;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// =========================================================
// 6. WORLD SHELL (BRIGHT CLEAN CAFE FLOOR, SIDEWALK, ROAD)
// =========================================================
function makeCheckeredTileTex(c1, c2) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = c2;
  ctx.fillRect(0, 0, 128, 128);
  ctx.fillRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const shopFloorMat = new THREE.MeshStandardMaterial({
  map: makeCheckeredTileTex(CITIES[state.cityIndex].floor, '#e9d7be'),
  roughness: 0.78,
  metalness: 0.03
});
const shopFloor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 16), shopFloorMat);
shopFloor.position.set(0, -0.25, -1);
shopFloor.receiveShadow = true;
scene.add(shopFloor);

const lawnMat = new THREE.MeshStandardMaterial({ color: CITIES[state.cityIndex].lawn, roughness: 0.92 });
const lawn = new THREE.Mesh(new THREE.BoxGeometry(48, 0.4, 42), lawnMat);
lawn.position.set(0, -0.34, 2);
lawn.receiveShadow = true;
scene.add(lawn);

const sidewalk = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.46, 3.2),
  new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85 })
);
sidewalk.position.set(0, -0.28, 8.4);
sidewalk.receiveShadow = true;
scene.add(sidewalk);

const road = new THREE.Mesh(
  new THREE.BoxGeometry(38, 0.44, 4.4),
  new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 })
);
road.position.set(0, -0.30, 12.0);
road.receiveShadow = true;
scene.add(road);

for (let i = -2; i <= 2; i++) {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.8), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  s.rotation.x = -Math.PI / 2;
  s.position.set(i * 0.85, -0.07, 12.0);
  scene.add(s);
}

// Clean Shop Walls
const wallMat = new THREE.MeshStandardMaterial({ color: '#fff7ed', roughness: 0.78 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(20.4, 2.6, 0.35), wallMat);
backWall.position.set(0, 1.3, -9.0);
backWall.receiveShadow = true;
scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.6, 16.0), wallMat);
leftWall.position.set(-10.0, 1.3, -1.0);
leftWall.receiveShadow = true;
scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.6, 16.0), wallMat);
rightWall.position.set(10.0, 1.3, -1.0);
rightWall.receiveShadow = true;
scene.add(rightWall);

// =========================================================
// 7. HD STICKERS, FLAT FLOOR PAD DECALS & FLOATING EMOTES
// =========================================================
const dynamicStickers = [];
function createHDSticker(enText, hiText, bg, fg, w, h, pos, rotY = 0) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide }));
  mesh.position.copy(pos);
  mesh.rotation.y = rotY;
  scene.add(mesh);

  const entry = { c, tex, enText, hiText, bg, fg };
  entry.redraw = () => {
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg; ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg; ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(state.lang === 'hi' ? hiText : enText, c.width / 2, c.height / 2 + 2);
    tex.needsUpdate = true;
  };
  entry.redraw();
  dynamicStickers.push(entry);
  return entry;
}

function drawRRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

function createEmoteSprite(text, bg = '#ffffff', fg = '#1e293b', scale = 1.05) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(scale, scale * 0.38, 1);

  sp.userData.setText = (t, b = bg, f = fg) => {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = b;
    drawRRect(ctx, 14, 14, c.width - 28, c.height - 28, 30);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = f;
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, c.width / 2, c.height / 2 + 2);
    tex.needsUpdate = true;
  };
  sp.userData.setText(text, bg, fg);
  return sp;
}

// Flat Glowing Floor Pad (Never overlaps HUD buttons!)
function createFlatPadMesh(label, remCost, fillHex) {
  const c = document.createElement('canvas');
  c.width = 320; c.height = 320;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(
    new THREE.PlaneGeometry(2.3, 2.3),
    new THREE.MeshBasicMaterial({ map: tex, transparent: true })
  );
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.y = 0.04;

  mesh.userData.redraw = (lbl, rem) => {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, 320, 320);
    ctx.fillStyle = fillHex;
    ctx.globalAlpha = 0.28;
    drawRRect(ctx, 16, 16, 288, 288, 36);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 14;
    drawRRect(ctx, 16, 16, 288, 288, 36);
    ctx.stroke();

    ctx.fillStyle = '#ffffff';
    ctx.font = '900 34px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, 160, 128);

    ctx.fillStyle = '#15803d';
    drawRRect(ctx, 56, 162, 208, 72, 24);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 6;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = '900 40px sans-serif';
    ctx.fillText(`₹ ${rem}`, 160, 212);
    tex.needsUpdate = true;
  };
  mesh.userData.redraw(label, remCost);
  return mesh;
}

// =========================================================
// 8. SAFE SEQUENTIAL .GLB LOADER WITH FALLBACK KEY SUPPORT
// =========================================================
const loader = new GLTFLoader();
const modelTemplates = {};
const pendingSwaps = {};
let loadedCount = 0;
const totalModels = Object.keys(MODEL_SPECS).length;

function normalizeModel(root, targetH) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size); box.getCenter(center);
  const s = targetH / Math.max(size.y, 0.001);
  const holder = new THREE.Group();
  const inner = root.clone(true);
  inner.scale.setScalar(s);
  inner.position.set(-center.x * s, -box.min.y * s, -center.z * s);
  inner.traverse((c) => { if (c.isMesh) { c.castShadow = true; c.receiveShadow = true; } });
  holder.add(inner);
  return holder;
}

function makeTempMesh(spec) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(spec.h * 0.65, spec.h, spec.h * 0.65),
    new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.55 })
  );
  m.position.y = spec.h / 2;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

function tintObj(obj, hex) {
  obj.userData.tintHex = hex;
  const col = new THREE.Color(hex);
  obj.traverse((c) => {
    if (c.isMesh && c.material) {
      c.material = c.material.clone();
      if (c.material.color) c.material.color.lerp(col, 0.35);
    }
  });
}

function spawnModel(key, pos = new THREE.Vector3(), rotY = 0, scaleMul = 1) {
  const spec = MODEL_SPECS[key];
  const wrap = new THREE.Group();
  wrap.position.copy(pos);
  wrap.rotation.y = rotY;
  wrap.scale.setScalar(scaleMul);

  const tpl = modelTemplates[key] || (spec.fallbackKey && modelTemplates[spec.fallbackKey]);
  if (tpl) {
    wrap.add(tpl.clone(true));
  } else {
    const fb = makeTempMesh(spec);
    wrap.add(fb);
    if (!pendingSwaps[key]) pendingSwaps[key] = [];
    pendingSwaps[key].push({ wrap, fb });
  }
  return wrap;
}

function swapPending(key, template) {
  const list = pendingSwaps[key];
  if (!list || !template) return;
  list.forEach(({ wrap, fb }) => {
    wrap.remove(fb);
    const clone = template.clone(true);
    wrap.add(clone);
    if (wrap.userData.tintHex) tintObj(clone, wrap.userData.tintHex);
  });
  delete pendingSwaps[key];
}

async function streamModels() {
  for (const key of Object.keys(MODEL_SPECS)) {
    const spec = MODEL_SPECS[key];
    await new Promise((resolve) => {
      let doneFlag = false;
      const fin = () => { if (!doneFlag) { doneFlag = true; resolve(); } };
      const t = setTimeout(fin, 12000);

      loader.load(
        `./models/${spec.file}`,
        (gltf) => {
          clearTimeout(t);
          modelTemplates[key] = normalizeModel(gltf.scene, spec.h);
          loadedCount++;
          swapPending(key, modelTemplates[key]);
          // Also satisfy any fallback dependents
          Object.keys(MODEL_SPECS).forEach((k2) => {
            if (MODEL_SPECS[k2].fallbackKey === key && !modelTemplates[k2]) {
              swapPending(k2, modelTemplates[key]);
            }
          });
          fin();
        },
        undefined,
        () => {
          clearTimeout(t);
          if (spec.fallbackKey && modelTemplates[spec.fallbackKey]) {
            modelTemplates[key] = modelTemplates[spec.fallbackKey];
            swapPending(key, modelTemplates[key]);
          }
          fin();
        }
      );
    });
  }
}

// =========================================================
// 9. ARTICULATED CASUAL CHARACTERS + 3D GUIDING ARROW
// =========================================================
function createArticulatedChar(shirtHex, apronHex = null, capHex = null) {
  const g = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: '#f1c29b', roughness: 0.55 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtHex, roughness: 0.45 });
  const pantsMat = new THREE.MeshStandardMaterial({ color: '#1e293b', roughness: 0.7 });

  const leftLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 4, 8), pantsMat);
  leftLeg.position.set(-0.14, 0.25, 0); leftLeg.castShadow = true;
  const rightLeg = new THREE.Mesh(new THREE.CapsuleGeometry(0.11, 0.28, 4, 8), pantsMat);
  rightLeg.position.set(0.14, 0.25, 0); rightLeg.castShadow = true;
  g.add(leftLeg, rightLeg);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.42, 6, 12), shirtMat);
  torso.position.y = 0.80; torso.castShadow = true;
  g.add(torso);

  if (apronHex) {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.12), new THREE.MeshStandardMaterial({ color: apronHex, roughness: 0.5 }));
    apron.position.set(0, 0.72, 0.22);
    g.add(apron);
  }

  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.30, 4, 8), shirtMat);
  leftArm.position.set(-0.36, 0.80, 0);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.30, 4, 8), shirtMat);
  rightArm.position.set(0.36, 0.80, 0);
  g.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), skinMat);
  head.position.y = 1.42; head.castShadow = true;
  g.add(head);

  // Cute Eyes
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat);
  e1.position.set(-0.09, 1.44, 0.23);
  const e2 = e1.clone(); e2.position.x = 0.09;
  g.add(e1, e2);

  if (capHex) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.4 }));
    cap.position.y = 1.46;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.26), new THREE.MeshStandardMaterial({ color: capHex }));
    brim.position.set(0, 1.48, 0.22);
    g.add(cap, brim);
  }

  g.userData.animParts = { leftLeg, rightLeg, leftArm, rightArm, phase: 0 };
  return g;
}

function animateWalk(charMesh, moving, dt) {
  const p = charMesh.userData.animParts;
  if (!p) return;
  if (moving) {
    p.phase += dt * 13;
    const s = Math.sin(p.phase) * 0.55;
    p.leftLeg.rotation.x = s;
    p.rightLeg.rotation.x = -s;
    p.leftArm.rotation.x = -s * 0.8;
    p.rightArm.rotation.x = s * 0.8;
  } else {
    p.leftLeg.rotation.x *= 0.8;
    p.rightLeg.rotation.x *= 0.8;
    p.leftArm.rotation.x *= 0.8;
    p.rightArm.rotation.x *= 0.8;
  }
}

const player = createArticulatedChar('#ef4444', '#ffffff', '#b91c1c');
player.position.set(0, 0, 8.2);
scene.add(player);

// Golden Guiding Floor Arrow under Player!
const guideArrowGroup = new THREE.Group();
const arrowCone = new THREE.Mesh(
  new THREE.ConeGeometry(0.24, 0.55, 3),
  new THREE.MeshBasicMaterial({ color: '#facc15' })
);
arrowCone.rotation.x = Math.PI / 2;
arrowCone.position.set(0, 0.08, 1.15);
guideArrowGroup.add(arrowCone);
scene.add(guideArrowGroup);

const playerStack = new THREE.Group();
playerStack.position.set(0, 0.95, 0.48);
player.add(playerStack);
const playerCarry = [];

function getMaxCarry() {
  return 3 + state.playerCapLv + (Date.now() < state.boostUntil ? 2 : 0);
}

function pushCarry(type) {
  if (playerCarry.length >= getMaxCarry()) return false;
  const keyMap = { chai: 'kulhad_chai', samosa: 'samosa_plate', parcel: 'parcel_box', delivery: 'delivery_box', dirty: 'samosa_plate' };
  const m = spawnModel(keyMap[type] || 'kulhad_chai', new THREE.Vector3(0, playerCarry.length * 0.34, 0), 0, type === 'dirty' ? 0.78 : 0.92);
  if (type === 'dirty') tintObj(m, '#64748b');
  playerStack.add(m);
  playerCarry.push({ type, mesh: m });
  SFX.pick();
  updateCarryUI();
  return true;
}

function popCarry(wanted = null) {
  let idx = -1;
  if (wanted) {
    for (let i = playerCarry.length - 1; i >= 0; i--) { if (playerCarry[i].type === wanted) { idx = i; break; } }
  } else if (playerCarry.length > 0) idx = playerCarry.length - 1;
  if (idx === -1) return null;
  const [it] = playerCarry.splice(idx, 1);
  playerStack.remove(it.mesh);
  playerCarry.forEach((x, k) => { x.mesh.position.y = k * 0.34; });
  updateCarryUI();
  return it.type;
}

function updateCarryUI() {
  const b = document.getElementById('carryBadge');
  if (playerCarry.length === 0) b.classList.add('hidden');
  else {
    b.classList.remove('hidden');
    b.textContent = `${state.lang === 'hi' ? 'हाथ में' : 'Stack'} ${playerCarry.length}/${getMaxCarry()}`;
  }
}

// =========================================================
// 10. VFX & POP-IN ANIMATIONS
// =========================================================
const vfxList = [];
const popAnims = [];
function spawnBurst(pos, hex = '#fbbf24', count = 16) {
  const geo = new THREE.BoxGeometry(0.15, 0.15, 0.15);
  const mat = new THREE.MeshBasicMaterial({ color: hex });
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(geo, mat);
    p.position.copy(pos).add(new THREE.Vector3(0, 0.7, 0));
    scene.add(p);
    vfxList.push({ mesh: p, vel: new THREE.Vector3((Math.random() - 0.5) * 5, 3 + Math.random() * 4, (Math.random() - 0.5) * 5), life: 0.75 });
  }
}
function popIn(obj) { obj.scale.setScalar(0.01); obj.userData.popT = 0; popAnims.push(obj); }

// =========================================================
// 11. WORLD BUILDER — STRICTLY ONE PAD AT A TIME!
// =========================================================
const diningTables = [];
const cashPiles = [];
const floorBonuses = [];
const staffEntities = [];
const chaiStock = [];
const samosaStock = [];
const parcelStock = [];
const deliveryStock = [];
const driveThruCars = [];

let chaiBadge, samosaBadge, parcelBadge, deliveryBadge;
let servingCounterObj = null;
let activePad = null;

function addCashDrop(pos, amount) {
  const m = spawnModel('rupee_bundle', pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.45, 0.02, (Math.random() - 0.5) * 0.45)), Math.random() * Math.PI, 1.15);
  scene.add(m);
  cashPiles.push({ mesh: m, pos: m.position.clone(), amount });
}

function applyCounterSkin() {
  if (!servingCounterObj) return;
  const sk = COUNTER_SKINS.find((s) => s.id === state.counterSkin) || COUNTER_SKINS[0];
  if (sk.id !== 'wood') tintObj(servingCounterObj, sk.tint);
}

function buildStepObject(id, animate = true) {
  const anim = (o) => { if (animate) popIn(o); return o; };

  if (id === 'gate') {
    const arch = anim(spawnModel('entrance_arch', new THREE.Vector3(0, 0, 6.9), 0, 1.08));
    scene.add(arch);
    createHDSticker('WELCOME TAPRI', 'स्वागत टपरी', '#7c2d12', '#fde68a', 2.4, 0.58, new THREE.Vector3(0, 3.0, 7.05));
    scene.add(anim(spawnModel('potted_plant', new THREE.Vector3(-3.0, 0, 6.8), 0, 1.05)));
    scene.add(anim(spawnModel('potted_plant', new THREE.Vector3(3.0, 0, 6.8), 0, 1.05)));
    if (animate) {
      spawnBurst(new THREE.Vector3(0, 1.2, 6.9), '#ef4444', 20);
      spawnBurst(new THREE.Vector3(0, 1.5, 6.9), '#fbbf24', 20);
      showToast(state.lang === 'hi' ? '🎉 टपरी का उद्घाटन!' : '🎉 Grand Opening Ribbon Cut!');
    }
  } else if (id === 'chaiStation') {
    scene.add(anim(spawnModel('prep_counter', new THREE.Vector3(-5.8, 0, -5.8), Math.PI / 2, 1.1)));
    scene.add(anim(spawnModel('chai_machine', new THREE.Vector3(-5.8, 1.08, -5.8), Math.PI / 2, 1.0)));
    chaiBadge = createEmoteSprite('CHAI 0/6', '#7c2d12', '#fde68a', 1.35);
    chaiBadge.position.set(-5.8, 2.55, -5.8);
    scene.add(chaiBadge);
  } else if (id === 'billingDesk') {
    servingCounterObj = anim(spawnModel('serving_counter', new THREE.Vector3(-0.6, 0, -5.8), 0, 1.15));
    scene.add(servingCounterObj);
    applyCounterSkin();
    if (animate) showToast(state.lang === 'hi' ? '🚶 ग्राहक आने शुरू हो गए!' : '🚶 Customers are coming in!');
  } else if (id === 'table1') {
    const g = new THREE.Group(); g.position.set(-3.8, 0, 0.8);
    g.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.05));
    g.add(spawnModel('chair', new THREE.Vector3(-1.1, 0, 0), Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(1.1, 0, 0), -Math.PI / 2, 1.0));
    scene.add(anim(g));
    diningTables.push({ id: 'table1', pos: new THREE.Vector3(-3.8, 0, 0.8), seat: new THREE.Vector3(-4.9, 0, 0.8), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'trashBin') {
    scene.add(anim(spawnModel('trash_bin', new THREE.Vector3(-8.2, 0, -2.0), Math.PI / 2, 1.05)));
    scene.add(anim(spawnModel('cleaner_cart', new THREE.Vector3(-8.2, 0, 0.6), Math.PI / 3, 1.0)));
  } else if (id === 'samosa') {
    scene.add(anim(spawnModel('prep_counter', new THREE.Vector3(-5.8, 0, -2.4), Math.PI / 2, 1.1)));
    scene.add(anim(spawnModel('kadhai_samosa', new THREE.Vector3(-5.8, 1.08, -2.4), Math.PI / 2, 1.0)));
    samosaBadge = createEmoteSprite('SAMOSA 0/6', '#9a3412', '#fde68a', 1.4);
    samosaBadge.position.set(-5.8, 2.55, -2.4);
    scene.add(samosaBadge);
  } else if (id === 'table2') {
    const g = new THREE.Group(); g.position.set(0.6, 0, 0.8);
    g.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.25));
    g.add(spawnModel('chair', new THREE.Vector3(-1.3, 0, 0), Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(1.3, 0, 0), -Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(0, 0, 1.05), Math.PI, 1.0));
    scene.add(anim(g));
    diningTables.push({ id: 'table2', pos: new THREE.Vector3(0.6, 0, 0.8), seat: new THREE.Vector3(-0.7, 0, 0.8), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'hrOffice') {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(0.24, 2.3, 6.2), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.7 }));
    wall.position.set(5.2, 1.15, -5.8);
    scene.add(wall);
    scene.add(anim(spawnModel('office_desk', new THREE.Vector3(7.5, 0, -5.8), -Math.PI / 2, 1.05)));
    scene.add(anim(spawnModel('office_bookshelf', new THREE.Vector3(8.7, 0, -8.1), 0, 1.05)));
    if (animate) showToast('👔 HR Tab Unlocked! Hire Staff Now!');
  } else if (id === 'upgradeDesk') {
    scene.add(anim(spawnModel('cash_safe', new THREE.Vector3(7.4, 0, -2.0), -Math.PI / 2, 1.05)));
    if (animate) showToast('⚡ Upgrades & Skins Unlocked!');
  } else if (id === 'bistro') {
    scene.add(anim(spawnModel('bistro_table', new THREE.Vector3(-3.8, 0, 3.8), 0, 1.05)));
    scene.add(anim(spawnModel('chair', new THREE.Vector3(-4.8, 0, 3.8), Math.PI / 2, 0.95)));
    scene.add(anim(spawnModel('beverage_cooler', new THREE.Vector3(-8.6, 0, -5.8), Math.PI / 2, 1.05)));
    createHDSticker('COLD DRINKS', 'ठंडा पेय', '#0369a1', '#ffffff', 1.1, 0.32, new THREE.Vector3(-8.0, 2.0, -5.8), Math.PI / 2);
    diningTables.push({ id: 'bistro', pos: new THREE.Vector3(-3.8, 0, 3.8), seat: new THREE.Vector3(-4.8, 0, 3.8), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'packaging') {
    scene.add(anim(spawnModel('packaging_table', new THREE.Vector3(4.2, 0, -1.2), -Math.PI / 2, 1.1)));
    scene.add(anim(spawnModel('pickup_counter', new THREE.Vector3(4.2, 0, 2.2), -Math.PI / 2, 1.05)));
    createHDSticker('PICKUP', 'पार्सल पिकअप', '#1e3a8a', '#ffffff', 1.5, 0.38, new THREE.Vector3(3.6, 1.65, 2.2), -Math.PI / 2);
    parcelBadge = createEmoteSprite('PARCEL 0/6', '#991b1b', '#fde68a', 1.35);
    parcelBadge.position.set(4.2, 2.35, -1.2);
    scene.add(parcelBadge);
  } else if (id === 'driveThru') {
    scene.add(anim(spawnModel('drivethru_board', new THREE.Vector3(-6.2, 0, 9.2), 0, 1.05)));
    scene.add(anim(spawnModel('drivethru_window', new THREE.Vector3(5.6, 0, 7.6), 0, 1.05)));
    createHDSticker('DRIVE THRU', 'ड्राइव थ्रू', '#0f172a', '#38bdf8', 1.9, 0.48, new THREE.Vector3(-6.2, 2.3, 9.55));
    createHDSticker('ORDER PICKUP', 'ऑर्डर पिकअप', '#1e3a8a', '#fde68a', 2.0, 0.45, new THREE.Vector3(5.6, 2.5, 8.95));
    spawnDriveThruVehicle();
  } else if (id === 'deliveryZone') {
    scene.add(anim(spawnModel('delivery_conveyor', new THREE.Vector3(7.5, 0, 2.2), -Math.PI / 2, 1.05)));
    deliveryBadge = createEmoteSprite('DELIVERY 0/6', '#1d4ed8', '#fde68a', 1.4);
    deliveryBadge.position.set(7.5, 2.4, 2.2);
    scene.add(deliveryBadge);
  }
  updateDockLocks();
}

function refreshActivePad() {
  if (activePad) { scene.remove(activePad.mesh); activePad = null; }
  if (state.stepIndex >= UNLOCK_CHAIN.length) return;
  const def = UNLOCK_CHAIN[state.stepIndex];
  if (state.totalServed < def.reqServed) return; // Wait until player serves required customers!

  const rem = Math.max(0, def.cost - state.stepPaid);
  const mesh = createFlatPadMesh(state.lang === 'hi' ? def.hi : def.en, rem, def.color);
  mesh.position.set(def.pos[0], 0.04, def.pos[2]);
  scene.add(mesh);
  activePad = { def, mesh, pos: new THREE.Vector3(...def.pos) };
}

function initWorld() {
  // Rebuild only steps already unlocked
  for (let i = 0; i < state.stepIndex && i < UNLOCK_CHAIN.length; i++) {
    buildStepObject(UNLOCK_CHAIN[i].id, false);
  }
  // If brand new game, drop starter cash bundle outside entrance!
  if (state.stepIndex === 0) {
    addCashDrop(new THREE.Vector3(0, 0, 7.8), 100);
    addCashDrop(new THREE.Vector3(0.65, 0, 7.8), 120);
  }
  state.staff.forEach((s) => spawnStaffEntity(s.id, s.lv));
  refreshActivePad();
  updateDockLocks();
}

// =========================================================
// 12. CUSTOMERS, DRIVE-THRU & STAFF AI
// =========================================================
const customers = [];
const SHIRT_PALETTE = ['#3b82f6', '#10b981', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b'];

function spawnCustomer() {
  if (!isUnlocked('billingDesk')) return; // No customers before billing desk opens!
  const cap = isUnlocked('table2') ? 5 : 3;
  if (customers.length >= cap) return;

  const isLive = state.level >= 3 && Math.random() < 0.16;
  const isSleeper = diningTables.length > 0 && Math.random() < 0.22;
  const mesh = createArticulatedChar(isLive ? '#ec4899' : SHIRT_PALETTE[Math.floor(Math.random() * SHIRT_PALETTE.length)], null, isLive ? '#111827' : null);
  mesh.position.set(-0.4 + (Math.random() - 0.5) * 1.2, 0, 9.2);
  scene.add(mesh);

  const want = (isUnlocked('samosa') && Math.random() < 0.45) ? 'samosa' : 'chai';
  const badge = createEmoteSprite(isLive ? '🔴 LIVE' : (want === 'chai' ? '☕' : '🥟'), isLive ? '#dc2626' : '#ffffff', isLive ? '#ffffff' : '#1e293b', isLive ? 1.3 : 0.9);
  badge.position.set(0, 2.15, 0);
  mesh.add(badge);

  customers.push({ mesh, badge, want, isLive, isSleeper, state: 'toCounter', patience: 30, eatTimer: 4.5, table: null });
}

function spawnDriveThruVehicle() {
  if (!isUnlocked('driveThru') || driveThruCars.length >= 2) return;
  const isAuto = Math.random() < 0.45;
  const m = spawnModel(isAuto ? 'auto_rickshaw' : 'indian_car', new THREE.Vector3(-14, 0, 12.0), Math.PI / 2, 1.05);
  if (!isAuto) tintObj(m, ['#ef4444', '#3b82f6', '#facc15', '#ffffff'][Math.floor(Math.random() * 4)]);
  const badge = createEmoteSprite('📦 ORDER', '#0284c7', '#ffffff', 1.35);
  badge.position.set(0, 2.5, 0);
  m.add(badge);
  scene.add(m);
  driveThruCars.push({ mesh: m, badge, stage: 'driveIn', stopX: 5.6 - driveThruCars.length * 4.6 });
}

function spawnStaffEntity(id, lv) {
  const def = STAFF_ROSTER.find((r) => r.id === id);
  if (!def) return;
  const ex = staffEntities.find((e) => e.id === id);
  if (ex) { ex.lv = lv; ex.badge.userData.setText(`LV.${lv}`, '#2563eb', '#ffffff'); return; }
  const mesh = createArticulatedChar(def.color, '#ffffff', '#1e293b');
  mesh.position.set(6.4, 0, -4.5);
  const badge = createEmoteSprite(`LV.${lv}`, '#2563eb', '#ffffff', 1.0);
  badge.position.set(0, 2.15, 0);
  mesh.add(badge);
  scene.add(mesh);
  staffEntities.push({ id, role: def.role, lv, mesh, badge, target: new THREE.Vector3(-1, 0, -3), timer: 0 });
}

// =========================================================
// 13. JOYSTICK & KEYBOARD CONTROLS
// =========================================================
const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
const joyZone = document.getElementById('joyZone');
const joyKnob = document.getElementById('joyKnob');
const keys = {};

window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; initAudio(); });
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  joy.active = true; joy.id = e.pointerId;
  joy.ox = e.clientX; joy.oy = e.clientY;
  joy.dx = 0; joy.dy = 0;
  joyZone.style.left = `${e.clientX}px`;
  joyZone.style.top = `${e.clientY}px`;
  joyKnob.style.transform = 'translate(0px, 0px)';
  joyZone.classList.remove('hidden');
});

window.addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  const vx = e.clientX - joy.ox, vy = e.clientY - joy.oy;
  const maxR = 40, len = Math.hypot(vx, vy), cl = Math.min(len, maxR);
  const nx = len > 1 ? vx / len : 0, ny = len > 1 ? vy / len : 0;
  joy.dx = nx * (cl / maxR); joy.dy = ny * (cl / maxR);
  joyKnob.style.transform = `translate(${nx * cl}px, ${ny * cl}px)`;
});

function stopJoy(e) {
  if (!joy.active || e.pointerId !== joy.id) return;
  joy.active = false; joy.dx = 0; joy.dy = 0;
  joyZone.classList.add('hidden');
}
window.addEventListener('pointerup', stopJoy);
window.addEventListener('pointercancel', stopJoy);

// =========================================================
// 14. LEVEL 1–20 XP, DOCK LOCKS & MISSION GUIDE
// =========================================================
function xpForLevel(lv) { return 90 + lv * 55; }

function gainXP(amt) {
  if (state.level >= state.maxLevel) return;
  state.xp += amt;
  while (state.xp >= xpForLevel(state.level) && state.level < state.maxLevel) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    state.gems += 5; state.chips += 1; state.tokens += 2;
    SFX.level(); buzz(30);
    spawnBurst(player.position, '#facc15', 22);
    showToast(state.lang === 'hi' ? `⭐ लेवल ${state.level} पूरा! +5 💎` : `⭐ Level ${state.level}! +5 💎 +1 ⚙️`);
  }
  updateHUD(); saveState();
}

function updateDockLocks() {
  const hrBtn = document.getElementById('btnHR');
  const upBtn = document.getElementById('btnUpgrade');
  const skBtn = document.getElementById('btnSkins');

  const hrOpen = isUnlocked('hrOffice');
  hrBtn.classList.toggle('locked', !hrOpen);
  hrBtn.querySelector('.d-ico').textContent = hrOpen ? '👔' : '🔒';

  const upOpen = isUnlocked('upgradeDesk');
  upBtn.classList.toggle('locked', !upOpen);
  upBtn.querySelector('.d-ico').textContent = upOpen ? '⚡' : '🔒';

  skBtn.classList.toggle('locked', !upOpen);
  skBtn.querySelector('.d-ico').textContent = upOpen ? '🎨' : '🔒';
}

function getGuideTarget() {
  const hi = state.lang === 'hi';
  if (cashPiles.length > 0 && state.stepIndex === 0) {
    return { txt: hi ? 'बाहर पड़े पैसे उठाएं (₹)' : 'Collect starter ₹ Cash outside!', pos: cashPiles[0].pos };
  }
  if (activePad) {
    const d = activePad.def;
    const rem = Math.max(0, d.cost - state.stepPaid);
    return { txt: hi ? `${d.hi} खोलें (₹${rem})` : `Unlock ${d.en} (₹${rem})`, pos: activePad.pos };
  }
  if (state.stepIndex < UNLOCK_CHAIN.length) {
    const next = UNLOCK_CHAIN[state.stepIndex];
    if (state.totalServed < next.reqServed) {
      return {
        txt: hi ? `ग्राहकों को चाय/समोसा दें (${state.totalServed}/${next.reqServed})` : `Serve Customers (${state.totalServed}/${next.reqServed})`,
        pos: playerCarry.length > 0 ? new THREE.Vector3(-0.6, 0, -5.8) : new THREE.Vector3(-5.8, 0, -5.8)
      };
    }
  }
  if (state.level < 20) {
    return { txt: hi ? `नई सिटी के लिए Level 20 तक पहुँचें (${state.level}/20)` : `Reach Level 20 for Next City (${state.level}/20)`, pos: new THREE.Vector3(-0.6, 0, -5.8) };
  }
  return { txt: hi ? '🎉 Level 20 पूरा! Map से नई शॉप खोलें!' : '🎉 Level 20 Done! Open Next City in Map!', pos: new THREE.Vector3(0, 0, 0) };
}

function formatTimer(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  if (h > 0) return `${h}h ${m}m`;
  return `${m}m ${sec}s`;
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), 2400);
}

function updateHUD() {
  const req = xpForLevel(state.level);
  document.getElementById('levelBadge').textContent = state.level;
  const pct = state.level >= state.maxLevel ? 100 : Math.min(100, Math.round((state.xp / req) * 100));
  document.getElementById('xpFill').style.width = `${pct}%`;
  document.getElementById('xpText').textContent = state.level >= state.maxLevel ? 'MAX 20' : `${state.xp}/${req}`;
  document.getElementById('cashVal').textContent = Math.floor(state.cash);
  document.getElementById('gemsVal').textContent = Math.floor(state.gems);
  document.getElementById('tokensVal').textContent = Math.floor(state.tokens);
  document.getElementById('chipsVal').textContent = Math.floor(state.chips);
  document.getElementById('langTag').textContent = state.lang === 'hi' ? 'हिं' : 'EN';
  document.getElementById('missionText').textContent = getGuideTarget().txt;

  // Daily 24h cooldown tag
  const dailyRem = (state.lastDailyClaim + 86400000) - Date.now();
  const dBtn = document.getElementById('btnDaily');
  if (dailyRem > 0) {
    document.getElementById('dailyTimerTag').textContent = formatTimer(dailyRem);
    dBtn.classList.remove('notif-bang');
  } else {
    document.getElementById('dailyTimerTag').textContent = 'DAILY';
    dBtn.classList.add('notif-bang');
  }

  // Boost timer
  const remBoost = Math.max(0, Math.ceil((state.boostUntil - Date.now()) / 1000));
  const bBtn = document.getElementById('btnBoost');
  if (remBoost > 0) {
    bBtn.classList.add('active');
    document.getElementById('boostTag').textContent = `${remBoost}s`;
  } else {
    bBtn.classList.remove('active');
    document.getElementById('boostTag').textContent = '2X';
  }
}

// =========================================================
// 15. GLOSSY CASUAL MODALS (ZERO EXPLOITS!)
// =========================================================
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
document.getElementById('closeModal').onclick = () => modalOverlay.classList.add('hidden');

function openModal(title, html) {
  modalTitle.textContent = title;
  modalBody.innerHTML = html;
  modalOverlay.classList.remove('hidden');
}

// Triggers ONLY automatically after genuine away time (> 60 sec)
function openOfflineReward(awaySec) {
  const baseAmt = Math.round(80 + state.level * 22 + Math.min(3600, awaySec) * 0.25);
  openModal(
    '🎁 OFFLINE REWARD',
    `
      <div class="offline-hero">
        <div class="offline-gift">🎁💵</div>
        <div style="font-size:12px;font-weight:800;color:#78350f">Welcome back! Tapri earned while you were away</div>
        <div class="offline-amt">₹ ${baseAmt}</div>
      </div>
      <div class="split-2">
        <button class="g-btn g-orange" id="offGems"><span class="x2-tag">REWARD x2</span>💎 30</button>
        <button class="g-btn g-blue" id="offFree"><span class="x2-tag">REWARD x2</span>▶ FREE</button>
      </div>
      <button class="claim-link" id="offClaim">CLAIM ₹${baseAmt}</button>
    `
  );
  const done = (amt) => {
    state.cash += amt;
    saveState(); // Resets lastSave so it cannot be claimed twice!
    SFX.cash(); gainXP(20);
    modalOverlay.classList.add('hidden');
  };
  document.getElementById('offClaim').onclick = () => done(baseAmt);
  document.getElementById('offGems').onclick = () => {
    if (state.gems < 30) return showToast('Need 30 💎 Gems!');
    state.gems -= 30; done(baseAmt * 2);
  };
  document.getElementById('offFree').onclick = () => done(baseAmt * 2);
}

// 7-Day Daily Calendar with REAL 24-Hour Cooldown!
function openDailyModal() {
  const now = Date.now();
  const rem = (state.lastDailyClaim + 86400000) - now;
  const canClaim = rem <= 0;

  const tiles = DAILY_REWARDS.map((r) => {
    const done = r.day < state.dailyDay;
    const curr = r.day === state.dailyDay;
    return `
      <div class="day-tile ${done ? 'done' : ''} ${curr ? 'curr' : ''} ${r.day === 7 ? 'day7' : ''}">
        <div style="color:#b45309">DAY ${r.day}</div>
        <div style="font-size:16px;margin:3px 0">${done ? '✅' : '🎁'}</div>
        <div>₹${r.cash}</div>
        <div style="color:#db2777">+${r.gems} 💎</div>
      </div>
    `;
  }).join('');

  const todayDef = DAILY_REWARDS[state.dailyDay - 1];
  openModal(
    '📅 7-DAY DAILY REWARD',
    `
      <div class="day-grid">${tiles}</div>
      <button class="g-btn g-green" style="width:100%" id="claimDailyBtn" ${canClaim ? '' : 'disabled'}>
        ${canClaim ? `CLAIM DAY ${state.dailyDay} (₹${todayDef.cash} + ${todayDef.gems}💎)` : `Next Reward in ${formatTimer(rem)}`}
      </button>
    `
  );
  if (canClaim) {
    document.getElementById('claimDailyBtn').onclick = () => {
      state.cash += todayDef.cash;
      state.gems += todayDef.gems;
      state.lastDailyClaim = Date.now();
      state.dailyDay = (state.dailyDay % 7) + 1;
      SFX.level(); gainXP(25); saveState(); updateHUD();
      openDailyModal();
    };
  }
}

// Shop with REAL 3-Minute Cooldown on Free Pack!
function openShopModal() {
  const rem = (state.lastFreeShopClaim + 180000) - Date.now();
  const canFree = rem <= 0;
  openModal(
    '🏪 TAPRI SHOP',
    `
      <div class="item-card">
        <div><b>💵 Starter Cash Bundle</b><small>Exchange 15 💎 → ₹500</small></div>
        <button class="g-btn g-orange" id="buyCashBtn">15 💎</button>
      </div>
      <div class="item-card">
        <div><b>☕ Free Tapri Gift Pack</b><small>+5 ☕ Tokens &amp; +5 💎 (3 min cooldown)</small></div>
        <button class="g-btn g-blue" id="freeGiftBtn" ${canFree ? '' : 'disabled'}>${canFree ? '▶ FREE' : formatTimer(rem)}</button>
      </div>
    `
  );
  document.getElementById('buyCashBtn').onclick = () => {
    if (state.gems < 15) return showToast('Need 15 💎 Gems!');
    state.gems -= 15; state.cash += 500; SFX.cash(); updateHUD(); saveState(); openShopModal();
  };
  if (canFree) {
    document.getElementById('freeGiftBtn').onclick = () => {
      state.tokens += 5; state.gems += 5;
      state.lastFreeShopClaim = Date.now();
      SFX.cash(); updateHUD(); saveState(); openShopModal();
    };
  }
}

function openHRModal() {
  if (!isUnlocked('hrOffice')) return showToast('🔒 Unlock HR Office pad first!');
  const rows = STAFF_ROSTER.map((r) => {
    const hired = state.staff.find((s) => s.id === r.id);
    const cost = hired ? Math.round(r.cost * (0.7 + hired.lv * 0.5)) : r.cost;
    const pct = hired ? Math.min(100, hired.lv * 20) : 0;
    return `
      <div class="item-card">
        <div style="flex:1">
          <b>${r.name} ${hired ? `<span style="color:#ea580c">LV.${hired.lv}</span>` : ''}</b>
          <small>${hired ? 'Speed & Capacity Upgraded' : `Hire for ₹${r.cost}`}</small>
          <div class="stat-bg"><div class="stat-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="g-btn ${hired ? 'g-blue' : 'g-green'}" data-hr="${r.id}">${hired ? `⬆ ₹${cost}` : `HIRE ₹${r.cost}`}</button>
      </div>
    `;
  }).join('');
  openModal('👔 HR STAFF OFFICE', rows);
  modalBody.querySelectorAll('[data-hr]').forEach((b) => {
    b.onclick = () => {
      const def = STAFF_ROSTER.find((r) => r.id === b.dataset.hr);
      const hired = state.staff.find((s) => s.id === def.id);
      const cost = hired ? Math.round(def.cost * (0.7 + hired.lv * 0.5)) : def.cost;
      if (state.cash < cost) return showToast('Not enough ₹ Cash!');
      state.cash -= cost;
      if (hired) { hired.lv++; spawnStaffEntity(hired.id, hired.lv); }
      else { state.staff.push({ id: def.id, lv: 1 }); spawnStaffEntity(def.id, 1); }
      SFX.unlock(); gainXP(35); openHRModal();
    };
  });
}

function openUpgradeModal() {
  if (!isUnlocked('upgradeDesk')) return showToast('🔒 Unlock Upgrade Desk first!');
  const cS = 120 * state.playerSpeedLv, cC = 140 * state.playerCapLv, cM = 180 * state.machineLv, cT = 200 * state.tableLv;
  openModal(
    '⚡ UPGRADE STATION',
    `
      <div class="item-card"><div><b>👟 Walk Speed (Lv.${state.playerSpeedLv})</b><small>Faster shop movement</small></div><button class="g-btn g-orange" id="uSpd">₹${cS}</button></div>
      <div class="item-card"><div><b>🧤 Carry Stack (Lv.${state.playerCapLv})</b><small>Max Stack: ${getMaxCarry()}</small></div><button class="g-btn g-orange" id="uCap">₹${cC}</button></div>
      <div class="item-card"><div><b>🔥 Machine Speed (Lv.${state.machineLv})</b><small>Faster Chai &amp; Samosa</small></div><button class="g-btn g-orange" id="uMach">₹${cM}</button></div>
      <div class="item-card"><div><b>🪑 Table &amp; Seats (Lv.${state.tableLv})</b><small>+25% extra ₹ tip</small></div><button class="g-btn g-orange" id="uTab">₹${cT}</button></div>
    `
  );
  const buy = (cost, fn) => {
    if (state.cash < cost) return showToast('Not enough ₹ Cash!');
    state.cash -= cost; fn(); SFX.unlock(); gainXP(30); openUpgradeModal();
  };
  document.getElementById('uSpd').onclick = () => buy(cS, () => state.playerSpeedLv++);
  document.getElementById('uCap').onclick = () => buy(cC, () => state.playerCapLv++);
  document.getElementById('uMach').onclick = () => buy(cM, () => state.machineLv++);
  document.getElementById('uTab').onclick = () => buy(cT, () => state.tableLv++);
}

function openSkinsModal() {
  if (!isUnlocked('upgradeDesk')) return showToast('🔒 Unlock Upgrade Desk first!');
  const cards = COUNTER_SKINS.map((sk) => {
    const owned = state.unlockedSkins.includes(sk.id);
    const active = state.counterSkin === sk.id;
    return `
      <div class="skin-card ${sk.hot ? 'hot' : ''}">
        <div style="font-size:10px;font-weight:900;color:${sk.hot ? '#ea580c' : '#64748b'}">${sk.hot ? '🔥 HOT' : 'CLASSIC'}</div>
        <div class="swatch" style="background:${sk.swatch}"></div>
        <b style="font-size:11px">${sk.name}</b>
        <small style="font-size:10px;color:#16a34a">+${Math.round(sk.speedBonus * 100)}% Speed</small>
        <button class="g-btn ${active ? 'g-green' : 'g-orange'}" data-skin="${sk.id}">${active ? 'ACTIVE' : (owned ? 'EQUIP' : `💎 ${sk.costGems}`)}</button>
      </div>
    `;
  }).join('');
  openModal('🎨 COUNTER SKINS', `<div class="skin-grid">${cards}</div>`);
  modalBody.querySelectorAll('[data-skin]').forEach((b) => {
    b.onclick = () => {
      const sk = COUNTER_SKINS.find((s) => s.id === b.dataset.skin);
      if (!state.unlockedSkins.includes(sk.id)) {
        if (state.gems < sk.costGems) return showToast('Need 30 💎 Gems!');
        state.gems -= sk.costGems;
        state.unlockedSkins.push(sk.id);
      }
      state.counterSkin = sk.id;
      applyCounterSkin(); SFX.unlock(); gainXP(25); openSkinsModal();
    };
  });
}

function openMapModal() {
  const rows = CITIES.map((c, idx) => {
    const unlocked = idx === 0 || state.level >= c.reqLv;
    const active = state.cityIndex === idx;
    return `
      <div class="city-card" style="border-color:${c.accent}">
        <div>
          <b>🇮🇳 ${state.lang === 'hi' ? c.hi : c.en}</b>
          <small>${c.item} • ${unlocked ? 'Unlocked' : 'Opens at Level 20'}</small>
        </div>
        <button class="g-btn ${active ? 'g-green' : 'g-orange'}" ${unlocked ? '' : 'disabled'} data-city="${idx}">
          ${active ? 'ACTIVE' : (unlocked ? 'OPEN' : '🔒 Lv.20')}
        </button>
      </div>
    `;
  }).join('');
  openModal('🗺️ INDIA FRANCHISE MAP', rows);
  modalBody.querySelectorAll('[data-city]').forEach((b) => {
    b.onclick = () => {
      state.cityIndex = Number(b.dataset.city);
      const c = CITIES[state.cityIndex];
      scene.background = new THREE.Color(c.lawn);
      lawnMat.color.set(c.lawn);
      shopFloorMat.map = makeCheckeredTileTex(c.floor, '#e9d7be');
      shopFloorMat.needsUpdate = true;
      SFX.level(); saveState(); showToast(`🇮🇳 Opened ${c.en}!`);
      modalOverlay.classList.add('hidden');
    };
  });
}

function openSettingsModal() {
  openModal(
    '⚙️ SETTINGS',
    `
      <div class="item-card"><div><b>🔊 Sound Effects</b></div><button class="g-btn g-blue" id="tSfx">${state.sfx ? 'ON' : 'OFF'}</button></div>
      <div class="item-card"><div><b>📳 Vibration</b></div><button class="g-btn g-blue" id="tHap">${state.haptic ? 'ON' : 'OFF'}</button></div>
      <div class="item-card"><div><b>🚨 Emergency Escape</b><small>Teleport back to entrance</small></div><button class="g-btn g-orange" id="tEsc">TELEPORT</button></div>
      <div class="item-card"><div><b>🔄 Fresh Restart</b><small>Reset back to Step 1</small></div><button class="g-btn g-red" id="tRes">RESET</button></div>
      <small style="display:block;text-align:center;color:#78716c">3D Models Active: ${loadedCount} / ${totalModels}</small>
    `
  );
  document.getElementById('tSfx').onclick = () => { state.sfx = !state.sfx; saveState(); openSettingsModal(); };
  document.getElementById('tHap').onclick = () => { state.haptic = !state.haptic; saveState(); openSettingsModal(); };
  document.getElementById('tEsc').onclick = () => { player.position.set(0, 0, 5.5); modalOverlay.classList.add('hidden'); };
  document.getElementById('tRes').onclick = () => { localStorage.removeItem(SAVE_KEY); location.reload(); };
}

// Wire HUD Buttons
document.getElementById('btnHR').onclick = openHRModal;
document.getElementById('btnMap').onclick = openMapModal;
document.getElementById('btnUpgrade').onclick = openUpgradeModal;
document.getElementById('btnSkins').onclick = openSkinsModal;
document.getElementById('btnHome').onclick = () => modalOverlay.classList.add('hidden');
document.getElementById('btnSettings').onclick = openSettingsModal;
document.getElementById('btnShop').onclick = openShopModal;
document.getElementById('btnDaily').onclick = openDailyModal;
document.querySelectorAll('[data-shop]').forEach((b) => { b.onclick = openShopModal; });

document.getElementById('btnLang').onclick = () => {
  state.lang = state.lang === 'en' ? 'hi' : 'en';
  dynamicStickers.forEach((s) => s.redraw());
  if (activePad) activePad.mesh.userData.redraw(state.lang === 'hi' ? activePad.def.hi : activePad.def.en, Math.max(0, activePad.def.cost - state.stepPaid));
  updateCarryUI(); updateHUD(); saveState();
};

document.getElementById('btnBoost').onclick = () => {
  if (Date.now() < state.boostUntil) return showToast('⚡ 2x Boost already active!');
  if (state.tokens < 2) return showToast('Need 2 ☕ Tokens!');
  state.tokens -= 2;
  state.boostUntil = Date.now() + 45000;
  SFX.unlock(); showToast('⚡ 2x Speed & Stack Boost (45s)!'); updateHUD(); saveState();
};

document.getElementById('btnCompass').onclick = () => {
  const g = getGuideTarget();
  spawnBurst(g.pos, '#38bdf8', 16);
  showToast(`🧭 ${g.txt}`);
};

document.getElementById('btnDiary').onclick = () => {
  openModal('📋 TAPRI DIARY', `
    <div class="item-card"><div><b>Progress Unlocked</b><small>${state.stepIndex} / ${UNLOCK_CHAIN.length} stations</small></div><b>🏗️</b></div>
    <div class="item-card"><div><b>Customers Served</b><small>${state.totalServed} served</small></div><b>☕</b></div>
    <div class="item-card"><div><b>Tables Cleaned</b><small>${state.totalCleaned} cleaned</small></div><b>🧹</b></div>
    <div class="item-card"><div><b>Parcels Packed</b><small>${state.totalParcels} boxes</small></div><b>📦</b></div>
  `);
};

document.getElementById('btnDeliveryEvent').onclick = () => {
  openModal('🛵 DELIVERY ROAD EVENT', `
    <div class="item-card">
      <div><b>Pack &amp; Deliver 5 Parcels</b><small>Progress: ${state.totalParcels} / 5</small></div>
      <button class="g-btn g-green" id="evClaim" ${state.totalParcels >= 5 ? '' : 'disabled'}>₹600</button>
    </div>
  `);
  if (state.totalParcels >= 5) {
    document.getElementById('evClaim').onclick = () => {
      state.cash += 600; state.gems += 15; state.totalParcels = 0; SFX.level(); saveState(); modalOverlay.classList.add('hidden');
    };
  }
};

// =========================================================
// 16. MAIN GAMEPLAY SIMULATION LOOP
// =========================================================
let cookTimer = 0, spawnTimer = 0, bonusTimer = 0, payTick = 0;

function updateSimulation(dt) {
  const skinBonus = (COUNTER_SKINS.find((s) => s.id === state.counterSkin)?.speedBonus) || 0;
  const interval = Math.max(0.8, 2.2 - state.machineLv * 0.2 - skinBonus * 0.5);
  const maxTray = 5 + state.machineLv * 2;

  cookTimer += dt;
  if (cookTimer >= interval) {
    cookTimer = 0;
    if (isUnlocked('chaiStation') && chaiStock.length < maxTray) {
      const m = spawnModel('kulhad_chai', new THREE.Vector3(-4.5, 1.08 + (chaiStock.length % 4) * 0.34, -6.1 + Math.floor(chaiStock.length / 4) * 0.5), 0, 0.9);
      scene.add(m); chaiStock.push(m);
    }
    if (chaiBadge) chaiBadge.userData.setText(chaiStock.length >= maxTray ? 'MAX' : `CHAI ${chaiStock.length}/${maxTray}`, chaiStock.length >= maxTray ? '#dc2626' : '#7c2d12', '#fde68a');

    if (isUnlocked('samosa') && samosaStock.length < maxTray) {
      const m = spawnModel('samosa_plate', new THREE.Vector3(-4.5, 1.08 + (samosaStock.length % 4) * 0.30, -2.7 + Math.floor(samosaStock.length / 4) * 0.5), 0, 0.9);
      scene.add(m); samosaStock.push(m);
    }
    if (samosaBadge) samosaBadge.userData.setText(samosaStock.length >= maxTray ? 'MAX' : `SAMOSA ${samosaStock.length}/${maxTray}`, samosaStock.length >= maxTray ? '#dc2626' : '#9a3412', '#fde68a');

    if (isUnlocked('deliveryZone') && deliveryStock.length < 6) {
      const m = spawnModel('delivery_box', new THREE.Vector3(6.2, 0.2 + deliveryStock.length * 0.42, 2.2), 0, 0.95);
      scene.add(m); deliveryStock.push(m);
    }
    if (deliveryBadge) deliveryBadge.userData.setText(`DELIVERY ${deliveryStock.length}/6`, '#1d4ed8', '#fde68a');
  }

  // Player Interactions
  const px = player.position.x, pz = player.position.z;

  if (isUnlocked('chaiStation') && Math.hypot(px - (-4.5), pz - (-5.8)) < 2.0 && chaiStock.length > 0 && playerCarry.length < getMaxCarry()) {
    scene.remove(chaiStock.pop()); pushCarry('chai');
  }
  if (isUnlocked('samosa') && Math.hypot(px - (-4.5), pz - (-2.4)) < 2.0 && samosaStock.length > 0 && playerCarry.length < getMaxCarry()) {
    scene.remove(samosaStock.pop()); pushCarry('samosa');
  }

  if (isUnlocked('packaging') && Math.hypot(px - 4.2, pz - (-1.2)) < 2.1) {
    if (parcelStock.length < 6 && playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa')) {
      if (popCarry('chai') || popCarry('samosa')) {
        const pm = spawnModel('parcel_box', new THREE.Vector3(4.2, 1.15 + parcelStock.length * 0.4, -0.3), 0, 0.95);
        scene.add(pm); parcelStock.push(pm);
        state.totalParcels++; SFX.serve(); gainXP(12);
        if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a');
      }
    } else if (parcelStock.length > 0 && playerCarry.length < getMaxCarry() && !playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa')) {
      scene.remove(parcelStock.pop()); pushCarry('parcel');
      if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a');
    }
  }

  if (isUnlocked('deliveryZone') && Math.hypot(px - 6.2, pz - 2.2) < 2.1 && deliveryStock.length > 0 && playerCarry.length < getMaxCarry()) {
    scene.remove(deliveryStock.pop()); pushCarry('delivery');
  }
  if (isUnlocked('deliveryZone') && Math.hypot(px - 4.2, pz - 2.2) < 2.2 && playerCarry.some((i) => i.type === 'delivery')) {
    popCarry('delivery');
    const pay = 95 + state.level * 12;
    addCashDrop(new THREE.Vector3(3.1, 0, 2.8), pay);
    state.totalParcels++; SFX.serve(); gainXP(25);
    showToast(`🛵 Online Order Dispatched! +₹${pay}`);
  }

  if (isUnlocked('driveThru') && Math.hypot(px - 5.6, pz - 7.6) < 2.6) {
    const car = driveThruCars.find((c) => c.stage === 'waiting');
    if (car && playerCarry.some((i) => i.type === 'parcel' || i.type === 'chai' || i.type === 'samosa')) {
      popCarry('parcel') || popCarry('chai') || popCarry('samosa');
      car.stage = 'driveOut';
      car.badge.userData.setText('😍 THANKS!', '#16a34a', '#ffffff');
      addCashDrop(new THREE.Vector3(4.2, 0, 6.6), 85 + state.tableLv * 20);
      state.totalServed++; SFX.serve(); gainXP(28);
      if (!activePad) refreshActivePad();
    }
  }

  diningTables.forEach((t) => {
    if (t.dirty && Math.hypot(px - t.pos.x, pz - t.pos.z) < 2.0 && playerCarry.length < getMaxCarry()) {
      t.dirty = false;
      if (t.dirtyMesh) { scene.remove(t.dirtyMesh); t.dirtyMesh = null; }
      pushCarry('dirty'); state.totalCleaned++;
    }
  });
  if (isUnlocked('trashBin') && Math.hypot(px - (-8.2), pz - (-2.0)) < 2.1 && playerCarry.some((i) => i.type === 'dirty')) {
    while (popCarry('dirty')) { SFX.trash(); gainXP(10); }
  }

  for (let i = cashPiles.length - 1; i >= 0; i--) {
    const cp = cashPiles[i];
    if (Math.hypot(px - cp.pos.x, pz - cp.pos.z) < 1.8) {
      state.cash += cp.amount;
      scene.remove(cp.mesh); cashPiles.splice(i, 1);
      SFX.cash(); buzz(12); gainXP(8);
    }
  }

  for (let i = floorBonuses.length - 1; i >= 0; i--) {
    const fb = floorBonuses[i];
    if (Math.hypot(px - fb.pos.x, pz - fb.pos.z) < 1.9) {
      state.cash += fb.reward;
      spawnBurst(fb.pos, '#22c55e', 16);
      scene.remove(fb.mesh); floorBonuses.splice(i, 1);
      SFX.level(); showToast(`💰 Bonus Found: +₹${fb.reward}!`); gainXP(20);
    }
  }

  // Active Pad Payment Drain (Strictly 1 active pad at a time!)
  payTick += dt;
  if (activePad && Math.hypot(px - activePad.pos.x, pz - activePad.pos.z) < 1.55 && state.cash > 0 && payTick > 0.055) {
    payTick = 0;
    const def = activePad.def;
    const step = Math.min(state.cash, def.cost - state.stepPaid, Math.max(10, Math.ceil(def.cost / 16)));
    state.cash -= step;
    state.stepPaid += step;
    SFX.pay();
    activePad.mesh.userData.redraw(state.lang === 'hi' ? def.hi : def.en, Math.max(0, def.cost - state.stepPaid));
    updateHUD();

    if (state.stepPaid >= def.cost) {
      const doneId = def.id;
      const donePos = activePad.pos.clone();
      state.stepIndex += 1;
      state.stepPaid = 0;
      buildStepObject(doneId, true);
      SFX.unlock(); buzz(28);
      spawnBurst(donePos, '#facc15', 18);
      gainXP(40);
      refreshActivePad();
      saveState();
    }
  }

  // Customer & Bonus Spawners
  spawnTimer += dt;
  if (spawnTimer > 3.4) {
    spawnTimer = 0;
    spawnCustomer();
    if (isUnlocked('driveThru') && driveThruCars.length < 2) spawnDriveThruVehicle();
  }
  bonusTimer += dt;
  if (bonusTimer > 34 && state.stepIndex >= 3 && floorBonuses.length < 1) {
    bonusTimer = 0;
    const pos = new THREE.Vector3(-4 + Math.random() * 7, 0, 2 + Math.random() * 3.5);
    const reward = 150 + state.level * 20;
    const m = spawnModel('money_sack', pos, 0.3, 1.0);
    const b = createEmoteSprite(`₹${reward}`, '#15803d', '#ffffff', 1.15);
    b.position.set(0, 1.3, 0); m.add(b);
    scene.add(m); popIn(m);
    floorBonuses.push({ mesh: m, pos, reward });
  }

  // Update Customers
  for (let i = customers.length - 1; i >= 0; i--) {
    const c = customers[i];
    const moveTo = (tx, tz, spd = 2.9) => {
      const dx = tx - c.mesh.position.x, dz = tz - c.mesh.position.z, d = Math.hypot(dx, dz);
      if (d > 0.14) {
        c.mesh.position.x += (dx / d) * Math.min(d, spd * dt);
        c.mesh.position.z += (dz / d) * Math.min(d, spd * dt);
        c.mesh.rotation.y = Math.atan2(dx, dz);
        animateWalk(c.mesh, true, dt);
        return false;
      }
      animateWalk(c.mesh, false, dt);
      return true;
    };

    if (c.state === 'toCounter') {
      if (moveTo(-0.6, -3.5 + i * 0.95)) c.state = 'waitCounter';
    } else if (c.state === 'waitCounter') {
      c.patience -= dt;
      if (c.patience < 10 && c.patience > 4) c.badge.userData.setText('⏳', '#f59e0b', '#ffffff');
      if (c.patience <= 0) { c.badge.userData.setText('😡', '#dc2626', '#ffffff'); c.state = 'leaving'; continue; }

      if (Math.hypot(px - (-0.6), pz - (-4.8)) < 2.6 && playerCarry.some((it) => it.type === c.want)) {
        popCarry(c.want);
        const mult = (c.isLive ? 2 : 1) * (1 + (state.tableLv - 1) * 0.25);
        addCashDrop(new THREE.Vector3(0.9, 0, -5.2), Math.round((c.want === 'chai' ? 40 : 60) * mult));
        state.totalServed++;
        SFX.serve(); gainXP(c.isLive ? 35 : 20);
        c.badge.userData.setText(c.isLive ? '😍 2x LIVE!' : '😍', '#16a34a', '#ffffff');
        if (!activePad) refreshActivePad();

        const freeT = diningTables.find((t) => !t.occupant && !t.dirty);
        if (freeT) { freeT.occupant = c; c.table = freeT; c.state = 'toTable'; }
        else c.state = 'leaving';
      }
    } else if (c.state === 'toTable') {
      if (moveTo(c.table.seat.x, c.table.seat.z)) { c.state = 'eating'; c.eatTimer = 4.2; }
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        if (c.isSleeper) { c.state = 'sleeping'; c.badge.userData.setText('Zzz 😴', '#4f46e5', '#ffffff'); }
        else finishMeal(c);
      }
    } else if (c.state === 'sleeping') {
      if (Math.hypot(px - c.mesh.position.x, pz - c.mesh.position.z) < 2.2) {
        c.badge.userData.setText('😅 AWAKE!', '#16a34a', '#ffffff');
        finishMeal(c); gainXP(15);
      }
    } else if (c.state === 'leaving') {
      if (moveTo(0, 9.8, 3.4)) { scene.remove(c.mesh); customers.splice(i, 1); }
    }
  }

  // Update Drive-Thru Cars
  for (let i = driveThruCars.length - 1; i >= 0; i--) {
    const car = driveThruCars[i];
    if (car.stage === 'driveIn') {
      car.mesh.position.x += 4.5 * dt;
      if (car.mesh.position.x >= car.stopX) { car.mesh.position.x = car.stopX; car.stage = 'waiting'; }
    } else if (car.stage === 'driveOut') {
      car.mesh.position.x += 6.2 * dt;
      if (car.mesh.position.x > 16) { scene.remove(car.mesh); driveThruCars.splice(i, 1); }
    }
  }

  // Update Staff AI
  staffEntities.forEach((s) => {
    const spd = 2.8 + s.lv * 0.45;
    s.timer += dt;
    if (s.timer > Math.max(1.8, 4.4 - s.lv * 0.45)) {
      s.timer = 0;
      if (cashPiles.length > 0) {
        const cp = cashPiles.pop(); state.cash += cp.amount; scene.remove(cp.mesh); updateHUD();
      } else if (s.role === 'cleaner') {
        const dtb = diningTables.find((t) => t.dirty);
        if (dtb) { dtb.dirty = false; if (dtb.dirtyMesh) { scene.remove(dtb.dirtyMesh); dtb.dirtyMesh = null; } state.totalCleaned++; }
      } else {
        const w = customers.find((c) => c.state === 'waitCounter');
        const arr = w && w.want === 'samosa' ? samosaStock : chaiStock;
        if (w && arr.length > 0) {
          scene.remove(arr.pop());
          state.cash += w.want === 'chai' ? 40 : 60;
          state.totalServed++; gainXP(14);
          w.badge.userData.setText('😍', '#16a34a', '#ffffff');
          w.state = 'leaving';
          if (!activePad) refreshActivePad();
        }
      }
      s.target.set(-4 + Math.random() * 8, 0, -5 + Math.random() * 7);
    }
    const dx = s.target.x - s.mesh.position.x, dz = s.target.z - s.mesh.position.z, d = Math.hypot(dx, dz);
    if (d > 0.15) {
      s.mesh.position.x += (dx / d) * Math.min(d, spd * dt);
      s.mesh.position.z += (dz / d) * Math.min(d, spd * dt);
      s.mesh.rotation.y = Math.atan2(dx, dz);
      animateWalk(s.mesh, true, dt);
    } else animateWalk(s.mesh, false, dt);
  });
}

function finishMeal(c) {
  if (c.table) {
    addCashDrop(c.table.pos.clone().add(new THREE.Vector3(0, 0.85, 0)), 25 * state.tableLv);
    if (isUnlocked('trashBin')) {
      c.table.dirty = true;
      const dm = spawnModel('samosa_plate', c.table.pos.clone().add(new THREE.Vector3(0, 0.90, 0)), 0, 0.7);
      tintObj(dm, '#64748b'); scene.add(dm); c.table.dirtyMesh = dm;
    }
    c.table.occupant = null; c.table = null;
  }
  c.state = 'leaving';
}

// =========================================================
// 17. RENDER & ANIMATION LOOP
// =========================================================
const clock = new THREE.Clock();
const camTarget = new THREE.Vector3(0, 0, 6);

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  let ix = joy.dx, iy = joy.dy;
  if (keys['w'] || keys['arrowup']) iy -= 1;
  if (keys['s'] || keys['arrowdown']) iy += 1;
  if (keys['a'] || keys['arrowleft']) ix -= 1;
  if (keys['d'] || keys['arrowright']) ix += 1;

  const mag = Math.hypot(ix, iy);
  const isMoving = mag > 0.05;
  if (isMoving) {
    const nx = ix / Math.max(1, mag), ny = iy / Math.max(1, mag);
    const wx = (nx + ny) * 0.7071, wz = (ny - nx) * 0.7071;
    const speed = (5.4 + (state.playerSpeedLv - 1) * 0.55) * (Date.now() < state.boostUntil ? 1.8 : 1.0);
    player.position.x = THREE.MathUtils.clamp(player.position.x + wx * speed * dt, -9.2, 9.2);
    player.position.z = THREE.MathUtils.clamp(player.position.z + wz * speed * dt, -8.2, 9.4);
    player.rotation.y = Math.atan2(wx, wz);
  }
  animateWalk(player, isMoving, dt);

  // Rotate 3D Guide Arrow toward current step!
  const target = getGuideTarget().pos;
  guideArrowGroup.position.set(player.position.x, 0.02, player.position.z);
  const adx = target.x - player.position.x, adz = target.z - player.position.z;
  guideArrowGroup.visible = Math.hypot(adx, adz) > 1.8;
  guideArrowGroup.rotation.y = Math.atan2(adx, adz);

  camTarget.lerp(new THREE.Vector3(player.position.x, 0, player.position.z), 6 * dt);
  camera.position.set(camTarget.x + 15, 16, camTarget.z + 15);
  camera.lookAt(camTarget);

  updateSimulation(dt);

  for (let i = popAnims.length - 1; i >= 0; i--) {
    const o = popAnims[i];
    o.userData.popT += dt * 4.0;
    const t = Math.min(1, o.userData.popT);
    const s = t < 0.7 ? (t / 0.7) * 1.15 : 1.15 - ((t - 0.7) / 0.3) * 0.15;
    o.scale.setScalar(Math.max(0.01, s));
    if (t >= 1) { o.scale.setScalar(1); popAnims.splice(i, 1); }
  }

  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i];
    v.life -= dt; v.vel.y -= 11 * dt;
    v.mesh.position.addScaledVector(v.vel, dt);
    v.mesh.rotation.x += 6 * dt; v.mesh.rotation.y += 6 * dt;
    if (v.life <= 0) { scene.remove(v.mesh); vfxList.splice(i, 1); }
  }

  renderer.render(scene, camera);
}

// Instant Boot
initWorld();
updateHUD();
if (loadBarEl) loadBarEl.style.width = '100%';
setTimeout(() => { document.getElementById('loadingOverlay')?.classList.add('fade-out'); }, 220);

// Genuine Offline Reward (only if returning after >= 60s away and already playing)
const awaySec = Math.floor((Date.now() - state.lastSave) / 1000);
if (awaySec >= 60 && state.stepIndex >= 2) openOfflineReward(awaySec);

setInterval(updateHUD, 1000);
setInterval(saveState, 8000);
animate();
streamModels();
