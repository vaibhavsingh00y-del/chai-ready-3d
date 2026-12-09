import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

window.__GAME_BOOTED = true;
const loadBarEl = document.getElementById('loadingBar');
const loadTxtEl = document.getElementById('loadingText');
if (loadBarEl) loadBarEl.style.width = '55%';
if (loadTxtEl) loadTxtEl.textContent = 'Opening Banaras Gali Tapri...';

// =========================================================
// 1. ALL 26+ .GLB MODELS + SAFE FALLBACKS
// =========================================================
const MODEL_SPECS = {
  rupee_bundle:      { file: 'rupee_bundle.glb',      h: 0.22, color: '#22c55e' },
  entrance_arch:     { file: 'entrance_arch.glb',     h: 3.30, color: '#ea580c' },
  prep_counter:      { file: 'prep_counter.glb',      h: 1.08, color: '#ea580c' },
  chai_machine:      { file: 'chai_machine.glb',      h: 1.10, color: '#d97706' },
  kulhad_chai:       { file: 'kulhad_chai.glb',       h: 0.36, color: '#b45309' },
  serving_counter:   { file: 'serving_counter.glb',   h: 1.18, color: '#92400e' },
  table:             { file: 'table.glb',             h: 0.90, color: '#ef4444' },
  chair:             { file: 'chair.glb',             h: 0.92, color: '#2563eb' },
  trash_bin:         { file: 'trash_bin.glb',         h: 0.94, color: '#2563eb' },
  cleaner_cart:      { file: 'cleaner_cart.glb',      h: 1.22, color: '#eab308' },
  potted_plant:      { file: 'potted_plant.glb',      h: 1.35, color: '#16a34a' },
  kadhai_samosa:     { file: 'kadhai_samosa.glb',     h: 1.08, color: '#475569' },
  samosa_plate:      { file: 'samosa_plate.glb',      h: 0.30, color: '#1e3a8a' },
  office_desk:       { file: 'office_desk.glb',       h: 1.20, color: '#78350f' },
  office_bookshelf:  { file: 'office_bookshelf.glb',  h: 2.25, color: '#92400e' },
  cash_safe:         { file: 'cash_safe.glb',         h: 0.90, color: '#475569' },
  bistro_table:      { file: 'bistro_table.glb',      h: 0.94, color: '#0891b2' },
  beverage_cooler:   { file: 'beverage_cooler.glb',   h: 2.15, color: '#0f172a' },
  packaging_table:   { file: 'packaging_table.glb',   h: 1.08, color: '#dc2626' },
  parcel_box:        { file: 'parcel_box.glb',        h: 0.40, color: '#b45309' },
  drivethru_board:   { file: 'drivethru_board.glb',   h: 2.40, color: '#1e293b' },
  drivethru_window:  { file: 'drivethru_window.glb',  h: 2.70, color: '#2563eb' },
  auto_rickshaw:     { file: 'auto_rickshaw.glb',     h: 1.85, color: '#16a34a' },
  indian_car:        { file: 'indian_car.glb',        h: 1.58, color: '#f8fafc' },
  delivery_conveyor: { file: 'delivery_conveyor.glb', h: 1.45, color: '#2563eb' },
  delivery_box:      { file: 'delivery_box.glb',      h: 0.42, color: '#dc2626' },
  pickup_counter:    { file: 'pickup_counter.glb',    h: 1.25, color: '#1d4ed8', fallbackKey: 'serving_counter' },
  money_sack:        { file: 'money_sack.glb',        h: 0.85, color: '#166534', fallbackKey: 'cash_safe' }
};

const CITIES = [
  { id: 'banaras', num: 1, en: 'Banaras Gali Tapri', hi: 'बनारस गली टपरी', item: 'Kulhad Chai & Samosa', reqLv: 1,  floor: '#f3e6d3', lawn: '#89c779', accent: '#f59e0b', roof: '#ea580c', icon: '☕', pin: [26, 72] },
  { id: 'delhi',   num: 2, en: 'Delhi Chandni Chowk', hi: 'दिल्ली चांदनी चौक', item: 'Chole Bhature & Lassi', reqLv: 20, floor: '#f5dfd5', lawn: '#7ec47a', accent: '#ef4444', roof: '#dc2626', icon: '🫓', pin: [72, 58] },
  { id: 'mumbai',  num: 3, en: 'Mumbai Marine Drive', hi: 'मुंबई मरीन ड्राइव', item: 'Cutting Chai & Vada Pav', reqLv: 20, floor: '#dcecf5', lawn: '#73c2a6', accent: '#0284c7', roof: '#0284c7', icon: '🍔', pin: [34, 38] },
  { id: 'jaipur',  num: 4, en: 'Jaipur Royal Haveli', hi: 'जयपुर रॉयल हवेली', item: 'Kesar Chai & Kachori', reqLv: 20, floor: '#f7dde5', lawn: '#95c779', accent: '#db2777', roof: '#be185d', icon: '👑', pin: [70, 22] }
];

const STAFF_ROSTER = [
  { id: 'raju',     name: 'Raju (Waiter)',    role: 'waiter',  cost: 180, color: '#38bdf8' },
  { id: 'chotu',    name: 'Chotu (Runner)',   role: 'waiter',  cost: 340, color: '#4ade80' },
  { id: 'mohan',    name: 'Mohan (Cashier)',  role: 'cashier', cost: 520, color: '#fb923c' },
  { id: 'vikram',   name: 'Vikram (Cleaner)', role: 'cleaner', cost: 720, color: '#facc15' },
  { id: 'masterji', name: 'Masterji (Chef)',  role: 'waiter',  cost: 1050, color: '#a78bfa' }
];

const COUNTER_SKINS = [
  { id: 'wood',  name: 'Desi Wood',   tint: '#ffffff', speedBonus: 0,    costGems: 0,  hot: false, swatch: '#92400e' },
  { id: 'cyan',  name: 'Modern Cyan', tint: '#67e8f9', speedBonus: 0.25, costGems: 0,  hot: false, swatch: '#06b6d4' },
  { id: 'royal', name: 'Royal Gold',  tint: '#fde047', speedBonus: 0.50, costGems: 30, hot: true,  swatch: '#eab308' }
];

const DAILY_REWARDS = [
  { day: 1, cash: 150, gems: 5  }, { day: 2, cash: 220, gems: 8  },
  { day: 3, cash: 300, gems: 10 }, { day: 4, cash: 400, gems: 12 },
  { day: 5, cash: 550, gems: 15 }, { day: 6, cash: 700, gems: 20 },
  { day: 7, cash: 1200, gems: 40 }
];

// =========================================================
// 2. TRUE LEVEL-BY-LEVEL SPACIOUS UNLOCK CHAIN (LV.1 TO LV.20)
// =========================================================
const UNLOCK_CHAIN = [
  { id: 'gate',         en: 'OPEN GATE',      hi: 'गेट खोलें',       cost: 100,  pos: [-2.0, 0, 10.6], color: '#22c55e', reqLv: 1 },
  { id: 'chaiStation',  en: 'CHAI BHATTI',    hi: 'चाय भट्टी',      cost: 120,  pos: [-10.0, 0, -7.8], color: '#f97316', reqLv: 1 },
  { id: 'billingDesk',  en: 'SELL COUNTER',   hi: 'सेलिंग काउंटर',   cost: 120,  pos: [-2.0, 0, -7.4],  color: '#3b82f6', reqLv: 1 },
  { id: 'table1',       en: 'TABLE 1',        hi: 'टेबल 1',         cost: 150,  pos: [-6.5, 0, 0.8],   color: '#06b6d4', reqLv: 1 },
  { id: 'trashBin',     en: 'DUSTBIN',        hi: 'कूड़ेदान',        cost: 180,  pos: [-12.6, 0, 1.5],  color: '#22c55e', reqLv: 2 },
  { id: 'samosa',       en: 'SAMOSA KADHAI',  hi: 'समोसा कड़ाही',    cost: 280,  pos: [-10.0, 0, -2.8], color: '#f97316', reqLv: 3 },
  { id: 'table2',       en: 'TABLE 2',        hi: 'टेबल 2 (4-Seat)', cost: 380,  pos: [0.5, 0, 0.8],    color: '#06b6d4', reqLv: 4 },
  { id: 'hrOffice',     en: 'HR OFFICE',      hi: 'HR ऑफिस',        cost: 500,  pos: [9.5, 0, -7.2],   color: '#8b5cf6', reqLv: 5 },
  { id: 'upgradeDesk',  en: 'UPGRADE DESK',   hi: 'अपग्रेड डेस्क',   cost: 620,  pos: [9.5, 0, -3.5],   color: '#eab308', reqLv: 6 },
  { id: 'bistro',       en: 'BISTRO SEAT',    hi: 'बिस्ट्रो सीट',    cost: 780,  pos: [-6.5, 0, 6.0],   color: '#06b6d4', reqLv: 7 },
  { id: 'cooler',       en: 'DRINKS FRIDGE',  hi: 'कोल्ड ड्रिंक',    cost: 950,  pos: [-12.6, 0, -5.2], color: '#0284c7', reqLv: 9 },
  { id: 'packaging',    en: 'PARCEL TABLE',   hi: 'पार्सल टेबल',     cost: 1200, pos: [6.8, 0, 2.5],    color: '#ef4444', reqLv: 11 },
  { id: 'pickupDesk',   en: 'PICKUP COUNTER', hi: 'पिकअप काउंटर',    cost: 1500, pos: [6.8, 0, 7.0],    color: '#1d4ed8', reqLv: 13 },
  { id: 'driveThru',    en: 'DRIVE THRU',     hi: 'ड्राइव थ्रू',     cost: 1900, pos: [10.5, 0, 11.2],  color: '#0284c7', reqLv: 15 },
  { id: 'deliveryZone', en: 'DELIVERY ZONE',  hi: 'डिलीवरी ज़ोन',    cost: 2400, pos: [11.4, 0, 2.5],   color: '#ea580c', reqLv: 17 },
  { id: 'vipTable',     en: 'VIP TABLE 3',    hi: 'VIP टेबल 3',    cost: 3000, pos: [0.5, 0, 6.0],    color: '#db2777', reqLv: 19 }
];

// =========================================================
// 3. PERSISTENT STATE (v4 FRESH CLEAN START)
// =========================================================
const SAVE_KEY = 'chai_ready_3d_v4';
const DEFAULT_STATE = {
  lang: 'en',
  sfx: true,
  haptic: true,
  autoPick: false, // Manual Pick & Drop ON by default!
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
  lastDailyClaim: 0,
  lastFreeShopClaim: 0,
  totalServed: 0,
  totalCleaned: 0,
  totalParcels: 0,
  boostUntil: 0,
  staff: [],
  stepIndex: 0,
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
    const osc = audioCtx.createOscillator(), g = audioCtx.createGain();
    osc.type = type; osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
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
  drop:   () => tone(440, 0.06, 'triangle', 0.07, 340),
  serve:  () => tone(680, 0.08, 'triangle', 0.09, 1020),
  trash:  () => tone(240, 0.09, 'sawtooth', 0.05, 120),
  pay:    () => tone(460, 0.035, 'sine', 0.045, 560),
  unlock: () => { tone(523, 0.09, 'triangle', 0.1); setTimeout(() => tone(659, 0.09, 'triangle', 0.1), 80); setTimeout(() => tone(880, 0.16, 'triangle', 0.12), 160); },
  level:  () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => tone(f, 0.13, 'triangle', 0.11), i * 80)); }
};
function buzz(ms = 16) { if (state.haptic && navigator.vibrate) { try { navigator.vibrate(ms); } catch (_) {} } }

