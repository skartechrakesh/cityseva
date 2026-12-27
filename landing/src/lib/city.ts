import * as THREE from "three";
import { EffectComposer } from "three/examples/jsm/postprocessing/EffectComposer.js";
import { OutputPass } from "three/examples/jsm/postprocessing/OutputPass.js";
import { RenderPass } from "three/examples/jsm/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/examples/jsm/postprocessing/UnrealBloomPass.js";

/** Procedural night city. Roads run every PITCH units; the five report sites sit on or beside them. */
const PITCH = 16;
const HALF = 6; // roads from -HALF..HALF
const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = (v: number) => { const t = clamp(v); return t * t * t * (t * (t * 6 - 15) + 10); };
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

function rng(seed: number) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const SITES = [V(0.6, 0, 6), V(25, 0, -2.75), V(18.7, 0, -26), V(-5, 0, -32), V(-18.5, 0, -14)];
const SHOTS: { at: THREE.Vector3; look: THREE.Vector3 }[] = [
  { at: V(34, 25, 58), look: V(0, 3, -18) },
  { at: V(1.9, 3.7, 12.6), look: V(0.4, 0.5, 5.6) },
  { at: V(18.6, 2.7, 1.1), look: V(25, 1.2, -2.6) },
  { at: V(14.9, 2.4, -14.5), look: V(18, 3.3, -26) },
  { at: V(3.6, 4.6, -30.8), look: V(-4.6, 0.3, -32) },
  { at: V(-14.9, 2.9, -6.4), look: V(-18, 1.2, -13.6) },
  { at: V(-30, 34, 56), look: V(0, 0, -20) },
];
export const SHOT_COUNT = SHOTS.length;

type Sky = { top: string; low: string; ground: string; sun: number; hemi: number; night: number };
const SKIES: Sky[] = [
  { top: "#25344f", low: "#a86c62", ground: "#141d2b", sun: 0.35, hemi: 0.7, night: 1 },
  { top: "#0d1729", low: "#2a3a56", ground: "#0f1724", sun: 0.18, hemi: 0.55, night: 1 },
  { top: "#1a2a48", low: "#7c5a74", ground: "#141d2d", sun: 0.35, hemi: 0.7, night: 0.95 },
  { top: "#79acd4", low: "#ffd8b4", ground: "#7f8b8d", sun: 2.5, hemi: 1.5, night: 0.12 },
];

export type CityHandle = { set(p: number): void; resize(): void; run(on: boolean): void; near(on: boolean): void; dispose(): void };

