/* ==========================================================================
   network.js — the Three.js "neural network" stage
   Central energy orb + orbit rings + electric-blue synaptic links + starfield.
   Nodes themselves are DOM (crisp brand icons), positioned to match the
   same ellipse the links use.
   ========================================================================== */
import * as THREE from './vendor/three.module.js';

const PINK = 0xff2e6e;
const GREEN = 0x4aa8ff;

function makeGlowTexture(inner = 'rgba(255,60,100,1)', mid = 'rgba(225,29,72,.45)') {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.22, mid);
  g.addColorStop(0.55, 'rgba(225,29,72,.12)');
  g.addColorStop(1, 'rgba(160,8,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* halo that is transparent in the middle so the dark core of the orb stays visible */
function makeHaloTexture() {
  const s = 256;
  const c = document.createElement('canvas');
  c.width = c.height = s;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
  g.addColorStop(0.00, 'rgba(255,60,100,0)');
  g.addColorStop(0.34, 'rgba(255,60,100,.05)');
  g.addColorStop(0.46, 'rgba(255,45,90,.36)');
  g.addColorStop(0.56, 'rgba(255,70,110,.5)');
  g.addColorStop(0.70, 'rgba(225,29,72,.2)');
  g.addColorStop(1.00, 'rgba(160,8,50,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, s, s);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ORB_VERT = /* glsl */`
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  float wave(vec3 p, float t){
    float n = sin(p.x * 5.2 + t * 1.1) * sin(p.y * 5.9 - t * 0.9) * sin(p.z * 5.4 + t * 1.3);
    n += 0.55 * sin(p.x * 11.0 - t * 1.7) * sin(p.y * 12.3 + t * 1.2) * sin(p.z * 10.7 - t * 1.5);
    n += 0.30 * sin(p.y * 19.0 + t * 2.1) * sin(p.z * 18.0 - t * 1.8);
    return n;
  }

  void main(){
    vec3 p = normalize(position);
    float n = wave(p * 2.2, uTime);
    vNoise = n;
    vec3 displaced = p * (1.0 + n * 0.018);
    vec4 mv = modelViewMatrix * vec4(displaced, 1.0);
    vNormal = normalize(normalMatrix * normal);
    vPos = p;
    gl_Position = projectionMatrix * mv;
  }
`;

const ORB_FRAG = /* glsl */`
  uniform float uTime;
  varying vec3 vNormal;
  varying vec3 vPos;
  varying float vNoise;

  float hash13(vec3 p){
    p = fract(p * 0.1031);
    p += dot(p, p.yzx + 33.33);
    return fract((p.x + p.y) * p.z);
  }

  float vnoise(vec3 p){
    vec3 i = floor(p);
    vec3 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash13(i);
    float b = hash13(i + vec3(1.0, 0.0, 0.0));
    float c = hash13(i + vec3(0.0, 1.0, 0.0));
    float d = hash13(i + vec3(1.0, 1.0, 0.0));
    float e = hash13(i + vec3(0.0, 0.0, 1.0));
    float g = hash13(i + vec3(1.0, 0.0, 1.0));
    float h = hash13(i + vec3(0.0, 1.0, 1.0));
    float k = hash13(i + vec3(1.0, 1.0, 1.0));
    return mix(
      mix(mix(a, b, f.x), mix(c, d, f.x), f.y),
      mix(mix(e, g, f.x), mix(h, k, f.x), f.y),
      f.z
    );
  }

  float fbm(vec3 p){
    float s = 0.0;
    float a = 0.5;
    for (int i = 0; i < 4; i++){
      s += a * vnoise(p);
      p = p * 2.03 + 11.7;
      a *= 0.5;
    }
    return s;
  }

  void main(){
    /* orthographic camera: view direction is constant +Z in view space */
    float fres = pow(1.0 - clamp(normalize(vNormal).z, 0.0, 1.0), 2.3);

    float t = uTime * 0.06;
    vec3 p = vPos;
    float n1 = fbm(p * 2.30 + vec3(t * 0.6, t * 0.25, -t * 0.4));
    float n2 = fbm(p * 4.40 - vec3(t * 0.5, -t * 0.35, t * 0.3));

    /* thin luminous filaments: contours of the noise field */
    float v1 = 1.0 - smoothstep(0.0, 0.055, abs(n1 - 0.50));
    float v2 = 1.0 - smoothstep(0.0, 0.035, abs(n2 - 0.51));
    float veins = clamp(v1 * 0.85 + v2 * 0.55, 0.0, 1.0);

    /* mottled plasma patches, like crumpled foil lit from within */
    float patches = smoothstep(0.42, 0.95, n1) * 0.55
                  + smoothstep(0.52, 1.00, n2) * 0.35;

    vec3 core = vec3(0.008, 0.015, 0.055);
    vec3 deep = vec3(0.045, 0.020, 0.160);
    vec3 hot  = vec3(0.95, 0.060, 0.20);
    vec3 rim  = vec3(0.30, 0.65, 1.00);

    vec3 col = core + deep * patches;
    col += hot * veins * (0.26 + 2.1 * fres);
    col += rim * pow(fres, 1.25) * 1.05;

    gl_FragColor = vec4(max(col, vec3(0.0)), 1.0);
  }
`;

export function createNetwork(container, opts = {}) {
  const canvas = container.querySelector('#net-canvas, #orb-canvas');
  if (!canvas) return { dispose() {}, setHover() {}, setPaused() {} };

  const nodes = opts.nodes || [];
  const mini = !!opts.mini;

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (e) {
    return { dispose() {}, setHover() {}, setPaused() {} };
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -100, 100);
  camera.position.z = 10;

  const world = new THREE.Group();
  scene.add(world);

  let W = 800, H = 640, R = 54;
  const clock = new THREE.Clock();
  let raf = 0, paused = false, disposed = false;

  /* ---------------------------------------------------------------- stars */
  const starGeo = new THREE.BufferGeometry();
  const STAR_N = mini ? 240 : 620;
  const starPos = new Float32Array(STAR_N * 3);
  const starCol = new Float32Array(STAR_N * 3);
  const starSeed = new Float32Array(STAR_N);
  for (let i = 0; i < STAR_N; i++) {
    starPos[i * 3] = (Math.random() - 0.5) * 2;
    starPos[i * 3 + 1] = (Math.random() - 0.5) * 2;
    starPos[i * 3 + 2] = 0;
    const pink = Math.random() < 0.22;
    starCol[i * 3] = pink ? 1 : 0.82;
    starCol[i * 3 + 1] = pink ? 0.55 : 0.8;
    starCol[i * 3 + 2] = pink ? 0.85 : 0.9;
    starSeed[i] = Math.random() * Math.PI * 2;
  }
  starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
  starGeo.setAttribute('color', new THREE.BufferAttribute(starCol, 3));
  const starMat = new THREE.PointsMaterial({
    size: 1.35, sizeAttenuation: false, vertexColors: true,
    transparent: true, opacity: 0.5, depthWrite: false,
  });
  const stars = new THREE.Points(starGeo, starMat);
  stars.position.z = -4;
  scene.add(stars);

  /* ----------------------------------------------------------------- orb */
  const orbGroup = new THREE.Group();
  world.add(orbGroup);

  const orbUniforms = { uTime: { value: 0 } };
  const orbMat = new THREE.ShaderMaterial({
    uniforms: orbUniforms,
    vertexShader: ORB_VERT,
    fragmentShader: ORB_FRAG,
    transparent: false,
  });
  const orb = new THREE.Mesh(new THREE.IcosahedronGeometry(1, 6), orbMat);
  orb.scale.setScalar(1);
  orbGroup.add(orb);

  // tight ring of light hugging the silhouette
  const glow = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeHaloTexture(), transparent: true, opacity: 0.55,
    blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  glow.scale.setScalar(1);
  orbGroup.add(glow);

  // wide, very soft bloom
  const halo = new THREE.Sprite(new THREE.SpriteMaterial({
    map: makeGlowTexture('rgba(60,130,255,.9)', 'rgba(225,29,72,.30)'),
    transparent: true, opacity: 0.20, blending: THREE.AdditiveBlending, depthWrite: false,
  }));
  orbGroup.add(halo);

  // faint wire shell
  const shell = new THREE.LineSegments(
    new THREE.WireframeGeometry(new THREE.SphereGeometry(1, 22, 14)),
    new THREE.LineBasicMaterial({ color: 0x4aa8ff, transparent: true, opacity: 0.055 })
  );
  orbGroup.add(shell);

  // orbit rings (ellipses)
  const rings = new THREE.Group();
  orbGroup.add(rings);
  const ringDefs = [
    { r: 2.35, sq: 0.32, rot: 0.42, op: 0.42 },
    { r: 2.95, sq: 0.22, rot: -0.35, op: 0.26 },
    { r: 1.72, sq: 0.50, rot: 1.15, op: 0.30 },
  ];
  const ringMats = [];
  ringDefs.forEach((d) => {
    const pts = [];
    for (let i = 0; i <= 180; i++) {
      const a = (i / 180) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * d.r, Math.sin(a) * d.r * d.sq, 0));
    }
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineBasicMaterial({ color: 0x6bb6ff, transparent: true, opacity: d.op });
    const line = new THREE.Line(geo, mat);
    line.rotation.z = d.rot;
    line.scale.setScalar(1);
    rings.add(line);
    ringMats.push(mat);
  });

  /* --------------------------------------------------------------- links */
  const linkGroup = new THREE.Group();
  world.add(linkGroup);
  const links = [];

  function nodePoint(n) {
    return new THREE.Vector3(
      (n.x / 100 - 0.5) * W,
      (0.5 - n.y / 100) * H,
      0
    );
  }

  /* the orb sits slightly above the geometric centre, like the reference */
  let orbY = 0;

  const INNER_IDS = new Set(['voice', 'chat', 'memory', 'files', 'web']);
  function addLink(start, end, i, outer) {
    const dir = end.clone().sub(start);
    const len = dir.length();
    if (!len) return;
    const mid = start.clone().add(end).multiplyScalar(0.5);
    const perp = new THREE.Vector3(-dir.y, dir.x, 0).normalize();
    mid.add(perp.multiplyScalar((i % 2 ? 1 : -1) * len * (outer ? 0.06 : 0.045)));

    const curve = new THREE.QuadraticBezierCurve3(start, mid, end);
    const pts = curve.getPoints(48);

      /* build a thin ribbon so the links read as glowing wires, not hairlines */
      const positions = [];
      const colors = [];
      const indices = [];
      const half = 0.85;
      const c0 = new THREE.Color(0x1d4ed8);
      const c1 = new THREE.Color(0xbfe4ff);
      for (let k = 0; k < pts.length; k++) {
        const t = k / (pts.length - 1);
        const p = pts[k];
        const pn = pts[Math.min(k + 1, pts.length - 1)];
        const pp = pts[Math.max(k - 1, 0)];
        const tx = pn.x - pp.x, ty = pn.y - pp.y;
        const tl = Math.hypot(tx, ty) || 1;
        const nx = -ty / tl, ny = tx / tl;
        positions.push(p.x + nx * half, p.y + ny * half, 0);
        positions.push(p.x - nx * half, p.y - ny * half, 0);
        const c = c0.clone().lerp(c1, Math.pow(t, 0.7));
        colors.push(c.r, c.g, c.b, c.r, c.g, c.b);
        if (k < pts.length - 1) {
          const a = k * 2;
          indices.push(a, a + 1, a + 2, a + 1, a + 3, a + 2);
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
      geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
      geo.setIndex(indices);

      const mat = new THREE.MeshBasicMaterial({
        vertexColors: true, transparent: true, opacity: 0.8,
        blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide,
      });
      const line = new THREE.Mesh(geo, mat);
      linkGroup.add(line);
    links.push({ line, mat, curve, node: i, base: outer ? 0.55 : 0.9, phase: Math.random() * 10, outer });
  }

  function buildLinks() {
    linkGroup.clear();
    links.length = 0;
    const center = new THREE.Vector3(0, orbY, 0);
    // first layer: only the five primary agents connect straight to the core
    const inner = [];
    nodes.forEach((n, i) => {
      if (!n.active || !INNER_IDS.has(n.id)) return;
      const end = nodePoint(n);
      const dir = end.clone().sub(center).normalize();
      addLink(center.clone().add(dir.multiplyScalar(R * 1.05)), end, i, false);
      inner.push({ i, n, end, angle: Math.atan2(end.y - center.y, end.x - center.x) });
    });

    // second layer: every other app hangs off the closest first-layer agent
    nodes.forEach((n, j) => {
      if (!n.active || INNER_IDS.has(n.id) || mini) return;
      const end = nodePoint(n);
      const angle = Math.atan2(end.y - center.y, end.x - center.x);
      let parent = inner[0];
      inner.forEach((p) => {
        let d = Math.abs(angle - p.angle);
        if (d > Math.PI) d = Math.PI * 2 - d;
        const pd = Math.abs(angle - parent.angle) > Math.PI
          ? Math.PI * 2 - Math.abs(angle - parent.angle)
          : Math.abs(angle - parent.angle);
        if (d < pd) parent = p;
      });
      if (!parent) return;
      const from = parent.end.clone().add(end.clone().sub(parent.end).normalize().multiplyScalar(28));
      addLink(from, end, j, true);
    });

    // faint guides for the two layers
    [[0.175, 0.195, 0.11], [0.34, 0.31, 0.06]].forEach(([rx, ry, op]) => {
      const pts = [];
      for (let i = 0; i <= 120; i++) {
        const a = (i / 120) * Math.PI * 2;
        pts.push(new THREE.Vector3(Math.cos(a) * W * rx, Math.sin(a) * H * ry, -0.2));
      }
      linkGroup.add(new THREE.Line(
        new THREE.BufferGeometry().setFromPoints(pts),
        new THREE.LineBasicMaterial({ color: 0x6bb6ff, transparent: true, opacity: op })
      ));
    });

    // travelling sparks
    sparkGeo = new THREE.BufferGeometry();
    const sparkCount = links.length * 3;
    sparkPos = new Float32Array(sparkCount * 3);
    sparkGeo.setAttribute('position', new THREE.BufferAttribute(sparkPos, 3));
    sparkMat = new THREE.PointsMaterial({
      color: 0x8fcbff, size: 2.6, sizeAttenuation: false, transparent: true,
      opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false,
    });
    sparkPoints = new THREE.Points(sparkGeo, sparkMat);
    linkGroup.add(sparkPoints);
  }

  let sparkGeo = null, sparkPos = null, sparkMat = null, sparkPoints = null;
  let hovered = -1;

  // workflow-aware state: which wire is carrying data, and is the core speaking?
  let focusMode = false;
  let speaking = false;
  let pulseUntil = 0;
  let activeFlow = null; // { link, dir, until }

  // single bright packet that travels along the currently active wire
  const flowDot = new THREE.Mesh(
    new THREE.SphereGeometry(2.4, 10, 10),
    new THREE.MeshBasicMaterial({
      color: 0xff5b7f, transparent: true, opacity: 0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    })
  );
  flowDot.visible = false;
  world.add(flowDot);

  function layout() {
    const rect = container.getBoundingClientRect();
    W = Math.max(320, rect.width);
    H = Math.max(320, rect.height);
    renderer.setSize(W, H, false);
    camera.left = -W / 2;
    camera.right = W / 2;
    camera.top = H / 2;
    camera.bottom = -H / 2;
    camera.updateProjectionMatrix();

    R = mini
      ? Math.min(W, H) * 0.125
      : focusMode
        ? Math.min(W, H) * 0.145
        : Math.max(34, Math.min(W, H) * 0.105);

    orbY = mini ? 0 : H * 0.052;
    orbGroup.position.y = orbY;

    orb.scale.setScalar(R);
    shell.scale.setScalar(R * (focusMode ? 1.18 : 1.45));
    glow.scale.setScalar(R * (focusMode ? 2.25 : 3.0));
    halo.scale.setScalar(R * (focusMode ? 3.8 : 5.6));
    rings.scale.setScalar(R * (focusMode ? 0.78 : 1));

    // scale stars with the stage
    const sp = starGeo.getAttribute('position');
    for (let i = 0; i < STAR_N; i++) {
      sp.array[i * 3] = starPos[i * 3] * W * 0.5;
      sp.array[i * 3 + 1] = starPos[i * 3 + 1] * H * 0.5;
    }
    sp.needsUpdate = true;

    activeFlow = null; // link objects are rebuilt here; never keep stale ones
    buildLinks();
  }

  layout();

  const ro = new ResizeObserver(() => layout());
  ro.observe(container);

  /* --------------------------------------------------------------- mouse */
  const mouse = { x: 0, y: 0 };
  function onMove(e) {
    const r = container.getBoundingClientRect();
    mouse.x = ((e.clientX - r.left) / r.width - 0.5) * 2;
    mouse.y = ((e.clientY - r.top) / r.height - 0.5) * 2;
  }
  function onLeave() { mouse.x = 0; mouse.y = 0; }
  if (!mini) {
    container.addEventListener('pointermove', onMove);
    container.addEventListener('pointerleave', onLeave);
  }

  /* --------------------------------------------------------------- loop */
  let t = 0;
  function frame() {
    if (disposed) return;
    raf = requestAnimationFrame(frame);
    if (paused) return;

    const dt = Math.min(clock.getDelta(), 0.05);
    t += dt;

    orbUniforms.uTime.value = t;
    orb.rotation.y += dt * 0.14;
    orb.rotation.x = Math.sin(t * 0.2) * 0.12;
    shell.rotation.y -= dt * 0.05;
    shell.rotation.z += dt * 0.02;
    rings.rotation.z += dt * 0.05;
    rings.rotation.x = Math.sin(t * 0.3) * 0.08;

    const buzz = speaking ? 0.22 + Math.sin(t * 9) * 0.10 : 0;
    const kick = performance.now() < pulseUntil ? 0.18 : 0;
    glow.material.opacity = 0.50 + Math.sin(t * 1.2) * 0.06 + buzz + kick;
    halo.material.opacity = 0.18 + Math.sin(t * 0.8) * 0.03 + buzz * 0.55 + kick * 0.5;
    orb.scale.setScalar(R * (speaking ? 1 + Math.sin(t * 8) * 0.025 : 1));
    ringMats.forEach((m, i) => {
      m.opacity = (ringDefs[i].op + (speaking ? 0.22 + Math.sin(t * 7 + i) * 0.06 : 0)) * (focusMode ? 1.25 : 1);
    });

    // parallax
    const px = mini ? 0 : mouse.x * 8;
    const py = mini ? 0 : mouse.y * 6;
    world.position.x += (px - world.position.x) * 0.05;
    world.position.y += (-py - world.position.y) * 0.05;

    // links shimmer + sparks
    links.forEach((l, idx) => {
      const near = hovered === l.node;
      const isActive = activeFlow?.link === l;
      const dim = focusMode && !isActive ? 0.72 : 1;
      l.mat.opacity = ((isActive ? 1.15 : near ? 0.95 : l.base) + Math.sin(t * 1.4 + l.phase) * 0.07) * dim;
      if (sparkPos) {
        for (let s = 0; s < 3; s++) {
          const u = (t * (0.14 + idx * 0.004) + s / 3 + l.phase * 0.1) % 1;
          const p = l.curve.getPoint(u);
          const o = (idx * 3 + s) * 3;
          sparkPos[o] = p.x;
          sparkPos[o + 1] = p.y;
          sparkPos[o + 2] = 0.1;
        }
      }
    });
    if (sparkGeo) sparkGeo.getAttribute('position').needsUpdate = true;

    // travelling packet on the wire that matches the current AAZHI action
    linkGroup.visible = !focusMode; // live mode = the core alone

    if (!focusMode && activeFlow && performance.now() < activeFlow.until) {
      const l = activeFlow.link;
      const raw = ((performance.now() - activeFlow.start) / 900) % 1;
      const u = activeFlow.dir === 'in' ? 1 - raw : raw;
      const p = l.curve.getPoint(Math.max(0, Math.min(1, u)));
      flowDot.position.set(p.x, p.y, 1.2);
      flowDot.material.opacity = 0.95 * Math.min(1, (activeFlow.until - performance.now()) / 350);
      flowDot.visible = true;
    } else {
      activeFlow = null;
      flowDot.visible = false;
    }

    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(frame);

  /* ------------------------------------------------------------- control */
  return {
    setHover(i) { hovered = i; },
    setPaused(p) { paused = p; if (!p) clock.getDelta(); },
    /** Immersive, enlarged core. */
    setFocus(on) { focusMode = !!on; activeFlow = null; layout(); },
    /** Core glows and breathes while AAZHI is speaking. */
    setSpeaking(on) { speaking = !!on; },
    /** Send a bright packet along a link: 'out' = core→app, 'in' = app→core. */
    activity(nodeIndex, dir = 'out', ms = 1800) {
      const link = links.find((l) => l.node === nodeIndex);
      if (!link) return;
      activeFlow = { link, dir, start: performance.now(), until: performance.now() + ms };
      pulseUntil = performance.now() + 420;
    },
    pulse() { pulseUntil = performance.now() + 550; },
    dispose() {
      disposed = true;
      cancelAnimationFrame(raf);
      ro.disconnect();
      if (!mini) {
        container.removeEventListener('pointermove', onMove);
        container.removeEventListener('pointerleave', onLeave);
      }
      scene.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) {
          const mats = Array.isArray(o.material) ? o.material : [o.material];
          mats.forEach((m) => { if (m.map) m.map.dispose(); m.dispose(); });
        }
      });
      renderer.dispose();
    },
  };
}