// =========================================================
// 5. THREE.JS BRIGHT DAYLIGHT SCENE & CAMERA
// =========================================================
const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color(CITIES[state.cityIndex].lawn);

try {
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
} catch (_) {}

let frustumSize = 18;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 160);
function onResize() {
  const asp = window.innerWidth / window.innerHeight;
  frustumSize = asp < 0.7 ? 19.5 : 15.5;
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
sunLight.position.set(16, 28, 16);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.left = -28; sunLight.shadow.camera.right = 28;
sunLight.shadow.camera.top = 28; sunLight.shadow.camera.bottom = -28;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// =========================================================
// 6. SPACIOUS 30×24 FLOORPLAN + WIDE ROADS + CLEAN WALLS
// =========================================================
function makeCheckeredTileTex(c1, c2) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = c1; ctx.fillRect(0, 0, 256, 256);
  ctx.fillStyle = c2; ctx.fillRect(0, 0, 128, 128); ctx.fillRect(128, 128, 128, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping; tex.repeat.set(13, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const shopFloorMat = new THREE.MeshStandardMaterial({
  map: makeCheckeredTileTex(CITIES[state.cityIndex].floor, '#e9d9c2'),
  roughness: 0.78, metalness: 0.03
});
// Spacious 28x22 interior! (x: -14..14, z: -11..11)
const shopFloor = new THREE.Mesh(new THREE.BoxGeometry(28, 0.5, 22), shopFloorMat);
shopFloor.position.set(0, -0.25, 0);
shopFloor.receiveShadow = true;
scene.add(shopFloor);

const lawnMat = new THREE.MeshStandardMaterial({ color: CITIES[state.cityIndex].lawn, roughness: 0.92 });
const lawn = new THREE.Mesh(new THREE.BoxGeometry(70, 0.4, 62), lawnMat);
lawn.position.set(0, -0.34, 4);
lawn.receiveShadow = true;
scene.add(lawn);

// Wide Exterior Sidewalk & Road
const sidewalk = new THREE.Mesh(
  new THREE.BoxGeometry(34, 0.46, 3.6),
  new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.85 })
);
sidewalk.position.set(0, -0.28, 12.6);
sidewalk.receiveShadow = true;
scene.add(sidewalk);

const road = new THREE.Mesh(
  new THREE.BoxGeometry(58, 0.44, 4.6),
  new THREE.MeshStandardMaterial({ color: '#334155', roughness: 0.88 })
);
road.position.set(0, -0.30, 16.5);
road.receiveShadow = true;
scene.add(road);

// Zebra Crossing neatly centered at Entrance (x = -2)
for (let i = -2; i <= 2; i++) {
  const s = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 2.9), new THREE.MeshBasicMaterial({ color: '#ffffff' }));
  s.rotation.x = -Math.PI / 2;
  s.position.set(-2.0 + i * 0.85, -0.07, 16.5);
  scene.add(s);
}

// Shop Perimeter Walls
const wallMat = new THREE.MeshStandardMaterial({ color: '#fff7ed', roughness: 0.78 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(28.4, 2.7, 0.35), wallMat);
backWall.position.set(0, 1.35, -11.0); backWall.receiveShadow = true; scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.7, 22.0), wallMat);
leftWall.position.set(-14.0, 1.35, 0); leftWall.receiveShadow = true; scene.add(leftWall);

const rightWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.7, 22.0), wallMat);
rightWall.position.set(14.0, 1.35, 0); rightWall.receiveShadow = true; scene.add(rightWall);

// Wall Colliders (Prevents player from walking through walls!)
const wallColliders = []; // { minX, maxX, minZ, maxZ }

// =========================================================
// 7. CLEAN FLOOR ZONE LABELS & FLOATING EMOTES
// =========================================================
function drawRRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r); ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h); ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r); ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y); ctx.closePath();
}

function createFloorZoneMat(text, colorHex, pos, w = 2.6, h = 1.6) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 192;
  const ctx = c.getContext('2d');
  ctx.fillStyle = colorHex; ctx.globalAlpha = 0.22;
  drawRRect(ctx, 10, 10, 300, 172, 26); ctx.fill();
  ctx.globalAlpha = 0.9; ctx.strokeStyle = colorHex; ctx.lineWidth = 10;
  drawRRect(ctx, 10, 10, 300, 172, 26); ctx.stroke();
  ctx.fillStyle = '#3b2414'; ctx.font = '900 32px sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 160, 96);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.set(pos.x, 0.03, pos.z);
  scene.add(mesh);
  return mesh;
}

function createEmoteSprite(text, bg = '#ffffff', fg = '#1e293b', scale = 1.05) {
  const c = document.createElement('canvas'); c.width = 256; c.height = 96;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
  sp.scale.set(scale, scale * 0.38, 1);
  sp.userData.setText = (t, b = bg, f = fg) => {
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 256, 96);
    ctx.fillStyle = b; drawRRect(ctx, 14, 14, 228, 68, 28); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = f; ctx.font = '900 38px sans-serif';
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t, 128, 50); tex.needsUpdate = true;
  };
  sp.userData.setText(text, bg, fg);
  return sp;
}

function createFlatPadMesh(label, remCost, fillHex, lockedLv = null) {
  const c = document.createElement('canvas'); c.width = 340; c.height = 340;
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshBasicMaterial({ map: tex, transparent: true }));
  mesh.rotation.x = -Math.PI / 2; mesh.position.y = 0.04;

  mesh.userData.redraw = (lbl, rem, reqLv = null) => {
    const ctx = c.getContext('2d'); ctx.clearRect(0, 0, 340, 340);
    ctx.fillStyle = reqLv ? '#64748b' : fillHex;
    ctx.globalAlpha = 0.28; drawRRect(ctx, 16, 16, 308, 308, 38); ctx.fill();
    ctx.globalAlpha = 1; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 14;
    drawRRect(ctx, 16, 16, 308, 308, 38); ctx.stroke();

    ctx.fillStyle = '#ffffff'; ctx.font = '900 32px sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(lbl, 170, 130);

    ctx.fillStyle = reqLv ? '#475569' : '#15803d';
    drawRRect(ctx, 48, 166, 244, 76, 26); ctx.fill();
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = '900 38px sans-serif';
    ctx.fillText(reqLv ? `🔒 LV. ${reqLv}` : `₹ ${rem}`, 170, 218);
    tex.needsUpdate = true;
  };
  mesh.userData.redraw(label, remCost, lockedLv);
  return mesh;
}

// =========================================================
// 8. SAFE SEQUENTIAL .GLB LOADER
// =========================================================
const loader = new GLTFLoader();
const modelTemplates = {};
const pendingSwaps = {};
let loadedCount = 0;
const totalModels = Object.keys(MODEL_SPECS).length;

function normalizeModel(root, targetH) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3(), center = new THREE.Vector3();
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
    new THREE.BoxGeometry(spec.h * 0.55, spec.h, spec.h * 0.55),
    new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.55 })
  );
  m.position.y = spec.h / 2;
  const g = new THREE.Group(); g.add(m); return g;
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
  wrap.position.copy(pos); wrap.rotation.y = rotY; wrap.scale.setScalar(scaleMul);
  const tpl = modelTemplates[key] || (spec.fallbackKey && modelTemplates[spec.fallbackKey]);
  if (tpl) wrap.add(tpl.clone(true));
  else {
    const fb = makeTempMesh(spec); wrap.add(fb);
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
      let done = false;
      const fin = () => { if (!done) { done = true; resolve(); } };
      const t = setTimeout(fin, 12000);
      loader.load(
        `./models/${spec.file}`,
        (gltf) => {
          clearTimeout(t);
          modelTemplates[key] = normalizeModel(gltf.scene, spec.h);
          loadedCount++;
          swapPending(key, modelTemplates[key]);
          Object.keys(MODEL_SPECS).forEach((k2) => {
            if (MODEL_SPECS[k2].fallbackKey === key && !modelTemplates[k2]) swapPending(k2, modelTemplates[key]);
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
// 9. ARTICULATED CHARACTERS & PLAYER CARRY STACK
// =========================================================
function createChar(shirtHex, apronHex = null, capHex = null) {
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
  torso.position.y = 0.80; torso.castShadow = true; g.add(torso);

  if (apronHex) {
    const apron = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.46, 0.12), new THREE.MeshStandardMaterial({ color: apronHex, roughness: 0.5 }));
    apron.position.set(0, 0.72, 0.22); g.add(apron);
  }
  const leftArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.30, 4, 8), shirtMat); leftArm.position.set(-0.36, 0.80, 0);
  const rightArm = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.30, 4, 8), shirtMat); rightArm.position.set(0.36, 0.80, 0);
  g.add(leftArm, rightArm);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.27, 14, 14), skinMat); head.position.y = 1.42; head.castShadow = true; g.add(head);
  const eyeMat = new THREE.MeshBasicMaterial({ color: '#111827' });
  const e1 = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 8), eyeMat); e1.position.set(-0.09, 1.44, 0.23);
  const e2 = e1.clone(); e2.position.x = 0.09; g.add(e1, e2);

  if (capHex) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.285, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.52), new THREE.MeshStandardMaterial({ color: capHex, roughness: 0.4 }));
    cap.position.y = 1.46;
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.05, 0.26), new THREE.MeshStandardMaterial({ color: capHex }));
    brim.position.set(0, 1.48, 0.22);
    g.add(cap, brim);
  }
  g.userData.anim = { leftLeg, rightLeg, leftArm, rightArm, phase: 0 };
  return g;
}

function animateWalk(charMesh, moving, dt) {
  const p = charMesh.userData.anim;
  if (!p) return;
  if (moving) {
    p.phase += dt * 13;
    const s = Math.sin(p.phase) * 0.55;
    p.leftLeg.rotation.x = s; p.rightLeg.rotation.x = -s;
    p.leftArm.rotation.x = -s * 0.8; p.rightArm.rotation.x = s * 0.8;
  } else {
    p.leftLeg.rotation.x *= 0.8; p.rightLeg.rotation.x *= 0.8;
    p.leftArm.rotation.x *= 0.8; p.rightArm.rotation.x *= 0.8;
  }
}

const player = createChar('#ef4444', '#ffffff', '#b91c1c');
player.position.set(-2.0, 0, 12.2);
scene.add(player);

