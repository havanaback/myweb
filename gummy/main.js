import * as T from 'three';
import { buildBearGeometry } from './geometry.js';

// Five gummy flavors. Color comes from Beer-Lambert absorption (attenuationColor /
// attenuationDistance) driven by per-vertex optical thickness: thin ears glow bright,
// thick bellies absorb more light and turn deep jewel tones.
const FLAVORS = [
  { id: 'red', name: '草莓红', att: '#ff1424', dist: 0.165, glow: '#ff4b4b', ior: 1.46 },
  { id: 'orange', name: '蜜橘橙', att: '#ff7d0a', dist: 0.25, glow: '#ff8f2b', ior: 1.46 },
  { id: 'yellow', name: '柠檬黄', att: '#ffd800', dist: 0.38, glow: '#ffe45c', ior: 1.46 },
  { id: 'green', name: '青苹果绿', att: '#00cc36', dist: 0.205, glow: '#3ce063', ior: 1.46 },
  { id: 'clear', name: '冰透明', att: '#ffe4a5', dist: 0.85, glow: '#ffda89', ior: 1.54 }
];

const POOL_SIZE = 22;
const GRAVITY = 20;
const MAX_THROW = 12;

// Collision & picking proxies in rest local space (origin near COM, feet ~ -0.70).
const PROXIES = [
  { name: 'earL', x: -0.225, y: 0.59, z: 0, r: 0.1, part: 'ear' },
  { name: 'earR', x: 0.225, y: 0.59, z: 0, r: 0.1, part: 'ear' },
  { name: 'head', x: 0, y: 0.33, z: 0.03, r: 0.235, part: 'head' },
  { name: 'belly', x: 0, y: -0.18, z: 0, r: 0.3, part: 'belly' },
  { name: 'armL', x: -0.385, y: -0.12, z: 0.07, r: 0.105, part: 'arm' },
  { name: 'armR', x: 0.385, y: -0.12, z: 0.07, r: 0.105, part: 'arm' },
  { name: 'legL', x: -0.19, y: -0.56, z: 0.08, r: 0.13, part: 'leg' },
  { name: 'legR', x: 0.19, y: -0.56, z: 0.08, r: 0.13, part: 'leg' }
];
const PROXY_COUNT = PROXIES.length;

// Physics proxies: OBB for table contact (flat 4-corner support so bears lie flat and stack)
// and one capsule per bear for bear-bear contacts (single contact pair = never explodes).
const HALF_BOX = { x: 0.4, y: 0.66, z: 0.27 };
const OBB_CORNERS = [];
for (const sx of [-1, 1]) for (const sy of [-1, 1]) for (const sz of [-1, 1]) {
  OBB_CORNERS.push({ x: sx * HALF_BOX.x, y: sy * HALF_BOX.y, z: sz * HALF_BOX.z });
}
const SEG_HALF = 0.4;
const CAPSULE_R = 0.32;
const INV_INERTIA = 1.2;

function rotInto(out, q, x, y, z) {
  const ix = q.w * x + q.y * z - q.z * y;
  const iy = q.w * y + q.z * x - q.x * z;
  const iz = q.w * z + q.x * y - q.y * x;
  const iw = -q.x * x - q.y * y - q.z * z;
  out.x = ix * q.w + iw * -q.x + iy * -q.z - iz * -q.y;
  out.y = iy * q.w + iw * -q.y + iz * -q.x - ix * -q.z;
  out.z = iz * q.w + iw * -q.z + ix * -q.y - iy * -q.x;
  return out;
}

function makeStudioEnv(renderer) {
  const envScene = new T.Scene();
  envScene.background = new T.Color(0x161616);
  const box = (w, h, color, intensity, pos, look) => {
    const mat = new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(intensity), side: T.DoubleSide });
    const m = new T.Mesh(new T.PlaneGeometry(w, h), mat);
    m.position.set(...pos);
    m.lookAt(...look);
    envScene.add(m);
  };
  box(10, 6, 0xffffff, 5.0, [-4, 9, 5], [0, 0, 0]);
  box(3, 9, 0xffffff, 4.0, [8, 4, 4], [0, 0, 0]);
  box(8, 4, 0xfff4e0, 3.0, [0, 6, -9], [0, 0, 0]);
  box(16, 16, 0xffffff, 0.55, [0, -6, 0], [0, 0, 0]);
  const pmrem = new T.PMREMGenerator(renderer);
  const rt = pmrem.fromScene(envScene, 0.04);
  pmrem.dispose();
  envScene.traverse(o => { if (o.isMesh) { o.geometry.dispose(); o.material.dispose(); } });
  return rt.texture;
}

function makeGlowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
  g.addColorStop(0, 'rgba(255,255,255,0.95)');
  g.addColorStop(0.45, 'rgba(255,255,255,0.5)');
  g.addColorStop(1, 'rgba(255,255,255,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 128, 128);
  return new T.CanvasTexture(c);
}

const DEFORM_PARS = /* glsl */`
uniform vec3 uScale;
uniform vec3 uGrabPos;
uniform vec3 uGrabDelta;
uniform float uGrabRad;
uniform vec4 uDentA;
uniform vec3 uDentADelta;
uniform vec4 uDentB;
uniform vec3 uDentBDelta;
uniform float uWobbleAmp;
uniform float uPhase;

vec3 gummyDeform(vec3 p) {
  vec3 dg = p - uGrabPos;
  float wg = exp(-dot(dg, dg) / max(0.02, 2.0 * uGrabRad * uGrabRad));
  vec3 da = p - uDentA.xyz;
  float wa = exp(-dot(da, da) / max(0.02, 2.0 * uDentA.w * uDentA.w));
  vec3 db = p - uDentB.xyz;
  float wb = exp(-dot(db, db) / max(0.02, 2.0 * uDentB.w * uDentB.w));
  vec3 q = p + uGrabDelta * wg + uDentADelta * wa + uDentBDelta * wb;
  q *= uScale;
  float sway = sin(p.y * 3.2 + uPhase) * uWobbleAmp;
  q.x += sway * 0.16;
  q.z += cos(p.y * 2.9 - uPhase * 0.85) * uWobbleAmp * 0.11;
  return q;
}
`;

