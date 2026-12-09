import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

// =========================================================
// 1. ALL 27 UPLOADED .GLB MODELS + EXACT TARGET HEIGHTS
// =========================================================
const MODEL_SPECS = {
  chai_machine:      { file: 'chai_machine.glb',      h: 1.15, color: '#d97706' },
  kulhad_chai:       { file: 'kulhad_chai.glb',       h: 0.42, color: '#b45309' },
  kadhai_samosa:     { file: 'kadhai_samosa.glb',     h: 1.10, color: '#475569' },
  samosa_plate:      { file: 'samosa_plate.glb',      h: 0.34, color: '#1e3a8a' },
  prep_counter:      { file: 'prep_counter.glb',      h: 1.08, color: '#ea580c' },
  serving_counter:   { file: 'serving_counter.glb',   h: 1.28, color: '#92400e' },
  pickup_counter:    { file: 'pickup_counter.glb',    h: 2.35, color: '#1d4ed8' },
  packaging_table:   { file: 'packaging_table.glb',   h: 1.12, color: '#dc2626' },
  drivethru_board:   { file: 'drivethru_board.glb',   h: 2.55, color: '#1e293b' },
  drivethru_window:  { file: 'drivethru_window.glb',  h: 2.80, color: '#2563eb' },
  table:             { file: 'table.glb',             h: 0.92, color: '#f8fafc' },
  chair:             { file: 'chair.glb',             h: 0.96, color: '#2563eb' },
  bistro_table:      { file: 'bistro_table.glb',      h: 0.96, color: '#0891b2' },
  beverage_cooler:   { file: 'beverage_cooler.glb',   h: 2.25, color: '#0f172a' },
  cleaner_cart:      { file: 'cleaner_cart.glb',      h: 1.30, color: '#eab308' },
  office_desk:       { file: 'office_desk.glb',       h: 1.25, color: '#78350f' },
  office_bookshelf:  { file: 'office_bookshelf.glb',  h: 2.35, color: '#92400e' },
  entrance_arch:     { file: 'entrance_arch.glb',     h: 3.30, color: '#ea580c' },
  trash_bin:         { file: 'trash_bin.glb',         h: 0.98, color: '#2563eb' },
  parcel_box:        { file: 'parcel_box.glb',        h: 0.44, color: '#b45309' },
  rupee_bundle:      { file: 'rupee_bundle.glb',      h: 0.24, color: '#15803d' },
  money_sack:        { file: 'money_sack.glb',        h: 0.85, color: '#166534' },
  delivery_conveyor: { file: 'delivery_conveyor.glb', h: 1.55, color: '#2563eb' },
  delivery_box:      { file: 'delivery_box.glb',      h: 0.46, color: '#dc2626' },
  auto_rickshaw:     { file: 'auto_rickshaw.glb',     h: 1.95, color: '#16a34a' },
  indian_car:        { file: 'indian_car.glb',        h: 1.65, color: '#f8fafc' },
  potted_plant:      { file: 'potted_plant.glb',      h: 1.45, color: '#16a34a' }
};

const CITIES = [
  { id: 'banaras', en: 'Banaras Gali Tapri', hi: 'बनारस गली टपरी', item: 'Kulhad Chai & Samosa', reqLv: 1, floor: '#dfd3c1', bg: '#1e2736', accent: '#d97706' },
  { id: 'delhi',   en: 'Delhi Chandni Chowk', hi: 'दिल्ली चांदनी चौक', item: 'Chole Bhature & Lassi', reqLv: 20, floor: '#e4d5c7', bg: '#2b1d24', accent: '#dc2626' },
  { id: 'mumbai',  en: 'Mumbai Marine Drive', hi: 'मुंबई मरीन ड्राइव', item: 'Cutting Chai & Vada Pav', reqLv: 20, floor: '#d3dfe6', bg: '#152738', accent: '#0284c7' },
  { id: 'jaipur',  en: 'Jaipur Royal Haveli', hi: 'जयपुर रॉयल हवेली', item: 'Kesar Chai & Kachori', reqLv: 20, floor: '#ecd7d9', bg: '#2f1c2b', accent: '#db2777' }
];

const STAFF_ROSTER = [
  { id: 'raju',     name: 'Raju (Waiter)',   role: 'waiter',  cost: 180, color: '#38bdf8' },
  { id: 'chotu',    name: 'Chotu (Runner)',  role: 'waiter',  cost: 320, color: '#4ade80' },
  { id: 'priya',    name: 'Priya (Cashier)', role: 'cashier', cost: 480, color: '#f472b6' },
  { id: 'vikram',   name: 'Vikram (Cleaner)',role: 'cleaner', cost: 650, color: '#facc15' },
  { id: 'masterji', name: 'Masterji (Pro)',  role: 'waiter',  cost: 950, color: '#a78bfa' }
];

const COUNTER_SKINS = [
  { id: 'wood',  name: 'Desi Wood',   tint: '#ffffff', speedBonus: 0,    costGems: 0,  hot: false, swatch: '#92400e' },
  { id: 'cyan',  name: 'Modern Cyan', tint: '#67e8f9', speedBonus: 0.25, costGems: 0,  hot: false, swatch: '#06b6d4' },
  { id: 'royal', name: 'Royal Gold',  tint: '#fde047', speedBonus: 0.50, costGems: 30, hot: true,  swatch: '#eab308' }
];

// =========================================================
// 2. PERSISTENT GAME STATE (LEVEL 1 TO 20)
// =========================================================
const DEFAULT_STATE = {
  lang: 'en',
  sfx: true,
  haptic: true,
  level: 1,
  maxLevel: 20,
  xp: 0,
  cash: 350,
  gems: 40,
  tokens: 12,
  chips: 4,
  cityIndex: 0,
  playerSpeedLv: 1,
  playerCapLv: 1,
  machineLv: 1,
  tableLv: 1,
  counterSkin: 'wood',
  unlockedSkins: ['wood', 'cyan'],
  dailyDay: 1,
  lastDaily: 0,
  totalServed: 0,
  totalCleaned: 0,
  totalParcels: 0,
  boostUntil: 0,
  staff: [], // [{ id, lv }]
  unlockedPads: {
    entrance: false,
    table1: false,
    samosa: false,
    table2: false,
    bistro: false,
    hrOffice: false,
    packaging: false,
    driveThru: false,
    cooler: false,
    deliveryZone: false
  },
  padPaid: {},
  lastSave: Date.now()
};

const state = structuredClone(DEFAULT_STATE);
try {
  const saved = JSON.parse(localStorage.getItem('chai_ready_3d_v2') || 'null');
  if (saved) {
    Object.assign(state, saved);
    state.unlockedPads = { ...DEFAULT_STATE.unlockedPads, ...(saved.unlockedPads || {}) };
    state.padPaid = { ...(saved.padPaid || {}) };
  }
} catch (_) {}

function saveState() {
  state.lastSave = Date.now();
  try { localStorage.setItem('chai_ready_3d_v2', JSON.stringify(state)); } catch (_) {}
}

// =========================================================
// 3. PROCEDURAL WEB AUDIO SFX ENGINE (ZERO EXTERNAL FILES)
// =========================================================
let audioCtx = null;
function initAudio() {
  if (!audioCtx) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (Ctx) audioCtx = new Ctx();
  }
  if (audioCtx && audioCtx.state === 'suspended') audioCtx.resume();
}

function playTone(freq, dur = 0.08, type = 'sine', vol = 0.09, slideTo = null) {
  if (!state.sfx || !audioCtx) return;
  try {
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, audioCtx.currentTime);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, audioCtx.currentTime + dur);
    gain.gain.setValueAtTime(vol, audioCtx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + dur);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + dur);
  } catch (_) {}
}

const SFX = {
  cash:   () => { playTone(880, 0.07, 'triangle', 0.09, 1320); setTimeout(() => playTone(1320, 0.09, 'sine', 0.07), 55); },
  pick:   () => playTone(520, 0.06, 'sine', 0.07, 740),
  serve:  () => playTone(660, 0.09, 'triangle', 0.09, 990),
  trash:  () => playTone(260, 0.10, 'sawtooth', 0.06, 130),
  unlock: () => { playTone(523, 0.1, 'triangle', 0.1); setTimeout(() => playTone(659, 0.1, 'triangle', 0.1), 90); setTimeout(() => playTone(784, 0.18, 'triangle', 0.12), 180); },
  level:  () => { [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => playTone(f, 0.14, 'triangle', 0.11), i * 85)); },
  pay:    () => playTone(420, 0.04, 'sine', 0.05, 520)
};

function buzz(ms = 18) {
  if (state.haptic && navigator.vibrate) {
    try { navigator.vibrate(ms); } catch (_) {}
  }
}

// =========================================================
// 4. THREE.JS SCENE, LIGHTING & PBR ENVIRONMENT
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
scene.background = new THREE.Color(CITIES[state.cityIndex].bg);

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

let frustumSize = 15.5;
const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, 0.1, 140);
function updateCameraProjection() {
  const asp = window.innerWidth / window.innerHeight;
  frustumSize = asp < 0.7 ? 18.5 : 14.5;
  camera.left = (-frustumSize * asp) / 2;
  camera.right = (frustumSize * asp) / 2;
  camera.top = frustumSize / 2;
  camera.bottom = -frustumSize / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
}
updateCameraProjection();
window.addEventListener('resize', updateCameraProjection);

const hemiLight = new THREE.HemisphereLight('#fff8eb', '#3b332c', 0.9);
scene.add(hemiLight);

const sunLight = new THREE.DirectionalLight('#fff2dc', 1.65);
sunLight.position.set(14, 24, 12);
sunLight.castShadow = true;
sunLight.shadow.mapSize.set(1024, 1024);
sunLight.shadow.camera.left = -22;
sunLight.shadow.camera.right = 22;
sunLight.shadow.camera.top = 22;
sunLight.shadow.camera.bottom = -22;
sunLight.shadow.bias = -0.0005;
scene.add(sunLight);