const guideArrow = new THREE.Group();
const arrowCone = new THREE.Mesh(new THREE.ConeGeometry(0.25, 0.58, 3), new THREE.MeshBasicMaterial({ color: '#facc15' }));
arrowCone.rotation.x = Math.PI / 2; arrowCone.position.set(0, 0.08, 1.15);
guideArrow.add(arrowCone);
scene.add(guideArrow);

const playerStack = new THREE.Group();
playerStack.position.set(0, 0.95, 0.48);
player.add(playerStack);
const playerCarry = [];

function getMaxCarry() { return 3 + state.playerCapLv + (Date.now() < state.boostUntil ? 2 : 0); }

function pushCarry(type) {
  if (playerCarry.length >= getMaxCarry()) { showToast('Hands Full! Place on Counter or Drop.'); return false; }
  const keyMap = { chai: 'kulhad_chai', samosa: 'samosa_plate', parcel: 'parcel_box', delivery: 'delivery_box', dirty: 'samosa_plate' };
  const m = spawnModel(keyMap[type] || 'kulhad_chai', new THREE.Vector3(0, playerCarry.length * 0.34, 0), 0, type === 'dirty' ? 0.78 : 0.92);
  if (type === 'dirty') tintObj(m, '#64748b');
  playerStack.add(m);
  playerCarry.push({ type, mesh: m });
  SFX.pick(); updateCarryUI();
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
    const cChai = playerCarry.filter((x) => x.type === 'chai').length;
    const cSam = playerCarry.filter((x) => x.type === 'samosa').length;
    const extra = playerCarry.length - cChai - cSam;
    b.textContent = `${state.lang === 'hi' ? 'हाथ में' : 'Hands'}: ${playerCarry.length}/${getMaxCarry()} ${cChai ? `☕${cChai} ` : ''}${cSam ? `🥟${cSam} ` : ''}${extra ? `📦${extra}` : ''}`;
  }
}

// =========================================================
// 10. VFX & POP-IN
// =========================================================
const vfxList = [], popAnims = [];
function spawnBurst(pos, hex = '#fbbf24', count = 16) {
  const geo = new THREE.BoxGeometry(0.15, 0.15, 0.15), mat = new THREE.MeshBasicMaterial({ color: hex });
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(geo, mat);
    p.position.copy(pos).add(new THREE.Vector3(0, 0.7, 0)); scene.add(p);
    vfxList.push({ mesh: p, vel: new THREE.Vector3((Math.random() - 0.5) * 5, 3 + Math.random() * 4, (Math.random() - 0.5) * 5), life: 0.75 });
  }
}
function popIn(o) { o.scale.setScalar(0.01); o.userData.popT = 0; popAnims.push(o); }

// =========================================================
// 11. WORLD BUILDER + SELLING COUNTER DISPLAY TRAY!
// =========================================================
const diningTables = [], cashPiles = [], floorBonuses = [], staffEntities = [];
const chaiStock = [], samosaStock = [], parcelStock = [], deliveryStock = [];
const counterChaiTray = [], counterSamosaTray = []; // Items placed ON Selling Counter!
const driveThruCars = [];

let chaiBadge, samosaBadge, counterBadge, parcelBadge, deliveryBadge;
let servingCounterObj = null;
let activePad = null;

function addCashDrop(pos, amount) {
  const m = spawnModel('rupee_bundle', pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.4, 0.02, (Math.random() - 0.5) * 0.4)), Math.random() * Math.PI, 1.0);
  scene.add(m);
  cashPiles.push({ mesh: m, pos: m.position.clone(), amount });
}

function placeOnSellingCounter(type) {
  if (type === 'chai' && counterChaiTray.length < 6) {
    const idx = counterChaiTray.length;
    const m = spawnModel('kulhad_chai', new THREE.Vector3(-3.1 + (idx % 3) * 0.42, 1.18 + Math.floor(idx / 3) * 0.34, -7.2), 0, 0.85);
    scene.add(m); counterChaiTray.push(m);
    updateCounterBadge(); SFX.drop(); return true;
  }
  if (type === 'samosa' && counterSamosaTray.length < 6) {
    const idx = counterSamosaTray.length;
    const m = spawnModel('samosa_plate', new THREE.Vector3(-1.2 + (idx % 3) * 0.45, 1.18 + Math.floor(idx / 3) * 0.28, -7.2), 0, 0.85);
    scene.add(m); counterSamosaTray.push(m);
    updateCounterBadge(); SFX.drop(); return true;
  }
  return false;
}

function updateCounterBadge() {
  if (!counterBadge) return;
  counterBadge.userData.setText(`☕${counterChaiTray.length}  🥟${counterSamosaTray.length}`, '#1e3a8a', '#fde68a');
}

function applyCounterSkin() {
  if (!servingCounterObj) return;
  const sk = COUNTER_SKINS.find((s) => s.id === state.counterSkin) || COUNTER_SKINS[0];
  if (sk.id !== 'wood') tintObj(servingCounterObj, sk.tint);
}

function buildStepObject(id, animate = true) {
  const anim = (o) => { if (animate) popIn(o); return o; };

  if (id === 'gate') {
    scene.add(anim(spawnModel('entrance_arch', new THREE.Vector3(-2.0, 0, 10.6), 0, 1.08)));
    scene.add(anim(spawnModel('potted_plant', new THREE.Vector3(-5.0, 0, 10.5), 0, 1.05)));
    scene.add(anim(spawnModel('potted_plant', new THREE.Vector3(1.0, 0, 10.5), 0, 1.05)));
    if (animate) {
      spawnBurst(new THREE.Vector3(-2, 1.2, 10.6), '#ef4444', 20);
      spawnBurst(new THREE.Vector3(-2, 1.5, 10.6), '#fbbf24', 20);
      showToast(state.lang === 'hi' ? '🎉 टपरी का उद्घाटन हो गया!' : '🎉 Grand Opening Ribbon Cut!');
    }
  } else if (id === 'chaiStation') {
    scene.add(anim(spawnModel('prep_counter', new THREE.Vector3(-10.2, 0, -7.8), Math.PI / 2, 1.1)));
    scene.add(anim(spawnModel('chai_machine', new THREE.Vector3(-10.2, 1.08, -7.8), Math.PI / 2, 1.0)));
    createFloorZoneMat('CHAI', '#f97316', new THREE.Vector3(-8.4, 0, -7.8), 1.9, 1.6);
    chaiBadge = createEmoteSprite('CHAI 0/6', '#7c2d12', '#fde68a', 1.3);
    chaiBadge.position.set(-10.2, 2.55, -7.8); scene.add(chaiBadge);
  } else if (id === 'billingDesk') {
    servingCounterObj = anim(spawnModel('serving_counter', new THREE.Vector3(-2.0, 0, -7.4), 0, 1.25));
    scene.add(servingCounterObj); applyCounterSkin();
    createFloorZoneMat('SELL COUNTER', '#2563eb', new THREE.Vector3(-2.0, 0, -9.2), 3.4, 1.6);
    counterBadge = createEmoteSprite('☕0  🥟0', '#1e3a8a', '#fde68a', 1.35);
    counterBadge.position.set(-2.0, 2.45, -7.4); scene.add(counterBadge);
    if (animate) showToast(state.lang === 'hi' ? '☕ चाय Pick करके Selling Counter पर रखें!' : '☕ Pick Chai & Place on Selling Counter!');
  } else if (id === 'table1') {
    const g = new THREE.Group(); g.position.set(-6.5, 0, 0.8);
    g.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.08));
    g.add(spawnModel('chair', new THREE.Vector3(-1.2, 0, 0), Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(1.2, 0, 0), -Math.PI / 2, 1.0));
    scene.add(anim(g));
    diningTables.push({ id: 'table1', pos: new THREE.Vector3(-6.5, 0, 0.8), seat: new THREE.Vector3(-7.7, 0, 0.8), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'trashBin') {
    scene.add(anim(spawnModel('trash_bin', new THREE.Vector3(-12.6, 0, 1.5), Math.PI / 2, 1.05)));
    scene.add(anim(spawnModel('cleaner_cart', new THREE.Vector3(-12.6, 0, 4.4), Math.PI / 3, 1.0)));
    createFloorZoneMat('TRASH', '#16a34a', new THREE.Vector3(-11.2, 0, 1.5), 1.7, 1.5);
  } else if (id === 'samosa') {
    scene.add(anim(spawnModel('prep_counter', new THREE.Vector3(-10.2, 0, -2.8), Math.PI / 2, 1.1)));
    scene.add(anim(spawnModel('kadhai_samosa', new THREE.Vector3(-10.2, 1.08, -2.8), Math.PI / 2, 1.0)));
    createFloorZoneMat('SAMOSA', '#ea580c', new THREE.Vector3(-8.4, 0, -2.8), 1.9, 1.6);
    samosaBadge = createEmoteSprite('SAMOSA 0/6', '#9a3412', '#fde68a', 1.35);
    samosaBadge.position.set(-10.2, 2.55, -2.8); scene.add(samosaBadge);
  } else if (id === 'table2') {
    const g = new THREE.Group(); g.position.set(0.5, 0, 0.8);
    g.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.25));
    g.add(spawnModel('chair', new THREE.Vector3(-1.35, 0, 0), Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(1.35, 0, 0), -Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(0, 0, 1.1), Math.PI, 1.0));
    scene.add(anim(g));
    diningTables.push({ id: 'table2', pos: new THREE.Vector3(0.5, 0, 0.8), seat: new THREE.Vector3(-0.85, 0, 0.8), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'hrOffice') {
    // Partition wall with WIDE open doorway (z = -3.8 to -0.4 is open!) + real collision!
    const wTop = new THREE.Mesh(new THREE.BoxGeometry(0.32, 2.5, 7.2), new THREE.MeshStandardMaterial({ color: '#f1f5f9', roughness: 0.72 }));
    wTop.position.set(5.4, 1.25, -7.4); scene.add(wTop);
    wallColliders.push({ minX: 4.85, maxX: 5.95, minZ: -11.2, maxZ: -3.6 });

    scene.add(anim(spawnModel('office_desk', new THREE.Vector3(10.0, 0, -7.4), -Math.PI / 2, 1.08)));
    scene.add(anim(spawnModel('office_bookshelf', new THREE.Vector3(11.8, 0, -10.1), 0, 1.05)));
    createFloorZoneMat('HR OFFICE', '#8b5cf6', new THREE.Vector3(8.5, 0, -5.2), 2.8, 1.6);
    if (animate) showToast('👔 HR Office Unlocked! Hire Staff Now!');
  } else if (id === 'upgradeDesk') {
    scene.add(anim(spawnModel('cash_safe', new THREE.Vector3(10.5, 0, -3.5), -Math.PI / 2, 1.08)));
    createFloorZoneMat('UPGRADES', '#eab308', new THREE.Vector3(8.5, 0, -2.5), 2.6, 1.5);
    if (animate) showToast('⚡ Upgrades & Skins Unlocked!');
  } else if (id === 'bistro') {
    scene.add(anim(spawnModel('bistro_table', new THREE.Vector3(-6.5, 0, 6.0), 0, 1.08)));
    scene.add(anim(spawnModel('chair', new THREE.Vector3(-7.7, 0, 6.0), Math.PI / 2, 0.96)));
    diningTables.push({ id: 'bistro', pos: new THREE.Vector3(-6.5, 0, 6.0), seat: new THREE.Vector3(-7.7, 0, 6.0), occupant: null, dirty: false, dirtyMesh: null });
  } else if (id === 'cooler') {
    scene.add(anim(spawnModel('beverage_cooler', new THREE.Vector3(-12.8, 0, -5.2), Math.PI / 2, 1.08)));
    if (animate) showToast('🧊 Cold Drinks Boost: +20% Extra Tips!');
  } else if (id === 'packaging') {
    scene.add(anim(spawnModel('packaging_table', new THREE.Vector3(6.8, 0, 2.5), -Math.PI / 2, 1.12)));
    createFloorZoneMat('PACK PARCEL', '#ef4444', new THREE.Vector3(4.8, 0, 2.5), 2.2, 1.6);
    parcelBadge = createEmoteSprite('PARCEL 0/6', '#991b1b', '#fde68a', 1.3);
    parcelBadge.position.set(6.8, 2.35, 2.5); scene.add(parcelBadge);
  } else if (id === 'pickupDesk') {
    scene.add(anim(spawnModel('pickup_counter', new THREE.Vector3(6.8, 0, 7.2), -Math.PI / 2, 1.12)));
    createFloorZoneMat('PICKUP', '#1d4ed8', new THREE.Vector3(4.8, 0, 7.2), 2.2, 1.6);
  } else if (id === 'driveThru') {
    // Dedicated Side Drive-Thru Lane (Far right of zebra crossing!)
    scene.add(anim(spawnModel('drivethru_board', new THREE.Vector3(4.5, 0, 13.5), 0, 1.05)));
    scene.add(anim(spawnModel('drivethru_window', new THREE.Vector3(10.5, 0, 11.2), 0, 1.05)));
    createFloorZoneMat('DRIVE THRU', '#0284c7', new THREE.Vector3(10.5, 0, 9.2), 2.8, 1.6);
    spawnDriveThruVehicle();
  } else if (id === 'deliveryZone') {
    scene.add(anim(spawnModel('delivery_conveyor', new THREE.Vector3(11.6, 0, 2.5), -Math.PI / 2, 1.05)));
    createFloorZoneMat('DELIVERY', '#ea580c', new THREE.Vector3(11.4, 0, 5.0), 2.6, 1.6);
    deliveryBadge = createEmoteSprite('DELIVERY 0/6', '#1d4ed8', '#fde68a', 1.35);
    deliveryBadge.position.set(11.6, 2.4, 2.5); scene.add(deliveryBadge);
  } else if (id === 'vipTable') {
    const g = new THREE.Group(); g.position.set(0.5, 0, 6.0);
    g.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.28));
    g.add(spawnModel('chair', new THREE.Vector3(-1.4, 0, 0), Math.PI / 2, 1.0));
    g.add(spawnModel('chair', new THREE.Vector3(1.4, 0, 0), -Math.PI / 2, 1.0));
    scene.add(anim(g));
    diningTables.push({ id: 'vip', pos: new THREE.Vector3(0.5, 0, 6.0), seat: new THREE.Vector3(-0.9, 0, 6.0), occupant: null, dirty: false, dirtyMesh: null });
  }
  updateDockLocks();
}