export function mountGummy(stage) {
  if (!stage || stage.dataset.gummyMounted === '1') return null;
  stage.dataset.gummyMounted = '1';

  const root = stage.closest('#gummy') || stage.parentElement;
  const slider = root.querySelector('.gummy-wobble input[type="range"]');
  const output = root.querySelector('.gummy-wobble output');
  const pourBtn = root.querySelector('.gummy-pour');

  let renderer;
  try {
    renderer = new T.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
  } catch (err) {
    delete stage.dataset.gummyMounted;
    throw err;
  }
  const canvas = renderer.domElement;
  canvas.className = 'gummy-canvas';
  canvas.setAttribute('aria-label', '软糖小熊三维桌面：拖动耳朵或四肢拉扯，松手回弹');
  stage.prepend(canvas);

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.6));
  renderer.toneMapping = T.NoToneMapping;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = T.PCFSoftShadowMap;

  const scene = new T.Scene();
  scene.background = new T.Color(0xfafaf8);
  scene.environment = makeStudioEnv(renderer);
  scene.environmentIntensity = 0.72;

  const camera = new T.PerspectiveCamera(36, 1, 0.2, 55);
  const camTarget = new T.Vector3(0, 0.35, 0.1);
  let arenaX = 3.2, arenaZ = 2.4;

  scene.add(new T.HemisphereLight(0xffffff, 0xf0ece4, 0.62));
  const dir = new T.DirectionalLight(0xffffff, 1.5);
  dir.position.set(3, 10, 5);
  dir.castShadow = true;
  const smallScreen = Math.min(window.innerWidth, window.innerHeight) < 600;
  dir.shadow.mapSize.set(smallScreen ? 1024 : 2048, smallScreen ? 1024 : 2048);
  dir.shadow.camera.left = -6.5; dir.shadow.camera.right = 6.5;
  dir.shadow.camera.top = 6; dir.shadow.camera.bottom = -6;
  dir.shadow.camera.near = 1; dir.shadow.camera.far = 28;
  dir.shadow.bias = -0.0004;
  dir.shadow.normalBias = 0.02;
  scene.add(dir);

  const table = new T.Mesh(
    new T.CircleGeometry(28, 64).rotateX(-Math.PI / 2),
    new T.MeshStandardMaterial({ color: 0xffffff, roughness: 0.95, metalness: 0 })
  );
  table.receiveShadow = true;
  scene.add(table);

  const geo = buildBearGeometry(smallScreen ? 56 : 64);
  const glowTex = makeGlowTexture();

  // Per-bear simulation state and pre-allocated GPU uniform objects
  const bears = [];
  const meshes = [];

  function makeGummyMaterial(uniforms, flavor) {
    const mat = new T.MeshPhysicalMaterial({
      color: 0xffffff,
      transmission: 1,
      thickness: 0.4,
      ior: flavor.ior,
      roughness: 0.075,
      metalness: 0,
      specularIntensity: 0.85,
      attenuationColor: new T.Color(flavor.att),
      attenuationDistance: flavor.dist,
      clearcoat: 0.45,
      clearcoatRoughness: 0.07,
      envMapIntensity: 0.88
    });
    mat.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float aThickness;\nvarying float vThickness;\n' + DEFORM_PARS)
        .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>
vec3 gDef0 = gummyDeform(position);
float gh = 0.03;
mat3 gJac = mat3(
  (gummyDeform(position + vec3(gh, 0.0, 0.0)) - gDef0) / gh,
  (gummyDeform(position + vec3(0.0, gh, 0.0)) - gDef0) / gh,
  (gummyDeform(position + vec3(0.0, 0.0, gh)) - gDef0) / gh
);
objectNormal = normalize(transpose(inverse(gJac)) * objectNormal);`)
        .replace('#include <begin_vertex>', `#include <begin_vertex>
transformed = gDef0;
float minScale = max(0.42, min(uScale.x, min(uScale.y, uScale.z)));
vThickness = aThickness / minScale;`);
      shader.fragmentShader = shader.fragmentShader
        .replace('#include <common>', '#include <common>\nvarying float vThickness;')
        .replace('material.thickness = thickness;', 'material.thickness = clamp(vThickness, 0.02, 1.4);');
    };
    // Depth material keeps shadows matched to stretched/squashed silhouettes
    const depth = new T.MeshDepthMaterial({ depthPacking: T.RGBADepthPacking });
    depth.onBeforeCompile = shader => {
      Object.assign(shader.uniforms, uniforms);
      shader.vertexShader = shader.vertexShader
        .replace('#include <common>', '#include <common>\n' + DEFORM_PARS)
        .replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed = gummyDeform(transformed);');
    };
    return { mat, depth };
  }

  for (let i = 0; i < POOL_SIZE; i++) {
    const uniforms = {
      uScale: { value: new T.Vector3(1, 1, 1) },
      uGrabPos: { value: new T.Vector3(0, 0.3, 0) },
      uGrabDelta: { value: new T.Vector3() },
      uGrabRad: { value: 0.3 },
      uDentA: { value: new T.Vector4(0, 0.3, 0, 0.34) },
      uDentADelta: { value: new T.Vector3() },
      uDentB: { value: new T.Vector4(0, -0.2, 0, 0.34) },
      uDentBDelta: { value: new T.Vector3() },
      uWobbleAmp: { value: 0 },
      uPhase: { value: i * 1.7 }
    };
    const flavor = FLAVORS[i % FLAVORS.length];
    const { mat, depth } = makeGummyMaterial(uniforms, flavor);
    const mesh = new T.Mesh(geo, mat);
    mesh.customDepthMaterial = depth;
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.visible = false;
    // Fixed renderOrder avoids back-to-front sort swapping flicker between overlapping candy
    mesh.renderOrder = 10 + i;
    scene.add(mesh);
    meshes.push(mesh);

    const decal = new T.Mesh(
      new T.PlaneGeometry(1.5, 1.6).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ map: glowTex, color: flavor.glow, transparent: true, opacity: 0.18, depthWrite: false })
    );
    decal.position.y = 0.002 + i * 0.00025;
    decal.renderOrder = i; // unique fixed order + slight height offset => zero decal z-fighting
    decal.visible = false;
    scene.add(decal);

    bears.push({
      id: i,
      active: false,
      bornAt: 0,
      flavor,
      mesh,
      decal,
      uniforms,
      pos: new T.Vector3(),
      vel: new T.Vector3(),
      quat: new T.Quaternion(),
      angVel: new T.Vector3(),
      sw: new Float32Array(PROXY_COUNT * 3), // world-space picking proxy centers
      cw: OBB_CORNERS.map(c => ({ x: 0, y: 0, z: 0, lx: c.x, ly: c.y, lz: c.z })),
      scaleY: 1,
      scaleVY: 0,
      grabLocal: new T.Vector3(),
      grabTargetW: new T.Vector3(),
      grabDelta: new T.Vector3(),
      grabDeltaVel: new T.Vector3(),
      grabTargetLocal: new T.Vector3(),
      grabRad: 0.28,
      dentPos: [new T.Vector3(0, -0.4, 0), new T.Vector3(0, 0.3, 0)],
      dentDelta: [new T.Vector3(), new T.Vector3()],
      dentVel: [new T.Vector3(), new T.Vector3()],
      dentTarget: [new T.Vector3(), new T.Vector3()],
      dentTouched: [false, false],
      dentCursor: 0,
      wobbleEnergy: 0,
      topLoad: 0,
      loadAccum: 0,
      touching: false,
      phase: i * 1.7,
      restTime: 0,
      asleep: false,
      moving: true
    });
  }

  // Responsive camera + play arena so narrow windows still show big, grabbable bears
  function layout() {
    const w = Math.max(1, stage.clientWidth);
    const h = Math.max(1, stage.clientHeight);
    const aspect = w / h;
    camera.aspect = aspect;
    camera.fov = aspect < 1 ? 42 : 34;
    camera.updateProjectionMatrix();
    const halfTan = Math.tan((camera.fov * Math.PI / 180) * 0.5);
    const targetHalfW = aspect < 1 ? 2.75 : 4.4;
    const distH = targetHalfW / (halfTan * aspect);
    const distV = (aspect < 1 ? 3.55 : 3.3) / halfTan;
    const dist = Math.max(distH, distV);
    const elev = (aspect < 1 ? 24 : 15) * Math.PI / 180;
    camTarget.set(aspect < 1 ? 0 : .95, aspect < 1 ? 0 : .86, .05);
    camera.position.set(0, camTarget.y + Math.sin(elev) * dist, camTarget.z + Math.cos(elev) * dist);
    camera.lookAt(camTarget);
    // Keep COM well inside visible bounds so limbs/ears never clip at screen edges
    arenaX = targetHalfW - 1.08;
    arenaZ = aspect < 1 ? 1.85 : 2.25;
    renderer.setSize(w, h, false);
  }
  layout();
  const ro = new ResizeObserver(() => { layout(); dirty = true; });
  ro.observe(stage);

  // Pouring from a tilted stream above the white tabletop
  let bornCounter = 1;
  let pourFlip = 1;
  const rand = (a, b) => a + Math.random() * (b - a);

  function applyFlavor(b, flavor) {
    b.flavor = flavor;
    b.mesh.material.attenuationColor.set(flavor.att);
    b.mesh.material.attenuationDistance = flavor.dist;
    b.mesh.material.ior = flavor.ior;
    b.mesh.material.needsUpdate = false; // uniform-only change: never recompile shader
    b.decal.material.color.set(flavor.glow);
  }

  function spawnOne(b, flavor, slotIndex, total, sideDir) {
    b.active = true;
    b.bornAt = bornCounter++;
    applyFlavor(b, flavor);
    const lane = (slotIndex - (total - 1) * 0.5) * 0.42;
    b.pos.set(sideDir * rand(0.6, 1.4) + lane * 0.45, 2.6 + slotIndex * 1.35 + rand(0, 0.25), lane * 0.7 + rand(-0.25, 0.25));
    b.vel.set(sideDir * rand(-1.3, -0.5), rand(-1.8, -0.5), rand(-0.7, 0.7));
    b.quat.setFromEuler(new T.Euler(rand(-1.2, 1.2), rand(0, Math.PI * 2), rand(-1.2, 1.2)));
    b.angVel.set(rand(-4, 4), rand(-3, 3), rand(-4, 4));
    b.scaleY = 1.08; b.scaleVY = 0;
    b.grabDelta.set(0, 0, 0); b.grabDeltaVel.set(0, 0, 0); b.grabTargetLocal.set(0, 0, 0);
    for (let s = 0; s < 2; s++) {
      b.dentDelta[s].set(0, 0, 0); b.dentVel[s].set(0, 0, 0); b.dentTarget[s].set(0, 0, 0);
    }
    b.wobbleEnergy = 0.35;
    b.restTime = 0;
    b.asleep = false;
    b.moving = true;
    b.mesh.visible = true;
    b.decal.visible = true;
    b.mesh.position.copy(b.pos);
    b.mesh.quaternion.copy(b.quat);
  }

  function pour(count, flavorsList) {
    const list = flavorsList || Array.from({ length: count }, (_, i) => FLAVORS[i % FLAVORS.length]);
    pourFlip *= -1;
    const sideDir = pourFlip;
    const n = list.length;
    for (let k = 0; k < n; k++) {
      // Prefer an inactive pool slot; otherwise recycle oldest non-grabbed bear
      let b = bears.find(item => !item.active);
      if (!b) {
        const candidates = bears.filter(item => grab.bear !== item);
        candidates.sort((a, b2) => a.bornAt - b2.bornAt);
        b = candidates[k % candidates.length];
      }
      spawnOne(b, list[k], k, n, sideDir);
    }
    wake();
  }

  // Grab & pointer interaction state
  const grab = {
    id: null,
    bear: null,
    plane: new T.Plane(),
    targetW: new T.Vector3(),
    downX: 0, downY: 0, downTime: 0,
    history: [] // { t, x, y, z } in world coords for throw velocity
  };
  const raycaster = new T.Raycaster();
  const ndc = new T.Vector2();
  const tmpV = new T.Vector3(), tmpV2 = new T.Vector3(), tmpQ = new T.Quaternion(), tmpScale = new T.Vector3();
  let wobbleSetting = Number(slider?.value ?? 50) / 100;
  let dirty = true;
  let inView = true;
  let rafId = 0, lastTime = 0, debugPaused = false;

  function wake() {
    dirty = true;
    for (const b of bears) if (b.active) { b.restTime = 0; b.asleep = false; }
  }

  function updateRay(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    ndc.x = ((clientX - r.left) / r.width) * 2 - 1;
    ndc.y = -((clientY - r.top) / r.height) * 2 + 1;
    raycaster.setFromCamera(ndc, camera);
  }

  function worldToScreen(v) {
    tmpV.copy(v).project(camera);
    const r = canvas.getBoundingClientRect();
    return { x: r.left + (tmpV.x * 0.5 + 0.5) * r.width, y: r.top + (-tmpV.y * 0.5 + 0.5) * r.height };
  }

  // Pick bear + local anchor. Ear/limb proxies get slight priority and finger-sized
  // forgiveness so grabbing a small ear works even in narrow touch windows.
  function pickBear(clientX, clientY) {
    updateRay(clientX, clientY);
    const hits = raycaster.intersectObjects(meshes.filter(m => m.visible), false);
    const rect = canvas.getBoundingClientRect();
    let bestProxy = null, bestScore = Infinity;
    for (const b of bears) {
      if (!b.active) continue;
      for (const p of PROXIES) {
        tmpV.set(p.x, p.y, p.z).applyQuaternion(b.quat).add(b.pos);
        const s = worldToScreen(tmpV);
        const distPx = Math.hypot(s.x - clientX, s.y - clientY);
        const camDist = camera.position.distanceTo(tmpV);
        const rPx = (p.r / (camDist * 2 * Math.tan((camera.fov * Math.PI / 180) * 0.5))) * rect.height;
        const reach = Math.max(rPx * 1.3, 12) + 7;
        if (distPx <= reach) {
          const priority = p.part === 'ear' ? 0.82 : p.part === 'head' ? 1.0 : 0.94;
          const score = (distPx / reach) * priority + (b.pos.distanceTo(camera.position) - 11) * 0.002;
          if (score < bestScore) {
            bestScore = score;
            bestProxy = { b, local: new T.Vector3(p.x, p.y, p.z), part: p.part };
          }
        }
      }
    }
    if (bestProxy) {
      // Use exact raycast surface point only if it lands on the SAME bear near that part
      if (hits.length && hits[0].object === bestProxy.b.mesh) {
        const local = bestProxy.b.mesh.worldToLocal(hits[0].point.clone());
        if (local.distanceTo(bestProxy.local) < 0.18) bestProxy.local.copy(local);
      }
      return bestProxy;
    }
    if (hits.length) {
      const b = bears.find(item => item.mesh === hits[0].object);
      if (b) return { b, local: b.mesh.worldToLocal(hits[0].point.clone()), part: 'body' };
    }
    return null;
  }

  function onPointerDown(e) {
    if (grab.bear || (e.pointerType === 'mouse' && e.button !== 0)) return;
    const hit = pickBear(e.clientX, e.clientY);
    if (!hit) return;
    e.preventDefault();
    grab.id = e.pointerId;
    grab.bear = hit.b;
    grab.part = hit.part;
    grab.downX = e.clientX; grab.downY = e.clientY;
    grab.downTime = performance.now();
    const anchorW = hit.local.clone().applyQuaternion(hit.b.quat).add(hit.b.pos);
    // Vertical drag plane facing camera horizontally: dragging up lifts bear straight up (no backward Z drift)
    camera.getWorldDirection(tmpV);
    tmpV.y = 0;
    if (tmpV.lengthSq() < 1e-6) tmpV.set(0, 0, -1);
    tmpV.normalize();
    grab.plane.setFromNormalAndCoplanarPoint(tmpV, anchorW);
    grab.targetW.copy(anchorW);
    grab.history = [{ t: performance.now(), x: anchorW.x, y: anchorW.y, z: anchorW.z }];
    grab.bear.uniforms.uGrabPos.value.copy(hit.local);
    grab.bear.grabLocal.copy(hit.local);
    grab.bear.grabRad = hit.part === 'ear' ? 0.23 : 0.3;
    grab.bear.restTime = 0;
    grab.bear.asleep = false;
    stage.classList.add('is-grabbing');
    try { canvas.setPointerCapture(e.pointerId); } catch {}
    wake();
  }

  function onPointerMove(e) {
    if (!grab.bear || e.pointerId !== grab.id) return;
    e.preventDefault();
    updateRay(e.clientX, e.clientY);
    const p = raycaster.ray.intersectPlane(grab.plane, tmpV2);
    if (p) {
      const anchorW = tmpV.copy(grab.bear.grabLocal).applyQuaternion(grab.bear.quat).add(grab.bear.pos);
      grab.targetW.copy(p);
      // Keep target within sane reach so a stray jump never launches a bear to infinity
      if (grab.targetW.distanceTo(anchorW) > 6.5) {
        grab.targetW.sub(anchorW).setLength(6.5).add(anchorW);
      }
      grab.bear.grabTargetW.copy(grab.targetW);
      grab.history.push({ t: performance.now(), x: p.x, y: p.y, z: p.z });
      if (grab.history.length > 12) grab.history.shift();
      grab.bear.restTime = 0;
      dirty = true;
    }
  }

  function releaseGrab(e) {
    if (!grab.bear || (e && e.pointerId !== grab.id)) return;
    const b = grab.bear;
    const now = performance.now();
    const h = grab.history;
    let vx = 0, vy = 0, vz = 0;
    if (h.length >= 2) {
      const first = h[0], last = h[h.length - 1];
      const dt = Math.max(0.016, Math.min(0.2, (last.t - first.t) / 1000));
      vx = (last.x - first.x) / dt;
      vy = (last.y - first.y) / dt;
      vz = (last.z - first.z) / dt;
    }
    const quickTap = now - grab.downTime < 200 && Math.hypot((e?.clientX ?? grab.downX) - grab.downX, (e?.clientY ?? grab.downY) - grab.downY) < 8;
    if (quickTap) {
      // A quick tap pokes/squashes the candy
      b.scaleVY -= 3.8;
      b.wobbleEnergy = Math.min(2, b.wobbleEnergy + 0.8);
      b.vel.y += 1.4;
    } else {
      // Blend pointer fling velocity with current body velocity -> natural throw
      b.vel.x = b.vel.x * 0.35 + vx * 0.85;
      b.vel.y = b.vel.y * 0.35 + vy * 0.85;
      b.vel.z = b.vel.z * 0.35 + vz * 0.85;
      const rawSp = Math.hypot(b.vel.x, b.vel.y, b.vel.z);
      if (rawSp > MAX_THROW) b.vel.multiplyScalar(MAX_THROW / rawSp);
      const sp = Math.hypot(b.vel.x, b.vel.y, b.vel.z);
      b.wobbleEnergy = Math.min(2.2, b.wobbleEnergy + 0.35 + sp * 0.09);
      b.scaleVY += Math.min(4.5, sp * 0.32);
      b.angVel.x += THREE_CLAMP(-vz * 0.35, -5, 5);
      b.angVel.z += THREE_CLAMP(vx * 0.35, -5, 5);
    }
    // Spring local stretch target back to 0 -> elastic rebound
    b.grabTargetLocal.set(0, 0, 0);
    b.restTime = 0;
    b.moving = true;
    grab.bear = null;
    grab.id = null;
    grab.history = [];
    stage.classList.remove('is-grabbing');
    try { if (e && canvas.hasPointerCapture(e.pointerId)) canvas.releasePointerCapture(e.pointerId); } catch {}
    wake();
  }

  function THREE_CLAMP(v, a, b) { return v < a ? a : v > b ? b : v; }

  canvas.addEventListener('pointerdown', onPointerDown);
  canvas.addEventListener('pointermove', onPointerMove, { passive: false });
  canvas.addEventListener('pointerup', releaseGrab);
  canvas.addEventListener('pointercancel', releaseGrab);
  canvas.addEventListener('lostpointercapture', releaseGrab);
  window.addEventListener('blur', () => releaseGrab());

  slider?.addEventListener('input', () => {
    wobbleSetting = Number(slider.value) / 100;
    if (output) output.textContent = slider.value;
    // Immediate tactile preview of the chosen wobble level
    for (const b of bears) {
      if (!b.active) continue;
      b.wobbleEnergy = Math.min(2.2, Math.max(b.wobbleEnergy, 0.2 + wobbleSetting * 1.1));
      b.scaleVY += (Math.random() - 0.5) * (2 + wobbleSetting * 5);
      b.angVel.z += (Math.random() - 0.5) * wobbleSetting * 4;
      b.restTime = 0;
    }
    wake();
  });
  const [stretch,hits]=root.querySelectorAll('.stats b');
  const choices=root.querySelector('.flavors');
  let selected=0,count=0;
  ['Cherry','Orange','Lemon','Apple','Pineapple'].forEach((name,i)=>{
    const button=document.createElement('button');
    button.type='button';
    button.title=name;
    button.setAttribute('aria-label',name);
    button.style.setProperty('--tone',['#d3202f','#f0851b','#f4cf1e','#5cb83a','#efe6c4'][i]);
    button.setAttribute('aria-pressed',String(!i));
    button.onclick=()=>{
      selected=i;
      root.querySelector('#taste').textContent=name;
      for(const item of choices.children)item.setAttribute('aria-pressed',String(item===button));
    };
    choices.append(button);
  });
  pourBtn.onclick=()=>pour(5,Array(5).fill(FLAVORS[selected]));

  // Context-loss safety: show prompt instead of a dead canvas, recover cleanly
  canvas.addEventListener('webglcontextlost', e => {
    e.preventDefault();
    stage.dispatchEvent(new CustomEvent('gummycontextlost'));
  });

  // Precompute proxy local vectors for tight inner loops
  const pLocal = PROXIES.map(p => new T.Vector3(p.x, p.y, p.z));
  const rA = new T.Vector3(), rB = new T.Vector3(), nV = new T.Vector3(), relV = new T.Vector3();

  const _wq = new T.Quaternion();
  const _jnAcc = new Float32Array(8);
  const _c1 = { x: 0, y: 0, z: 0 }, _c2 = { x: 0, y: 0, z: 0 };
  const _p1 = { x: 0, y: 0, z: 0 }, _q1 = { x: 0, y: 0, z: 0 };
  const _p2 = { x: 0, y: 0, z: 0 }, _q2 = { x: 0, y: 0, z: 0 };

  function updateWorldPoints(b) {
    for (let i = 0; i < PROXY_COUNT; i++) {
      const p = PROXIES[i];
      rotInto(rA, b.quat, p.x, p.y, p.z);
      b.sw[i * 3] = b.pos.x + rA.x;
      b.sw[i * 3 + 1] = b.pos.y + rA.y;
      b.sw[i * 3 + 2] = b.pos.z + rA.z;
    }
    for (let i = 0; i < 8; i++) {
      const c = b.cw[i];
      rotInto(rB, b.quat, c.lx, c.ly, c.lz);
      c.x = b.pos.x + rB.x;
      c.y = b.pos.y + rB.y;
      c.z = b.pos.z + rB.z;
    }
  }

  // Apply impulse J at world offset (rx, ry, rz) from COM using consistent inertia
  const RIGID_INV_I = 1.35;
  function impulse(b, jx, jy, jz, rx, ry, rz) {
    b.vel.x += jx; b.vel.y += jy; b.vel.z += jz;
    b.angVel.x += (ry * jz - rz * jy) * RIGID_INV_I;
    b.angVel.y += (rz * jx - rx * jz) * RIGID_INV_I;
    b.angVel.z += (rx * jy - ry * jx) * RIGID_INV_I;
  }

  function addDent(b, localPos, localDir, amount, radius = 0.33) {
    if (b.restTime > 0.4 && grab.bear !== b) return;
    if (amount < 0.003) return;
    let slot = b.dentDelta[0].lengthSq() < b.dentDelta[1].lengthSq() ? 0 : 1;
    for (let s = 0; s < 2; s++) {
      if (b.dentPos[s].distanceToSquared(localPos) < 0.16 && (b.dentTouched[s] || b.dentDelta[s].lengthSq() > 0.001)) { slot = s; break; }
    }
    b.dentPos[slot].copy(localPos);
    const t = b.dentTarget[slot];
    const alreadyTouched = b.dentTouched[slot];
    tmpV.copy(localDir).multiplyScalar(-amount); // localDir points outward from surface -> push inward
    if (amount > 0.035) {
      // Brief collision impact: kick dent spring inward once per frame so squash is clearly visible & springs back
      if (!alreadyTouched) b.dentVel[slot].addScaledVector(tmpV, Math.min(2.2, amount * 22) / amount);
      t.copy(tmpV);
    } else if (!alreadyTouched || tmpV.lengthSq() > t.lengthSq()) {
      t.copy(tmpV);
    }
    b.dentTouched[slot] = true;
    b.uniforms[slot === 0 ? 'uDentA' : 'uDentB'].value.set(localPos.x, localPos.y, localPos.z, radius);
  }

  function substep(dt) {
    const invQ = tmpQ;
    for (const b of bears) {
      if (!b.active) continue;
      if (b.asleep) {
        if (grab.bear !== b) { b.touching = true; continue; }
        b.asleep = false;
      }
      b.vel.y -= GRAVITY * dt;
      b.vel.multiplyScalar(Math.exp(-0.15 * dt));
      b.angVel.multiplyScalar(Math.exp(-0.6 * dt));
      b.pos.addScaledVector(b.vel, dt);
      // World-frame angular velocity: q_new = normalize(q + 0.5 * (omega_world * q) * dt)
      _wq.set(b.angVel.x * 0.5 * dt, b.angVel.y * 0.5 * dt, b.angVel.z * 0.5 * dt, 0).multiply(b.quat);
      b.quat.set(b.quat.x + _wq.x, b.quat.y + _wq.y, b.quat.z + _wq.z, b.quat.w + _wq.w).normalize();

      // Grab spring: pull grabbed point toward finger target
      b.touching = false;
      if (grab.bear === b) {
        rotInto(rA, b.quat, b.grabLocal.x, b.grabLocal.y, b.grabLocal.z);
        const awx = b.pos.x + rA.x, awy = b.pos.y + rA.y, awz = b.pos.z + rA.z;
        const vpx = b.vel.x + (b.angVel.y * rA.z - b.angVel.z * rA.y);
        const vpy = b.vel.y + (b.angVel.z * rA.x - b.angVel.x * rA.z);
        const vpz = b.vel.z + (b.angVel.x * rA.y - b.angVel.y * rA.x);
        let fx = (b.grabTargetW.x - awx) * 235 - vpx * 26;
        let fy = (b.grabTargetW.y - awy) * 235 - vpy * 26;
        let fz = (b.grabTargetW.z - awz) * 235 - vpz * 26;
        const fLen = Math.hypot(fx, fy, fz);
        if (fLen > 260) { fx = fx / fLen * 260; fy = fy / fLen * 260; fz = fz / fLen * 260; }
        impulse(b, fx * dt, fy * dt, fz * dt, rA.x, rA.y, rA.z);
        b.angVel.multiplyScalar(Math.exp(-3.5 * dt));
        invQ.copy(b.quat).invert();
        b.grabTargetLocal.set(b.grabTargetW.x - awx, b.grabTargetW.y - awy, b.grabTargetW.z - awz).applyQuaternion(invQ).multiplyScalar(0.85);
        if (b.grabTargetLocal.length() > 0.78) b.grabTargetLocal.setLength(0.78);
        b.moving = true;
        b.restTime = 0;
      }

      // Soft arena containment so bears stay on the white table within camera view
      if (b.pos.x < -arenaX) { b.pos.x = -arenaX; b.vel.x = Math.abs(b.vel.x) * 0.3; }
      if (b.pos.x > arenaX) { b.pos.x = arenaX; b.vel.x = -Math.abs(b.vel.x) * 0.3; }
      if (b.pos.z < -arenaZ) { b.pos.z = -arenaZ; b.vel.z = Math.abs(b.vel.z) * 0.3; }
      if (b.pos.z > arenaZ) { b.pos.z = arenaZ; b.vel.z = -Math.abs(b.vel.z) * 0.3; }

      // OBB floor contact: consistent inertia, 3 sequential passes + Coulomb friction
      updateWorldPoints(b);
      let maxPen = 0;
      for (let i = 0; i < 8; i++) {
        const pen = -b.cw[i].y;
        if (pen > maxPen) maxPen = pen;
      }
      if (maxPen > 0) {
        b.pos.y += Math.max(0, maxPen - 0.0005);
        b.touching = true;
        invQ.copy(b.quat).invert();
        for (let pass = 0; pass < 3; pass++) {
          for (let i = 0; i < 8; i++) {
            const c = b.cw[i];
            rotInto(rB, b.quat, c.lx, c.ly, c.lz);
            const rx = rB.x, ry = rB.y, rz = rB.z;
            if (b.pos.y + ry > 0.014) continue;
            const vpy = b.vel.y + (b.angVel.z * rx - b.angVel.x * rz);
            if (vpy < 0) {
              const k = 1 + RIGID_INV_I * (rx * rx + rz * rz);
              const e = pass === 0 && vpy < -2.0 ? 0.12 : 0;
              const jn = -(1 + e) * vpy / k;
              impulse(b, 0, jn, 0, rx, ry, rz);
              if (pass === 0 && -vpy > 1.8) {
                if(performance.now()-(b.lastHit||0)>160){b.lastHit=performance.now();hits.textContent=++count;}
                b.scaleVY -= Math.min(9, -vpy * 1.5);
                b.wobbleEnergy = Math.min(2.2, b.wobbleEnergy + Math.min(1.4, -vpy * 0.1));
              }
              const vx2 = b.vel.x + (b.angVel.y * rz - b.angVel.z * ry);
              const vz2 = b.vel.z + (b.angVel.x * ry - b.angVel.y * rx);
              const vt = Math.hypot(vx2, vz2);
              if (vt > 1e-5) {
                const jt = Math.min(vt / (1 + RIGID_INV_I * (rx * rx + rz * rz)), 0.55 * jn);
                impulse(b, -vx2 / vt * jt, 0, -vz2 / vt * jt, rx, ry, rz);
              }
            }
          }
        }
        if (maxPen > 0.03) {
          nV.set(0, 1, 0).applyQuaternion(invQ);
          rA.set(0, 0.2, -HALF_BOX.z * 0.85);
          addDent(b, rA, nV, Math.min(0.08, maxPen * 0.25), 0.34);
        }
      }
    }

    // Bear-bear capsule-capsule collisions (2 solver iterations, 1 closest-point contact per pair)
    for (let it = 0; it < 2; it++) {
      for (let i = 0; i < bears.length; i++) {
        const A = bears[i];
        if (!A.active) continue;
        for (let j = i + 1; j < bears.length; j++) {
          const B = bears[j];
          if (!B.active) continue;
          if (A.asleep && B.asleep) continue;
          const dx0 = B.pos.x - A.pos.x, dy0 = B.pos.y - A.pos.y, dz0 = B.pos.z - A.pos.z;
          if (dx0 * dx0 + dy0 * dy0 + dz0 * dz0 > 3.6) continue;

          rotInto(_p1, A.quat, 0, -SEG_HALF, 0); _p1.x += A.pos.x; _p1.y += A.pos.y; _p1.z += A.pos.z;
          rotInto(_q1, A.quat, 0, SEG_HALF, 0); _q1.x += A.pos.x; _q1.y += A.pos.y; _q1.z += A.pos.z;
          rotInto(_p2, B.quat, 0, -SEG_HALF, 0); _p2.x += B.pos.x; _p2.y += B.pos.y; _p2.z += B.pos.z;
          rotInto(_q2, B.quat, 0, SEG_HALF, 0); _q2.x += B.pos.x; _q2.y += B.pos.y; _q2.z += B.pos.z;

          const d1x = _q1.x - _p1.x, d1y = _q1.y - _p1.y, d1z = _q1.z - _p1.z;
          const d2x = _q2.x - _p2.x, d2y = _q2.y - _p2.y, d2z = _q2.z - _p2.z;
          const rx = _p1.x - _p2.x, ry = _p1.y - _p2.y, rz = _p1.z - _p2.z;
          const a = d1x * d1x + d1y * d1y + d1z * d1z;
          const e = d2x * d2x + d2y * d2y + d2z * d2z;
          const f = d2x * rx + d2y * ry + d2z * rz;
          const c = d1x * rx + d1y * ry + d1z * rz;
          const bDot = d1x * d2x + d1y * d2y + d1z * d2z;
          const denom = a * e - bDot * bDot;
          let s = denom > 1e-6 ? Math.min(1, Math.max(0, (bDot * f - c * e) / denom)) : 0;
          let t = (bDot * s + f) / e;
          if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); }
          else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (bDot - c) / a)); }

          _c1.x = _p1.x + d1x * s; _c1.y = _p1.y + d1y * s; _c1.z = _p1.z + d1z * s;
          _c2.x = _p2.x + d2x * t; _c2.y = _p2.y + d2y * t; _c2.z = _p2.z + d2z * t;
          const sx = _c2.x - _c1.x, sy = _c2.y - _c1.y, sz = _c2.z - _c1.z;
          const dist = Math.hypot(sx, sy, sz);
          const rSum = CAPSULE_R * 2;
          if (dist >= rSum || dist < 1e-6) continue;

          const nx = sx / dist, ny = sy / dist, nz = sz / dist;
          const pen = rSum - dist;
          A.touching = true; B.touching = true;
          const cwx = (_c1.x + _c2.x) * 0.5, cwy = (_c1.y + _c2.y) * 0.5, cwz = (_c1.z + _c2.z) * 0.5;

          // Relative normal velocity before projection (used for waking sleeping partners on real impact)
          const rAx0 = cwx - A.pos.x, rAy0 = cwy - A.pos.y, rAz0 = cwz - A.pos.z;
          const rBx0 = cwx - B.pos.x, rBy0 = cwy - B.pos.y, rBz0 = cwz - B.pos.z;
          const rvx0 = (B.vel.x + (B.angVel.y * rBz0 - B.angVel.z * rBy0)) - (A.vel.x + (A.angVel.y * rAz0 - A.angVel.z * rAy0));
          const rvy0 = (B.vel.y + (B.angVel.z * rBx0 - B.angVel.x * rBz0)) - (A.vel.y + (A.angVel.z * rAx0 - A.angVel.x * rAz0));
          const rvz0 = (B.vel.z + (B.angVel.x * rBy0 - B.angVel.y * rBx0)) - (A.vel.z + (A.angVel.x * rAz0 - A.angVel.y * rAx0));
          const rvn0 = rvx0 * nx + rvy0 * ny + rvz0 * nz;
          if ((A.asleep || B.asleep) && Math.abs(rvn0) > 1.2) {
            A.asleep = false; B.asleep = false; A.restTime = 0; B.restTime = 0;
          }

          const aHeld = grab.bear === A ? 0.3 : 1, bHeld = grab.bear === B ? 0.3 : 1;
          const wSum = aHeld + bHeld;
          const corr = pen * 0.12;
          if (!A.asleep) { A.pos.x -= nx * corr * (aHeld / wSum) * 2; A.pos.y -= ny * corr * (aHeld / wSum) * 2; A.pos.z -= nz * corr * (aHeld / wSum) * 2; }
          if (!B.asleep) { B.pos.x += nx * corr * (bHeld / wSum) * 2; B.pos.y += ny * corr * (bHeld / wSum) * 2; B.pos.z += nz * corr * (bHeld / wSum) * 2; }

          if (it === 1) {
            if (!A.asleep && ny > 0.4) A.loadAccum += ny * 0.32;
            else if (!B.asleep && ny < -0.4) B.loadAccum += -ny * 0.32;
          }

          const rAx = cwx - A.pos.x, rAy = cwy - A.pos.y, rAz = cwz - A.pos.z;
          const rBx = cwx - B.pos.x, rBy = cwy - B.pos.y, rBz = cwz - B.pos.z;
          const vAx = A.vel.x + (A.angVel.y * rAz - A.angVel.z * rAy);
          const vAy = A.vel.y + (A.angVel.z * rAx - A.angVel.x * rAz);
          const vAz = A.vel.z + (A.angVel.x * rAy - A.angVel.y * rAx);
          const vBx = B.vel.x + (B.angVel.y * rBz - B.angVel.z * rBy);
          const vBy = B.vel.y + (B.angVel.z * rBx - B.angVel.x * rBz);
          const vBz = B.vel.z + (B.angVel.x * rBy - B.angVel.y * rBx);
          const rvx = vBx - vAx, rvy = vBy - vAy, rvz = vBz - vAz;
          const rvn = rvx * nx + rvy * ny + rvz * nz;
          const nCAx = rAy * nz - rAz * ny, nCAy = rAz * nx - rAx * nz, nCAz = rAx * ny - rAy * nx;
          const nCBx = rBy * nz - rBz * ny, nCBy = rBz * nx - rBx * nz, nCBz = rBx * ny - rBy * nx;
          const mA = A.asleep ? 0 : 1, mB = B.asleep ? 0 : 1;
          const kEff = mA + mB + RIGID_INV_I * ((mA ? nCAx * nCAx + nCAy * nCAy + nCAz * nCAz : 0) + (mB ? nCBx * nCBx + nCBy * nCBy + nCBz * nCBz : 0));

          let jn = 0;
          if (rvn < 0 && kEff > 1e-6) {
            const e2 = it === 0 && rvn < -2 ? 0.1 : 0;
            jn = -(1 + e2) * rvn / kEff;
            if (mA) {
              A.vel.x -= nx * jn; A.vel.y -= ny * jn; A.vel.z -= nz * jn;
              A.angVel.x -= nCAx * jn * RIGID_INV_I; A.angVel.y -= nCAy * jn * RIGID_INV_I; A.angVel.z -= nCAz * jn * RIGID_INV_I;
            }
            if (mB) {
              B.vel.x += nx * jn; B.vel.y += ny * jn; B.vel.z += nz * jn;
              B.angVel.x += nCBx * jn * RIGID_INV_I; B.angVel.y += nCBy * jn * RIGID_INV_I; B.angVel.z += nCBz * jn * RIGID_INV_I;
            }
            if (it === 0 && rvn < -1.4) {
              if (mA) { A.wobbleEnergy = Math.min(2.2, A.wobbleEnergy + Math.min(1.3, -rvn * 0.14)); A.scaleVY -= Math.min(5, -rvn * 0.8); }
              if (mB) { B.wobbleEnergy = Math.min(2.2, B.wobbleEnergy + Math.min(1.3, -rvn * 0.14)); B.scaleVY -= Math.min(5, -rvn * 0.8); }
            }
          }

          if (it === 1) {
            // Tangential friction (gummy stickiness)
            const uAx = A.vel.x + (A.angVel.y * rAz - A.angVel.z * rAy);
            const uAy = A.vel.y + (A.angVel.z * rAx - A.angVel.x * rAz);
            const uAz = A.vel.z + (A.angVel.x * rAy - A.angVel.y * rAx);
            const uBx = B.vel.x + (B.angVel.y * rBz - B.angVel.z * rBy);
            const uBy = B.vel.y + (B.angVel.z * rBx - B.angVel.x * rBz);
            const uBz = B.vel.z + (B.angVel.x * rBy - B.angVel.y * rBx);
            const dvx = uBx - uAx, dvy = uBy - uAy, dvz = uBz - uAz;
            const dvN = dvx * nx + dvy * ny + dvz * nz;
            const tvx = dvx - dvN * nx, tvy = dvy - dvN * ny, tvz = dvz - dvN * nz;
            const tvLen = Math.hypot(tvx, tvy, tvz);
            if (tvLen > 1e-4 && kEff > 1e-6) {
              const tx = tvx / tvLen, ty = tvy / tvLen, tz = tvz / tvLen;
              const tCAx = rAy * tz - rAz * ty, tCAy = rAz * tx - rAx * tz, tCAz = rAx * ty - rAy * tx;
              const tCBx = rBy * tz - rBz * ty, tCBy = rBz * tx - rBx * tz, tCBz = rBx * ty - rBy * tx;
              const kT = mA + mB + RIGID_INV_I * ((mA ? tCAx * tCAx + tCAy * tCAy + tCAz * tCAz : 0) + (mB ? tCBx * tCBx + tCBy * tCBy + tCBz * tCBz : 0));
              const jt = Math.min(tvLen / kT, 0.5 * 0.5 * GRAVITY * dt * 8);
              if (mA) {
                A.vel.x += tx * jt; A.vel.y += ty * jt; A.vel.z += tz * jt;
                A.angVel.x += tCAx * jt * RIGID_INV_I; A.angVel.y += tCAy * jt * RIGID_INV_I; A.angVel.z += tCAz * jt * RIGID_INV_I;
              }
              if (mB) {
                B.vel.x -= tx * jt; B.vel.y -= ty * jt; B.vel.z -= tz * jt;
                B.angVel.x -= tCBx * jt * RIGID_INV_I; B.angVel.y -= tCBy * jt * RIGID_INV_I; B.angVel.z -= tCBz * jt * RIGID_INV_I;
              }
            }

            // Collision squash dents at contact zone (visual uniform only)
            const press = pen * 6 + Math.max(0, -rvn) * 0.3;
            if (press > 0.05) {
              if (mA) {
                invQ.copy(A.quat).invert();
                nV.set(nx, ny, nz).applyQuaternion(invQ);
                rA.set(cwx - A.pos.x, cwy - A.pos.y, cwz - A.pos.z).applyQuaternion(invQ);
                addDent(A, rA, nV, Math.min(0.16, press * 0.08), 0.34);
              }
              if (mB) {
                invQ.copy(B.quat).invert();
                nV.set(-nx, -ny, -nz).applyQuaternion(invQ);
                rB.set(cwx - B.pos.x, cwy - B.pos.y, cwz - B.pos.z).applyQuaternion(invQ);
                addDent(B, rB, nV, Math.min(0.16, press * 0.08), 0.34);
              }
            }
            if (pen > 0.08 || Math.abs(rvn) > 0.8) { A.restTime = 0; B.restTime = 0; }
          }
        }
      }
    }

    for (const b of bears) if (b.active) updateWorldPoints(b);
  }

  function stepFrame(dt) {
    const steps = Math.max(2, Math.min(6, Math.ceil(dt * 180)));
    const h = dt / steps;

    for (const b of bears) {
      b.dentTouched[0] = false;
      b.dentTouched[1] = false;
      b.dentTarget[0].set(0, 0, 0);
      b.dentTarget[1].set(0, 0, 0);
    }

    for (const b of bears) b.loadAccum = 0;
    for (let s = 0; s < steps; s++) substep(h);

    // Update springs for squash & local deformation (spring params driven by 晃动程度)
    const w = wobbleSetting;
    const kScale = 290 - w * 130, cScale = 17 - w * 11.5;
    const kGrab = grab.bear ? 320 : 175 - w * 55;
    const cGrab = grab.bear ? 26 : 11.5 - w * 6.5;
    const kDent = 210 - w * 85, cDent = 14 - w * 8.5;

    let anyMoving = grab.bear !== null;
    for (const b of bears) {
      if (!b.active || b.asleep) continue;

      if (!(b.restTime > 0.4 && grab.bear !== b)) b.topLoad = b.loadAccum / steps;
      // Global vertical squash/stretch spring with volume preservation and load target
      const targetScaleY = 1 - Math.min(0.26, b.topLoad * 0.65);
      b.scaleVY += ((targetScaleY - b.scaleY) * kScale - b.scaleVY * cScale) * dt;
      b.scaleY += b.scaleVY * dt;
      b.scaleY = Math.max(0.46, Math.min(1.85, b.scaleY));
      if (Math.abs(b.scaleY - targetScaleY) < 0.0012 && Math.abs(b.scaleVY) < 0.01) { b.scaleY = targetScaleY; b.scaleVY = 0; }
      if (b.touching && grab.bear !== b) b.angVel.multiplyScalar(Math.exp(-2.5 * dt));
      if (b.scaleY < 0.4 && b.scaleVY < 0) b.scaleVY *= -0.3;
      const sXZ = 1 / Math.sqrt(b.scaleY);
      b.uniforms.uScale.value.set(sXZ, b.scaleY, sXZ);

      // Finger pull spring
      b.grabDeltaVel.addScaledVector(tmpV.copy(b.grabTargetLocal).sub(b.grabDelta), kGrab * dt);
      b.grabDeltaVel.multiplyScalar(Math.exp(-cGrab * dt));
      b.grabDelta.addScaledVector(b.grabDeltaVel, dt);
      if (grab.bear !== b && b.grabDelta.lengthSq() < 1e-6 && b.grabDeltaVel.lengthSq() < 1e-4) {
        b.grabDelta.set(0, 0, 0); b.grabDeltaVel.set(0, 0, 0);
      }
      b.uniforms.uGrabDelta.value.copy(b.grabDelta);

      // Collision dent springs (spring back with overshoot once pressure stops)
      for (let s = 0; s < 2; s++) {
        const del = b.dentDelta[s], vel = b.dentVel[s], tar = b.dentTarget[s];
        vel.addScaledVector(tmpV.copy(tar).sub(del), kDent * dt);
        vel.multiplyScalar(Math.exp(-cDent * dt));
        del.addScaledVector(vel, dt);
        if (!b.dentTouched[s] && del.lengthSq() < 2e-6 && vel.lengthSq() < 4e-4) {
          del.set(0, 0, 0); vel.set(0, 0, 0);
        }
        b.uniforms[s === 0 ? 'uDentADelta' : 'uDentBDelta'].value.copy(del);
      }

      // Wobble sway amplitude: driven by impacts and scaled by 晃动程度
      b.wobbleEnergy *= Math.exp(-dt * (7.5 - w * 4.8));
      if (b.wobbleEnergy < 0.002) b.wobbleEnergy = 0;
      b.phase += dt * (11 + w * 5);
      b.uniforms.uPhase.value = b.phase;
      b.uniforms.uWobbleAmp.value = b.wobbleEnergy * (0.12 + 1.45 * w);

      // Sleep damping: settled bears come to exact rest (no micro-shimmer)
      const speed = b.vel.length(), spin = b.angVel.length();
      const dEnt = Math.hypot(b.dentTarget[0].x - b.dentDelta[0].x, b.dentTarget[0].y - b.dentDelta[0].y, b.dentTarget[0].z - b.dentDelta[0].z) +
        Math.hypot(b.dentTarget[1].x - b.dentDelta[1].x, b.dentTarget[1].y - b.dentDelta[1].y, b.dentTarget[1].z - b.dentDelta[1].z);
      const gErr = grab.bear === b ? b.grabDelta.length() : b.grabDelta.length();
      const deformEnergy = Math.abs(b.scaleY - targetScaleY) + Math.abs(b.scaleVY) * 0.25 + gErr + dEnt + b.wobbleEnergy;
      if (b.touching && speed < 0.14 && spin < 0.35) {
        b.restTime += dt;
        if (b.restTime > 0.4) { b.vel.multiplyScalar(Math.exp(-8 * dt)); b.angVel.multiplyScalar(Math.exp(-8 * dt)); }
        if (b.restTime > 1.1 && deformEnergy < 0.02 && grab.bear !== b) {
          b.vel.set(0, 0, 0); b.angVel.set(0, 0, 0);
          b.scaleY = targetScaleY; b.scaleVY = 0;
          b.grabDelta.set(0, 0, 0); b.grabDeltaVel.set(0, 0, 0);
          b.wobbleEnergy = 0; b.uniforms.uWobbleAmp.value = 0;
          b.asleep = true;
          anyMoving = true; // render final snapped pose once
          const sxz2 = 1 / Math.sqrt(b.scaleY);
          b.uniforms.uScale.value.set(sxz2, b.scaleY, sxz2);
          for (let si = 0; si < 2; si++) {
            b.dentDelta[si].copy(b.dentTarget[si]); b.dentVel[si].set(0, 0, 0);
            b.uniforms[si === 0 ? 'uDentADelta' : 'uDentBDelta'].value.copy(b.dentDelta[si]);
          }
        }
      } else {
        b.restTime = 0;
      }
      const activeNow = !(b.touching && b.restTime > 0.4 && speed < 0.14 && spin < 0.35) || deformEnergy > 0.02 || grab.bear === b;
      if (activeNow) anyMoving = true;

      // Pressing a grabbed bear down against the table flattens it (springs back on release)
      if (grab.bear === b) {
        const anchorY = b.pos.y + tmpV.copy(b.grabLocal).applyQuaternion(b.quat).y;
        let lowest = Infinity;
        for (let s = 0; s < PROXY_COUNT; s++) lowest = Math.min(lowest, b.sw[s * 3 + 1] - PROXIES[s].r);
        const pressDepth = anchorY - b.grabTargetW.y;
        if (pressDepth > 0.12 && lowest < 0.35) {
          b.scaleVY -= Math.min(10, pressDepth * 9) * dt * 9;
          b.wobbleEnergy = Math.min(2, b.wobbleEnergy + pressDepth * dt * 2);
          tmpV.set(0, -1, 0).applyQuaternion(tmpQ.copy(b.quat).invert());
          rA.set(0, 0.45, 0);
          addDent(b, rA, tmpV, Math.min(0.16, pressDepth * 0.12), 0.4);
        }
      }

      // Sync scene transforms and colored tabletop caustic glow
      if (b.mesh.position.distanceToSquared(b.pos) > 1e-8 || Math.abs(b.quat.dot(b.mesh.quaternion)) < 1 - 1e-8) anyMoving = true;
      b.mesh.position.copy(b.pos);
      b.mesh.quaternion.copy(b.quat);
      let minY = Infinity, cx = 0, cz = 0;
      for (let s = 0; s < PROXY_COUNT; s++) {
        const y = b.sw[s * 3 + 1] - PROXIES[s].r;
        if (y < minY) minY = y;
      }
      const lift = Math.max(0, minY);
      const glowAlpha = 0.2 * Math.max(0, 1 - lift / 2.2);
      b.decal.visible = glowAlpha > 0.006;
      if (b.decal.visible) {
        b.decal.position.x = b.pos.x;
        b.decal.position.z = b.pos.z;
        const sc = 1 + lift * 0.28 + Math.max(0, 1 - b.scaleY) * 0.4;
        b.decal.scale.set(sc, 1, sc);
        b.decal.material.opacity = glowAlpha;
      }
    }
    if (anyMoving) dirty = true;
    return anyMoving;
  }

  pour(5,FLAVORS);
  bears.slice(0,5).forEach((b,i)=>{
    b.pos.set((i-2)*.99,.76,i%2?.32:-.27);
    b.vel.set(0,0,0);b.angVel.set(0,0,0);b.quat.identity();
  });
  renderer.render(scene, camera);
  dirty = false;

  const reduceMotion=matchMedia('(prefers-reduced-motion: reduce)');
  let nextHop=0, idleTime=0;
  function tick(now) {
    rafId = 0;
    if (!inView || document.hidden || debugPaused) { lastTime = 0; if (!debugPaused) return; }
    if (debugPaused) { rafId = requestAnimationFrame(tick); return; }
    const dt = lastTime ? Math.min(0.033, Math.max(0.001, (now - lastTime) / 1000)) : 1 / 60;
    lastTime = now;
    if(!reduceMotion.matches && !grab.bear && (idleTime+=dt)>1.55){
      idleTime=0;
      const grounded=bears.filter(b=>b.active && b.pos.y<.8 && Math.abs(b.vel.y)<.15);
      if(grounded.length){
        const bear=grounded[nextHop++%grounded.length];
        bear.restTime=0;bear.asleep=false;bear.vel.y=3.5;bear.scaleVY=-2;
      }
    }
    const moving = stepFrame(dt);
    const amount=Math.round(100+Math.max(...bears.map(b=>b.active?b.grabDelta.length():0))*70)+'%';
    if(stretch.textContent!==amount)stretch.textContent=amount;
    if (dirty || moving) {
      renderer.render(scene, camera);
      dirty = false;
    }
    rafId = requestAnimationFrame(tick);
  }
  function startLoop() {
    if (!rafId && inView && !document.hidden) {
      lastTime = 0;
      rafId = requestAnimationFrame(tick);
    }
  }

  const io = new IntersectionObserver(entries => {
    const entry = entries[entries.length - 1]; // latest state wins on fast scroll batches
    inView = entry.isIntersecting;
    if (inView) startLoop();
  }, { rootMargin: '250px' });
  io.observe(stage);
  document.addEventListener('visibilitychange', () => { if (!document.hidden) startLoop(); });
  startLoop();

  // Optional test instrumentation, only when explicitly requested via ?gummyDebug=1
  if (new URLSearchParams(location.search).has('gummyDebug')) {
    const api = {
      flavors: FLAVORS.map(f => f.id),
      getState: () => ({
        active: bears.filter(b => b.active).length,
        grabPart: grab.bear ? grab.part : null,
        grabId: grab.bear ? grab.bear.id : -1,
        grabLocal: grab.bear ? grab.bear.grabLocal.toArray() : null,
        grabDeltaLen: grab.bear ? grab.bear.grabDelta.length() : 0,
        wobbleSetting,
        canvasW: canvas.width,
        canvasH: canvas.height,
        drawing: renderer.info.render.calls,
        bears: bears.filter(b => b.active).map(b => ({
          id: b.id, flavor: b.flavor.id, pos: b.pos.toArray(), vel: b.vel.toArray(),
          quat: b.quat.toArray(), angVel: b.angVel.toArray(), restTime: b.restTime, topLoad: b.topLoad, touching: b.touching, asleep: b.asleep,
          upY: Math.abs(2 * (b.quat.x * b.quat.z + b.quat.w * b.quat.y)),
          scale: [b.uniforms.uScale.value.x, b.uniforms.uScale.value.y, b.uniforms.uScale.value.z],
          dent: Math.max(b.dentDelta[0].length(), b.dentDelta[1].length()),
          grabDelta: b.grabDelta.length(),
          wobbleAmp: b.uniforms.uWobbleAmp.value
        }))
      }),
      projectPoint: (bearId, lx, ly, lz) => {
        const b = bears[bearId];
        tmpV.set(lx, ly, lz).applyQuaternion(b.quat).add(b.pos);
        return worldToScreen(tmpV);
      },
      earScreen: (bearId, side = 1) => api.projectPoint(bearId, side * 0.225, 0.59, 0),
      setPaused: v => { debugPaused = !!v; },
      soloBears: ids => {
        for (const b of bears) {
          const keep = ids.includes(b.id);
          b.active = keep;
          b.mesh.visible = keep;
          b.decal.visible = keep;
        }
        wake();
      },
      placeBear: (id, x, y, z, rx = -Math.PI / 2, ry = 0, rz = 0, order = 'XYZ') => {
        const b = bears[id];
        if (!b) return;
        b.pos.set(x, y, z);
        b.vel.set(0, 0, 0);
        b.angVel.set(0, 0, 0);
        b.quat.setFromEuler(new T.Euler(rx, ry, rz, order));
        b.scaleY = 1; b.scaleVY = 0;
        b.wobbleEnergy = 0;
        b.asleep = false; b.restTime = 0;
        updateWorldPoints(b);
        b.mesh.position.copy(b.pos);
        b.mesh.quaternion.copy(b.quat);
        b.restTime = 0;
        wake();
      },
      stepSim: seconds => {
        const n = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < n; i++) stepFrame(1 / 60);
        renderer.render(scene, camera);
        dirty = false;
      },
      renderNow: () => { renderer.render(scene, camera); dirty = false; },
      worldScreen: (x, y, z) => worldToScreen(tmpV.set(x, y, z)),
      localScreen: (bearId, name) => {
        const p = PROXIES.find(x => x.name === name) || PROXIES[2];
        return api.projectPoint(bearId, p.x, p.y, p.z);
      }
    };
    Object.defineProperty(stage, '__gummy', { value: api, enumerable: false, configurable: true });
  }

  return { stage, renderer };
}