// =========================================================
// 5. WORLD ARCHITECTURE (FLOOR, WALLS, ROAD, ZEBRA, BOLLARDS)
// =========================================================
function makeTiledFloorTex(baseHex, lineHex) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const ctx = c.getContext('2d');
  ctx.fillStyle = baseHex;
  ctx.fillRect(0, 0, 256, 256);
  ctx.strokeStyle = lineHex;
  ctx.lineWidth = 4;
  ctx.strokeRect(2, 2, 124, 124);
  ctx.strokeRect(130, 2, 124, 124);
  ctx.strokeRect(2, 130, 124, 124);
  ctx.strokeRect(130, 130, 124, 124);
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(12, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const shopFloorMat = new THREE.MeshStandardMaterial({
  map: makeTiledFloorTex(CITIES[state.cityIndex].floor, 'rgba(0,0,0,0.08)'),
  roughness: 0.72,
  metalness: 0.05
});

const shopFloor = new THREE.Mesh(new THREE.BoxGeometry(20, 0.5, 16), shopFloorMat);
shopFloor.position.set(0, -0.25, -1);
shopFloor.receiveShadow = true;
scene.add(shopFloor);

// Outer Lawn & Sidewalk
const lawn = new THREE.Mesh(
  new THREE.BoxGeometry(44, 0.4, 38),
  new THREE.MeshStandardMaterial({ color: '#4d7c4f', roughness: 0.92 })
);
lawn.position.set(0, -0.34, 2);
lawn.receiveShadow = true;
scene.add(lawn);

const sidewalk = new THREE.Mesh(
  new THREE.BoxGeometry(24, 0.46, 3.2),
  new THREE.MeshStandardMaterial({ color: '#cbd5e1', roughness: 0.85 })
);
sidewalk.position.set(0, -0.28, 8.4);
sidewalk.receiveShadow = true;
scene.add(sidewalk);

// Main Drive-Thru Road
const road = new THREE.Mesh(
  new THREE.BoxGeometry(36, 0.44, 4.4),
  new THREE.MeshStandardMaterial({ color: '#2b3445', roughness: 0.88 })
);
road.position.set(0, -0.30, 12.0);
road.receiveShadow = true;
scene.add(road);

// Zebra Crossing & Road Markings
for (let i = -2; i <= 2; i++) {
  const stripe = new THREE.Mesh(
    new THREE.PlaneGeometry(0.45, 2.8),
    new THREE.MeshBasicMaterial({ color: '#f8fafc' })
  );
  stripe.rotation.x = -Math.PI / 2;
  stripe.position.set(i * 0.85, -0.07, 12.0);
  scene.add(stripe);
}

// Yellow-Black Road Bollards
for (let x = -9; x <= 9; x += 3) {
  if (Math.abs(x) < 2.5) continue;
  const bollard = new THREE.Mesh(
    new THREE.CylinderGeometry(0.11, 0.12, 0.75, 10),
    new THREE.MeshStandardMaterial({ color: '#facc15', roughness: 0.4 })
  );
  bollard.position.set(x, 0.35, 9.6);
  bollard.castShadow = true;
  scene.add(bollard);
}

// Subtle Back & Side Walls
const wallMat = new THREE.MeshStandardMaterial({ color: '#f5efe6', roughness: 0.78 });
const backWall = new THREE.Mesh(new THREE.BoxGeometry(20.4, 2.8, 0.35), wallMat);
backWall.position.set(0, 1.4, -9.0);
backWall.receiveShadow = true;
scene.add(backWall);

const leftWall = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.8, 16.0), wallMat);
leftWall.position.set(-10.0, 1.4, -1.0);
leftWall.receiveShadow = true;
scene.add(leftWall);

// HR Room Divider
const hrWall = new THREE.Mesh(new THREE.BoxGeometry(0.25, 2.4, 6.2), new THREE.MeshStandardMaterial({ color: '#e2e8f0', roughness: 0.7 }));
hrWall.position.set(5.2, 1.2, -5.8);
hrWall.receiveShadow = true;
scene.add(hrWall);

// =========================================================
// 6. HD CANVAS STICKER & FLOATING LABEL ENGINE (EN / HI)
// =========================================================
const dynamicStickers = [];

function createHDSticker(enText, hiText, bg, fg, w, h, pos, rotY = 0) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 160;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.MeshBasicMaterial({ map: tex, side: THREE.DoubleSide });
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.copy(pos);
  mesh.rotation.y = rotY;
  scene.add(mesh);

  const entry = { c, tex, enText, hiText, bg, fg, mesh };
  entry.redraw = () => {
    const ctx = c.getContext('2d');
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, c.width, c.height);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(8, 8, c.width - 16, c.height - 16);
    ctx.fillStyle = fg;
    ctx.font = '900 54px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(state.lang === 'hi' ? hiText : enText, c.width / 2, c.height / 2 + 2);
    tex.needsUpdate = true;
  };
  entry.redraw();
  dynamicStickers.push(entry);
  return entry;
}

function createFloatingBadge(text, bg = '#0f172a', fg = '#ffffff', scale = 1.25) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 96;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(scale, scale * 0.38, 1);

  sprite.userData.setText = (newText, newBg = bg, newFg = fg) => {
    const ctx = c.getContext('2d');
    ctx.clearRect(0, 0, c.width, c.height);
    ctx.fillStyle = newBg;
    ctx.beginPath();
    ctx.roundRect(12, 12, c.width - 24, c.height - 24, 32);
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.65)';
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = newFg;
    ctx.font = '900 40px sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(newText, c.width / 2, c.height / 2 + 2);
    tex.needsUpdate = true;
  };
  sprite.userData.setText(text, bg, fg);
  return sprite;
}

// =========================================================
// 7. SAFE AUTO-NORMALIZED .GLB LOADER (PRELOADS ALL 27)
// =========================================================
const loader = new GLTFLoader();
const modelTemplates = {};
let loadedCount = 0;
const totalModels = Object.keys(MODEL_SPECS).length;

function normalizeModel(root, targetHeight) {
  const box = new THREE.Box3().setFromObject(root);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  const height = Math.max(size.y, 0.001);
  const scale = targetHeight / height;

  const holder = new THREE.Group();
  const inner = root.clone(true);
  inner.scale.setScalar(scale);
  inner.position.set(-center.x * scale, -box.min.y * scale, -center.z * scale);
  inner.traverse((c) => {
    if (c.isMesh) {
      c.castShadow = true;
      c.receiveShadow = true;
    }
  });
  holder.add(inner);
  return holder;
}

function makeFallbackMesh(spec) {
  const m = new THREE.Mesh(
    new THREE.BoxGeometry(spec.h * 0.8, spec.h, spec.h * 0.8),
    new THREE.MeshStandardMaterial({ color: spec.color, roughness: 0.55 })
  );
  m.position.y = spec.h / 2;
  m.castShadow = true;
  m.receiveShadow = true;
  const g = new THREE.Group();
  g.add(m);
  return g;
}

function spawnModel(key, pos = new THREE.Vector3(), rotY = 0, scaleMul = 1) {
  const spec = MODEL_SPECS[key];
  const base = modelTemplates[key] ? modelTemplates[key].clone(true) : makeFallbackMesh(spec);
  base.position.copy(pos);
  base.rotation.y = rotY;
  base.scale.setScalar(scaleMul);
  return base;
}

function tintModel(obj, hex) {
  const col = new THREE.Color(hex);
  obj.traverse((c) => {
    if (c.isMesh && c.material) {
      c.material = c.material.clone();
      if (c.material.color) c.material.color.lerp(col, 0.35);
    }
  });
}

function preloadAllModels() {
  const bar = document.getElementById('loadingBar');
  const txt = document.getElementById('loadingText');
  const keys = Object.keys(MODEL_SPECS);

  return new Promise((resolve) => {
    let done = 0;
    const finishOne = () => {
      done++;
      const pct = Math.round((done / totalModels) * 100);
      bar.style.width = `${pct}%`;
      txt.textContent = `Loading 3D Tapri Models... ${loadedCount}/${totalModels} (${pct}%)`;
      if (done >= totalModels) {
        setTimeout(() => {
          document.getElementById('loadingOverlay').classList.add('fade-out');
          resolve();
        }, 250);
      }
    };

    keys.forEach((key) => {
      const spec = MODEL_SPECS[key];
      loader.load(
        `./models/${spec.file}`,
        (gltf) => {
          modelTemplates[key] = normalizeModel(gltf.scene, spec.h);
          loadedCount++;
          finishOne();
        },
        undefined,
        () => {
          modelTemplates[key] = makeFallbackMesh(spec);
          finishOne();
        }
      );
    });
  });
}

// =========================================================
// 8. VFX PARTICLES (CONFETTI, STARS, FLYING NOTES)
// =========================================================
const vfxList = [];
function spawnBurst(pos, colorHex = '#fbbf24', count = 14) {
  const geo = new THREE.BoxGeometry(0.16, 0.16, 0.16);
  const mat = new THREE.MeshBasicMaterial({ color: colorHex });
  for (let i = 0; i < count; i++) {
    const p = new THREE.Mesh(geo, mat);
    p.position.copy(pos).add(new THREE.Vector3(0, 0.8, 0));
    scene.add(p);
    vfxList.push({
      mesh: p,
      vel: new THREE.Vector3((Math.random() - 0.5) * 5, 3 + Math.random() * 4, (Math.random() - 0.5) * 5),
      life: 0.75 + Math.random() * 0.35
    });
  }
}

function popInBounce(obj) {
  obj.scale.setScalar(0.01);
  obj.userData.popAnim = 0;
  popAnims.push(obj);
}
const popAnims = [];

// =========================================================
// 9. HUMANOID CHARACTERS (PLAYER, CUSTOMERS, HR STAFF)
// =========================================================
function createCharacterMesh(shirtColor, hasCap = false, capColor = '#d97706') {
  const g = new THREE.Group();
  const body = new THREE.Mesh(
    new THREE.CapsuleGeometry(0.32, 0.58, 6, 12),
    new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.5 })
  );
  body.position.y = 0.65;
  body.castShadow = true;
  g.add(body);

  const head = new THREE.Mesh(
    new THREE.SphereGeometry(0.28, 14, 14),
    new THREE.MeshStandardMaterial({ color: '#e5b28a', roughness: 0.55 })
  );
  head.position.y = 1.38;
  head.castShadow = true;
  g.add(head);

  if (hasCap) {
    const cap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.29, 0.31, 0.14, 12),
      new THREE.MeshStandardMaterial({ color: capColor, roughness: 0.4 })
    );
    cap.position.y = 1.60;
    g.add(cap);
  }
  return g;
}

