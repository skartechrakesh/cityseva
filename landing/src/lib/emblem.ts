import * as THREE from "three";
import parts from "./emblem.json";

// The mark as a pop-up: it lies flat like an island, its city stands up out of it, the figure
// rises through the middle, and the island swings upright until everything lines up as the logo.
type Part = keyof typeof parts;
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));
const smooth = (v: number) => v * v * v * (v * (v * 6 - 15) + 10);
const pop = (v: number) => (v <= 0 ? 0 : 1 + 2.4 * Math.pow(v - 1, 3) + 1.4 * Math.pow(v - 1, 2)); // slight overshoot
const FLAT = 1.2; // how far the island leans back at the start, in radians

export type EmblemHandle = { set(p: number): void; point(x: number, y: number): void; run(on: boolean): void; near(on: boolean): void; resize(): void; dispose(): void };

export async function createEmblem(canvas: HTMLCanvasElement, still: boolean): Promise<EmblemHandle> {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NoToneMapping;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
  const scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight("#ffffff", "#4f8a76", 1.75));
  const fill = new THREE.DirectionalLight("#dff1ff", 0.7); fill.position.set(5, -1, 5); scene.add(fill);
  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 60); camera.position.z = 9.4;
  const sun = new THREE.DirectionalLight("#fff4e2", 2.1); sun.position.set(-3.5, 6, 6); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -2.6, right: 2.6, top: 2.6, bottom: -2.6, near: 1, far: 16 });
  sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.015; scene.add(sun);

  const green = new THREE.MeshStandardMaterial({ color: "#005f3f", roughness: 0.8 });
  const gold = new THREE.MeshStandardMaterial({ color: "#ff9d0c", roughness: 0.7 });
  const S = 0.01, spin = new THREE.Group(), island = new THREE.Group(); spin.add(island); scene.add(spin);

  const breathe = () => new Promise((r) => setTimeout(r)); // never hold a frame up while building
  const make = (name: Part, depth: number, mat: THREE.Material, base = 0) => {
    const flat = (pts: number[][]) => pts.map(([x, y]) => new THREE.Vector2(x * S, (y - base) * S));
    const shapes = parts[name].map((s) => { const sh = new THREE.Shape(flat(s.o)); s.h.forEach((h) => sh.holes.push(new THREE.Path(flat(h)))); return sh; });
    const geo = new THREE.ExtrudeGeometry(shapes, { depth, bevelEnabled: true, bevelThickness: 0.018, bevelSize: 0.008, bevelOffset: -0.006, bevelSegments: 3, curveSegments: 1 });
    const mesh = new THREE.Mesh(geo, mat); mesh.castShadow = mesh.receiveShadow = true; return mesh;
  };
  const TOP = 0.3;
  const land = make("land", TOP, green); island.add(land); await breathe();
  const path = make("path", 0.12, gold); island.add(path); await breathe();
  // everything that stands: hinged where it meets the ground
  const stand = (name: Part, base: number, from: number, to: number, depth = 0.2, mat = green) => {
    const g = new THREE.Group(), mesh = make(name, depth, mat, base); mesh.position.z = -depth / 2; g.position.y = base * S; g.add(mesh); island.add(g);
    return { g, mesh, from, to };
  };
  const city: ReturnType<typeof stand>[] = [];
  for (const [name, base, from, to, depth] of [["tree", -66.4, 0.1, 0.3, 0.16], ["towerA", -62.8, 0.17, 0.4, 0.3], ["towerB", -62.8, 0.23, 0.46, 0.3], ["house", -72, 0.3, 0.52, 0.26]] as const) {
    city.push(stand(name, base, from, to, depth)); await breathe();
  }
  const figure = stand("figure", -9, 0.38, 0.68, 0.16, gold), head = stand("sun", -9, 0.44, 0.74, 0.2, gold);
  await breathe();

  let W = 1, H = 1, raf = 0, last = 0, clock = 0, want = still ? 1 : 0, now = want, quality = 1, seen = 0, slow = 0;
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  let parked = !still; // built tiny, and shrunk again whenever it is far off screen, to spare GPU memory
  const size = () => {
    if (parked) { renderer.setPixelRatio(1); renderer.setSize(1, 1, false); return; }
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1; const tall = W < H;
    renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 1.35) * quality); renderer.setSize(W, H, false);
    camera.aspect = W / H; camera.fov = tall ? 44 : 30; camera.updateProjectionMatrix();
    if (tall) camera.setViewOffset(W, H, 0, -H * 0.12, W, H); else camera.setViewOffset(W, H, -W * 0.22, 0, W, H);
  };
  const draw = () => {
    const up = smooth(seg(now, 0.5, 0.88)), lean = FLAT * (1 - up), sway = still ? 0 : 1;
    island.rotation.x = -lean; island.position.y = -0.5 * (1 - up);
    spin.rotation.y = (0.62 * (1 - smooth(seg(now, 0, 0.88))) + (m.x * 0.32 + Math.sin(clock * 0.6) * 0.07) * (0.35 + 0.65 * up)) * sway;
    spin.rotation.x = (m.y * 0.14 + Math.sin(clock * 0.45) * 0.03) * up * sway;
    path.position.z = -0.13 + 0.33 * smooth(seg(now, 0.04, 0.2));
    for (const { g, mesh, from, to } of city) {
      const t = pop(seg(now, from, to)); g.visible = t > 0.001;
      g.rotation.x = lean; g.position.z = TOP * (1 - up) + 0.16 * up; mesh.scale.set(0.7 + 0.3 * t, Math.max(t, 0.001), 1);
    }
    for (const { g, mesh, from, to } of [figure, head]) {
      const t = smooth(seg(now, from, to)); g.visible = t > 0.001;
      g.rotation.x = lean; g.position.z = -1.5 * (1 - t) + 0.16; mesh.scale.setScalar(0.35 + 0.65 * t);
    }
    renderer.render(scene, camera);
  };
  const loop = (ms: number) => {
    raf = requestAnimationFrame(loop);
    const gap = ms - last, dt = Math.min(0.05, gap / 1000); last = ms; clock += dt;
    const go = (a: number, b: number, r: number) => a + (b - a) * (1 - Math.exp(-dt * r));
    now = go(now, want, 14); m.x = go(m.x, m.tx, 4); m.y = go(m.y, m.ty, 4); draw();
    if (gap < 200 && ++seen) { if (gap > 24) slow++; if (seen >= 40) { if (slow > 16 && quality > 0.55) { quality *= 0.8; size(); } seen = slow = 0; } }
  };
  size(); await renderer.compileAsync(scene, camera); draw();
  return {
    set(p) { if (!still) { want = p; if (!raf && !parked) { now = p; draw(); } } },
    point(x, y) { m.tx = x; m.ty = y; },
    run(on) { if (on && !raf && !still) { last = performance.now(); raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } },
    near(on) { if (parked === !on) return; parked = !on; size(); if (on) { if (!raf) now = want; draw(); } },
    resize() { size(); if (!parked) draw(); },
    dispose() { cancelAnimationFrame(raf); raf = 0; scene.traverse((o) => (o as THREE.Mesh).geometry?.dispose()); green.dispose(); gold.dispose(); renderer.dispose(); },
  };
}