function refreshActivePad() {
  if (activePad) { scene.remove(activePad.mesh); activePad = null; }
  if (state.stepIndex >= UNLOCK_CHAIN.length) return;
  const def = UNLOCK_CHAIN[state.stepIndex];
  const lockedByLv = state.level < def.reqLv ? def.reqLv : null;
  const rem = Math.max(0, def.cost - state.stepPaid);
  const mesh = createFlatPadMesh(state.lang === 'hi' ? def.hi : def.en, rem, def.color, lockedByLv);
  mesh.position.set(def.pos[0], 0.04, def.pos[2]);
  scene.add(mesh);
  activePad = { def, mesh, pos: new THREE.Vector3(...def.pos), lockedByLv };
}

function initWorld() {
  for (let i = 0; i < state.stepIndex && i < UNLOCK_CHAIN.length; i++) buildStepObject(UNLOCK_CHAIN[i].id, false);
  if (state.stepIndex === 0) {
    addCashDrop(new THREE.Vector3(-2.0, 0, 11.8), 100);
    addCashDrop(new THREE.Vector3(-1.3, 0, 11.8), 120);
  }
  state.staff.forEach((s) => spawnStaffEntity(s.id, s.lv));
  refreshActivePad();
  updateDockLocks();
}

// =========================================================
// 12. MANUAL PICK & PLACE / DROP CONTEXT ENGINE!
// =========================================================
const btnPick = document.getElementById('btnPick');
const btnDrop = document.getElementById('btnDrop');
let currentPickAction = null;
let currentDropAction = null;