// Player Setup
const player = createCharacterMesh('#f97316', true, '#7c2d12');
player.position.set(-1.5, 0, 2.5);
scene.add(player);

const playerStackGroup = new THREE.Group();
playerStackGroup.position.set(0, 0.95, 0.45);
player.add(playerStackGroup);

const playerCarry = []; // [{ type: 'chai'|'samosa'|'parcel'|'dirty', mesh }]

// Ring under player
const playerRing = new THREE.Mesh(
  new THREE.RingGeometry(0.45, 0.58, 24),
  new THREE.MeshBasicMaterial({ color: '#fbbf24', side: THREE.DoubleSide })
);
playerRing.rotation.x = -Math.PI / 2;
playerRing.position.y = 0.03;
player.add(playerRing);

function getMaxCarry() {
  const boost = Date.now() < state.boostUntil ? 2 : 0;
  return 3 + state.playerCapLv + boost;
}

function pushToPlayerStack(type) {
  if (playerCarry.length >= getMaxCarry()) return false;
  let modelKey = 'kulhad_chai';
  if (type === 'samosa') modelKey = 'samosa_plate';
  else if (type === 'parcel') modelKey = 'parcel_box';
  else if (type === 'delivery') modelKey = 'delivery_box';
  else if (type === 'dirty') modelKey = 'samosa_plate';

  const m = spawnModel(modelKey, new THREE.Vector3(0, playerCarry.length * 0.34, 0), 0, type === 'dirty' ? 0.78 : 0.92);
  if (type === 'dirty') tintModel(m, '#64748b');
  playerStackGroup.add(m);
  playerCarry.push({ type, mesh: m });
  SFX.pick();
  updateCarryUI();
  return true;
}

function popFromPlayerStack(wantedType = null) {
  let idx = -1;
  if (wantedType) {
    for (let i = playerCarry.length - 1; i >= 0; i--) {
      if (playerCarry[i].type === wantedType) { idx = i; break; }
    }
  } else if (playerCarry.length > 0) {
    idx = playerCarry.length - 1;
  }
  if (idx === -1) return null;
  const [item] = playerCarry.splice(idx, 1);
  playerStackGroup.remove(item.mesh);
  playerCarry.forEach((it, k) => { it.mesh.position.y = k * 0.34; });
  updateCarryUI();
  return item.type;
}

function updateCarryUI() {
  const badge = document.getElementById('carryBadge');
  if (playerCarry.length === 0) {
    badge.classList.add('hidden');
  } else {
    badge.classList.remove('hidden');
    badge.textContent = `${state.lang === 'hi' ? 'हाथ में' : 'Stack'}: ${playerCarry.length} / ${getMaxCarry()}`;
  }
}

// =========================================================
// 10. STATIONS, FLOOR UNLOCK PADS & WORLD OBJECTS
// =========================================================
const worldStations = {};
const unlockPads = [];
const diningTables = [];
const cashPiles = [];
const floorBonuses = [];
const staffEntities = [];

const chaiStock = [];
const samosaStock = [];
const parcelStock = [];
const deliveryStock = [];

let chaiBadge, samosaBadge, parcelBadge, deliveryBadge;
let servingCounterObj = null;
let driveThruCars = [];

function createFloorPad(id, enLabel, hiLabel, cost, pos, colorHex, onUnlock) {
  if (state.unlockedPads[id]) {
    onUnlock(false);
    return;
  }
  const group = new THREE.Group();
  group.position.copy(pos);

  const plate = new THREE.Mesh(
    new THREE.BoxGeometry(2.1, 0.08, 2.1),
    new THREE.MeshStandardMaterial({ color: colorHex, roughness: 0.4, emissive: colorHex, emissiveIntensity: 0.25 })
  );
  plate.position.y = 0.04;
  group.add(plate);

  const paid = state.padPaid[id] || 0;
  const rem = Math.max(0, cost - paid);
  const badge = createFloatingBadge(`${enLabel} ₹${rem}`, '#0f172a', '#fde68a', 2.2);
  badge.position.set(0, 1.35, 0);
  group.add(badge);

  scene.add(group);
  unlockPads.push({ id, enLabel, hiLabel, cost, paid, pos, group, badge, onUnlock, done: false });
}

function addCashDrop(pos, amount) {
  const m = spawnModel('rupee_bundle', pos.clone().add(new THREE.Vector3((Math.random() - 0.5) * 0.5, 0.02, (Math.random() - 0.5) * 0.5)), Math.random() * Math.PI, 1.15);
  scene.add(m);
  cashPiles.push({ mesh: m, pos: m.position.clone(), amount });
}

function spawnFloorBonus() {
  if (floorBonuses.length >= 2) return;
  const isSafe = Math.random() > 0.5;
  const key = isSafe ? 'cash_safe' : 'money_sack';
  const reward = (isSafe ? 260 : 180) + state.level * 25;
  const pos = new THREE.Vector3(-6 + Math.random() * 11, 0, 1.5 + Math.random() * 4.5);
  const m = spawnModel(key, pos, Math.random() * 0.8, 1.0);
  const badge = createFloatingBadge(`₹${reward}`, '#15803d', '#ffffff', 1.25);
  badge.position.set(0, 1.35, 0);
  m.add(badge);
  scene.add(m);
  popInBounce(m);
  floorBonuses.push({ mesh: m, pos, reward });
}

