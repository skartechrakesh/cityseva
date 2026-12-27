/**
 * The opening film, drawn live in one shader pass from two photographs of Hyderabad:
 * Charminar, and the Pathergatti road seen from the top of it. The camera flies through
 * one of the minaret's arches, comes out over the road at dusk, and night falls on the traffic.
 */
const VERT = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;

const FRAG = `#version 300 es
precision highp float;
uniform sampler2D tA, tD, tB, tL;
uniform vec2 R, box, mouse;
uniform float s, rad, zoom, ease, night, push, trail, time, px;
out vec4 o;
const vec2 A = vec2(1680., 1120.), B = vec2(1680., 1118.), ARCH = vec2(753., 649.), VP = vec2(925., 118.);
float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

float archDist(vec2 p){ // image pixels, negative inside the opening
  p -= ARCH; p.x = abs(p.x);
  float jamb = max(p.x - 27., p.y - 25.);
  vec2 e = vec2(p.x / 27., (-3. - p.y) / 25.);
  float top = (pow(pow(e.x, 1.7) + pow(max(e.y, 0.), 1.7), .588) - 1.) * 24.;
  return p.y < -3. ? max(top, p.x - 27.) : jamb;
}

vec3 road(vec2 q){
  float k = max(R.x / B.x, R.y / B.y) * 1.03;
  vec2 u = B * .5 + q / k + mouse * 7.;
  float z = 1. + push * .30 * mix(.12, 1., smoothstep(VP.y, B.y, u.y));
  u = VP + (u - VP) / z;
  vec3 c = texture(tB, u / B).rgb * mix(1.12, .47, night);
  vec3 l = texture(tL, u / B).rgb;
  c += l * night * (.93 + .07 * sin(time * 2.3 + u.x * .05 + u.y * .03));
  // long-exposure traffic, laid out in the road's own perspective
  float dy = u.y - VP.y;
  if (trail > .001 && dy > 8.) {
    float side = (u.x - VP.x) / dy, far = 700. / dy;
    vec3 t = vec3(0.);
    for (int i = 0; i < 4; i++) {
      float f = float(i), w = .8 + dy * .0042;
      float a = (side + .56 + f * .075) * dy, b = (side + .10 + f * .068) * dy;
      float pa = fract(far * .21 - time * (.17 + f * .021) + f * .37), pb = fract(far * .19 + time * (.19 + f * .017) + f * .61);
      pa = .20 + 1.1 * smoothstep(0., .75, pa) * smoothstep(1., .93, pa);
      pb = .20 + 1.1 * smoothstep(1., .25, pb) * smoothstep(0., .07, pb);
      t += vec3(1., .17, .08) * pa * (exp(-a * a / (w * w)) + .20 * exp(-abs(a) / (w * 4.)));
      t += vec3(1., .74, .40) * pb * (exp(-b * b / (w * w)) + .20 * exp(-abs(b) / (w * 4.)));
    }
    c += t * .82 * trail * smoothstep(8., 60., dy) * smoothstep(9. + 30. * trail, 0., far);
  }
  return c;
}

void main(){
  vec2 p = vec2(gl_FragCoord.x, R.y - gl_FragCoord.y) - R * .5;
  vec2 d = abs(p) - box + rad;
  float edge = length(max(d, 0.)) + min(max(d.x, d.y), 0.) - rad;
  float inside = clamp(.5 - edge, 0., 1.);
  if (inside <= 0.) { // soft shadow under the framed picture
    vec2 q = abs(p - vec2(0., 34. * px)) - box + rad;
    float g = length(max(q, 0.)) - rad;
    o = vec4(0., 0., 0., .42 * exp(-max(g, 0.) / (26. * px))); return;
  }
  vec2 q = p / s;
  vec3 c = vec3(0.);
  float hole = 1.;

  if (ease < 1.) {
    float k = max(R.x / A.x, R.y / A.y);
    vec2 c0 = vec2(840., max(R.y / k * .5 + 34., 512.));
    vec2 at = (ARCH - c0) * k * (1. - ease);
    vec2 u = ARCH + (q - at) / (k * zoom);
    float ad = archDist(u) * k * zoom * s;           // screen pixels
    hole = smoothstep(1.2, -1.2, ad) * smoothstep(1.5, 5., zoom);
    if (hole < 1.) {
      for (int i = 0; i < 2; i++) {                   // farther towers grow more slowly
        float e = min(texture(tD, u / A).r * 1.02, 1.);
        u = ARCH + (q - at) / (k * pow(zoom, e)) + mouse * (e - .55) * 16. * (1. - ease);
      }
      vec2 w = q / R;
      float g = smoothstep(-.62, .52, w.x - w.y * .28);
      vec3 sky = mix(vec3(.86, .60, .37), vec3(.13, .17, .31), g) * mix(1., .55, smoothstep(.3, -.6, w.y) * g);
      vec4 a = u.x < 0. || u.y < 0. || u.x > A.x || u.y > A.y ? vec4(0., 0., 0., step(A.y, u.y)) : texture(tA, u / A);
      c = mix(sky, a.rgb, a.a);
      float close = smoothstep(4., 34., zoom);
      c *= 1. - .72 * close;                          // stone falls into silhouette as we pass it
      c += vec3(.95, .55, .22) * exp(-max(ad, 0.) / (20. * px)) * .45 * smoothstep(3., 12., zoom);
    }
  }
  if (hole > 0.) c = mix(c, road(q) * mix(.55, 1., smoothstep(2., 20., zoom)), hole);

  vec2 v = p / (R * .5); c *= 1. - .20 * dot(v, v) * .5;
  c = mix(c, 1. - exp(-c * 1.25), smoothstep(.6, 1.2, max(c.r, max(c.g, c.b))));
  c += (hash(gl_FragCoord.xy + fract(time)) - .5) / 150.;
  o = vec4(clamp(c, 0., 1.) * inside, inside);
}`;