function evaluateActionButtons() {
  const px = player.position.x, pz = player.position.z;
  const hi = state.lang === 'hi';
  currentPickAction = null;
  currentDropAction = null;

  // --- CHECK PICKABLE CONTEXTS ---
  const nearChai = isUnlocked('chaiStation') && Math.hypot(px - (-8.8), pz - (-7.8)) < 2.6 && chaiStock.length > 0;
  const nearSamosa = isUnlocked('samosa') && Math.hypot(px - (-8.8), pz - (-2.8)) < 2.6 && samosaStock.length > 0;
  const nearParcel = isUnlocked('packaging') && Math.hypot(px - 5.4, pz - 2.5) < 2.6 && parcelStock.length > 0;
  const nearDelivery = isUnlocked('deliveryZone') && Math.hypot(px - 10.6, pz - 4.4) < 2.8 && deliveryStock.length > 0;
  const dirtyTable = diningTables.find((t) => t.dirty && Math.hypot(px - t.pos.x, pz - t.pos.z) < 2.4);

  if (playerCarry.length < getMaxCarry()) {
    if (nearChai) {
      currentPickAction = {
        label: hi ? '✋ चाय उठाएं ☕' : '✋ PICK CHAI ☕',
        run: () => { if (chaiStock.length > 0 && pushCarry('chai')) { scene.remove(chaiStock.pop()); } }
      };
    } else if (nearSamosa) {
      currentPickAction = {
        label: hi ? '✋ समोसा उठाएं 🥟' : '✋ PICK SAMOSA 🥟',
        run: () => { if (samosaStock.length > 0 && pushCarry('samosa')) { scene.remove(samosaStock.pop()); } }
      };
    } else if (dirtyTable) {
      currentPickAction = {
        label: hi ? '🧹 प्लेट उठाएं' : '🧹 CLEAN TABLE',
        run: () => {
          if (dirtyTable.dirty && pushCarry('dirty')) {
            dirtyTable.dirty = false;
            if (dirtyTable.dirtyMesh) { scene.remove(dirtyTable.dirtyMesh); dirtyTable.dirtyMesh = null; }
            state.totalCleaned++;
          }
        }
      };
    } else if (nearDelivery) {
      currentPickAction = {
        label: hi ? '✋ बॉक्स उठाएं 📦' : '✋ PICK BOX 📦',
        run: () => { if (deliveryStock.length > 0 && pushCarry('delivery')) { scene.remove(deliveryStock.pop()); } }
      };
    } else if (nearParcel && !playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa')) {
      currentPickAction = {
        label: hi ? '✋ पार्सल उठाएं 📦' : '✋ PICK PARCEL',
        run: () => { if (parcelStock.length > 0 && pushCarry('parcel')) { scene.remove(parcelStock.pop()); if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a'); } }
      };
    }
  }

  // --- CHECK PLACE / DROP CONTEXTS ---
  if (playerCarry.length > 0) {
    const nearSellCounter = isUnlocked('billingDesk') && Math.hypot(px - (-2.0), pz - (-8.8)) < 3.0;
    const nearPack = isUnlocked('packaging') && Math.hypot(px - 5.4, pz - 2.5) < 2.8;
    const nearPickup = isUnlocked('pickupDesk') && Math.hypot(px - 5.4, pz - 7.2) < 2.8;
    const nearDrive = isUnlocked('driveThru') && Math.hypot(px - 10.5, pz - 9.4) < 3.2;
    const nearTrash = isUnlocked('trashBin') && Math.hypot(px - (-11.6), pz - 1.5) < 2.6;

    const hasFood = playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa');
    const hasDelivery = playerCarry.some((i) => i.type === 'delivery');
    const hasParcelOrFood = playerCarry.some((i) => i.type === 'parcel' || i.type === 'chai' || i.type === 'samosa');

    if (nearSellCounter && hasFood) {
      currentDropAction = {
        label: hi ? '🍽️ काउंटर पर रखें' : '🍽️ PLACE ON COUNTER',
        run: () => {
          const topFood = [...playerCarry].reverse().find((i) => i.type === 'chai' || i.type === 'samosa');
          if (!topFood) return;
          if (placeOnSellingCounter(topFood.type)) {
            popCarry(topFood.type);
            gainXP(6);
          } else {
            showToast('Selling Counter tray is full (Max 6)!');
          }
        }
      };
    } else if (nearPack && hasFood && parcelStock.length < 6) {
      currentDropAction = {
        label: hi ? '📦 पार्सल पैक करें' : '📦 PACK PARCEL',
        run: () => {
          if (popCarry('chai') || popCarry('samosa')) {
            const idx = parcelStock.length;
            const pm = spawnModel('parcel_box', new THREE.Vector3(6.8, 1.12 + Math.floor(idx / 2) * 0.42, 1.8 + (idx % 2) * 0.65), 0, 0.9);
            scene.add(pm); parcelStock.push(pm);
            state.totalParcels++; SFX.serve(); gainXP(14);
            if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a');
          }
        }
      };
    } else if (nearPickup && hasDelivery) {
      currentDropAction = {
        label: hi ? '🛵 ऑर्डर भेजें' : '🛵 DISPATCH ORDER',
        run: () => {
          if (popCarry('delivery')) {
            const pay = 110 + state.level * 12;
            addCashDrop(new THREE.Vector3(5.0, 0, 8.2), pay);
            state.totalParcels++; SFX.serve(); gainXP(26);
            showToast(`🛵 Online Order Dispatched! +₹${pay}`);
          }
        }
      };
    } else if (nearDrive && hasParcelOrFood && driveThruCars.some((c) => c.stage === 'waiting')) {
      currentDropAction = {
        label: hi ? '🚗 कार को दें' : '🚗 SERVE CAR',
        run: () => {
          const car = driveThruCars.find((c) => c.stage === 'waiting');
          if (car && (popCarry('parcel') || popCarry('chai') || popCarry('samosa'))) {
            car.stage = 'driveOut';
            car.badge.userData.setText('😍 THANKS!', '#16a34a', '#ffffff');
            addCashDrop(new THREE.Vector3(8.5, 0, 9.6), 95 + state.tableLv * 22);
            state.totalServed++; SFX.serve(); gainXP(28);
          }
        }
      };
    } else if (nearTrash) {
      currentDropAction = {
        label: hi ? '🗑️ कचरे में डालें' : '🗑️ TRASH',
        run: () => {
          if (popCarry('dirty') || popCarry()) { SFX.trash(); gainXP(8); }
        }
      };
    } else {
      currentDropAction = {
        label: hi ? '⬇ छोड़ें (DROP)' : '⬇ DROP ITEM',
        run: () => { popCarry(); SFX.drop(); showToast(hi ? 'आइटम छोड़ दिया' : 'Dropped 1 item'); }
      };
    }
  }

  // Update Button Visibility
  if (currentPickAction) {
    btnPick.textContent = currentPickAction.label;
    btnPick.classList.remove('hidden');
  } else btnPick.classList.add('hidden');

  if (currentDropAction) {
    btnDrop.textContent = currentDropAction.label;
    btnDrop.classList.remove('hidden');
  } else btnDrop.classList.add('hidden');
}

btnPick.addEventListener('pointerdown', (e) => { e.stopPropagation(); initAudio(); if (currentPickAction) currentPickAction.run(); });
btnDrop.addEventListener('pointerdown', (e) => { e.stopPropagation(); initAudio(); if (currentDropAction) currentDropAction.run(); });

// =========================================================
// 13. CUSTOMERS, DRIVE-THRU & STAFF AI
// =========================================================
const customers = [];
const SHIRT_PALETTE = ['#3b82f6', '#10b981', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b'];

function spawnCustomer() {
  if (!isUnlocked('billingDesk')) return;
  const cap = isUnlocked('table2') ? 5 : 3;
  if (customers.length >= cap) return;

  const isLive = state.level >= 4 && Math.random() < 0.16;
  const isSleeper = diningTables.length > 0 && Math.random() < 0.22;
  const mesh = createChar(isLive ? '#ec4899' : SHIRT_PALETTE[Math.floor(Math.random() * SHIRT_PALETTE.length)], null, isLive ? '#111827' : null);
  mesh.position.set(-2.0 + (Math.random() - 0.5) * 1.2, 0, 12.6);
  scene.add(mesh);

  const want = (isUnlocked('samosa') && Math.random() < 0.45) ? 'samosa' : 'chai';
  const badge = createEmoteSprite(isLive ? '🔴 LIVE' : (want === 'chai' ? '☕' : '🥟'), isLive ? '#dc2626' : '#ffffff', isLive ? '#ffffff' : '#1e293b', isLive ? 1.3 : 0.9);
  badge.position.set(0, 2.15, 0); mesh.add(badge);

  customers.push({ mesh, badge, want, isLive, isSleeper, state: 'toCounter', patience: 38, eatTimer: 4.5, table: null });
}

function spawnDriveThruVehicle() {
  if (!isUnlocked('driveThru') || driveThruCars.length >= 2) return;
  const isAuto = Math.random() < 0.45;
  const m = spawnModel(isAuto ? 'auto_rickshaw' : 'indian_car', new THREE.Vector3(-18, 0, 16.5), Math.PI / 2, 1.05);
  if (!isAuto) tintObj(m, ['#ef4444', '#3b82f6', '#facc15', '#ffffff'][Math.floor(Math.random() * 4)]);
  const badge = createEmoteSprite('📦 ORDER', '#0284c7', '#ffffff', 1.35);
  badge.position.set(0, 2.5, 0); m.add(badge); scene.add(m);
  // Stops on the right Drive-Thru lane (x = 10.5 and 5.5 — NEVER on the zebra crossing at x = -2!)
  driveThruCars.push({ mesh: m, badge, stage: 'driveIn', stopX: 10.5 - driveThruCars.length * 4.8 });
}

function spawnStaffEntity(id, lv) {
  const def = STAFF_ROSTER.find((r) => r.id === id);
  if (!def) return;
  const ex = staffEntities.find((e) => e.id === id);
  if (ex) { ex.lv = lv; ex.badge.userData.setText(`LV.${lv}`, '#2563eb', '#ffffff'); return; }
  const mesh = createChar(def.color, '#ffffff', '#1e293b');
  mesh.position.set(8.2, 0, -5.0);
  const badge = createEmoteSprite(`LV.${lv}`, '#2563eb', '#ffffff', 1.0);
  badge.position.set(0, 2.15, 0); mesh.add(badge); scene.add(mesh);
  staffEntities.push({ id, role: def.role, lv, mesh, badge, target: new THREE.Vector3(-2, 0, -4), timer: 0 });
}

// =========================================================
// 14. JOYSTICK & KEYBOARD CONTROLS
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
  joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = 0; joy.dy = 0;
  joyZone.style.left = `${e.clientX}px`; joyZone.style.top = `${e.clientY}px`;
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
  joy.active = false; joy.dx = 0; joy.dy = 0; joyZone.classList.add('hidden');
}
window.addEventListener('pointerup', stopJoy);
window.addEventListener('pointercancel', stopJoy);

// =========================================================
// 15. BALANCED LEVEL 1–20 XP & HUD
// =========================================================
function xpForLevel(lv) { return 100 + lv * 75; } // Smooth pacing all the way to Lv.20!

function gainXP(amt) {
  if (state.level >= state.maxLevel) return;
  state.xp += amt;
  let leveled = false;
  while (state.xp >= xpForLevel(state.level) && state.level < state.maxLevel) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    state.gems += 5; state.chips += 1; state.tokens += 2;
    leveled = true;
    SFX.level(); buzz(30);
    spawnBurst(player.position, '#facc15', 22);
    showToast(state.lang === 'hi' ? `⭐ लेवल ${state.level}! +5 💎 +1 ⚙️` : `⭐ Level ${state.level}! +5 💎 +1 ⚙️`);
  }
  if (leveled) refreshActivePad();
  updateHUD(); saveState();
}

function updateDockLocks() {
  const hrOpen = isUnlocked('hrOffice');
  const upOpen = isUnlocked('upgradeDesk');
  document.getElementById('btnHR').classList.toggle('locked', !hrOpen);
  document.getElementById('btnHR').querySelector('.d-ico').textContent = hrOpen ? '👔' : '🔒';
  document.getElementById('btnUpgrade').classList.toggle('locked', !upOpen);
  document.getElementById('btnUpgrade').querySelector('.d-ico').textContent = upOpen ? '⚡' : '🔒';
  document.getElementById('btnSkins').classList.toggle('locked', !upOpen);
  document.getElementById('btnSkins').querySelector('.d-ico').textContent = upOpen ? '🎨' : '🔒';
}

function getGuideTarget() {
  const hi = state.lang === 'hi';
  if (cashPiles.length > 0 && state.stepIndex === 0) {
    return { txt: hi ? 'बाहर पड़े पैसे उठाएं (₹)' : 'Collect starter ₹ Cash outside!', pos: cashPiles[0].pos };
  }
  if (activePad && !activePad.lockedByLv) {
    const d = activePad.def, rem = Math.max(0, d.cost - state.stepPaid);
    return { txt: hi ? `${d.hi} खोलें (₹${rem})` : `Unlock ${d.en} (₹${rem})`, pos: activePad.pos };
  }
  if (activePad && activePad.lockedByLv) {
    const d = activePad.def;
    return {
      txt: hi ? `${d.hi} के लिए Level ${d.reqLv} तक पहुँचें` : `Serve Customers → Reach Lv.${d.reqLv} for ${d.en}`,
      pos: playerCarry.length > 0 ? new THREE.Vector3(-2.0, 0, -8.8) : new THREE.Vector3(-8.8, 0, -7.8)
    };
  }
  if (state.level < 20) {
    return { txt: hi ? `नई सिटी के लिए Level 20 तक पहुँचें (${state.level}/20)` : `Reach Level 20 for Next City (${state.level}/20)`, pos: new THREE.Vector3(-2.0, 0, -8.8) };
  }
  return { txt: hi ? '🎉 Level 20 पूरा! Map से नई शॉप खोलें!' : '🎉 Level 20 Complete! Open Delhi in Map!', pos: new THREE.Vector3(0, 0, 0) };
}

function fmtTime(ms) {
  const s = Math.max(0, Math.ceil(ms / 1000));
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m ${sec}s`;
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg; box.classList.remove('hidden');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => box.classList.add('hidden'), 2400);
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

  const dailyRem = (state.lastDailyClaim + 86400000) - Date.now();
  const dBtn = document.getElementById('btnDaily');
  if (dailyRem > 0) { document.getElementById('dailyTimerTag').textContent = fmtTime(dailyRem); dBtn.classList.remove('notif-bang'); }
  else { document.getElementById('dailyTimerTag').textContent = 'DAILY'; dBtn.classList.add('notif-bang'); }

  const remBoost = Math.max(0, Math.ceil((state.boostUntil - Date.now()) / 1000));
  const bBtn = document.getElementById('btnBoost');
  if (remBoost > 0) { bBtn.classList.add('active'); document.getElementById('boostTag').textContent = `${remBoost}s`; }
  else { bBtn.classList.remove('active'); document.getElementById('boostTag').textContent = '2X'; }
}

// =========================================================
// 16. DITTO-COPY STYLIZED CITY MAP SYSTEM
// =========================================================
const mapOverlay = document.getElementById('mapOverlay');
const mapCanvas = document.getElementById('mapCanvas');
const mapPinsLayer = document.getElementById('mapPinsLayer');
let selectedMapCity = state.cityIndex;

function getStorefrontSVG(city) {
  return `
    <svg viewBox="0 0 120 110" width="90" height="84" xmlns="http://www.w3.org/2000/svg">
      <rect x="14" y="42" width="92" height="58" rx="8" fill="#fff7ed" stroke="#78350f" stroke-width="3.5"/>
      <path d="M10 44 L22 20 L98 20 L110 44 Z" fill="${city.roof}" stroke="#78350f" stroke-width="3.5"/>
      <rect x="24" y="44" width="14" height="10" rx="4" fill="#ffffff" opacity="0.85"/>
      <rect x="52" y="44" width="14" height="10" rx="4" fill="#ffffff" opacity="0.85"/>
      <rect x="80" y="44" width="14" height="10" rx="4" fill="#ffffff" opacity="0.85"/>
      <rect x="24" y="64" width="32" height="36" rx="4" fill="#38bdf8" stroke="#78350f" stroke-width="3"/>
      <rect x="64" y="64" width="32" height="24" rx="4" fill="#fde68a" stroke="#78350f" stroke-width="3"/>
      <circle cx="60" cy="31" r="13" fill="#fffbeb" stroke="#78350f" stroke-width="3"/>
      <text x="60" y="36" font-size="14" text-anchor="middle">${city.icon}</text>
    </svg>
  `;
}

function drawStylizedCityMap() {
  const rect = mapCanvas.parentElement.getBoundingClientRect();
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  mapCanvas.width = rect.width * dpr;
  mapCanvas.height = rect.height * dpr;
  const ctx = mapCanvas.getContext('2d');
  ctx.scale(dpr, dpr);
  const w = rect.width, h = rect.height;

  // Warm dark espresso map base (Reference Style!)
  ctx.fillStyle = '#2d221c';
  ctx.fillRect(0, 0, w, h);

  // Subtle City Block Grid
  ctx.fillStyle = '#382a22';
  for (let gx = 0; gx < w; gx += 58) {
    for (let gy = 0; gy < h; gy += 52) {
      drawRRect(ctx, gx + 6, gy + 6, 44, 38, 8);
      ctx.fill();
    }
  }

  // Stylized Secondary Roads
  ctx.strokeStyle = '#4e3b30';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.25); ctx.lineTo(w, h * 0.30);
  ctx.moveTo(0, h * 0.62); ctx.lineTo(w, h * 0.56);
  ctx.moveTo(w * 0.22, 0); ctx.lineTo(w * 0.30, h);
  ctx.moveTo(w * 0.76, 0); ctx.lineTo(w * 0.68, h);
  ctx.stroke();

  // Golden Franchise Route connecting all 4 Indian Cities!
  ctx.strokeStyle = '#f59e0b';
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 10]);
  ctx.beginPath();
  CITIES.forEach((c, idx) => {
    const px = (c.pin[0] / 100) * w;
    const py = (c.pin[1] / 100) * h;
    if (idx === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  });
  ctx.stroke();
  ctx.setLineDash([]);
}

function renderMapUI() {
  // Top Progress Dots
  const dotsEl = document.getElementById('mapDots');
  dotsEl.innerHTML = CITIES.map((c, idx) => {
    const unl = idx === 0 || state.level >= c.reqLv;
    return `<div class="m-dot ${unl ? 'unlocked' : ''} ${idx === selectedMapCity ? 'selected' : ''}">${unl ? '🔓' : '🔒'}</div>`;
  }).join('');

  // Clickable City Pins on the Road Map
  mapPinsLayer.innerHTML = CITIES.map((c, idx) => {
    const unl = idx === 0 || state.level >= c.reqLv;
    return `
      <button class="map-pin ${idx === selectedMapCity ? 'selected' : ''}" data-pin="${idx}" style="left:${c.pin[0]}%;top:${c.pin[1]}%">
        <div class="pin-bubble" style="background:${unl ? c.accent : '#475569'}">${unl ? c.icon : '🔒'}</div>
        <div class="pin-tag">${state.lang === 'hi' ? c.hi : c.en}</div>
      </button>
    `;
  }).join('');

  mapPinsLayer.querySelectorAll('[data-pin]').forEach((b) => {
    b.onclick = () => { selectedMapCity = Number(b.dataset.pin); renderMapUI(); };
  });

  // Bottom Storefront Sheet
  const city = CITIES[selectedMapCity];
  const unlocked = selectedMapCity === 0 || state.level >= city.reqLv;
  const isActive = state.cityIndex === selectedMapCity;

  document.getElementById('mapCityArt').innerHTML = getStorefrontSVG(city);
  document.getElementById('mapCityBadge').textContent = `SHOP ${city.num} • 🇮🇳`;
  document.getElementById('mapCityBadge').style.background = city.accent;
  document.getElementById('mapCityTitle').textContent = state.lang === 'hi' ? city.hi : city.en;
  document.getElementById('mapCitySub').textContent = city.item;

  const progPct = isActive ? Math.min(100, Math.round((state.level / 20) * 100)) : (unlocked ? 100 : 0);
  document.getElementById('mapProgFill').style.width = `${progPct}%`;
  document.getElementById('mapProgTxt').textContent = isActive ? `Lv. ${state.level} / 20` : (unlocked ? 'READY TO OPEN' : 'LOCKED');

  const condEl = document.getElementById('mapCityCond');
  condEl.textContent = unlocked
    ? (isActive ? 'Currently managing this Tapri!' : 'Unlocked! Ready to open your new store!')
    : 'A NEW SHOP OPENS WHEN YOU REACH LEVEL 20 IN THE CURRENT SHOP';

  const openBtn = document.getElementById('mapCityBtn');
  openBtn.disabled = !unlocked || isActive;
  openBtn.textContent = isActive ? 'ACTIVE STORE' : (unlocked ? 'OPEN A NEW STORE' : '🔒 REACH LEVEL 20');
  openBtn.onclick = () => {
    if (!unlocked) return;
    state.cityIndex = selectedMapCity;
    scene.background = new THREE.Color(city.lawn);
    lawnMat.color.set(city.lawn);
    shopFloorMat.map = makeCheckeredTileTex(city.floor, '#e9d9c2');
    shopFloorMat.needsUpdate = true;
    SFX.level(); saveState(); showToast(`🇮🇳 Welcome to ${city.en}!`);
    mapOverlay.classList.add('hidden');
  };
}

function openMapOverlay() {
  selectedMapCity = state.cityIndex;
  mapOverlay.classList.remove('hidden');
  requestAnimationFrame(() => { drawStylizedCityMap(); renderMapUI(); });
}
document.getElementById('closeMap').onclick = () => mapOverlay.classList.add('hidden');
document.getElementById('btnMap').onclick = openMapOverlay;

// =========================================================
// 17. STANDARD MODALS (OFFLINE, DAILY, SHOP, HR, UPGRADES, SETTINGS)
// =========================================================
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
document.getElementById('closeModal').onclick = () => modalOverlay.classList.add('hidden');

function openModal(title, html) {
  modalTitle.textContent = title; modalBody.innerHTML = html; modalOverlay.classList.remove('hidden');
}

function openOfflineReward(awaySec) {
  const baseAmt = Math.round(80 + state.level * 22 + Math.min(3600, awaySec) * 0.25);
  openModal('🎁 OFFLINE REWARD', `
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
  `);
  const fin = (amt) => { state.cash += amt; saveState(); SFX.cash(); gainXP(20); modalOverlay.classList.add('hidden'); };
  document.getElementById('offClaim').onclick = () => fin(baseAmt);
  document.getElementById('offGems').onclick = () => { if (state.gems < 30) return showToast('Need 30 💎!'); state.gems -= 30; fin(baseAmt * 2); };
  document.getElementById('offFree').onclick = () => fin(baseAmt * 2);
}

function openDailyModal() {
  const rem = (state.lastDailyClaim + 86400000) - Date.now();
  const can = rem <= 0;
  const tiles = DAILY_REWARDS.map((r) => `
    <div class="day-tile ${r.day < state.dailyDay ? 'done' : ''} ${r.day === state.dailyDay ? 'curr' : ''} ${r.day === 7 ? 'day7' : ''}">
      <div style="color:#b45309">DAY ${r.day}</div>
      <div style="font-size:15px;margin:2px 0">${r.day < state.dailyDay ? '✅' : '🎁'}</div>
      <div>₹${r.cash}</div><div style="color:#db2777">+${r.gems}💎</div>
    </div>
  `).join('');
  const d = DAILY_REWARDS[state.dailyDay - 1];
  openModal('📅 7-DAY DAILY REWARD', `
    <div class="day-grid">${tiles}</div>
    <button class="g-btn g-green" style="width:100%" id="claimDayBtn" ${can ? '' : 'disabled'}>
      ${can ? `CLAIM DAY ${state.dailyDay} (₹${d.cash} + ${d.gems}💎)` : `Next in ${fmtTime(rem)}`}
    </button>
  `);
  if (can) {
    document.getElementById('claimDayBtn').onclick = () => {
      state.cash += d.cash; state.gems += d.gems; state.lastDailyClaim = Date.now();
      state.dailyDay = (state.dailyDay % 7) + 1; SFX.level(); gainXP(25); saveState(); updateHUD(); openDailyModal();
    };
  }
}

function openShopModal() {
  const rem = (state.lastFreeShopClaim + 180000) - Date.now();
  const can = rem <= 0;
  openModal('🏪 TAPRI SHOP', `
    <div class="item-card"><div><b>💵 Cash Bundle</b><small>Exchange 15 💎 → ₹500</small></div><button class="g-btn g-orange" id="buyCashBtn">15 💎</button></div>
    <div class="item-card"><div><b>☕ Free Tapri Gift</b><small>+5 ☕ &amp; +5 💎 (3m cooldown)</small></div><button class="g-btn g-blue" id="freeShopBtn" ${can ? '' : 'disabled'}>${can ? '▶ FREE' : fmtTime(rem)}</button></div>
  `);
  document.getElementById('buyCashBtn').onclick = () => {
    if (state.gems < 15) return showToast('Need 15 💎!');
    state.gems -= 15; state.cash += 500; SFX.cash(); updateHUD(); saveState(); openShopModal();
  };
  if (can) {
    document.getElementById('freeShopBtn').onclick = () => {
      state.tokens += 5; state.gems += 5; state.lastFreeShopClaim = Date.now(); SFX.cash(); updateHUD(); saveState(); openShopModal();
    };
  }
}

function openHRModal() {
  if (!isUnlocked('hrOffice')) return showToast('🔒 Unlocks at Level 5 (HR Office)!');
  const rows = STAFF_ROSTER.map((r) => {
    const h = state.staff.find((s) => s.id === r.id);
    const cost = h ? Math.round(r.cost * (0.7 + h.lv * 0.5)) : r.cost;
    return `
      <div class="item-card">
        <div style="flex:1">
          <b>${r.name} ${h ? `<span style="color:#ea580c">LV.${h.lv}</span>` : ''}</b>
          <small>${h ? 'Speed & Auto-Serve Active' : `Hire for ₹${r.cost}`}</small>
          <div class="stat-bg"><div class="stat-fill" style="width:${h ? Math.min(100, h.lv * 20) : 0}%"></div></div>
        </div>
        <button class="g-btn ${h ? 'g-blue' : 'g-green'}" data-hr="${r.id}">${h ? `⬆ ₹${cost}` : `HIRE ₹${r.cost}`}</button>
      </div>
    `;
  }).join('');
  openModal('👔 HR STAFF OFFICE', rows);
  modalBody.querySelectorAll('[data-hr]').forEach((b) => {
    b.onclick = () => {
      const def = STAFF_ROSTER.find((r) => r.id === b.dataset.hr);
      const h = state.staff.find((s) => s.id === def.id);
      const cost = h ? Math.round(def.cost * (0.7 + h.lv * 0.5)) : def.cost;
      if (state.cash < cost) return showToast('Not enough ₹ Cash!');
      state.cash -= cost;
      if (h) { h.lv++; spawnStaffEntity(h.id, h.lv); }
      else { state.staff.push({ id: def.id, lv: 1 }); spawnStaffEntity(def.id, 1); }
      SFX.unlock(); gainXP(35); openHRModal();
    };
  });
}

function openUpgradeModal() {
  if (!isUnlocked('upgradeDesk')) return showToast('🔒 Unlocks at Level 6 (Upgrade Desk)!');
  const cS = 140 * state.playerSpeedLv, cC = 160 * state.playerCapLv, cM = 200 * state.machineLv, cT = 220 * state.tableLv;
  openModal('⚡ UPGRADE STATION', `
    <div class="item-card"><div><b>👟 Walk Speed (Lv.${state.playerSpeedLv})</b><small>Faster movement</small></div><button class="g-btn g-orange" id="uSpd">₹${cS}</button></div>
    <div class="item-card"><div><b>🧤 Carry Stack (Lv.${state.playerCapLv})</b><small>Max Stack: ${getMaxCarry()}</small></div><button class="g-btn g-orange" id="uCap">₹${cC}</button></div>
    <div class="item-card"><div><b>🔥 Machine Speed (Lv.${state.machineLv})</b><small>Faster Chai &amp; Samosa</small></div><button class="g-btn g-orange" id="uMach">₹${cM}</button></div>
    <div class="item-card"><div><b>🪑 Table Tips (Lv.${state.tableLv})</b><small>+25% extra ₹ tip</small></div><button class="g-btn g-orange" id="uTab">₹${cT}</button></div>
  `);
  const buy = (c, f) => { if (state.cash < c) return showToast('Not enough ₹!'); state.cash -= c; f(); SFX.unlock(); gainXP(30); openUpgradeModal(); };
  document.getElementById('uSpd').onclick = () => buy(cS, () => state.playerSpeedLv++);
  document.getElementById('uCap').onclick = () => buy(cC, () => state.playerCapLv++);
  document.getElementById('uMach').onclick = () => buy(cM, () => state.machineLv++);
  document.getElementById('uTab').onclick = () => buy(cT, () => state.tableLv++);
}

function openSkinsModal() {
  if (!isUnlocked('upgradeDesk')) return showToast('🔒 Unlocks at Level 6 (Upgrade Desk)!');
  const cards = COUNTER_SKINS.map((sk) => {
    const owned = state.unlockedSkins.includes(sk.id), act = state.counterSkin === sk.id;
    return `
      <div class="skin-card ${sk.hot ? 'hot' : ''}">
        <div style="font-size:10px;font-weight:900;color:${sk.hot ? '#ea580c' : '#64748b'}">${sk.hot ? '🔥 HOT' : 'CLASSIC'}</div>
        <div class="swatch" style="background:${sk.swatch}"></div>
        <b style="font-size:11px">${sk.name}</b>
        <small style="font-size:10px;color:#16a34a">+${Math.round(sk.speedBonus * 100)}% Speed</small>
        <button class="g-btn ${act ? 'g-green' : 'g-orange'}" data-skin="${sk.id}">${act ? 'ACTIVE' : (owned ? 'EQUIP' : `💎 ${sk.costGems}`)}</button>
      </div>
    `;
  }).join('');
  openModal('🎨 COUNTER SKINS', `<div class="skin-grid">${cards}</div>`);
  modalBody.querySelectorAll('[data-skin]').forEach((b) => {
    b.onclick = () => {
      const sk = COUNTER_SKINS.find((s) => s.id === b.dataset.skin);
      if (!state.unlockedSkins.includes(sk.id)) {
        if (state.gems < sk.costGems) return showToast('Need 30 💎!');
        state.gems -= sk.costGems; state.unlockedSkins.push(sk.id);
      }
      state.counterSkin = sk.id; applyCounterSkin(); SFX.unlock(); gainXP(25); openSkinsModal();
    };
  });
}

function openSettingsModal() {
  openModal('⚙️ SETTINGS', `
    <div class="item-card"><div><b>✋ Pickup Mode</b><small>${state.autoPick ? 'Auto-Pickup ON' : 'Manual PICK Button (Recommended)'}</small></div><button class="g-btn g-blue" id="tPick">${state.autoPick ? 'AUTO' : 'MANUAL'}</button></div>
    <div class="item-card"><div><b>🔊 Sound Effects</b></div><button class="g-btn g-blue" id="tSfx">${state.sfx ? 'ON' : 'OFF'}</button></div>
    <div class="item-card"><div><b>📳 Vibration</b></div><button class="g-btn g-blue" id="tHap">${state.haptic ? 'ON' : 'OFF'}</button></div>
    <div class="item-card"><div><b>🚨 Emergency Escape</b><small>Teleport back to entrance</small></div><button class="g-btn g-orange" id="tEsc">TELEPORT</button></div>
    <div class="item-card"><div><b>🔄 Fresh Restart</b><small>Reset back to Level 1</small></div><button class="g-btn g-red" id="tRes">RESET</button></div>
    <small style="display:block;text-align:center;color:#78716c">3D Models Loaded: ${loadedCount} / ${totalModels}</small>
  `);
  document.getElementById('tPick').onclick = () => { state.autoPick = !state.autoPick; saveState(); openSettingsModal(); };
  document.getElementById('tSfx').onclick = () => { state.sfx = !state.sfx; saveState(); openSettingsModal(); };
  document.getElementById('tHap').onclick = () => { state.haptic = !state.haptic; saveState(); openSettingsModal(); };
  document.getElementById('tEsc').onclick = () => { player.position.set(-2.0, 0, 9.0); modalOverlay.classList.add('hidden'); };
  document.getElementById('tRes').onclick = () => { localStorage.removeItem(SAVE_KEY); location.reload(); };
}

document.getElementById('btnHR').onclick = openHRModal;
document.getElementById('btnUpgrade').onclick = openUpgradeModal;
document.getElementById('btnSkins').onclick = openSkinsModal;
document.getElementById('btnHome').onclick = () => { modalOverlay.classList.add('hidden'); mapOverlay.classList.add('hidden'); };
document.getElementById('btnSettings').onclick = openSettingsModal;
document.getElementById('btnShop').onclick = openShopModal;
document.getElementById('btnDaily').onclick = openDailyModal;
document.querySelectorAll('[data-shop]').forEach((b) => { b.onclick = openShopModal; });

document.getElementById('btnLang').onclick = () => {
  state.lang = state.lang === 'en' ? 'hi' : 'en';
  if (activePad) activePad.mesh.userData.redraw(state.lang === 'hi' ? activePad.def.hi : activePad.def.en, Math.max(0, activePad.def.cost - state.stepPaid), activePad.lockedByLv);
  updateCarryUI(); updateHUD(); saveState();
};
document.getElementById('btnBoost').onclick = () => {
  if (Date.now() < state.boostUntil) return showToast('⚡ 2x Boost already active!');
  if (state.tokens < 2) return showToast('Need 2 ☕ Tokens!');
  state.tokens -= 2; state.boostUntil = Date.now() + 45000; SFX.unlock(); showToast('⚡ 2x Boost Active (45s)!'); updateHUD(); saveState();
};
document.getElementById('btnCompass').onclick = () => {
  const g = getGuideTarget(); spawnBurst(g.pos, '#38bdf8', 16); showToast(`🧭 ${g.txt}`);
};
document.getElementById('btnDiary').onclick = () => {
  openModal('📋 TAPRI DIARY', `
    <div class="item-card"><div><b>Stations Unlocked</b><small>${state.stepIndex} / ${UNLOCK_CHAIN.length}</small></div><b>🏗️</b></div>
    <div class="item-card"><div><b>Customers Served</b><small>${state.totalServed} served</small></div><b>☕</b></div>
    <div class="item-card"><div><b>Tables Cleaned</b><small>${state.totalCleaned} cleaned</small></div><b>🧹</b></div>
    <div class="item-card"><div><b>Parcels Packed</b><small>${state.totalParcels} boxes</small></div><b>📦</b></div>
  `);
};
document.getElementById('btnDeliveryEvent').onclick = () => {
  openModal('🛵 DELIVERY EVENT', `
    <div class="item-card">
      <div><b>Pack &amp; Deliver 5 Parcels</b><small>Progress: ${state.totalParcels} / 5</small></div>
      <button class="g-btn g-green" id="evClaim" ${state.totalParcels >= 5 ? '' : 'disabled'}>₹600</button>
    </div>
  `);
  if (state.totalParcels >= 5) {
    document.getElementById('evClaim').onclick = () => { state.cash += 600; state.gems += 15; state.totalParcels = 0; SFX.level(); saveState(); modalOverlay.classList.add('hidden'); };
  }
};

// =========================================================
// 18. MAIN SIMULATION LOOP
// =========================================================
let cookTimer = 0, spawnTimer = 0, bonusTimer = 0, payTick = 0, autoPickTick = 0;

function updateSimulation(dt) {
  const skinBonus = (COUNTER_SKINS.find((s) => s.id === state.counterSkin)?.speedBonus) || 0;
  const interval = Math.max(0.85, 2.3 - state.machineLv * 0.2 - skinBonus * 0.5);
  const maxTray = 5 + state.machineLv * 2;

  cookTimer += dt;
  if (cookTimer >= interval) {
    cookTimer = 0;
    if (isUnlocked('chaiStation') && chaiStock.length < maxTray) {
      const i = chaiStock.length;
      const m = spawnModel('kulhad_chai', new THREE.Vector3(-8.8, 1.08 + Math.floor(i / 3) * 0.34, -8.3 + (i % 3) * 0.48), 0, 0.88);
      scene.add(m); chaiStock.push(m);
    }
    if (chaiBadge) chaiBadge.userData.setText(chaiStock.length >= maxTray ? 'MAX' : `CHAI ${chaiStock.length}/${maxTray}`, chaiStock.length >= maxTray ? '#dc2626' : '#7c2d12', '#fde68a');

    if (isUnlocked('samosa') && samosaStock.length < maxTray) {
      const i = samosaStock.length;
      const m = spawnModel('samosa_plate', new THREE.Vector3(-8.8, 1.08 + Math.floor(i / 3) * 0.28, -3.3 + (i % 3) * 0.50), 0, 0.88);
      scene.add(m); samosaStock.push(m);
    }
    if (samosaBadge) samosaBadge.userData.setText(samosaStock.length >= maxTray ? 'MAX' : `SAMOSA ${samosaStock.length}/${maxTray}`, samosaStock.length >= maxTray ? '#dc2626' : '#9a3412', '#fde68a');

    // Delivery Boxes neatly arranged in a 2x3 grid (NO tall messy tower!)
    if (isUnlocked('deliveryZone') && deliveryStock.length < 6) {
      const i = deliveryStock.length;
      const m = spawnModel('delivery_box', new THREE.Vector3(10.6 + (i % 2) * 0.72, 0.05, 4.1 + Math.floor(i / 2) * 0.72), 0, 0.92);
      scene.add(m); deliveryStock.push(m);
    }
    if (deliveryBadge) deliveryBadge.userData.setText(`DELIVERY ${deliveryStock.length}/6`, '#1d4ed8', '#fde68a');
  }

  evaluateActionButtons();

  // Optional Auto-Pick ONLY if user explicitly enabled it in Settings
  if (state.autoPick && currentPickAction) {
    autoPickTick += dt;
    if (autoPickTick > 0.32) { autoPickTick = 0; currentPickAction.run(); }
  }

  const px = player.position.x, pz = player.position.z;

  // Cash & Bonus Collection (Always smooth walk-over pickup!)
  for (let i = cashPiles.length - 1; i >= 0; i--) {
    const cp = cashPiles[i];
    if (Math.hypot(px - cp.pos.x, pz - cp.pos.z) < 1.9) {
      state.cash += cp.amount; scene.remove(cp.mesh); cashPiles.splice(i, 1);
      SFX.cash(); buzz(12); gainXP(8);
    }
  }
  for (let i = floorBonuses.length - 1; i >= 0; i--) {
    const fb = floorBonuses[i];
    if (Math.hypot(px - fb.pos.x, pz - fb.pos.z) < 1.9) {
      state.cash += fb.reward; spawnBurst(fb.pos, '#22c55e', 16);
      scene.remove(fb.mesh); floorBonuses.splice(i, 1);
      SFX.level(); showToast(`💰 Bonus Found: +₹${fb.reward}!`); gainXP(20);
    }
  }

  // Active Pad Payment Drain (Respects Level Lock!)
  payTick += dt;
  if (activePad && !activePad.lockedByLv && Math.hypot(px - activePad.pos.x, pz - activePad.pos.z) < 1.7 && state.cash > 0 && payTick > 0.055) {
    payTick = 0;
    const def = activePad.def;
    const step = Math.min(state.cash, def.cost - state.stepPaid, Math.max(10, Math.ceil(def.cost / 16)));
    state.cash -= step; state.stepPaid += step; SFX.pay();
    activePad.mesh.userData.redraw(state.lang === 'hi' ? def.hi : def.en, Math.max(0, def.cost - state.stepPaid), null);
    updateHUD();

    if (state.stepPaid >= def.cost) {
      const doneId = def.id, donePos = activePad.pos.clone();
      state.stepIndex += 1; state.stepPaid = 0;
      buildStepObject(doneId, true);
      SFX.unlock(); buzz(28); spawnBurst(donePos, '#facc15', 18);
      gainXP(42); refreshActivePad(); saveState();
    }
  }

  // Spawners
  spawnTimer += dt;
  if (spawnTimer > 3.6) {
    spawnTimer = 0; spawnCustomer();
    if (isUnlocked('driveThru') && driveThruCars.length < 2) spawnDriveThruVehicle();
  }
  bonusTimer += dt;
  if (bonusTimer > 38 && state.stepIndex >= 4 && floorBonuses.length < 1) {
    bonusTimer = 0;
    const pos = new THREE.Vector3(-4 + Math.random() * 6, 0, 3.5 + Math.random() * 4);
    const reward = 150 + state.level * 22;
    const m = spawnModel('money_sack', pos, 0.3, 1.0);
    const b = createEmoteSprite(`₹${reward}`, '#15803d', '#ffffff', 1.15);
    b.position.set(0, 1.3, 0); m.add(b); scene.add(m); popIn(m);
    floorBonuses.push({ mesh: m, pos, reward });
  }

  // Customers AI (Buys directly from Selling Counter Display Tray OR from Player!)
  for (let i = customers.length - 1; i >= 0; i--) {
    const c = customers[i];
    const moveTo = (tx, tz, spd = 3.0) => {
      const dx = tx - c.mesh.position.x, dz = tz - c.mesh.position.z, d = Math.hypot(dx, dz);
      if (d > 0.15) {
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
      if (moveTo(-2.0, -5.0 + i * 1.15)) c.state = 'waitCounter';
    } else if (c.state === 'waitCounter') {
      c.patience -= dt;
      if (c.patience < 12 && c.patience > 4) c.badge.userData.setText('⏳', '#f59e0b', '#ffffff');
      if (c.patience <= 0) { c.badge.userData.setText('😡', '#dc2626', '#ffffff'); c.state = 'leaving'; continue; }

      // 1) Check if matching food is placed ON the Selling Counter!
      const trayArr = c.want === 'chai' ? counterChaiTray : counterSamosaTray;
      const playerBehindCounter = Math.hypot(px - (-2.0), pz - (-8.8)) < 3.0;
      const hasCashier = state.staff.some((s) => s.id === 'mohan');

      let served = false;
      if (trayArr.length > 0 && (playerBehindCounter || hasCashier || i === 0)) {
        scene.remove(trayArr.pop());
        updateCounterBadge();
        served = true;
      } else if (playerBehindCounter && playerCarry.some((it) => it.type === c.want)) {
        popCarry(c.want);
        served = true;
      }

      if (served) {
        const coolerBonus = isUnlocked('cooler') ? 1.2 : 1.0;
        const mult = (c.isLive ? 2 : 1) * (1 + (state.tableLv - 1) * 0.25) * coolerBonus;
        addCashDrop(new THREE.Vector3(0.4, 0, -7.2), Math.round((c.want === 'chai' ? 42 : 65) * mult));
        state.totalServed++; SFX.serve(); gainXP(c.isLive ? 40 : 22);
        c.badge.userData.setText(c.isLive ? '😍 2x LIVE!' : '😍', '#16a34a', '#ffffff');

        const freeT = diningTables.find((t) => !t.occupant && !t.dirty);
        if (freeT) { freeT.occupant = c; c.table = freeT; c.state = 'toTable'; }
        else c.state = 'leaving';
      }
    } else if (c.state === 'toTable') {
      if (moveTo(c.table.seat.x, c.table.seat.z)) { c.state = 'eating'; c.eatTimer = 4.4; }
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        if (c.isSleeper) { c.state = 'sleeping'; c.badge.userData.setText('Zzz 😴', '#4f46e5', '#ffffff'); }
        else finishMeal(c);
      }
    } else if (c.state === 'sleeping') {
      if (Math.hypot(px - c.mesh.position.x, pz - c.mesh.position.z) < 2.4) {
        c.badge.userData.setText('😅 AWAKE!', '#16a34a', '#ffffff');
        finishMeal(c); gainXP(16);
      }
    } else if (c.state === 'leaving') {
      if (moveTo(-2.0, 13.5, 3.5)) { scene.remove(c.mesh); customers.splice(i, 1); }
    }
  }

  // Drive-Thru Cars
  for (let i = driveThruCars.length - 1; i >= 0; i--) {
    const car = driveThruCars[i];
    if (car.stage === 'driveIn') {
      car.mesh.position.x += 5.0 * dt;
      if (car.mesh.position.x >= car.stopX) { car.mesh.position.x = car.stopX; car.stage = 'waiting'; }
    } else if (car.stage === 'driveOut') {
      car.mesh.position.x += 6.5 * dt;
      if (car.mesh.position.x > 22) { scene.remove(car.mesh); driveThruCars.splice(i, 1); }
    }
  }

  // HR Staff AI (Stocks Selling Counter, Collects Cash, Cleans Tables!)
  staffEntities.forEach((s) => {
    const spd = 3.0 + s.lv * 0.45;
    s.timer += dt;
    if (s.timer > Math.max(1.8, 4.4 - s.lv * 0.45)) {
      s.timer = 0;
      if (cashPiles.length > 0) {
        const cp = cashPiles.pop(); state.cash += cp.amount; scene.remove(cp.mesh); updateHUD();
      } else if (s.role === 'cleaner') {
        const dtb = diningTables.find((t) => t.dirty);
        if (dtb) { dtb.dirty = false; if (dtb.dirtyMesh) { scene.remove(dtb.dirtyMesh); dtb.dirtyMesh = null; } state.totalCleaned++; }
      } else if (chaiStock.length > 0 && counterChaiTray.length < 5) {
        scene.remove(chaiStock.pop()); placeOnSellingCounter('chai');
      } else if (samosaStock.length > 0 && counterSamosaTray.length < 5) {
        scene.remove(samosaStock.pop()); placeOnSellingCounter('samosa');
      }
      s.target.set(-7 + Math.random() * 10, 0, -7 + Math.random() * 9);
    }
    const dx = s.target.x - s.mesh.position.x, dz = s.target.z - s.mesh.position.z, d = Math.hypot(dx, dz);
    if (d > 0.18) {
      s.mesh.position.x += (dx / d) * Math.min(d, spd * dt);
      s.mesh.position.z += (dz / d) * Math.min(d, spd * dt);
      s.mesh.rotation.y = Math.atan2(dx, dz);
      animateWalk(s.mesh, true, dt);
    } else animateWalk(s.mesh, false, dt);
  });
}

function finishMeal(c) {
  if (c.table) {
    addCashDrop(c.table.pos.clone().add(new THREE.Vector3(0, 0.85, 0)), 28 * state.tableLv);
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
// 19. WALL COLLISION & RENDER LOOP
// =========================================================
function applyCollisions(nx, nz) {
  let x = THREE.MathUtils.clamp(nx, -13.1, 13.1);
  let z = THREE.MathUtils.clamp(nz, -10.2, 13.8);
  for (const w of wallColliders) {
    if (x > w.minX && x < w.maxX && z > w.minZ && z < w.maxZ) {
      const distL = Math.abs(x - w.minX), distR = Math.abs(x - w.maxX);
      x = distL < distR ? w.minX : w.maxX;
    }
  }
  return [x, z];
}

const clock = new THREE.Clock();
const camTarget = new THREE.Vector3(-2, 0, 10);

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
    const speed = (5.8 + (state.playerSpeedLv - 1) * 0.55) * (Date.now() < state.boostUntil ? 1.8 : 1.0);
    const [cx, cz] = applyCollisions(player.position.x + wx * speed * dt, player.position.z + wz * speed * dt);
    player.position.x = cx; player.position.z = cz;
    player.rotation.y = Math.atan2(wx, wz);
  }
  animateWalk(player, isMoving, dt);

  const target = getGuideTarget().pos;
  guideArrow.position.set(player.position.x, 0.02, player.position.z);
  const adx = target.x - player.position.x, adz = target.z - player.position.z;
  guideArrow.visible = Math.hypot(adx, adz) > 2.0;
  guideArrow.rotation.y = Math.atan2(adx, adz);

  camTarget.lerp(new THREE.Vector3(player.position.x, 0, player.position.z), 6 * dt);
  camera.position.set(camTarget.x + 17, 18, camTarget.z + 17);
  camera.lookAt(camTarget);

  updateSimulation(dt);

  for (let i = popAnims.length - 1; i >= 0; i--) {
    const o = popAnims[i]; o.userData.popT += dt * 4.0;
    const t = Math.min(1, o.userData.popT);
    const s = t < 0.7 ? (t / 0.7) * 1.15 : 1.15 - ((t - 0.7) / 0.3) * 0.15;
    o.scale.setScalar(Math.max(0.01, s));
    if (t >= 1) { o.scale.setScalar(1); popAnims.splice(i, 1); }
  }
  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i]; v.life -= dt; v.vel.y -= 11 * dt;
    v.mesh.position.addScaledVector(v.vel, dt); v.mesh.rotation.x += 6 * dt; v.mesh.rotation.y += 6 * dt;
    if (v.life <= 0) { scene.remove(v.mesh); vfxList.splice(i, 1); }
  }

  renderer.render(scene, camera);
}

// Instant Boot
initWorld();
updateHUD();
if (loadBarEl) loadBarEl.style.width = '100%';
setTimeout(() => { document.getElementById('loadingOverlay')?.classList.add('fade-out'); }, 220);

const awaySec = Math.floor((Date.now() - state.lastSave) / 1000);
if (awaySec >= 60 && state.stepIndex >= 2) openOfflineReward(awaySec);

setInterval(updateHUD, 1000);
setInterval(saveState, 8000);
animate();
streamModels();