function buildWorldAfterLoad() {
  // --- BASE KITCHEN (Always Unlocked at Lv.1) ---
  const prep1 = spawnModel('prep_counter', new THREE.Vector3(-5.8, 0, -6.2), Math.PI / 2, 1.1);
  scene.add(prep1);
  const chaiMach = spawnModel('chai_machine', new THREE.Vector3(-5.8, 1.08, -6.2), Math.PI / 2, 1.0);
  scene.add(chaiMach);
  chaiBadge = createFloatingBadge('CHAI 0/6', '#7c2d12', '#fde68a', 1.45);
  chaiBadge.position.set(-5.8, 2.65, -6.2);
  scene.add(chaiBadge);

  // Billing / Serving Counter
  servingCounterObj = spawnModel('serving_counter', new THREE.Vector3(-0.6, 0, -5.8), 0, 1.15);
  scene.add(servingCounterObj);
  applyCounterSkinVisual();

  // Trash Bin & Cleaner Cart
  scene.add(spawnModel('trash_bin', new THREE.Vector3(-8.4, 0, -2.5), Math.PI / 2, 1.05));
  scene.add(spawnModel('cleaner_cart', new THREE.Vector3(-8.2, 0, 0.2), Math.PI / 3, 1.0));
  scene.add(spawnModel('potted_plant', new THREE.Vector3(-8.8, 0, 5.2), 0, 1.15));
  scene.add(spawnModel('potted_plant', new THREE.Vector3(8.8, 0, 5.2), 0, 1.15));

  // Starting Free Cash Stack outside entrance
  addCashDrop(new THREE.Vector3(0, 0, 5.8), 100);
  addCashDrop(new THREE.Vector3(0.6, 0, 5.8), 100);

  // --- UNLOCKABLE PADS (Exact Video Flow!) ---
  // 1. Entrance Arch (Grand Opening Ribbon!)
  createFloorPad('entrance', 'OPEN GATE', 'गेट खोलें', 120, new THREE.Vector3(0, 0, 6.8), '#22c55e', (isNew) => {
    const arch = spawnModel('entrance_arch', new THREE.Vector3(0, 0, 6.9), 0, 1.1);
    scene.add(arch);
    createHDSticker('WELCOME TAPRI', 'स्वागत टपरी', '#7c2d12', '#fde68a', 2.4, 0.58, new THREE.Vector3(0, 3.05, 7.05));
    if (isNew) {
      popInBounce(arch);
      spawnBurst(new THREE.Vector3(0, 1.2, 6.9), '#ef4444', 22);
      spawnBurst(new THREE.Vector3(0, 1.6, 6.9), '#fbbf24', 22);
      showToast(state.lang === 'hi' ? '🎉 टपरी का उद्घाटन हो गया!' : '🎉 Grand Opening Complete!');
    }
  });

  // 2. First Dining Table (2-seater)
  createFloorPad('table1', 'TABLE 1', 'टेबल 1', 150, new THREE.Vector3(-3.8, 0, 0.8), '#3b82f6', (isNew) => {
    const grp = new THREE.Group();
    grp.position.set(-3.8, 0, 0.8);
    grp.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.05));
    grp.add(spawnModel('chair', new THREE.Vector3(-1.1, 0, 0), Math.PI / 2, 1.0));
    grp.add(spawnModel('chair', new THREE.Vector3(1.1, 0, 0), -Math.PI / 2, 1.0));
    scene.add(grp);
    if (isNew) popInBounce(grp);
    diningTables.push({ id: 'table1', pos: new THREE.Vector3(-3.8, 0, 0.8), seats: [new THREE.Vector3(-4.9, 0, 0.8), new THREE.Vector3(-2.7, 0, 0.8)], occupant: null, dirty: false, dirtyMesh: null });
  });

  // 3. Samosa Kadhai Station
  createFloorPad('samosa', 'SAMOSA', 'समोसा भट्टी', 240, new THREE.Vector3(-5.8, 0, -3.2), '#f97316', (isNew) => {
    const p2 = spawnModel('prep_counter', new THREE.Vector3(-5.8, 0, -3.2), Math.PI / 2, 1.1);
    const kadhai = spawnModel('kadhai_samosa', new THREE.Vector3(-5.8, 1.08, -3.2), Math.PI / 2, 1.0);
    scene.add(p2, kadhai);
    samosaBadge = createFloatingBadge('SAMOSA 0/6', '#9a3412', '#fde68a', 1.45);
    samosaBadge.position.set(-5.8, 2.65, -3.2);
    scene.add(samosaBadge);
    if (isNew) { popInBounce(p2); popInBounce(kadhai); }
  });

  // 4. Dining Table 2 (4-seater)
  createFloorPad('table2', 'TABLE 2', 'टेबल 2', 320, new THREE.Vector3(0.4, 0, 0.8), '#3b82f6', (isNew) => {
    const grp = new THREE.Group();
    grp.position.set(0.4, 0, 0.8);
    grp.add(spawnModel('table', new THREE.Vector3(0, 0, 0), 0, 1.25));
    grp.add(spawnModel('chair', new THREE.Vector3(-1.3, 0, 0), Math.PI / 2, 1.0));
    grp.add(spawnModel('chair', new THREE.Vector3(1.3, 0, 0), -Math.PI / 2, 1.0));
    grp.add(spawnModel('chair', new THREE.Vector3(0, 0, 1.05), Math.PI, 1.0));
    scene.add(grp);
    if (isNew) popInBounce(grp);
    diningTables.push({ id: 'table2', pos: new THREE.Vector3(0.4, 0, 0.8), seats: [new THREE.Vector3(-0.9, 0, 0.8), new THREE.Vector3(1.7, 0, 0.8)], occupant: null, dirty: false, dirtyMesh: null });
  });

  // 5. Round Bistro Tables + Beverage Cooler
  createFloorPad('bistro', 'BISTRO', 'बिस्ट्रो सीट', 400, new THREE.Vector3(-3.8, 0, 3.8), '#06b6d4', (isNew) => {
    const b1 = spawnModel('bistro_table', new THREE.Vector3(-3.8, 0, 3.8), 0, 1.05);
    const c1 = spawnModel('chair', new THREE.Vector3(-4.8, 0, 3.8), Math.PI / 2, 0.95);
    const cooler = spawnModel('beverage_cooler', new THREE.Vector3(-8.5, 0, -5.8), Math.PI / 2, 1.05);
    scene.add(b1, c1, cooler);
    createHDSticker('COLD DRINKS', 'ठंडा पेय', '#0369a1', '#ffffff', 1.1, 0.32, new THREE.Vector3(-7.9, 2.05, -5.8), Math.PI / 2);
    if (isNew) { popInBounce(b1); popInBounce(cooler); }
    diningTables.push({ id: 'bistro', pos: new THREE.Vector3(-3.8, 0, 3.8), seats: [new THREE.Vector3(-4.8, 0, 3.8)], occupant: null, dirty: false, dirtyMesh: null });
  });

  // 6. HR & Upgrade Office
  createFloorPad('hrOffice', 'HR OFFICE', 'HR ऑफिस', 480, new THREE.Vector3(7.4, 0, -5.5), '#8b5cf6', (isNew) => {
    const desk = spawnModel('office_desk', new THREE.Vector3(7.6, 0, -6.0), -Math.PI / 2, 1.05);
    const shelf = spawnModel('office_bookshelf', new THREE.Vector3(8.8, 0, -8.1), 0, 1.05);
    scene.add(desk, shelf);
    if (isNew) { popInBounce(desk); popInBounce(shelf); }
  });

  // 7. Packaging & Pickup Counter
  createFloorPad('packaging', 'PARCEL', 'पार्सल काउंटर', 620, new THREE.Vector3(4.2, 0, -1.5), '#dc2626', (isNew) => {
    const pack = spawnModel('packaging_table', new THREE.Vector3(4.2, 0, -1.5), -Math.PI / 2, 1.1);
    const pickup = spawnModel('pickup_counter', new THREE.Vector3(4.2, 0, 2.2), -Math.PI / 2, 1.05);
    scene.add(pack, pickup);
    createHDSticker('PICKUP', 'पार्सल पिकअप', '#1e3a8a', '#ffffff', 1.65, 0.42, new THREE.Vector3(3.75, 2.15, 2.2), -Math.PI / 2);
    parcelBadge = createFloatingBadge('PARCEL 0/6', '#991b1b', '#fde68a', 1.4);
    parcelBadge.position.set(4.2, 2.4, -1.5);
    scene.add(parcelBadge);
    if (isNew) { popInBounce(pack); popInBounce(pickup); }
  });

  // 8. Drive-Thru Lane (Board + Pickup Window + Cars & Auto!)
  createFloorPad('driveThru', 'DRIVE THRU', 'ड्राइव थ्रू', 850, new THREE.Vector3(5.6, 0, 7.6), '#0284c7', (isNew) => {
    const board = spawnModel('drivethru_board', new THREE.Vector3(-6.2, 0, 9.2), 0, 1.05);
    const win = spawnModel('drivethru_window', new THREE.Vector3(5.6, 0, 7.6), 0, 1.05);
    scene.add(board, win);
    createHDSticker('DRIVE THRU', 'ड्राइव थ्रू', '#0f172a', '#38bdf8', 1.9, 0.48, new THREE.Vector3(-6.2, 2.35, 9.55));
    createHDSticker('ORDER PICKUP', 'ऑर्डर पिकअप', '#1e3a8a', '#fde68a', 2.0, 0.45, new THREE.Vector3(5.6, 2.55, 8.95));
    if (isNew) { popInBounce(board); popInBounce(win); }
    spawnDriveThruVehicle();
  });

  // 9. Delivery Conveyor Zone
  createFloorPad('deliveryZone', 'DELIVERY', 'डिलीवरी ज़ोन', 1100, new THREE.Vector3(7.6, 0, 2.0), '#ea580c', (isNew) => {
    const conv = spawnModel('delivery_conveyor', new THREE.Vector3(7.6, 0, 2.0), -Math.PI / 2, 1.05);
    scene.add(conv);
    deliveryBadge = createFloatingBadge('DELIVERY 0/6', '#1d4ed8', '#fde68a', 1.45);
    deliveryBadge.position.set(7.6, 2.45, 2.0);
    scene.add(deliveryBadge);
    if (isNew) popInBounce(conv);
  });

  // Rebuild hired HR staff
  state.staff.forEach((s) => spawnStaffEntity(s.id, s.lv));
}

function applyCounterSkinVisual() {
  if (!servingCounterObj) return;
  const skin = COUNTER_SKINS.find((s) => s.id === state.counterSkin) || COUNTER_SKINS[0];
  if (skin.id !== 'wood') tintModel(servingCounterObj, skin.tint);
}

// =========================================================
// 11. CUSTOMERS AI (QUEUE, DINING, SLEEPING Zzz, LIVE STREAMER)
// =========================================================
const customers = [];
const SHIRT_COLORS = ['#ef4444', '#3b82f6', '#10b981', '#a855f7', '#ec4899', '#14b8a6', '#f59e0b'];

function spawnCustomer() {
  if (customers.length >= (state.unlockedPads.table2 ? 6 : 4)) return;
  const isLive = state.level >= 3 && Math.random() < 0.16;
  const isSleeper = Math.random() < 0.22;
  const mesh = createCharacterMesh(isLive ? '#ec4899' : SHIRT_COLORS[Math.floor(Math.random() * SHIRT_COLORS.length)], isLive, '#111827');
  mesh.position.set(-0.5 + (Math.random() - 0.5) * 1.4, 0, 9.0);
  scene.add(mesh);

  const wantSamosa = state.unlockedPads.samosa && Math.random() < 0.45;
  const want = wantSamosa ? 'samosa' : 'chai';
  const badge = createFloatingBadge(isLive ? '🔴 LIVE' : (want === 'chai' ? '☕' : '🥟'), isLive ? '#dc2626' : '#0f172a', '#ffffff', isLive ? 1.35 : 0.95);
  badge.position.set(0, 2.15, 0);
  mesh.add(badge);

  customers.push({
    mesh,
    badge,
    want,
    isLive,
    isSleeper,
    state: 'toCounter', // toCounter -> waitCounter -> toTable -> eating -> sleeping -> leaving
    patience: 26,
    eatTimer: 4.5,
    table: null,
    target: new THREE.Vector3(-0.6, 0, -3.5)
  });
}

// Drive-Thru Vehicles (Auto-Rickshaw & Multi-Color Indian Cars)
function spawnDriveThruVehicle() {
  if (!state.unlockedPads.driveThru || driveThruCars.length >= 2) return;
  const isAuto = Math.random() < 0.45;
  const m = spawnModel(isAuto ? 'auto_rickshaw' : 'indian_car', new THREE.Vector3(-14, 0, 12.0), Math.PI / 2, 1.05);
  if (!isAuto) {
    const carTints = ['#ef4444', '#3b82f6', '#eab308', '#ec4899', '#ffffff'];
    tintModel(m, carTints[Math.floor(Math.random() * carTints.length)]);
  }
  const badge = createFloatingBadge('📦 ORDER', '#0284c7', '#ffffff', 1.4);
  badge.position.set(0, 2.5, 0);
  m.add(badge);
  scene.add(m);
  driveThruCars.push({ mesh: m, badge, stage: 'driveIn', stopX: 5.6 - driveThruCars.length * 4.5 });
}

// =========================================================
// 12. HR STAFF AI (AUTO-WORKERS WITH LV TAGS)
// =========================================================
function spawnStaffEntity(id, lv) {
  const def = STAFF_ROSTER.find((r) => r.id === id);
  if (!def) return;
  const existing = staffEntities.find((e) => e.id === id);
  if (existing) {
    existing.lv = lv;
    existing.badge.userData.setText(`LV.${lv}`, '#1e3a8a', '#fde68a');
    return;
  }
  const mesh = createCharacterMesh(def.color, true, '#0f172a');
  mesh.position.set(6.4, 0, -4.5);
  const badge = createFloatingBadge(`LV.${lv}`, '#1e3a8a', '#fde68a', 1.05);
  badge.position.set(0, 2.15, 0);
  mesh.add(badge);
  scene.add(mesh);
  staffEntities.push({ id, role: def.role, lv, mesh, badge, target: new THREE.Vector3(-1, 0, -3), timer: 0 });
}