export async function createCity(canvas: HTMLCanvasElement, opts: { still: boolean }): Promise<CityHandle> {
  const small = window.innerWidth < 800;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: small, stencil: false, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.shadowMap.enabled = !small;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene();
  const fog = new THREE.Fog("#a86c62", 45, 150);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 400);
  const rand = rng(7);
  const m4 = new THREE.Matrix4();
  const q = new THREE.Quaternion();
  const std = (color: string, extra: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.85, ...extra });
  const glow = (color: string, k = 1) => new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(k) });

  // sky
  const skyU = { top: { value: new THREE.Color() }, low: { value: new THREE.Color() } };
  const sky = new THREE.Mesh(
    new THREE.SphereGeometry(220, 32, 16),
    new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false, fog: false, uniforms: skyU,
      vertexShader: "varying vec3 vP; void main(){ vP=normalize(position); gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }",
      fragmentShader: "varying vec3 vP; uniform vec3 top; uniform vec3 low; void main(){ float h=smoothstep(-.02,.42,vP.y); gl_FragColor=vec4(mix(low,top,pow(h,.7)),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n}",
    }),
  );
  scene.add(sky);

  // light
  const hemi = new THREE.HemisphereLight("#a9c4ea", "#4a4038", 0.7);
  const sun = new THREE.DirectionalLight("#ffd9b0", 0.4);
  sun.position.set(60, 46, 30);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  Object.assign(sun.shadow.camera, { left: -80, right: 80, top: 80, bottom: -80, far: 220 });
  sun.shadow.bias = -0.0006;
  sun.shadow.normalBias = 0.05;
  scene.add(hemi, sun);
  const key = new THREE.SpotLight("#ffd6a0", 0, 26, 0.75, 0.8, 1.4);
  scene.add(key, key.target);

  // ground, roads, blocks
  const groundMat = std("#232e3b");
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(500, 500), groundMat);
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.06;
  ground.receiveShadow = true;
  scene.add(ground);
  const span = HALF * 2 * PITCH + PITCH;
  const roadMat = std("#39424e", { roughness: 0.7 });
  const dashes: THREE.Matrix4[] = [];
  for (let i = -HALF; i <= HALF; i++) {
    const a = new THREE.Mesh(new THREE.PlaneGeometry(4.6, span), roadMat);
    a.rotation.x = -Math.PI / 2; a.position.set(i * PITCH, 0, 0); a.receiveShadow = true;
    const b = new THREE.Mesh(new THREE.PlaneGeometry(span, 4.6), roadMat);
    b.rotation.x = -Math.PI / 2; b.position.set(0, 0.004, i * PITCH); b.receiveShadow = true;
    scene.add(a, b);
    for (let d = -span / 2; d < span / 2; d += 2) {
      const r = ((d % PITCH) + PITCH) % PITCH;
      if (r < 3.2 || r > PITCH - 3.2) continue;
      dashes.push(new THREE.Matrix4().makeTranslation(i * PITCH, 0.015, d));
      dashes.push(new THREE.Matrix4().makeRotationY(Math.PI / 2).setPosition(d, 0.018, i * PITCH));
    }
  }
  const instanced = (geo: THREE.BufferGeometry, mat: THREE.Material, list: THREE.Matrix4[]) => {
    const mesh = new THREE.InstancedMesh(geo, mat, Math.max(1, list.length));
    list.forEach((m, i) => mesh.setMatrixAt(i, m));
    mesh.count = list.length;
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  };
  instanced(new THREE.BoxGeometry(0.1, 0.01, 0.9), std("#cfd6dc"), dashes);

  const curbs: THREE.Matrix4[] = [], boxes: THREE.Matrix4[] = [], roofs: THREE.Matrix4[] = [], trunks: THREE.Matrix4[] = [], crowns: THREE.Matrix4[] = [];
  const tints: THREE.Color[] = [];
  const palette = ["#6d7f96", "#8b8f9c", "#a08f86", "#5c7186", "#7f8a86", "#b09c88"];
  const tree = (x: number, z: number, s: number) => {
    trunks.push(new THREE.Matrix4().compose(V(x, 0.55 * s, z), q.identity().clone(), V(s, s, s)));
    crowns.push(new THREE.Matrix4().compose(V(x, 1.6 * s, z), new THREE.Quaternion().setFromAxisAngle(V(0, 1, 0), rand() * 6), V(s, s * 1.15, s)));
  };
  for (let i = -HALF; i < HALF; i++) for (let j = -HALF; j < HALF; j++) {
    const cx = i * PITCH + 8, cz = j * PITCH + 8;
    curbs.push(new THREE.Matrix4().makeTranslation(cx, 0.03, cz));
    const park = (i === -1 && j === -1) || (i === 1 && j === -3) || (i === -3 && j === 0);
    if (park) { for (let k = 0; k < 15; k++) tree(cx + (rand() - 0.5) * 8.4, cz + (rand() - 0.5) * 8.4, 0.8 + rand() * 0.7); continue; }
    const downtown = Math.exp(-((cx - 6) ** 2 + (cz + 66) ** 2) / 900);
    const cells = downtown > 0.45 ? 2 : 3, step = 8.6 / cells;
    for (let a = 0; a < cells; a++) for (let b = 0; b < cells; b++) {
      if (rand() < 0.1) { tree(cx - 4.3 + (a + 0.5) * step, cz - 4.3 + (b + 0.5) * step, 1); continue; }
      const w = step * (0.72 + rand() * 0.2), d = step * (0.72 + rand() * 0.2);
      const h = 1.8 + rand() * 3.4 + downtown * (8 + rand() * 26);
      const x = cx - 4.3 + (a + 0.5) * step, z = cz - 4.3 + (b + 0.5) * step;
      boxes.push(new THREE.Matrix4().compose(V(x, h / 2, z), new THREE.Quaternion(), V(w, h, d)));
      tints.push(new THREE.Color(palette[Math.floor(rand() * palette.length)]));
      if (rand() > 0.4) roofs.push(new THREE.Matrix4().compose(V(x + w * 0.15, h + 0.2, z - d * 0.1), new THREE.Quaternion(), V(w * 0.35, 0.45, d * 0.3)));
    }
  }
  instanced(new THREE.BoxGeometry(11.2, 0.14, 11.2), std("#59646f"), curbs).receiveShadow = true;

  const night = { value: 1 };
  const wall = std("#ffffff", { roughness: 0.75 });
  wall.onBeforeCompile = (s) => {
    s.uniforms.uNight = night;
    s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vO;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvW=(instanceMatrix*vec4(position,1.)).xyz; vO=normal;");
    s.fragmentShader = s.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vW; varying vec3 vO; uniform float uNight; float h2(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}")
      .replace("#include <emissivemap_fragment>", `#include <emissivemap_fragment>
        if(abs(vO.y)<.5){
          vec2 g=(abs(vO.x)>.5?vW.zy:vW.xy)/vec2(.62,.86); vec2 c=floor(g), f=fract(g);
          float side=floor((abs(vO.x)>.5?vW.x:vW.z)*2.);
          float m=step(.2,f.x)*step(f.x,.8)*step(.26,f.y)*step(f.y,.76);
          float near=1.-smoothstep(.35,.9,max(fwidth(g.x),fwidth(g.y)));
          float r=h2(c+side);
          vec3 tint=mix(vec3(1.,.62,.28),vec3(.55,.85,1.),step(.82,h2(c*1.7+side)));
          float lit=step(.66,r);
          diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.35,.45,.55),m*near*.8);
          totalEmissiveRadiance+=tint*mix(.1,m*lit*(.5+r),near)*uNight*.62;
        }`);
  };
  const buildings = instanced(new THREE.BoxGeometry(1, 1, 1), wall, boxes);
  tints.forEach((c, i) => buildings.setColorAt(i, c));
  buildings.castShadow = buildings.receiveShadow = true;
  const roofMesh = instanced(new THREE.BoxGeometry(1, 1, 1), std("#68727c"), roofs);
  roofMesh.castShadow = true;
  instanced(new THREE.CylinderGeometry(0.09, 0.13, 1.1, 6), std("#5b4636"), trunks);
  instanced(new THREE.IcosahedronGeometry(0.85, 1), std("#2f7a55", { flatShading: true }), crowns).castShadow = true;

  // street lamps: one long run; the lamp at the streetlight site stays separate so it can fail
  const poles: THREE.Matrix4[] = [], heads: THREE.Matrix4[] = [], pools: THREE.Matrix4[] = [];
  const flat = new THREE.Quaternion().setFromAxisAngle(V(1, 0, 0), -Math.PI / 2);
  for (let i = -4; i <= 4; i++) for (let d = -5 * PITCH + 6; d < 4 * PITCH; d += 8) {
    const x = i * PITCH + 2.7;
    if (Math.abs(x - SITES[2].x) < 0.1 && Math.abs(d - SITES[2].z) < 1) continue;
    poles.push(new THREE.Matrix4().makeTranslation(x, 2, d));
    heads.push(new THREE.Matrix4().makeTranslation(x - 0.75, 4, d));
    pools.push(new THREE.Matrix4().compose(V(x - 1.2, 0.03, d), flat, V(1, 1, 1)));
  }
  const poleGeo = new THREE.CylinderGeometry(0.05, 0.08, 4, 6);
  const armGeo = new THREE.BoxGeometry(0.9, 0.06, 0.06);
  const poleMat = std("#2d3946", { metalness: 0.4, roughness: 0.5 });
  instanced(poleGeo, poleMat, poles);
  instanced(armGeo, poleMat, poles.map((m) => m.clone().premultiply(m4.makeTranslation(-0.4, 2.02, 0))));
  const headMat = glow("#ffc880", 2.2);
  const headMesh = instanced(new THREE.BoxGeometry(0.5, 0.09, 0.2), headMat, heads);
  const blob = document.createElement("canvas");
  blob.width = blob.height = 128;
  const bx = blob.getContext("2d")!;
  const grad = bx.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(255,255,255,.9)"); grad.addColorStop(0.4, "rgba(255,255,255,.32)"); grad.addColorStop(1, "rgba(255,255,255,0)");
  bx.fillStyle = grad; bx.fillRect(0, 0, 128, 128);
  const blobTex = new THREE.CanvasTexture(blob);
  const poolMat = new THREE.MeshBasicMaterial({ map: blobTex, color: "#ffab55", transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, fog: false });
  const poolGeo = new THREE.PlaneGeometry(7, 7);
  const poolMesh = instanced(poolGeo, poolMat, pools);

  // traffic light trails
  const cars = Array.from({ length: small ? 90 : 190 }, () => ({
    axis: rand() > 0.5, lane: Math.floor(rand() * (HALF * 2 + 1)) - HALF, dir: rand() > 0.5 ? 1 : -1, at: rand() * span, speed: 3 + rand() * 5, len: 1.4 + rand() * 3,
  })).filter((c) => !(c.axis && (c.lane === 0 || c.lane === -1)) && !(!c.axis && c.lane === -2));
  const carMat = new THREE.MeshBasicMaterial({ color: "#ffffff", transparent: true });
  const carMesh = new THREE.InstancedMesh(new THREE.BoxGeometry(0.1, 0.05, 1), carMat, cars.length);
  carMesh.frustumCulled = false;
  cars.forEach((_, i) => carMesh.setColorAt(i, new THREE.Color(i % 4 === 0 ? "#8ff0e4" : i % 3 === 0 ? "#ff7a45" : "#ffb765").multiplyScalar(1.9)));
  scene.add(carMesh);

  // ---- the five sites. fix(k): 0 broken, 1 repaired ----
  const fixers: ((k: number, time: number) => void)[] = [];
  const site = (i: number) => { const g = new THREE.Group(); g.position.copy(SITES[i]); scene.add(g); return g; };
  const add = <T extends THREE.Object3D>(g: THREE.Object3D, o: T, x = 0, y = 0, z = 0) => { o.position.set(x, y, z); g.add(o); return o; };
  const disc = (r: number, jag: number, seg = 22) => {
    const s = new THREE.Shape(); const r2 = rng(Math.round(r * 97));
    for (let i = 0; i <= seg; i++) { const a = ((i % seg) / seg) * Math.PI * 2, k = seg > 25 ? r * (1 + jag * 0.55 * (Math.sin(a * 2 + r) * 0.5 + Math.sin(a * 3 + 1) * 0.35 + Math.sin(a * 5 + 2) * 0.22)) : r * (i % seg === 0 ? 1 : 1 - r2() * jag); s[i ? "lineTo" : "moveTo"](Math.cos(a) * k, Math.sin(a) * k * 0.8); }
    return new THREE.ShapeGeometry(s).rotateX(-Math.PI / 2);
  };
  const cone = () => {
    const g = new THREE.Group();
    add(g, new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.62, 14), std("#ff6a1f", { emissive: "#ff4a00", emissiveIntensity: 0.35 })), 0, 0.33);
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.14, 0.12, 14), std("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.3 })), 0, 0.34);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.05, 0.46), std("#26303a")), 0, 0.03);
    return g;
  };
  { // pothole
    const g = site(0);
    const hole = new THREE.Group(); g.add(hole);
    add(hole, new THREE.Mesh(disc(1.5, 0.3), std("#5a6470")), 0, 0.022);
    add(hole, new THREE.Mesh(disc(1.28, 0.3), std("#1a1512")), 0, 0.028);
    add(hole, new THREE.Mesh(disc(0.8, 0.35), std("#4d3a2b")), 0.1, 0.033, 0.05);
    const water = add(hole, new THREE.Mesh(disc(0.52, 0.2), std("#7f9dbb", { roughness: 0.05, metalness: 0.6 })), 0.12, 0.038, 0.08);
    water.scale.z = 0.7;
    for (let i = 0; i < 16; i++) {
      const a = rand() * 7, r = 1.25 + rand() * 0.6;
      const rock = add(hole, new THREE.Mesh(new THREE.DodecahedronGeometry(0.05 + rand() * 0.1), std("#6b6058", { flatShading: true })), Math.cos(a) * r, 0.06, Math.sin(a) * r * 0.8);
      rock.rotation.set(rand() * 6, rand() * 6, 0);
    }
    const patch = add(g, new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.03, 2.7), std("#1d242c", { roughness: 0.5 })), 0, 0.018);
    const line = add(g, new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.02, 2.4), std("#ffffff", { emissive: "#ffffff", emissiveIntensity: 0.25 })), -0.6, 0.045);
    const cones = [[-1.7, 1.5], [1.6, 1.6], [1.75, -1.4], [-1.7, -1.5]].map(([x, z]) => add(g, cone(), x, 0, z));
    fixers.push((k) => {
      hole.scale.setScalar(Math.max(0.001, 1 - smooth((k - 0.25) / 0.45)));
      const p = smooth((k - 0.35) / 0.45);
      patch.scale.set(1, 1, Math.max(0.001, p)); patch.visible = p > 0.01;
      line.scale.z = Math.max(0.001, smooth((k - 0.7) / 0.3)); line.visible = k > 0.7;
      const c = smooth(k / 0.2) * (1 - smooth((k - 0.85) / 0.15));
      cones.forEach((o) => { o.scale.setScalar(Math.max(0.001, c)); o.visible = c > 0.01; });
    });
  }
  { // garbage
    const g = site(1);
    const green = std("#1f7a55", { roughness: 0.45 });
    add(g, new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.15, 1.05), green), 0, 0.72);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.12, 1.2), std("#17593f")), 0, 1.32);
    for (const x of [-0.75, 0.75]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12).rotateX(Math.PI / 2), std("#10161c")), x, 0.2, 0.5);
    const lid = new THREE.Group(); add(g, lid, 0, 1.38, -0.55);
    add(lid, new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.09, 1.2), green), 0, 0, 0.58);
    const colors = ["#1a2028", "#2b3d57", "#35414c", "#c9d2d6", "#e2772c", "#23303a"];
    const bags = Array.from({ length: 24 }, (_, i) => {
      const top = i < 9, geo = new THREE.IcosahedronGeometry(top ? 0.26 + rand() * 0.14 : 0.2 + rand() * 0.24, 1);
      const o = add(g, new THREE.Mesh(geo, std(colors[i % 6], { roughness: 0.4, flatShading: true })),
        top ? (rand() - 0.5) * 1.5 : (rand() - 0.5) * 3.4, top ? 1.42 + rand() * 0.35 : 0.24, top ? (rand() - 0.5) * 0.7 : 0.72 + rand() * 0.75);
      o.rotation.set(rand() * 6, rand() * 6, 0); o.scale.y = 0.78;
      return o;
    });
    fixers.push((k) => {
      bags.forEach((b, i) => { const s = 1 - smooth((k - (i / 24) * 0.55) / 0.22); b.scale.set(Math.max(0.001, s), Math.max(0.001, s * 0.78), Math.max(0.001, s)); b.visible = s > 0.01; });
      lid.rotation.x = -1.9 * (1 - smooth((k - 0.75) / 0.25));
    });
  }
  const lampSpot = new THREE.SpotLight("#ffc987", 0, 16, 0.72, 0.7, 1);
  { // streetlight
    const g = site(2);
    add(g, new THREE.Mesh(poleGeo, poleMat), 0, 2);
    add(g, new THREE.Mesh(armGeo, poleMat), -0.4, 4.02);
    const head = new THREE.MeshBasicMaterial({ color: "#1c232b" });
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.09, 0.2), head), -0.75, 4);
    const beamMat = new THREE.MeshBasicMaterial({ color: "#ffc27a", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, alphaMap: (() => {
      const c = document.createElement("canvas"); c.width = 4; c.height = 128; const x = c.getContext("2d")!; const l = x.createLinearGradient(0, 0, 0, 128);
      l.addColorStop(0, "#fff"); l.addColorStop(1, "#000"); x.fillStyle = l; x.fillRect(0, 0, 4, 128); return new THREE.CanvasTexture(c);
    })() });
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.18, 2.1, 3.9, 40, 1, true), beamMat), -0.75, 2);
    const poolOne = new THREE.MeshBasicMaterial({ map: blobTex, color: "#ffab55", transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pool = add(g, new THREE.Mesh(poolGeo, poolOne), -1, 0.12); pool.rotation.x = -Math.PI / 2;
    lampSpot.position.set(SITES[2].x - 0.75, 3.95, SITES[2].z);
    lampSpot.target.position.set(SITES[2].x - 1, 0, SITES[2].z);
    scene.add(lampSpot, lampSpot.target);
    // a bench under the lamp, so there is something for the light to find
    const wood = std("#a06a3c");
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.07, 1.5), wood), 0.35, 0.5, 1.1);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(0.07, 0.5, 1.5), wood), 0.6, 0.8, 1.1);
    for (const z of [0.5, 1.7]) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.45, 0.07), poleMat), 0.37, 0.25, z);
    const on = new THREE.Color("#ffd9a0").multiplyScalar(3), off = new THREE.Color("#1c232b");
    fixers.push((k, time) => {
      let l = smooth((k - 0.35) / 0.4);
      if (l > 0.02 && l < 0.85) l *= Math.sin(time * 37) > -0.2 ? 1 : 0.25; // catches, flickers, holds
      head.color.lerpColors(off, on, l);
      const n = 0.25 + night.value * 0.75;
      beamMat.opacity = l * 0.3 * n; poolOne.opacity = l * n; lampSpot.intensity = l * 42 * n;
    });
  }
  { // flooded drain
    const g = site(3);
    add(g, new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.05, 1.05), std("#161c23")), 0, 0.03);
    for (let i = -3; i <= 3; i++) add(g, new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.05, 0.95), std("#8c98a5", { metalness: 0.7, roughness: 0.35 })), i * 0.2, 0.07);
    const wm = std("#5b8078", { roughness: 0.08, metalness: 0.5, transparent: true, opacity: 0.88 });
    const water = add(g, new THREE.Mesh(disc(4.3, 0.3, 90), wm), 0, 0.1); water.scale.z = 0.55;
    const rings = [0, 1, 2].map(() => {
      const r = add(g, new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ color: "#d5efe8", transparent: true, depthWrite: false })), 0, 0.13);
      return r;
    });
    const junk = Array.from({ length: 9 }, (_, i) => add(g, new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.05, 0.14), std(["#d8dde0", "#c87a3a", "#4f8a58"][i % 3])), (rand() - 0.5) * 5, 0.13, (rand() - 0.5) * 2.6));
    fixers.push((k, time) => {
      const w = 1 - smooth((k - 0.2) / 0.65);
      water.scale.set(Math.max(0.001, w), 1, Math.max(0.001, w * 0.55)); water.visible = w > 0.01;
      junk.forEach((o, i) => { o.scale.setScalar(Math.max(0.001, w)); o.visible = w > 0.02; o.position.y = 0.13 + Math.sin(time * 1.6 + i) * 0.015; });
      rings.forEach((r, i) => {
        const t = (time * 0.35 + i / 3) % 1; const s = (w > 0.05 ? 0.3 + t * 2.1 : 0.001) * Math.max(w, 0.001);
        r.scale.set(s, 1, s * 0.7); (r.material as THREE.MeshBasicMaterial).opacity = (1 - t) * 0.5 * w;
      });
    });
  }
  { // leaking pipe
    const g = site(4);
    const pipe = std("#3f7fa8", { metalness: 0.5, roughness: 0.35 });
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 4.6, 20).rotateX(Math.PI / 2), pipe), 0, 0.8);
    for (const z of [-2.3, 2.3]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.9, 20), pipe), 0, 0.4, z);
    for (const z of [-2.3, 2.3]) add(g, new THREE.Mesh(new THREE.SphereGeometry(0.29, 18, 12), pipe), 0, 0.8, z);
    for (const z of [-1.1, 1.1]) add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.16, 20).rotateX(Math.PI / 2), std("#2c5c7c", { metalness: 0.5 })), 0, 0.8, z);
    const wheel = add(g, new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 10, 26).rotateX(Math.PI / 2), std("#e2542c", { roughness: 0.4 })), 0, 1.35, 1.1);
    add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.04, 0.5, 8), poleMat), 0, 1.12, 1.1);
    const clampMat = std("#f0a02e", { metalness: 0.4, roughness: 0.35 });
    const band = add(g, new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.31, 0.5, 24).rotateX(Math.PI / 2), clampMat), 0, 0.8);
    const puddle = add(g, new THREE.Mesh(disc(1.9, 0.3, 70), std("#7fb4d6", { roughness: 0.05, metalness: 0.3, transparent: true, opacity: 0.75 })), 1.2, 0.13);
    const N = 260, pos = new Float32Array(N * 3), seeds = Array.from({ length: N }, () => [rand(), rand() - 0.5, rand(), rand() - 0.5]);
    const geo = new THREE.BufferGeometry(); geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    const pm = new THREE.PointsMaterial({ map: blobTex, color: "#cdeeff", size: 0.2, transparent: true, depthWrite: false });
    const spray = new THREE.Points(geo, pm); spray.frustumCulled = false; g.add(spray);
    fixers.push((k, time) => {
      const flow = 1 - smooth((k - 0.2) / 0.4);
      wheel.rotation.y = smooth(k / 0.6) * 7;
      band.scale.setScalar(0.001 + smooth((k - 0.55) / 0.2)); band.visible = k > 0.55;
      pm.opacity = flow * 0.9; spray.visible = flow > 0.01;
      const p = 1 - smooth((k - 0.5) / 0.45); puddle.scale.set(Math.max(0.001, p), 1, Math.max(0.001, p)); puddle.visible = p > 0.01;
      if (!spray.visible) return;
      seeds.forEach(([a, b, c, d], i) => {
        const t = ((time * 0.9 + a) % 1) * 1.05;
        pos[i * 3] = 0.2 + t * (1.1 + c * 1.1) * flow; pos[i * 3 + 1] = Math.max(0.12, 0.9 + t * (3 + d) * flow - 4.6 * t * t); pos[i * 3 + 2] = b * 1.5 * t;
      });
      geo.attributes.position.needsUpdate = true;
    });
  }

  // status pins above each site
  const red = new THREE.Color("#ff4a3d"), amber = new THREE.Color("#ffb02e"), done = new THREE.Color("#2fd08a");
  const pins = SITES.map((p, i) => {
    const g = new THREE.Group(); const mat = std("#ffffff", { roughness: 0.3, fog: false });
    const pts = [V(0, 0, 0)]; for (let a = -0.55; a <= Math.PI / 2 + 0.01; a += 0.12) pts.push(V(Math.cos(a) * 0.5, 1.15 + Math.sin(a) * 0.5, 0));
    g.add(new THREE.Mesh(new THREE.LatheGeometry(pts.map((v) => new THREE.Vector2(Math.max(0, v.x), v.y)), 28), mat));
    add(g, new THREE.Mesh(new THREE.SphereGeometry(0.21, 18, 14), new THREE.MeshBasicMaterial({ color: "#e9eef2", fog: false })), 0, 1.17, 0.36);
    g.position.set(p.x + (i === 2 ? -0.75 : 0), [1.5, 2.5, 4.7, 1.4, 2][i], p.z);
    scene.add(g);
    return { g, mat, base: g.position.y };
  });
  // arcs that join the repaired sites in the closing shot
  const arcMat = new THREE.MeshBasicMaterial({ color: "#0c8f63", transparent: true, opacity: 0, fog: false });
  const order = [0, 1, 2, 3, 4, 0];
  const arcs = order.slice(1).map((b, i) => {
    const s = pins[order[i]].g.position, e = pins[b].g.position;
    const mid = s.clone().lerp(e, 0.5); mid.y += 9;
    const mesh = new THREE.Mesh(new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(s, mid, e), 50, 0.11, 6), arcMat);
    scene.add(mesh); return mesh;
  });

  let composer: EffectComposer | null = null, bloom: UnrealBloomPass | null = null;
  if (!small) {
    composer = new EffectComposer(renderer, new THREE.WebGLRenderTarget(1, 1, { type: THREE.HalfFloatType, samples: 2 }));
    composer.addPass(new RenderPass(scene, camera));
    bloom = new UnrealBloomPass(new THREE.Vector2(1, 1), 0.5, 0.6, 0.85);
    composer.addPass(bloom); composer.addPass(new OutputPass());
  }

  let W = 1, H = 1;
  let quality = 1; // drops when frames run long, see loop()
  let parked = !opts.still; // built tiny, and shrunk again whenever it is far off screen, to spare GPU memory
  function resize() {
    if (parked) { renderer.setPixelRatio(1); renderer.setSize(1, 1, false); composer?.setPixelRatio(1); composer?.setSize(1, 1); return; }
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    const dpr = Math.min(window.devicePixelRatio || 1, small ? 1.4 : 1.1) * quality;
    renderer.setPixelRatio(dpr); renderer.setSize(W, H, false);
    composer?.setPixelRatio(dpr); composer?.setSize(W, H);
    bloom?.setSize(W * dpr * 0.5, H * dpr * 0.5); // glow is blurred anyway, so half size is invisible and far cheaper
    camera.aspect = W / H; camera.fov = W < H ? 62 : 46; camera.updateProjectionMatrix();
  }

  const quarter = new THREE.Matrix4().makeRotationY(Math.PI / 2);
  let target = 0, now = 0, raf = 0, last = 0, clock = 0;
  const at = new THREE.Vector3(), look = new THREE.Vector3(), cA = new THREE.Color(), cB = new THREE.Color();
  function draw(ms: number) {
    const real = Math.min(0.5, Math.max(0, (ms - last) / 1000)), dt = Math.min(0.05, real); last = ms; clock += dt;
    now += opts.still ? target - now : (target - now) * (1 - Math.exp(-real * 7));
    const f = now * (SHOTS.length - 1), i = Math.min(SHOTS.length - 2, Math.floor(f)), local = f - i;
    // hold on each shot, travel in the middle of the segment
    let t = smooth((local - 0.3) / 0.62); if (opts.still) t = t > 0.5 ? 1 : 0;
    const a = SHOTS[i], b = SHOTS[i + 1];
    at.lerpVectors(a.at, b.at, t); look.lerpVectors(a.look, b.look, t);
    const hop = i === 0 || i === SHOTS.length - 2 ? 0 : Math.pow(Math.sin(Math.PI * t), 0.7);
    at.y += hop * 13; if (i === 0) at.y += Math.sin(Math.PI * t) * 3; if (i === SHOTS.length - 2) at.y += Math.sin(Math.PI * t) * 12;
    const sway = opts.still ? 0 : 1;
    camera.position.set(at.x + Math.sin(clock * 0.35) * 0.14 * sway, at.y + Math.sin(clock * 0.5) * 0.07 * sway, at.z);
    camera.lookAt(look);
    if (W >= H) camera.setViewOffset(W, H, -W * 0.16, 0, W, H); else camera.setViewOffset(W, H, 0, H * 0.17, W, H);

    const st = clamp(now) * (SKIES.length - 1);
    const si = Math.min(SKIES.length - 2, Math.floor(st)), sk = smooth(st - si), s0 = SKIES[si], s1 = SKIES[si + 1];
    const mix = (x: number, y: number) => x + (y - x) * sk;
    skyU.top.value.lerpColors(cA.set(s0.top), cB.set(s1.top), sk);
    skyU.low.value.lerpColors(cA.set(s0.low), cB.set(s1.low), sk);
    fog.color.copy(skyU.low.value);
    night.value = mix(s0.night, s1.night); sun.intensity = mix(s0.sun, s1.sun); hemi.intensity = mix(s0.hemi, s1.hemi);
    const n = night.value;
    poolMat.opacity = n * 0.62; carMat.opacity = 0.25 + n * 0.75; headMat.color.set("#ffc880").multiplyScalar(0.7 + n * 1.5);
    if (bloom) bloom.strength = 0.12 + n * 0.42;
    renderer.toneMappingExposure = 1.05 + n * 0.25;

    const focus = clamp(Math.round(f), 1, 5) - 1, near = 1 - clamp(Math.abs(f - (focus + 1)) * 1.6);
    key.position.set(SITES[focus].x + 2.5, 8.5, SITES[focus].z + 4); key.target.position.copy(SITES[focus]);
    key.intensity = near * n * (focus === 2 ? 16 : 52);
    fixers.forEach((fix, k) => fix(clamp((f - (k + 1) + 0.12) / 0.42), clock));
    pins.forEach(({ g, mat, base }, k) => {
      const r = clamp((f - (k + 1) + 0.12) / 0.42);
      mat.color.copy(r < 0.5 ? cA.lerpColors(red, amber, r * 2) : cA.lerpColors(amber, done, r * 2 - 1));
      mat.emissive.copy(mat.color); mat.emissiveIntensity = 0.3;
      const far = camera.position.distanceTo(g.position); g.scale.setScalar(clamp(far / 22, 0.62, 3.1));
      g.position.y = base + Math.sin(clock * 2 + k) * 0.08; g.rotation.y = Math.atan2(camera.position.x - g.position.x, camera.position.z - g.position.z);
    });
    const link = smooth((f - 5.55) / 0.45); arcMat.opacity = link; 
    arcs.forEach((m, k) => { m.visible = link > 0.01; m.geometry.setDrawRange(0, Math.floor(clamp(link * 1.8 - k * 0.15) * 50) * 36); });
    cars.forEach((c, k) => {
      const p = ((((c.at + clock * c.speed * c.dir) % span) + span) % span) - span / 2, off = c.dir * 1.1 * (c.axis ? 1 : -1);
      m4.makeScale(1, 1, c.len); if (!c.axis) m4.premultiply(quarter);
      m4.setPosition(c.axis ? c.lane * PITCH + off : p, 0.25, c.axis ? p : c.lane * PITCH + off); carMesh.setMatrixAt(k, m4);
    });
    carMesh.instanceMatrix.needsUpdate = true;
    if (composer && quality > 0.55) composer.render(); else renderer.render(scene, camera);
  }
  let slow = 0, seen = 0;
  const loop = (ms: number) => {
    raf = requestAnimationFrame(loop);
    const gap = ms - last;
    if (gap < 250) { // longer gaps mean a throttled tab, not a slow GPU
      seen++; if (gap > 24) slow++;
      if (seen >= 60) { if (slow > 14 && quality > 0.56) { quality *= 0.86; resize(); } seen = slow = 0; }
    }
    draw(ms);
  };
  resize();
  // let the driver compile shaders off the main thread, for the same target they will draw into
  if (composer) renderer.setRenderTarget(composer.readBuffer);
  await renderer.compileAsync(scene, camera);
  renderer.setRenderTarget(null);
  renderer.shadowMap.needsUpdate = true; draw(performance.now());
  if (import.meta.env.DEV) Object.assign(window, { __c: { THREE, renderer, scene, camera, composer, bloom, draw, carMesh, buildings, poolMesh, headMesh, sun, key, lampSpot } });
  void headMesh; void poolMesh;
  return {
    set(p) { target = clamp(p); if (!raf && !parked) draw(performance.now()); },
    resize() { resize(); if (!raf && !parked) draw(performance.now()); },
    near(on) { if (parked === !on) return; parked = !on; resize(); if (on && !raf) draw(performance.now()); },
    run(on) { if (on && !raf && !opts.still) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } },
    dispose() {
      cancelAnimationFrame(raf);
      scene.traverse((o) => { const m = o as THREE.Mesh; m.geometry?.dispose(); (Array.isArray(m.material) ? m.material : m.material ? [m.material] : []).forEach((x) => x.dispose()); });
      composer?.dispose(); renderer.dispose();
    },
  };
}
