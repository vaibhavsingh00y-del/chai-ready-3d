import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const canvas = document.getElementById('gameCanvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#202836');

const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

const aspect = window.innerWidth / window.innerHeight;
const frustumSize = 14;
const camera = new THREE.OrthographicCamera(
  (-frustumSize * aspect) / 2,
  (frustumSize * aspect) / 2,
  frustumSize / 2,
  -frustumSize / 2,
  0.1,
  100
);
camera.position.set(12, 13, 12);
camera.lookAt(0, 0, 0);

const hemiLight = new THREE.HemisphereLight('#fff6e5', '#3b332c', 0.85);
scene.add(hemiLight);

const dirLight = new THREE.DirectionalLight('#fff1d6', 1.6);
dirLight.position.set(10, 18, 8);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(1024, 1024);
scene.add(dirLight);

// Base Tapri / Cafe Floor
const floor = new THREE.Mesh(
  new THREE.BoxGeometry(16, 0.5, 16),
  new THREE.MeshStandardMaterial({ color: '#d8cfc2', roughness: 0.75, metalness: 0.05 })
);
floor.position.y = -0.25;
floor.receiveShadow = true;
scene.add(floor);

// Player Character Placeholder
const player = new THREE.Mesh(
  new THREE.CapsuleGeometry(0.35, 0.7, 6, 12),
  new THREE.MeshStandardMaterial({ color: '#f59e0b', roughness: 0.45 })
);
player.position.set(0, 0.7, 2);
player.castShadow = true;
scene.add(player);

// Safe GLTF Loader (missing .glb files won't break the scene)
const loader = new GLTFLoader();
const modelCache = new Map();

function loadSafeModel(fileName, pos, fallbackColor = '#64748b', scale = 1.2) {
  const group = new THREE.Group();
  group.position.copy(pos);
  scene.add(group);

  const fallback = new THREE.Mesh(
    new THREE.BoxGeometry(1, 1, 1),
    new THREE.MeshStandardMaterial({ color: fallbackColor, roughness: 0.6 })
  );
  fallback.position.y = 0.5;
  fallback.scale.setScalar(scale);
  fallback.castShadow = true;
  fallback.receiveShadow = true;
  group.add(fallback);

  const url = `./models/${fileName}`;
  if (modelCache.has(url)) {
    const clone = modelCache.get(url).clone(true);
    group.remove(fallback);
    group.add(clone);
    return group;
  }

  loader.load(
    url,
    (gltf) => {
      const root = gltf.scene;
      root.scale.setScalar(scale);
      root.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true;
          child.receiveShadow = true;
        }
      });
      modelCache.set(url, root);
      group.remove(fallback);
      group.add(root.clone(true));
    },
    undefined,
    () => {
      // File not uploaded yet; keep clean placeholder
    }
  );

  return group;
}

// Initial Core Stations (will swap automatically once .glb files are in ./models/)
loadSafeModel('prep_counter.glb', new THREE.Vector3(-3.5, 0, -2.5), '#ea580c', 1.4);
loadSafeModel('chai_machine.glb', new THREE.Vector3(-4.0, 1.0, -2.5), '#d97706', 0.9);
loadSafeModel('kadhai_samosa.glb', new THREE.Vector3(-2.8, 1.0, -2.5), '#475569', 0.95);
loadSafeModel('serving_counter.glb', new THREE.Vector3(2.5, 0, -2.5), '#854d0e', 1.4);
loadSafeModel('table.glb', new THREE.Vector3(0, 0, 1.5), '#e2e8f0', 1.1);

// Tap-to-Move Target
let targetPos = player.position.clone();
const raycaster = new THREE.Raycaster();
const pointer = new THREE.Vector2();

canvas.addEventListener('pointerdown', (e) => {
  const rect = canvas.getBoundingClientRect();
  pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
  pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  raycaster.setFromCamera(pointer, camera);
  const hit = raycaster.intersectObject(floor);
  if (hit.length > 0) {
    targetPos.set(
      THREE.MathUtils.clamp(hit[0].point.x, -6.5, 6.5),
      player.position.y,
      THREE.MathUtils.clamp(hit[0].point.z, -6.5, 6.5)
    );
  }
});

// Simple Modal Controls
const modalOverlay = document.getElementById('modalOverlay');
const modalTitle = document.getElementById('modalTitle');
const modalBody = document.getElementById('modalBody');
document.getElementById('closeModal').addEventListener('click', () => modalOverlay.classList.add('hidden'));

function openPanel(title, text) {
  modalTitle.textContent = title;
  modalBody.textContent = text;
  modalOverlay.classList.remove('hidden');
}

document.getElementById('btnUpgrade').addEventListener('click', () =>
  openPanel('Upgrades', 'Tapri speed, capacity, and counter skins (Level 1 to 20 progression).')
);
document.getElementById('btnHR').addEventListener('click', () =>
  openPanel('Staff & HR', 'Hire chai makers, samosa cooks, waiters, and cleaners.')
);
document.getElementById('btnMap').addEventListener('click', () =>
  openPanel('City Map', 'Reach Level 20 in current shop to unlock the next Indian location.')
);

window.addEventListener('resize', () => {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const asp = w / h;
  camera.left = (-frustumSize * asp) / 2;
  camera.right = (frustumSize * asp) / 2;
  camera.top = frustumSize / 2;
  camera.bottom = -frustumSize / 2;
  camera.updateProjectionMatrix();
  renderer.setSize(w, h);
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  const dx = targetPos.x - player.position.x;
  const dz = targetPos.z - player.position.z;
  const dist = Math.hypot(dx, dz);
  if (dist > 0.08) {
    const step = Math.min(dist, 5.5 * dt);
    player.position.x += (dx / dist) * step;
    player.position.z += (dz / dist) * step;
  }

  renderer.render(scene, camera);
}
animate();