// =========================================================
// 13. TOUCH FLOATING JOYSTICK + KEYBOARD CONTROLS
// =========================================================
const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
const joyZone = document.getElementById('joyZone');
const joyKnob = document.getElementById('joyKnob');
const keys = {};

window.addEventListener('keydown', (e) => { keys[e.key.toLowerCase()] = true; initAudio(); });
window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; });

canvas.addEventListener('pointerdown', (e) => {
  initAudio();
  joy.active = true;
  joy.id = e.pointerId;
  joy.ox = e.clientX;
  joy.oy = e.clientY;
  joy.dx = 0; joy.dy = 0;
  joyZone.style.left = `${e.clientX}px`;
  joyZone.style.top = `${e.clientY}px`;
  joyKnob.style.transform = 'translate(0px, 0px)';
  joyZone.classList.remove('hidden');
});

window.addEventListener('pointermove', (e) => {
  if (!joy.active || e.pointerId !== joy.id) return;
  const vx = e.clientX - joy.ox;
  const vy = e.clientY - joy.oy;
  const maxR = 42;
  const len = Math.hypot(vx, vy);
  const clamped = Math.min(len, maxR);
  const nx = len > 1 ? (vx / len) : 0;
  const ny = len > 1 ? (vy / len) : 0;
  joy.dx = nx * (clamped / maxR);
  joy.dy = ny * (clamped / maxR);
  joyKnob.style.transform = `translate(${nx * clamped}px, ${ny * clamped}px)`;
});

function endJoy(e) {
  if (!joy.active || e.pointerId !== joy.id) return;
  joy.active = false;
  joy.dx = 0; joy.dy = 0;
  joyZone.classList.add('hidden');
}
window.addEventListener('pointerup', endJoy);
window.addEventListener('pointercancel', endJoy);

// =========================================================
// 14. LEVEL 1–20 XP, MISSIONS & HUD UPDATES
// =========================================================
function xpForLevel(lv) {
  return 90 + lv * 55;
}

function gainXP(amt) {
  if (state.level >= state.maxLevel) return;
  state.xp += amt;
  while (state.xp >= xpForLevel(state.level) && state.level < state.maxLevel) {
    state.xp -= xpForLevel(state.level);
    state.level += 1;
    state.gems += 5;
    state.chips += 1;
    state.tokens += 2;
    SFX.level();
    buzz(35);
    spawnBurst(player.position, '#fbbf24', 24);
    showToast(state.lang === 'hi' ? `⭐ लेवल ${state.level} पूरा! +5 💎 +1 ⚙️` : `⭐ Level ${state.level} Up! +5 💎 +1 ⚙️`);
  }
  updateHUD();
  saveState();
}

function getCurrentMission() {
  const hi = state.lang === 'hi';
  if (!state.unlockedPads.entrance) return { txt: hi ? 'गेट खोलें (₹120 पैड पर खड़े हों)' : 'Open Tapri Gate (Stand on ₹120 Pad)', pos: new THREE.Vector3(0, 0, 6.8) };
  if (!state.unlockedPads.table1) return { txt: hi ? 'पहली टेबल लगाएं (₹150)' : 'Install First Table (₹150)', pos: new THREE.Vector3(-3.8, 0, 0.8) };
  if (state.totalServed < 2) return { txt: hi ? `चाय पिलाएं (${state.totalServed}/2)` : `Serve Kulhad Chai (${state.totalServed}/2)`, pos: new THREE.Vector3(-5.8, 0, -6.2) };
  if (!state.unlockedPads.samosa) return { txt: hi ? 'समोसा भट्टी खोलें (₹240)' : 'Unlock Samosa Kadhai (₹240)', pos: new THREE.Vector3(-5.8, 0, -3.2) };
  if (!state.unlockedPads.hrOffice) return { txt: hi ? 'HR ऑफिस खोलें (₹480)' : 'Open HR Office (₹480)', pos: new THREE.Vector3(7.4, 0, -5.5) };
  if (!state.unlockedPads.packaging) return { txt: hi ? 'पार्सल काउंटर खोलें (₹620)' : 'Unlock Parcel Counter (₹620)', pos: new THREE.Vector3(4.2, 0, -1.5) };
  if (!state.unlockedPads.driveThru) return { txt: hi ? 'ड्राइव थ्रू खोलें (₹850)' : 'Open Drive-Thru Lane (₹850)', pos: new THREE.Vector3(5.6, 0, 7.6) };
  if (!state.unlockedPads.deliveryZone) return { txt: hi ? 'डिलीवरी ज़ोन खोलें (₹1100)' : 'Unlock Delivery Zone (₹1100)', pos: new THREE.Vector3(7.6, 0, 2.0) };
  if (state.level < 20) return { txt: hi ? `अगली शॉप के लिए Level 20 तक पहुँचें (${state.level}/20)` : `Reach Level 20 for Next City (${state.level}/20)`, pos: new THREE.Vector3(-0.6, 0, -5.8) };
  return { txt: hi ? '🎉 Level 20 पूरा! Map से नई शॉप खोलें!' : '🎉 Level 20 Complete! Open Next Shop in Map!', pos: new THREE.Vector3(0, 0, 0) };
}

let toastTimer = null;
function showToast(msg) {
  const box = document.getElementById('toastBox');
  box.textContent = msg;
  box.classList.remove('hidden');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => box.classList.add('hidden'), 2600);
}

function updateHUD() {
  document.getElementById('levelBadge').textContent = `★ ${state.level}`;
  const req = xpForLevel(state.level);
  const pct = state.level >= state.maxLevel ? 100 : Math.min(100, Math.round((state.xp / req) * 100));
  document.getElementById('xpFill').style.width = `${pct}%`;
  document.getElementById('levelCapText').textContent = `Lv. ${state.level} / ${state.maxLevel}`;
  document.getElementById('cashVal').textContent = Math.floor(state.cash);
  document.getElementById('gemsVal').textContent = Math.floor(state.gems);
  document.getElementById('tokensVal').textContent = Math.floor(state.tokens);
  document.getElementById('chipsVal').textContent = Math.floor(state.chips);
  document.getElementById('langTag').textContent = state.lang === 'hi' ? 'हिं' : 'EN';
  document.getElementById('missionText').textContent = getCurrentMission().txt;

  const boostBtn = document.getElementById('btnBoost');
  const remBoost = Math.max(0, Math.ceil((state.boostUntil - Date.now()) / 1000));
  if (remBoost > 0) {
    boostBtn.classList.add('active');
    document.getElementById('boostTag').textContent = `${remBoost}s`;
  } else {
    boostBtn.classList.remove('active');
    document.getElementById('boostTag').textContent = '2x';
  }
}

// =========================================================
// 15. MODALS: OFFLINE REWARD, UPGRADES, SKINS, HR, MAP, SETTINGS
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

function openOfflineReward(customAmt = null) {
  const elapsedSec = Math.min(3600, Math.max(30, Math.floor((Date.now() - state.lastSave) / 1000)));
  const baseAmt = customAmt || Math.round(120 + state.level * 25 + elapsedSec * 0.2);
  openModal(
    '🎁 OFFLINE REWARD',
    `
      <div class="offline-banner">
        <div>${state.lang === 'hi' ? 'आपकी गैर-मौजूदगी में टपरी की कमाई' : 'Tapri earned while you were away!'}</div>
        <div class="offline-amt">₹ ${baseAmt}</div>
      </div>
      <div class="btn-split">
        <button class="btn-primary" id="offGems">💎 30 • x2 (₹${baseAmt * 2})</button>
        <button class="btn-blue" id="offFree">▶ FREE • x2 (₹${baseAmt * 2})</button>
      </div>
      <button class="btn-green" style="width:100%" id="offClaim">CLAIM ₹${baseAmt}</button>
    `
  );
  document.getElementById('offClaim').onclick = () => {
    state.cash += baseAmt; SFX.cash(); gainXP(20); modalOverlay.classList.add('hidden');
  };
  document.getElementById('offGems').onclick = () => {
    if (state.gems < 30) return showToast('Need 30 💎 Gems!');
    state.gems -= 30; state.cash += baseAmt * 2; SFX.cash(); gainXP(35); modalOverlay.classList.add('hidden');
  };
  document.getElementById('offFree').onclick = () => {
    state.cash += baseAmt * 2; SFX.cash(); gainXP(35); showToast('🎉 2x Reward Claimed!'); modalOverlay.classList.add('hidden');
  };
}

function openUpgradeModal() {
  const cSpeed = 100 * state.playerSpeedLv;
  const cCap = 120 * state.playerCapLv;
  const cMach = 160 * state.machineLv;
  const cTab = 180 * state.tableLv;
  openModal(
    '⚡ Tapri Upgrades',
    `
      <div class="card-row"><div><b>👟 Player Speed (Lv.${state.playerSpeedLv})</b><small>Faster movement across shop</small></div><button class="btn-primary" id="uSpd">₹${cSpeed}</button></div>
      <div class="card-row"><div><b>🧤 Carry Capacity (Lv.${state.playerCapLv})</b><small>Max Stack: ${getMaxCarry()}</small></div><button class="btn-primary" id="uCap">₹${cCap}</button></div>
      <div class="card-row"><div><b>🔥 Chai &amp; Samosa Speed (Lv.${state.machineLv})</b><small>Faster auto-cooking &amp; larger tray</small></div><button class="btn-primary" id="uMach">₹${cMach}</button></div>
      <div class="card-row"><div><b>🪑 Table &amp; Seat Value (Lv.${state.tableLv})</b><small>+25% extra ₹ tip per serve</small></div><button class="btn-primary" id="uTab">₹${cTab}</button></div>
    `
  );
  const buy = (cost, fn) => {
    if (state.cash < cost) return showToast('Not enough ₹ Cash!');
    state.cash -= cost; fn(); SFX.unlock(); gainXP(30); openUpgradeModal();
  };
  document.getElementById('uSpd').onclick = () => buy(cSpeed, () => state.playerSpeedLv++);
  document.getElementById('uCap').onclick = () => buy(cCap, () => state.playerCapLv++);
  document.getElementById('uMach').onclick = () => buy(cMach, () => state.machineLv++);
  document.getElementById('uTab').onclick = () => buy(cTab, () => state.tableLv++);
}