const NAMES = ["charminar", "depth", "road", "lamps"];
const clamp = (v: number) => Math.min(1, Math.max(0, v));
const smooth = (v: number) => { v = clamp(v); return v * v * (3 - 2 * v); };
const seg = (v: number, a: number, b: number) => clamp((v - a) / (b - a));

export type Film = { set(p: number): void; point(x: number, y: number): void; run(on: boolean): void; near(on: boolean): void; resize(): void; dispose(): void };

/** Resolves once every layer is on the GPU, so the first scroll never waits for an upload. */
export async function createFilm(canvas: HTMLCanvasElement, still: boolean): Promise<Film> {
  const gl = canvas.getContext("webgl2", { alpha: true, antialias: false, depth: false, powerPreference: "high-performance" });
  if (!gl) throw new Error("WebGL 2 is not available");
  const pics = await Promise.all(NAMES.map(async (n) => {
    const r = await fetch(`./hyd/${n}.webp`);
    if (!r.ok) throw new Error(`${n} did not load`);
    return createImageBitmap(await r.blob(), { premultiplyAlpha: "none", colorSpaceConversion: "none" });
  }));
  const prog = gl.createProgram()!;
  for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]] as const) {
    const sh = gl.createShader(type)!; gl.shaderSource(sh, src); gl.compileShader(sh); gl.attachShader(prog, sh);
  }
  gl.linkProgram(prog);
  const lazy = gl.getExtension("KHR_parallel_shader_compile");
  if (lazy) while (!gl.getProgramParameter(prog, lazy.COMPLETION_STATUS_KHR)) await new Promise((r) => setTimeout(r, 16));
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    throw new Error(gl.getAttachedShaders(prog)!.map((x) => gl.getShaderInfoLog(x)).join("\n") || "link failed");
  }
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const a = gl.getAttribLocation(prog, "a"); gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
  const u = (n: string) => gl.getUniformLocation(prog, n);
  ["tA", "tD", "tB", "tL"].forEach((n, i) => {
    gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, pics[i]); pics[i].close();
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.uniform1i(u(n), i);
  });
  const U = Object.fromEntries(["R", "box", "mouse", "s", "rad", "zoom", "ease", "night", "push", "trail", "time", "px"].map((n) => [n, u(n)]));

  let W = 1, H = 1, dpr = 1, quality = 1, raf = 0, last = 0, time = 0, want = 0, now = 0, dirty = true, slow = 0, seen = 0;
  const m = { x: 0, y: 0, tx: 0, ty: 0 };
  let parked = false; // far off screen: hand the big screen buffer back to the GPU
  const resize = () => {
    if (parked) { canvas.width = canvas.height = 1; return; }
    W = canvas.clientWidth || 1; H = canvas.clientHeight || 1;
    dpr = Math.min(devicePixelRatio || 1, 1.5) * quality;
    canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr); dirty = true;
    if (!raf) render();
  };
  const render = () => {
    const small = W < 800, p = now, grow = smooth(seg(p, 0, 0.36));
    const from = small ? [0.84, 0.44, 0.6] : [0.5, 0.5, 0.5];
    const mix = (x: number) => x + (1 - x) * grow, e = Math.pow(seg(p, 0.04, 0.58), 1.45);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.uniform2f(U.R, canvas.width, canvas.height);
    gl.uniform2f(U.box, canvas.width * 0.5 * mix(from[0]) + (grow === 1 ? 2 : 0), canvas.height * 0.5 * mix(from[1]) + (grow === 1 ? 2 : 0));
    gl.uniform1f(U.s, mix(from[2])); gl.uniform1f(U.rad, 26 * dpr * (1 - grow)); gl.uniform1f(U.px, dpr);
    gl.uniform1f(U.ease, e); gl.uniform1f(U.zoom, Math.exp(Math.log(small ? 110 : 62) * e));
    gl.uniform1f(U.night, smooth(seg(p, 0.42, 0.78))); gl.uniform1f(U.push, smooth(seg(p, 0.3, 1)));
    gl.uniform1f(U.trail, smooth(seg(p, 0.54, 0.8)));
    gl.uniform1f(U.time, time); gl.uniform2f(U.mouse, m.x, m.y);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };
  const loop = (ms: number) => {
    raf = requestAnimationFrame(loop);
    const gap = ms - last, dt = Math.min(0.05, gap / 1000); last = ms;
    const go = (from: number, to: number, rate: number) => Math.abs(to - from) < 1e-5 ? to : from + (to - from) * (1 - Math.exp(-dt * rate));
    const before = now + m.x + m.y;
    now = go(now, want, 22); m.x = go(m.x, m.tx, 4); m.y = go(m.y, m.ty, 4); time += dt;
    // nothing moves in the first shot until you do, so leave the GPU alone
    if (!dirty && now < 0.12 && Math.abs(now + m.x + m.y - before) < 1e-6) { seen = slow = 0; return; }
    dirty = false; render();
    if (gap < 200 && ++seen) {
      if (gap > 24) slow++;
      if (seen >= 40) { if (slow > 16 && quality > 0.5) { quality *= 0.8; resize(); } seen = slow = 0; }
    }
  };
  resize(); render();
  return {
    set(p) { want = p; if (!raf && !parked) { now = p; render(); } },
    point(x, y) { m.tx = x; m.ty = y; },
    run(on) { if (on && !raf && !still) { last = performance.now(); dirty = true; raf = requestAnimationFrame(loop); } else if (!on && raf) { cancelAnimationFrame(raf); raf = 0; } },
    near(on) { if (parked === !on) return; parked = !on; resize(); },
    resize,
    dispose() { cancelAnimationFrame(raf); raf = 0; gl.getExtension("WEBGL_lose_context")?.loseContext(); },
  };
}