function openSkinsModal() {
  const cards = COUNTER_SKINS.map((sk) => {
    const owned = state.unlockedSkins.includes(sk.id);
    const active = state.counterSkin === sk.id;
    return `
      <div class="skin-card ${sk.hot ? 'hot' : ''}">
        <div style="font-size:10px;font-weight:900;color:${sk.hot ? '#fbbf24' : '#94a3b8'}">${sk.hot ? '🔥 HOT' : 'STANDARD'}</div>
        <div class="skin-swatch" style="background:${sk.swatch}"></div>
        <b style="font-size:11px">${sk.name}</b>
        <small style="font-size:10px;color:#86efac">+${Math.round(sk.speedBonus * 100)}% Speed</small>
        <button class="${active ? 'btn-green' : 'btn-primary'}" data-skin="${sk.id}">
          ${active ? 'Active' : (owned ? 'Equip' : `💎 ${sk.costGems}`)}
        </button>
      </div>
    `;
  }).join('');
  openModal('🎨 Counter & Shop Skins', `<div class="skin-grid">${cards}</div><div class="card-row"><div><b>1-Day Free Trial</b><small>Try Royal Gold (+50% Speed) free!</small></div><button class="btn-blue" id="trialSkin">▶ FREE</button></div>`);
  modalBody.querySelectorAll('[data-skin]').forEach((b) => {
    b.onclick = () => {
      const sk = COUNTER_SKINS.find((s) => s.id === b.dataset.skin);
      if (!state.unlockedSkins.includes(sk.id)) {
        if (state.gems < sk.costGems) return showToast('Need 30 💎 Gems!');
        state.gems -= sk.costGems;
        state.unlockedSkins.push(sk.id);
      }
      state.counterSkin = sk.id;
      applyCounterSkinVisual();
      SFX.unlock();
      gainXP(25);
      openSkinsModal();
    };
  });
  document.getElementById('trialSkin').onclick = () => {
    if (!state.unlockedSkins.includes('royal')) state.unlockedSkins.push('royal');
    state.counterSkin = 'royal';
    applyCounterSkinVisual();
    SFX.unlock();
    showToast('🎨 Royal Gold Skin Equipped!');
    openSkinsModal();
  };
}

function openHRModal() {
  const rows = STAFF_ROSTER.map((r) => {
    const hired = state.staff.find((s) => s.id === r.id);
    const upCost = hired ? Math.round(r.cost * (0.7 + hired.lv * 0.5)) : r.cost;
    const pct = hired ? Math.min(100, hired.lv * 20) : 0;
    return `
      <div class="card-row">
        <div style="flex:1">
          <b>${r.name} ${hired ? `<span style="color:#fbbf24">LV.${hired.lv}</span>` : ''}</b>
          <small>${hired ? `Speed & Auto-Serve Active` : `Hire for ₹${r.cost}`}</small>
          <div class="stat-bar-bg"><div class="stat-bar-fill" style="width:${pct}%"></div></div>
        </div>
        <button class="${hired ? 'btn-blue' : 'btn-green'}" data-hr="${r.id}">${hired ? `⬆ ₹${upCost}` : `Hire ₹${r.cost}`}</button>
      </div>
    `;
  }).join('');
  openModal('👔 HR Staff Office', `${rows}<small style="color:#94a3b8;text-align:center;display:block">Loaded 3D GLB Models: ${loadedCount} / ${totalModels}</small>`);
  modalBody.querySelectorAll('[data-hr]').forEach((b) => {
    b.onclick = () => {
      const def = STAFF_ROSTER.find((r) => r.id === b.dataset.hr);
      const hired = state.staff.find((s) => s.id === def.id);
      const cost = hired ? Math.round(def.cost * (0.7 + hired.lv * 0.5)) : def.cost;
      if (state.cash < cost) return showToast('Not enough ₹ Cash!');
      state.cash -= cost;
      if (hired) {
        hired.lv++;
        spawnStaffEntity(hired.id, hired.lv);
      } else {
        state.staff.push({ id: def.id, lv: 1 });
        spawnStaffEntity(def.id, 1);
      }
      SFX.unlock();
      gainXP(35);
      openHRModal();
    };
  });
}

function openMapModal() {
  const html = CITIES.map((c, idx) => {
    const unlocked = idx === 0 || state.level >= c.reqLv;
    const active = state.cityIndex === idx;
    return `
      <div class="city-banner" style="background:linear-gradient(135deg, ${c.accent}44, #1e293b)">
        <div style="display:flex;justify-content:space-between;align-items:center">
          <div>
            <b>🇮🇳 ${state.lang === 'hi' ? c.hi : c.en}</b>
            <small style="display:block;color:#cbd5e1">${c.item} • ${unlocked ? 'Unlocked' : 'Opens at Level 20'}</small>
          </div>
          <button class="${active ? 'btn-green' : 'btn-primary'}" ${unlocked ? '' : 'disabled'} data-city="${idx}">
            ${active ? 'Active' : (unlocked ? 'OPEN STORE' : '🔒 Lv.20')}
          </button>
        </div>
      </div>
    `;
  }).join('');
  openModal('🗺️ India Franchise Map', html);
  modalBody.querySelectorAll('[data-city]').forEach((b) => {
    b.onclick = () => {
      state.cityIndex = Number(b.dataset.city);
      const city = CITIES[state.cityIndex];
      scene.background = new THREE.Color(city.bg);
      shopFloorMat.map = makeTiledFloorTex(city.floor, 'rgba(0,0,0,0.08)');
      shopFloorMat.needsUpdate = true;
      SFX.level();
      showToast(`🇮🇳 Welcome to ${city.en}!`);
      saveState();
      modalOverlay.classList.add('hidden');
    };
  });
}

function openSettingsModal() {
  openModal(
    '⚙️ Settings & Help',
    `
      <div class="card-row"><div><b>🔊 Sound Effects (SFX)</b></div><button class="btn-blue" id="togSfx">${state.sfx ? 'ON' : 'OFF'}</button></div>
      <div class="card-row"><div><b>📳 Haptic Vibration</b></div><button class="btn-blue" id="togHap">${state.haptic ? 'ON' : 'OFF'}</button></div>
      <div class="card-row"><div><b>🚨 Emergency Escape</b><small>Teleport back to entrance if stuck</small></div><button class="btn-primary" id="btnEscape">TELEPORT</button></div>
      <div class="card-row"><div><b>🔄 Reset Save Data</b><small>Start fresh from Level 1</small></div><button class="btn-primary" style="background:#dc2626" id="btnReset">RESET</button></div>
    `
  );
  document.getElementById('togSfx').onclick = () => { state.sfx = !state.sfx; saveState(); openSettingsModal(); };
  document.getElementById('togHap').onclick = () => { state.haptic = !state.haptic; saveState(); openSettingsModal(); };
  document.getElementById('btnEscape').onclick = () => { player.position.set(0, 0, 4.2); modalOverlay.classList.add('hidden'); showToast('Teleported to Entrance!'); };
  document.getElementById('btnReset').onclick = () => { localStorage.removeItem('chai_ready_3d_v2'); location.reload(); };
}

// Wire HUD Buttons
document.getElementById('btnUpgrade').onclick = openUpgradeModal;
document.getElementById('btnSkins').onclick = openSkinsModal;
document.getElementById('btnHR').onclick = openHRModal;
document.getElementById('btnMap').onclick = openMapModal;
document.getElementById('btnSettings').onclick = openSettingsModal;
document.getElementById('btnAdFree').onclick = () => openOfflineReward();
document.getElementById('btnHome').onclick = () => modalOverlay.classList.add('hidden');

document.getElementById('btnLang').onclick = () => {
  state.lang = state.lang === 'en' ? 'hi' : 'en';
  dynamicStickers.forEach((s) => s.redraw());
  unlockPads.forEach((p) => {
    if (!p.done) p.badge.userData.setText(`${state.lang === 'hi' ? p.hiLabel : p.enLabel} ₹${Math.max(0, p.cost - p.paid)}`, '#0f172a', '#fde68a');
  });
  updateCarryUI();
  updateHUD();
  saveState();
};

document.getElementById('btnBoost').onclick = () => {
  state.boostUntil = Date.now() + 45000;
  SFX.unlock();
  showToast('⚡ 180% Shoes & Gloves Active (45s)!');
  updateHUD();
};

document.getElementById('btnCompass').onclick = () => {
  const m = getCurrentMission();
  spawnBurst(m.pos, '#38bdf8', 16);
  showToast(`🧭 ${m.txt}`);
};

document.getElementById('btnDaily').onclick = () => {
  const reward = 150 + state.dailyDay * 75;
  openModal('📅 7-Day Daily Reward', `<div class="card-row"><div><b>Day ${state.dailyDay} Bonus</b><small>₹${reward} + 10 💎 Gems</small></div><button class="btn-green" id="claimDay">CLAIM</button></div>`);
  document.getElementById('claimDay').onclick = () => {
    state.cash += reward; state.gems += 10; state.dailyDay = (state.dailyDay % 7) + 1;
    SFX.cash(); gainXP(30); modalOverlay.classList.add('hidden');
  };
};

document.getElementById('btnDiary').onclick = () => {
  openModal('📋 Tapri Diary & Quests', `
    <div class="card-row"><div><b>Customers Served</b><small>${state.totalServed} served</small></div><b>☕</b></div>
    <div class="card-row"><div><b>Tables Cleaned</b><small>${state.totalCleaned} cleaned</small></div><b>🧹</b></div>
    <div class="card-row"><div><b>Parcels Packed</b><small>${state.totalParcels} boxes</small></div><b>📦</b></div>
  `);
};

document.getElementById('btnShop').onclick = () => {
  openModal('🏪 Tapri Shop', `
    <div class="card-row"><div><b>Starter Cash Bundle</b><small>Exchange 15 💎 → ₹500</small></div><button class="btn-primary" id="buyCash">15 💎</button></div>
    <div class="card-row"><div><b>Tapri Token Pack</b><small>Free Reward Bonus (+5 ☕)</small></div><button class="btn-blue" id="freeTok">▶ FREE</button></div>
  `);
  document.getElementById('buyCash').onclick = () => {
    if (state.gems < 15) return showToast('Need 15 💎!');
    state.gems -= 15; state.cash += 500; SFX.cash(); updateHUD(); modalOverlay.classList.add('hidden');
  };
  document.getElementById('freeTok').onclick = () => {
    state.tokens += 5; state.gems += 5; SFX.cash(); updateHUD(); modalOverlay.classList.add('hidden');
  };
};

document.getElementById('btnDeliveryEvent').onclick = () => {
  openModal('🛵 Delivery Road Event', `<div class="card-row"><div><b>Pack &amp; Deliver Parcels</b><small>Progress: ${state.totalParcels} / 5</small></div><button class="btn-green" id="evClaim" ${state.totalParcels >= 5 ? '' : 'disabled'}>Claim ₹600</button></div>`);
  document.getElementById('evClaim').onclick = () => {
    state.cash += 600; state.gems += 15; state.totalParcels = 0; SFX.level(); modalOverlay.classList.add('hidden');
  };
};

document.querySelectorAll('.plus-btn').forEach((b) => {
  b.onclick = () => document.getElementById('btnShop').click();
});

// =========================================================
// 16. MAIN SIMULATION & GAMEPLAY LOOP (60 FPS)
// =========================================================
let cookTimer = 0;
let spawnTimer = 0;
let bonusTimer = 0;
let payTick = 0;

function updateCooking(dt) {
  const skinBonus = (COUNTER_SKINS.find((s) => s.id === state.counterSkin)?.speedBonus) || 0;
  const interval = Math.max(0.75, 2.3 - state.machineLv * 0.22 - skinBonus * 0.6);
  const maxTray = 5 + state.machineLv * 2;
  cookTimer += dt;

  if (cookTimer >= interval) {
    cookTimer = 0;
    // Chai Auto-Cook
    if (chaiStock.length < maxTray) {
      const m = spawnModel('kulhad_chai', new THREE.Vector3(-4.5, 1.08 + (chaiStock.length % 4) * 0.34, -6.5 + Math.floor(chaiStock.length / 4) * 0.55), 0, 0.9);
      scene.add(m);
      chaiStock.push(m);
    }
    if (chaiBadge) chaiBadge.userData.setText(chaiStock.length >= maxTray ? 'MAX' : `CHAI ${chaiStock.length}/${maxTray}`, chaiStock.length >= maxTray ? '#dc2626' : '#7c2d12', '#fde68a');

    // Samosa Auto-Cook
    if (state.unlockedPads.samosa && samosaStock.length < maxTray) {
      const m = spawnModel('samosa_plate', new THREE.Vector3(-4.5, 1.08 + (samosaStock.length % 4) * 0.3, -3.5 + Math.floor(samosaStock.length / 4) * 0.55), 0, 0.9);
      scene.add(m);
      samosaStock.push(m);
    }
    if (samosaBadge) samosaBadge.userData.setText(samosaStock.length >= maxTray ? 'MAX' : `SAMOSA ${samosaStock.length}/${maxTray}`, samosaStock.length >= maxTray ? '#dc2626' : '#9a3412', '#fde68a');

    // Delivery Conveyor Auto-Boxes
    if (state.unlockedPads.deliveryZone && deliveryStock.length < 6) {
      const m = spawnModel('delivery_box', new THREE.Vector3(6.2, 0.2 + deliveryStock.length * 0.42, 2.0), 0, 0.95);
      scene.add(m);
      deliveryStock.push(m);
    }
    if (deliveryBadge) deliveryBadge.userData.setText(`DELIVERY ${deliveryStock.length}/6`, '#1d4ed8', '#fde68a');
  }
}

function updatePlayerInteractions(dt) {
  const px = player.position.x;
  const pz = player.position.z;

  // 1. Pick Chai
  if (Math.hypot(px - (-4.5), pz - (-6.2)) < 2.0 && chaiStock.length > 0 && playerCarry.length < getMaxCarry()) {
    const m = chaiStock.pop();
    scene.remove(m);
    pushToPlayerStack('chai');
  }

  // 2. Pick Samosa
  if (state.unlockedPads.samosa && Math.hypot(px - (-4.5), pz - (-3.2)) < 2.0 && samosaStock.length > 0 && playerCarry.length < getMaxCarry()) {
    const m = samosaStock.pop();
    scene.remove(m);
    pushToPlayerStack('samosa');
  }

  // 3. Packaging Station (Convert Chai/Samosa -> Parcel Box)
  if (state.unlockedPads.packaging && Math.hypot(px - 4.2, pz - (-1.5)) < 2.1) {
    if (parcelStock.length < 6 && (playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa'))) {
      const used = popFromPlayerStack('chai') || popFromPlayerStack('samosa');
      if (used) {
        const pm = spawnModel('parcel_box', new THREE.Vector3(4.2, 1.15 + parcelStock.length * 0.4, -0.6), 0, 0.95);
        scene.add(pm);
        parcelStock.push(pm);
        state.totalParcels++;
        SFX.serve();
        gainXP(12);
        if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a');
      }
    } else if (parcelStock.length > 0 && playerCarry.length < getMaxCarry() && !playerCarry.some((i) => i.type === 'chai' || i.type === 'samosa')) {
      const pm = parcelStock.pop();
      scene.remove(pm);
      pushToPlayerStack('parcel');
      if (parcelBadge) parcelBadge.userData.setText(`PARCEL ${parcelStock.length}/6`, '#991b1b', '#fde68a');
    }
  }

  // 4. Delivery Conveyor Pickup & Dispatch
  if (state.unlockedPads.deliveryZone && Math.hypot(px - 6.2, pz - 2.0) < 2.1 && deliveryStock.length > 0 && playerCarry.length < getMaxCarry()) {
    const dm = deliveryStock.pop();
    scene.remove(dm);
    pushToPlayerStack('delivery');
  }
  if (state.unlockedPads.deliveryZone && Math.hypot(px - 4.2, pz - 2.2) < 2.2 && playerCarry.some((i) => i.type === 'delivery')) {
    popFromPlayerStack('delivery');
    const pay = 95 + state.level * 12;
    addCashDrop(new THREE.Vector3(3.2, 0, 2.8), pay);
    state.totalParcels++;
    SFX.serve();
    gainXP(25);
    showToast(`🛵 Online Order Dispatched! +₹${pay}`);
  }

  // 5. Serve Drive-Thru Window
  if (state.unlockedPads.driveThru && Math.hypot(px - 5.6, pz - 7.6) < 2.6) {
    const waitingCar = driveThruCars.find((c) => c.stage === 'waiting');
    if (waitingCar && (playerCarry.some((i) => i.type === 'parcel' || i.type === 'chai' || i.type === 'samosa'))) {
      popFromPlayerStack('parcel') || popFromPlayerStack('chai') || popFromPlayerStack('samosa');
      waitingCar.stage = 'driveOut';
      waitingCar.badge.userData.setText('😍 THANKS!', '#16a34a', '#ffffff');
      const earn = Math.round((80 + state.tableLv * 20) * (1 + state.level * 0.06));
      addCashDrop(new THREE.Vector3(4.2, 0, 6.6), earn);
      state.totalServed++;
      SFX.serve();
      gainXP(28);
    }
  }

  // 6. Clean Dirty Tables & Dump in Trash Bin
  diningTables.forEach((t) => {
    if (t.dirty && Math.hypot(px - t.pos.x, pz - t.pos.z) < 2.0 && playerCarry.length < getMaxCarry()) {
      t.dirty = false;
      if (t.dirtyMesh) { scene.remove(t.dirtyMesh); t.dirtyMesh = null; }
      pushToPlayerStack('dirty');
      state.totalCleaned++;
    }
  });
  if (Math.hypot(px - (-8.4), pz - (-2.5)) < 2.1 && playerCarry.some((i) => i.type === 'dirty')) {
    while (popFromPlayerStack('dirty')) {
      SFX.trash();
      gainXP(10);
    }
  }

  // 7. Collect Rupee Piles
  for (let i = cashPiles.length - 1; i >= 0; i--) {
    const cp = cashPiles[i];
    if (Math.hypot(px - cp.pos.x, pz - cp.pos.z) < 1.85) {
      state.cash += cp.amount;
      scene.remove(cp.mesh);
      cashPiles.splice(i, 1);
      SFX.cash();
      buzz(12);
      gainXP(10);
    }
  }

  // 8. Collect Floor Bonus Sack / Safe
  for (let i = floorBonuses.length - 1; i >= 0; i--) {
    const fb = floorBonuses[i];
    if (Math.hypot(px - fb.pos.x, pz - fb.pos.z) < 1.9) {
      state.cash += fb.reward;
      spawnBurst(fb.pos, '#22c55e', 16);
      scene.remove(fb.mesh);
      floorBonuses.splice(i, 1);
      SFX.level();
      showToast(`💰 Bonus Found: +₹${fb.reward}!`);
      gainXP(25);
    }
  }

  // 9. Floor Unlock Pads (Smooth ₹ Drain!)
  payTick += dt;
  unlockPads.forEach((pad) => {
    if (pad.done) return;
    if (Math.hypot(px - pad.pos.x, pz - pad.pos.z) < 1.55 && state.cash > 0 && payTick > 0.06) {
      payTick = 0;
      const step = Math.min(state.cash, pad.cost - pad.paid, Math.max(10, Math.ceil(pad.cost / 18)));
      state.cash -= step;
      pad.paid += step;
      state.padPaid[pad.id] = pad.paid;
      SFX.pay();
      pad.badge.userData.setText(`${state.lang === 'hi' ? pad.hiLabel : pad.enLabel} ₹${Math.max(0, pad.cost - pad.paid)}`, '#0f172a', '#fde68a');
      updateHUD();

      if (pad.paid >= pad.cost) {
        pad.done = true;
        state.unlockedPads[pad.id] = true;
        scene.remove(pad.group);
        pad.onUnlock(true);
        SFX.unlock();
        buzz(30);
        spawnBurst(pad.pos, '#fbbf24', 18);
        gainXP(45);
        saveState();
      }
    }
  });
}

function updateCustomersAndVehicles(dt) {
  spawnTimer += dt;
  if (spawnTimer > 3.6) {
    spawnTimer = 0;
    spawnCustomer();
    if (state.unlockedPads.driveThru && driveThruCars.length < 2) spawnDriveThruVehicle();
  }

  bonusTimer += dt;
  if (bonusTimer > 28) {
    bonusTimer = 0;
    spawnFloorBonus();
  }

  // Update Customers
  for (let i = customers.length - 1; i >= 0; i--) {
    const c = customers[i];
    const moveTo = (tx, tz, spd = 2.9) => {
      const dx = tx - c.mesh.position.x;
      const dz = tz - c.mesh.position.z;
      const d = Math.hypot(dx, dz);
      if (d > 0.14) {
        c.mesh.position.x += (dx / d) * Math.min(d, spd * dt);
        c.mesh.position.z += (dz / d) * Math.min(d, spd * dt);
        c.mesh.rotation.y = Math.atan2(dx, dz);
        return false;
      }
      return true;
    };

    if (c.state === 'toCounter') {
      const queueOffset = i * 0.9;
      if (moveTo(-0.6, -3.5 + queueOffset)) c.state = 'waitCounter';
    } else if (c.state === 'waitCounter') {
      c.patience -= dt;
      if (c.patience < 10 && c.patience > 4) c.badge.userData.setText('⏳', '#d97706', '#ffffff');
      if (c.patience <= 0) {
        c.badge.userData.setText('😡', '#dc2626', '#ffffff');
        c.state = 'leaving';
        continue;
      }

      // Check if Player is at Billing Counter with matching item
      const playerAtCounter = Math.hypot(player.position.x - (-0.6), player.position.z - (-4.8)) < 2.6;
      if (playerAtCounter && playerCarry.some((it) => it.type === c.want)) {
        popFromPlayerStack(c.want);
        const mult = (c.isLive ? 2 : 1) * (1 + (state.tableLv - 1) * 0.25);
        const pay = Math.round((c.want === 'chai' ? 35 : 55) * mult);
        addCashDrop(new THREE.Vector3(0.9, 0, -5.2), pay);
        state.totalServed++;
        SFX.serve();
        gainXP(c.isLive ? 35 : 18);
        c.badge.userData.setText(c.isLive ? '😍 2x LIVE!' : '😍', '#16a34a', '#ffffff');

        // Look for clean free table
        const freeTable = diningTables.find((t) => !t.occupant && !t.dirty);
        if (freeTable) {
          freeTable.occupant = c;
          c.table = freeTable;
          c.state = 'toTable';
        } else {
          c.state = 'leaving';
        }
      }
    } else if (c.state === 'toTable') {
      const seat = c.table.seats[0];
      if (moveTo(seat.x, seat.z)) {
        c.state = 'eating';
        c.eatTimer = 4.2;
      }
    } else if (c.state === 'eating') {
      c.eatTimer -= dt;
      if (c.eatTimer <= 0) {
        if (c.isSleeper) {
          c.state = 'sleeping';
          c.badge.userData.setText('Zzz 😴', '#4f46e5', '#ffffff');
        } else {
          finishTableMeal(c);
        }
      }
    } else if (c.state === 'sleeping') {
      if (Math.hypot(player.position.x - c.mesh.position.x, player.position.z - c.mesh.position.z) < 2.2) {
        c.badge.userData.setText('😅 AWAKE!', '#16a34a', '#ffffff');
        finishTableMeal(c);
        gainXP(15);
      }
    } else if (c.state === 'leaving') {
      if (moveTo(0, 9.8, 3.4)) {
        scene.remove(c.mesh);
        customers.splice(i, 1);
      }
    }
  }

  // Update Drive-Thru Vehicles
  for (let i = driveThruCars.length - 1; i >= 0; i--) {
    const car = driveThruCars[i];
    if (car.stage === 'driveIn') {
      car.mesh.position.x += 4.5 * dt;
      if (car.mesh.position.x >= car.stopX) {
        car.mesh.position.x = car.stopX;
        car.stage = 'waiting';
      }
    } else if (car.stage === 'driveOut') {
      car.mesh.position.x += 6.2 * dt;
      if (car.mesh.position.x > 16) {
        scene.remove(car.mesh);
        driveThruCars.splice(i, 1);
      }
    }
  }
}

function finishTableMeal(c) {
  if (c.table) {
    const tip = Math.round(25 * state.tableLv);
    addCashDrop(c.table.pos.clone().add(new THREE.Vector3(0, 0.85, 0)), tip);
    c.table.dirty = true;
    const dm = spawnModel('samosa_plate', c.table.pos.clone().add(new THREE.Vector3(0, 0.92, 0)), 0, 0.72);
    tintModel(dm, '#64748b');
    scene.add(dm);
    c.table.dirtyMesh = dm;
    c.table.occupant = null;
    c.table = null;
  }
  c.state = 'leaving';
}

function updateStaffAI(dt) {
  staffEntities.forEach((s) => {
    const spd = 2.8 + s.lv * 0.45;
    s.timer += dt;

    // Auto-collect cash or auto-serve waiting customer periodically
    if (s.timer > Math.max(1.8, 4.5 - s.lv * 0.45)) {
      s.timer = 0;
      if (cashPiles.length > 0) {
        const cp = cashPiles.pop();
        state.cash += cp.amount;
        scene.remove(cp.mesh);
        updateHUD();
      } else if (s.role === 'cleaner') {
        const dirtyT = diningTables.find((t) => t.dirty);
        if (dirtyT) {
          dirtyT.dirty = false;
          if (dirtyT.dirtyMesh) { scene.remove(dirtyT.dirtyMesh); dirtyT.dirtyMesh = null; }
          state.totalCleaned++;
        }
      } else {
        const waiting = customers.find((c) => c.state === 'waitCounter');
        const stockArr = waiting?.want === 'samosa' ? samosaStock : chaiStock;
        if (waiting && stockArr.length > 0) {
          const itemMesh = stockArr.pop();
          scene.remove(itemMesh);
          const pay = waiting.want === 'chai' ? 35 : 55;
          state.cash += pay;
          state.totalServed++;
          gainXP(14);
          waiting.badge.userData.setText('😍', '#16a34a', '#ffffff');
          waiting.state = 'leaving';
        }
      }
      s.target.set(-4 + Math.random() * 8, 0, -5 + Math.random() * 7);
    }

    const dx = s.target.x - s.mesh.position.x;
    const dz = s.target.z - s.mesh.position.z;
    const d = Math.hypot(dx, dz);
    if (d > 0.15) {
      s.mesh.position.x += (dx / d) * Math.min(d, spd * dt);
      s.mesh.position.z += (dz / d) * Math.min(d, spd * dt);
      s.mesh.rotation.y = Math.atan2(dx, dz);
    }
  });
}

// =========================================================
// 17. BOOT & RENDER LOOP
// =========================================================
const clock = new THREE.Clock();
const camTarget = new THREE.Vector3();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Combine Joystick + WASD/Arrow Input (aligned to isometric 45° camera)
  let ix = joy.dx;
  let iy = joy.dy;
  if (keys['w'] || keys['arrowup']) iy -= 1;
  if (keys['s'] || keys['arrowdown']) iy += 1;
  if (keys['a'] || keys['arrowleft']) ix -= 1;
  if (keys['d'] || keys['arrowright']) ix += 1;

  const mag = Math.hypot(ix, iy);
  if (mag > 0.05) {
    const nx = ix / Math.max(1, mag);
    const ny = iy / Math.max(1, mag);
    // Rotate screen input 45 deg for isometric movement
    const wx = (nx + ny) * 0.7071;
    const wz = (ny - nx) * 0.7071;
    const boostMul = Date.now() < state.boostUntil ? 1.8 : 1.0;
    const speed = (5.4 + (state.playerSpeedLv - 1) * 0.55) * boostMul;
    player.position.x = THREE.MathUtils.clamp(player.position.x + wx * speed * dt, -9.2, 9.2);
    player.position.z = THREE.MathUtils.clamp(player.position.z + wz * speed * dt, -8.2, 8.8);
    player.rotation.y = Math.atan2(wx, wz);
  }

  // Smooth Isometric Camera Follow
  camTarget.lerp(new THREE.Vector3(player.position.x, 0, player.position.z), 6 * dt);
  camera.position.set(camTarget.x + 15, 16, camTarget.z + 15);
  camera.lookAt(camTarget);

  updateCooking(dt);
  updatePlayerInteractions(dt);
  updateCustomersAndVehicles(dt);
  updateStaffAI(dt);

  // Pop-In Bounce Animations
  for (let i = popAnims.length - 1; i >= 0; i--) {
    const obj = popAnims[i];
    obj.userData.popAnim += dt * 3.8;
    const t = Math.min(1, obj.userData.popAnim);
    const s = t < 0.7 ? (t / 0.7) * 1.15 : 1.15 - ((t - 0.7) / 0.3) * 0.15;
    obj.scale.setScalar(Math.max(0.01, s));
    if (t >= 1) { obj.scale.setScalar(1); popAnims.splice(i, 1); }
  }

  // VFX Particles
  for (let i = vfxList.length - 1; i >= 0; i--) {
    const v = vfxList[i];
    v.life -= dt;
    v.vel.y -= 11 * dt;
    v.mesh.position.addScaledVector(v.vel, dt);
    v.mesh.rotation.x += 6 * dt;
    v.mesh.rotation.y += 6 * dt;
    if (v.life <= 0) {
      scene.remove(v.mesh);
      vfxList.splice(i, 1);
    }
  }

  renderer.render(scene, camera);
}

preloadAllModels().then(() => {
  buildWorldAfterLoad();
  updateHUD();
  const awaySec = Math.floor((Date.now() - state.lastSave) / 1000);
  if (awaySec > 25 && state.totalServed > 0) openOfflineReward();
  setInterval(updateHUD, 1000);
  setInterval(saveState, 8000);
  animate();
});
