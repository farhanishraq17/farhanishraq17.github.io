// Neko: a small 3D cat in the corner that watches the cursor and shares facts about Ishraq.
// Everything it can say is in the three lists below. A line is [text], then any number of link label, link pairs.

const FACTS = [
  ['Did you know? Ishraq also likes to play the guitar. Ishraq’s page is called “Ishraq can’t play”, but come and judge for yourself.',
    'Watch on YouTube', 'https://www.youtube.com/@Ishraqcantplay', 'See Ishraq’s Facebook page', 'https://www.facebook.com/ishraqcantplay'],
  ['Ishraq has been chess champion of IUT three years in a row. Do not bet your snacks against him.'],
  ['Ishraq’s Kaggle team is called IUT BakeNekos. A bakeneko is a cat spirit from Japanese folklore, so of course I approve.'],
  ['Ishraq’s hackathon team is called CutiePookieUrza. It is named after someone very special to Ishraq. I know who, but a good cat keeps secrets.'],
  ['Ishraq has a very soft corner for cats. All cats. But let us be honest, he likes me the most.'],
  ['Ishraq trains AI models. I trained Ishraq. Guess which one of us got better results.'],
  ['I beat Ishraq at chess once. I pushed Ishraq’s king off the table.'],
  ['Why do I keep staring at your cursor? They told me it was a mouse.'],
];

const IDEAS = [
  ['Want to see a hackathon winner? Probaho helps a water utility find leaks, and it won NeuraHack 2026.', 'See the projects', 'projects.html'],
  ['MediBridge has a live demo, and its mascot is a bird in a doctor’s coat. I am trying not to be jealous.', 'Open the demo', 'https://medibridge-tan-three.vercel.app'],
  ['Do you work on agents or vision-language models? Ishraq is looking for research collaborators.', 'Say hello', 'mailto:farhanishraq777@gmail.com'],
  ['In a hurry? The CV has everything on it.', 'Open the CV', 'assets/CV/main.pdf'],
];

// Said when the cursor rests on something. The first selector that matches wins.
const HOVER = [
  ['.award-banner', 'Three awards for one paper. I would like three treats.'],
  ['.profile-photo', 'That is my human. Good fur, a bit short.'],
  ['.visitor-map', 'One of those dots could be you!'],
  ['a[href$="main.pdf"]', 'Ooh, the CV. It smells like fresh paper.'],
  ['a[href*="kaggle.com"]', 'Kaggle! That is where the medals come from.'],
  ['a[href*="scholar.google"], a[href*="arxiv.org"]', 'Papers! Great for reading, even better for sitting on.'],
  ['a[href*="github.com"]', 'Code lives here. I may have walked on the keyboard once.'],
  ['a[href*="linkedin.com"]', 'LinkedIn! Humans dress up for it. I already have a scarf.'],
  ['a[href*="devpost.com"]', 'Hackathon projects live here. Not one of them is a laser pointer. Yet.'],
  ['a[href*="orcid.org"]', 'This number proves which Ishraq wrote the paper. I just use a paw print.'],
  ['a[href*="researchgate.net"]', 'More papers! I asked for bigger ones. For napping.'],
  ['a[href^="mailto:"]', 'Go on, write to him. He is friendly.'],
];

const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
const store = (s, k, v) => { try { return v === undefined ? s.getItem(k) : s.setItem(k, v); } catch { return null; } };

// ---------- Speech bubble ----------

const root = document.createElement('aside');
root.className = 'neko';
root.setAttribute('aria-label', 'Neko, the site cat');
root.innerHTML = `
  <div class="neko-bubble" hidden>
    <button type="button" class="neko-close" aria-label="Close">&times;</button>
    <p role="status"></p>
    <div class="neko-links"></div>
    <div class="neko-actions">
      <button type="button" data-do="fact">Tell me a fact</button>
      <button type="button" data-do="idea">What should I see?</button>
      <button type="button" data-do="nap">Nap time</button>
    </div>
  </div>
  <span class="neko-purr" aria-hidden="true">purrr ♥</span>
  <button type="button" class="neko-cat"></button>`;
const bubble = root.querySelector('.neko-bubble');
const text = bubble.querySelector('p');
const links = bubble.querySelector('.neko-links');
const cat = root.querySelector('.neko-cat');

let asleep = store(localStorage, 'neko-nap') === '1';
const STAY = 5000; // how long a reply stays up, in ms
let talkUntil = 0, happyUntil = 0, purrUntil = 0, lastSpoke = 0, hideTimer, inBubble = false;

// Deal each list in random order, and reshuffle only when it runs out.
const deck = (lines) => {
  let left = [];
  return () => (left.length ? left : (left = [...lines].sort(() => Math.random() - 0.5))).pop();
};
const nextFact = deck(FACTS), nextIdea = deck(IDEAS);
const chat = () => (Math.random() < 0.5 ? nextFact() : nextIdea());

function say([line, ...pairs]) {
  text.textContent = line;
  links.replaceChildren();
  for (let i = 0; i < pairs.length; i += 2) {
    const a = document.createElement('a');
    a.textContent = pairs[i] + ' →';
    a.href = pairs[i + 1];
    links.append(a);
  }
  bubble.hidden = false;
  lastSpoke = Date.now();
  talkUntil = performance.now() + Math.min(line.length * 35, 2600);
  hideSoon();
}
function hush() { clearTimeout(hideTimer); bubble.hidden = true; inBubble = false; talkUntil = 0; }
// Never close it under someone who is about to use its buttons, with the mouse or the keyboard.
function hideSoon() {
  clearTimeout(hideTimer);
  hideTimer = setTimeout(() => (inBubble || bubble.querySelector(':focus-visible') ? hideSoon() : hush()), STAY);
}
function nap(on) {
  asleep = on;
  store(localStorage, 'neko-nap', on ? '1' : '0');
  cat.setAttribute('aria-label', on ? 'Wake Neko the cat' : 'Talk to Neko the cat');
  draw?.();
}

cat.addEventListener('click', () => {
  happyUntil = performance.now() + 1200;
  clearTimeout(hoverTimer);
  if (asleep) { nap(false); say(['Mrrp? I am awake! What did I miss?']); }
  else say(chat());
});
bubble.addEventListener('click', (e) => {
  const what = e.target.dataset.do;
  if (what === 'fact') say(nextFact());
  if (what === 'idea') say(nextIdea());
  if (what === 'nap') { hush(); nap(true); cat.focus(); }
  if (e.target.closest('.neko-close')) { hush(); cat.focus(); }
});
root.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !bubble.hidden) { hush(); cat.focus(); } });
bubble.addEventListener('pointerenter', () => { inBubble = true; });
bubble.addEventListener('pointerleave', () => { inBubble = false; hideSoon(); });

// Reply every time the mouse rests on something from HOVER, or on the cat itself.
const CAT = [];
let hoverTimer, hovered;
document.addEventListener('pointerover', (e) => {
  if (e.pointerType === 'touch') return;
  const rule = cat.contains(e.target) ? CAT : root.contains(e.target) ? undefined : HOVER.find(([selector]) => e.target.closest?.(selector));
  if (rule === hovered) return;
  hovered = rule;
  clearTimeout(hoverTimer);
  if (!rule || asleep || (rule === CAT && !bubble.hidden)) return;
  // The short wait skips things the mouse is only passing over.
  hoverTimer = setTimeout(() => say(rule === CAT ? chat() : [rule[1]]), 120);
});
document.documentElement.addEventListener('pointerleave', () => { hovered = undefined; clearTimeout(hoverTimer); });

// Purr every 10 to 15 seconds: happy eyes, a little shiver and a floating "purrr".
const purrTag = root.querySelector('.neko-purr');
function purrLater() {
  setTimeout(() => {
    if (!asleep && !document.hidden) {
      purrUntil = performance.now() + 2200;
      if (bubble.hidden) purrTag.animate([{ opacity: 0, translate: '0 8px' }, { opacity: 1, translate: '0 0', offset: 0.2 }, { opacity: 1, offset: 0.75 }, { opacity: 0, translate: '0 -10px' }], 2200);
    }
    purrLater();
  }, 10000 + Math.random() * 5000);
}

// Greet once per visit, then offer at most two unprompted facts per page.
let unprompted = 0;
function speakUp() {
  if (asleep || document.hidden || !bubble.hidden || Date.now() - lastSpoke < 30000 || unprompted++ >= 2) return;
  say(nextFact());
}

// ---------- 3D cat ----------

let draw;

async function buildCat() {
  const T = await import('https://cdn.jsdelivr.net/npm/three@0.169.0/build/three.module.min.js');

  const FUR = '#ffa64c', STRIPE = '#e27f2b', CREAM = '#fff3e2', HOODIE = '#f6e2cb', JACKET = '#4f4344',
    RED = '#d92b3a', CRIMSON = '#a5122d', TEAL = '#2b8c86', PINK = '#ffb9a8', INK = '#4a2a1c';

  const renderer = new T.WebGLRenderer({ alpha: true, antialias: true });
  // The canvas is tiny, so always draw at 2x or more: fine fur needs the extra pixels.
  renderer.setPixelRatio(Math.max(2, Math.min(devicePixelRatio, 3)));
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(22, 0.84, 1, 30);
  camera.position.set(0, 2.3, 12);
  camera.lookAt(0, 1.83, 0);
  scene.add(new T.HemisphereLight('#fffaf4', '#ffdcc0', 2.4));
  const sun = new T.DirectionalLight('#fff6ea', 1.5);
  sun.position.set(-3, 5, 6);
  scene.add(sun);

  // Clothes are flat, cartoon-shaded and outlined. Fur is soft-shaded and grows its own edge.
  const ramp = new T.DataTexture(new Uint8Array([165, 220, 255]), 3, 1, T.RedFormat);
  ramp.needsUpdate = true;
  const toon = (color, map = null) => new T.MeshToonMaterial({ color: map ? '#fff' : color, map, gradientMap: ramp });
  const soft = (color, map = null) => new T.MeshLambertMaterial({ color: map ? '#fff' : color, map });
  const ink = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });

  // Adds a mesh, plus (if outline > 0) a slightly inflated dark shell behind it that reads as an ink line.
  function part(parent, geometry, material, [x, y, z] = [0, 0, 0], [rx, ry, rz] = [0, 0, 0], outline = 0.02) {
    const mesh = new T.Mesh(geometry, material);
    mesh.position.set(x, y, z);
    mesh.rotation.set(rx, ry, rz);
    if (outline) {
      const shell = geometry.clone(), p = shell.attributes.position, n = shell.attributes.normal;
      for (let i = 0; i < p.count; i++) {
        p.setXYZ(i, p.getX(i) + n.getX(i) * outline, p.getY(i) + n.getY(i) * outline, p.getZ(i) + n.getZ(i) * outline);
      }
      mesh.add(new T.Mesh(shell, ink));
    }
    parent.add(mesh);
    return mesh;
  }
  // The sphere's seam is turned to the back, where nobody sees it.
  const sphere = (x, y, z, detail = 30) => new T.SphereGeometry(1, detail, Math.round(detail * 0.7)).rotateY(-Math.PI / 2).scale(x, y, z);
  const ball = (x, y, z) => { const g = sphere(x, y, z); g.computeVertexNormals(); return g; };

  // Shell fur: the same mesh drawn many times, each copy a little further out and with fewer strands
  // left, so the layers add up to tapering hairs. `length` is a number or a function of the position.
  function furry(parent, geometry, material, position, rotation, length, { layers = 26, density = 25, droop = 0.35 } = {}) {
    const mesh = part(parent, geometry, material, position, rotation, 0);
    const coat = geometry.clone(), p = coat.attributes.position;
    const lengths = new Float32Array(p.count), heights = new Float32Array(layers);
    for (let i = 0; i < p.count; i++) lengths[i] = typeof length === 'number' ? length : length(p.getX(i), p.getY(i), p.getZ(i));
    for (let i = 0; i < layers; i++) heights[i] = (i + 1) / layers;
    coat.setAttribute('aLength', new T.BufferAttribute(lengths, 1));
    coat.setAttribute('aHeight', new T.InstancedBufferAttribute(heights, 1));
    const hair = material.clone();
    hair.onBeforeCompile = (shader) => {
      shader.uniforms.uDensity = { value: density };
      shader.uniforms.uDroop = { value: droop };
      shader.vertexShader = `attribute float aLength, aHeight; uniform float uDroop;
        varying float vHeight, vLength; varying vec3 vRoot;\n` + shader.vertexShader.replace('#include <begin_vertex>', `
        #include <begin_vertex>
        vRoot = position; vHeight = aHeight;
        float tuft = 1. + .38 * sin(position.x * 11. + position.y * 5.) * sin(position.y * 13. - position.z * 9.);
        vLength = aLength * tuft;
        transformed += normal * vLength * aHeight;
        transformed.y -= vLength * uDroop * aHeight * aHeight;`);
      shader.fragmentShader = `uniform float uDensity; varying float vHeight, vLength; varying vec3 vRoot;
        float hash(vec3 p) { p = fract(p * .3183 + .1); p *= 17.; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }\n` +
        shader.fragmentShader.replace('#include <map_fragment>', `
        #include <map_fragment>
        vec3 cell = vRoot * uDensity;
        vec3 id = floor(cell);
        // Nudge each hair off its grid spot, or the coat looks like scales.
        vec3 nudge = .55 * (vec3(hash(id + 7.), hash(id + 19.), hash(id + 31.)) - .5);
        float strand = .3 + .7 * hash(id);
        if (vLength < .012 || length(fract(cell) - .5 - nudge) > .85 * (1. - vHeight / strand)) discard;
        diffuseColor.rgb *= mix(vec3(.96, .87, .78), vec3(1.1), vHeight);`);
    };
    const shells = new T.InstancedMesh(coat, hair, layers);
    for (let i = 0; i < layers; i++) shells.setMatrixAt(i, new T.Matrix4());
    shells.frustumCulled = false;
    mesh.add(shells);
    return mesh;
  }
  const smooth = (a, b, v) => { const t = Math.max(0, Math.min(1, (v - a) / (b - a))); return t * t * (3 - 2 * t); };

  // A canvas painted in model units (y up) and projected straight onto the front of a mesh.
  function painted(geometry, w, h, px = 512) {
    const canvas = document.createElement('canvas');
    canvas.width = px; canvas.height = Math.round(px * h / w);
    const c = canvas.getContext('2d');
    c.setTransform(canvas.width / w, 0, 0, -canvas.height / h, canvas.width / 2, canvas.height / 2);
    const p = geometry.attributes.position, uv = geometry.attributes.uv;
    for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / w + 0.5, p.getY(i) / h + 0.5);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    map.generateMipmaps = false;
    map.minFilter = T.LinearFilter;
    return { c, map, canvas };
  }
  function leaf(c, x0, y0, x1, y1, w) {
    const mx = (x0 + x1) / 2, my = (y0 + y1) / 2, l = Math.hypot(x1 - x0, y1 - y0), nx = -(y1 - y0) / l * w, ny = (x1 - x0) / l * w;
    c.beginPath();
    c.moveTo(x0, y0);
    c.quadraticCurveTo(mx + nx, my + ny, x1, y1);
    c.quadraticCurveTo(mx - nx, my - ny, x0, y0);
    c.fill();
  }
  const oval = (c, x, y, rx, ry) => { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2); };
  function paw(c, x, y, s) {
    oval(c, x, y - 0.12 * s, 0.3 * s, 0.24 * s); c.fill();
    for (const [dx, dy] of [[-0.36, 0.14], [-0.14, 0.36], [0.14, 0.36], [0.36, 0.14]]) { oval(c, x + dx * s, y + dy * s, 0.11 * s, 0.15 * s); c.fill(); }
  }

  // A fluffy crimson mat. It is not part of the body, so it stays still while the cat breathes.
  furry(scene, ball(1.62, 0.05, 1.05), soft(CRIMSON), [-0.02, -0.06, 0.2], [0, 0, 0], 0.09, { layers: 16, droop: 0 });

  const body = new T.Group();
  body.position.x = -0.18; // leaves room for the tail to swing
  scene.add(body);

  // Haunches, feet and a bushy tail
  for (const s of [-1, 1]) {
    furry(body, ball(0.52, 0.48, 0.58), soft(FUR), [s * 0.62, 0.48, -0.05], [0, 0, 0], 0.15);
    furry(body, ball(0.24, 0.16, 0.3), soft(CREAM), [s * 0.8, 0.16, 0.55], [0, 0, 0], 0.05, { layers: 14 });
  }
  const tail = new T.Group();
  tail.position.set(0.5, 0.3, -0.5);
  body.add(tail);
  const curve = new T.CatmullRomCurve3([[0, 0, 0], [0.62, 0.02, -0.1], [1.02, 0.16, 0.2], [1.06, 0.66, 0.4], [0.86, 1.12, 0.36]].map((p) => new T.Vector3(...p)));
  const tailCanvas = document.createElement('canvas');
  tailCanvas.width = 256; tailCanvas.height = 4;
  const tc = tailCanvas.getContext('2d');
  tc.fillStyle = FUR; tc.fillRect(0, 0, 256, 4);
  tc.fillStyle = STRIPE; for (const x of [96, 142, 188]) tc.fillRect(x, 0, 20, 4);
  tc.fillStyle = CREAM; tc.fillRect(230, 0, 26, 4);
  const tailMap = new T.CanvasTexture(tailCanvas);
  tailMap.colorSpace = T.SRGBColorSpace;
  // Swell the tube towards the tip, then close it, for a feather-duster shape.
  const tube = new T.TubeGeometry(curve, 60, 0.2, 24), tp = tube.attributes.position, ring = new T.Vector3();
  for (let i = 0; i < tp.count; i++) {
    const u = Math.floor(i / 25) / 60, k = (0.7 + 0.55 * smooth(0.1, 0.7, u)) * Math.sqrt(1 - smooth(0.72, 1.001, u) * 0.98);
    curve.getPointAt(u, ring);
    tp.setXYZ(i, ring.x + (tp.getX(i) - ring.x) * k, ring.y + (tp.getY(i) - ring.y) * k, ring.z + (tp.getZ(i) - ring.z) * k);
  }
  furry(tail, tube, soft(FUR, tailMap), [0, 0, 0], [0, 0, 0], 0.2, { droop: -0.1 });

  // Jacket over a cream hoodie
  const torso = ball(0.82, 0.84, 0.68);
  const front = painted(torso, 1.8, 2);
  front.c.fillStyle = JACKET; front.c.fillRect(-1, -1, 2, 2);
  front.c.fillStyle = HOODIE;
  front.c.beginPath(); front.c.moveTo(-0.46, 1); front.c.quadraticCurveTo(-0.2, 0, -0.3, -1); front.c.lineTo(0.3, -1); front.c.quadraticCurveTo(0.2, 0, 0.46, 1); front.c.fill();
  part(body, torso, toon(JACKET, front.map), [0, 0.86, 0]);
  part(body, ball(1.28, 0.56, 0.6), toon(HOODIE), [0, 1.46, -0.42]);
  // Winter scarf: a thick loop, and one striped end hanging down the chest
  part(body, new T.TorusGeometry(0.64, 0.2, 16, 40).rotateX(Math.PI / 2), toon(RED), [0, 1.34, 0.08], [0.2, 0, 0]);
  const scarfEnd = new T.CapsuleGeometry(0.17, 0.5, 8, 24).scale(1, 1, 0.5);
  const knit = painted(scarfEnd, 0.4, 0.9, 128);
  knit.c.fillStyle = RED; knit.c.fillRect(-1, -1, 2, 2);
  knit.c.fillStyle = CREAM; for (const y of [-0.2, -0.32]) knit.c.fillRect(-1, y, 2, 0.06);
  part(body, scarfEnd, toon(RED, knit.map), [0.2, 0.92, 0.8], [-0.12, 0, 0.12]);

  // Front legs: sleeve, red band, forearm, paw
  for (const s of [-1, 1]) {
    const arm = new T.Group();
    arm.position.set(s * 0.64, 1.2, 0.2);
    arm.rotation.set(-0.42, 0, s * -0.22);
    body.add(arm);
    part(arm, new T.CapsuleGeometry(0.28, 0.5, 8, 24), toon(JACKET), [0, -0.36, 0]);
    part(arm, new T.CylinderGeometry(0.29, 0.29, 0.13, 28, 1, true), toon(RED), [0, -0.44, 0], [0, 0, 0], 0);
    furry(arm, new T.CapsuleGeometry(0.17, 0.24, 8, 24), soft(FUR), [0, -0.8, 0], [0, 0, 0], 0.07, { layers: 14 });
    furry(body, ball(0.25, 0.18, 0.29), soft(CREAM), [s * 0.4, 0.17, 0.82], [0, 0, 0], 0.055, { layers: 14 });
    for (const dx of [-0.075, 0.075]) {
      part(body, new T.CapsuleGeometry(0.011, 0.07, 3, 8), new T.MeshBasicMaterial({ color: '#b98466' }), [s * 0.4 + dx, 0.15, 1.15], [-0.35, 0, 0], 0);
    }
  }

  // Headphones resting on the neck
  part(body, new T.TorusGeometry(0.76, 0.07, 12, 40, Math.PI).rotateX(-Math.PI / 2), toon(TEAL), [0, 1.36, 0.12]);
  for (const s of [-1, 1]) {
    const cup = new T.Group();
    cup.position.set(s * 0.76, 1.2, 0.62);
    cup.rotation.set(0.05, s * 0.6, 0);
    body.add(cup);
    part(cup, ball(0.29, 0.29, 0.18), toon(TEAL));
    part(cup, new T.TorusGeometry(0.215, 0.042, 12, 40), toon(CREAM), [0, 0, 0.12], [0, 0, 0], 0);
    const badge = new T.CircleGeometry(0.2, 32);
    const emblem = painted(badge, 0.42, 0.42, 128);
    emblem.c.fillStyle = TEAL; emblem.c.fillRect(-1, -1, 2, 2);
    emblem.c.fillStyle = CREAM; paw(emblem.c, 0, -0.01, 0.3);
    part(cup, badge, toon(TEAL, emblem.map), [0, 0, 0.182], [0, 0, 0], 0);
  }

  // Head: a wide, chubby-cheeked sphere with the face painted on. Kitten proportions are what make it
  // cute: a big head, and big eyes set low and wide.
  const EYE = { x: 0.5, y: -0.05, rx: 0.27, ry: 0.31 };
  const neck = new T.Group();
  neck.position.set(0, 1.5, 0.08);
  neck.scale.setScalar(1.12);
  body.add(neck);
  const skull = sphere(1.14, 0.9, 0.9, 60);
  const sp = skull.attributes.position;
  for (let i = 0; i < sp.count; i++) {
    const x = sp.getX(i), y = sp.getY(i), z = sp.getZ(i);
    if (z > 0) sp.setZ(i, z + 0.12 * Math.exp(-(x * x / 0.09 + (y + 0.36) ** 2 / 0.04)));
    sp.setX(i, x * (1 + 0.1 * Math.exp(-((y + 0.34) ** 2) / 0.12)));
  }
  skull.computeVertexNormals();
  const face = painted(skull, 3, 2.6, 768);
  const HEAD_Y = 0.72;
  furry(neck, skull, soft(FUR, face.map), [0, HEAD_Y, 0], [0, 0, 0], (x, y, z) => {
    const cheek = smooth(0.55, 1.1, Math.abs(x)) * smooth(0.25, -0.25, y);
    const crown = smooth(0.6, 0.88, y) * smooth(0.4, 0.05, Math.abs(x));
    const coat = 0.13 + 0.17 * cheek + 0.14 * crown;
    if (z < 0) return coat;
    // Keep the fur short around the eyes, nose and mouth so the expression stays clear.
    const eye = ((Math.abs(x) - EYE.x) / (EYE.rx + 0.05)) ** 2 + ((y - EYE.y) / (EYE.ry + 0.05)) ** 2;
    const mouth = (x / 0.27) ** 2 + ((y + 0.38) / 0.19) ** 2;
    return coat * Math.min(smooth(1, 2.2, eye), smooth(0.9, 2.6, mouth));
  });
  part(neck, ball(0.075, 0.05, 0.05), toon('#f08a7c'), [0, HEAD_Y - 0.27, 0.975], [0, 0, 0], 0);
  const ears = [-1, 1].map((s) => {
    const ear = new T.Group();
    ear.position.set(s * 0.68, HEAD_Y + 0.58, 0);
    ear.rotation.z = s * -0.42;
    neck.add(ear);
    // A lathe gives the ear a soft rounded tip where a cone would be a spike.
    const outline = [[0.4, -0.1], [0.4, 0.05], [0.34, 0.25], [0.24, 0.45], [0.13, 0.6], [0.05, 0.665], [0, 0.68]].map((p) => new T.Vector2(...p));
    const cone = (k, flat) => { const g = new T.LatheGeometry(new T.SplineCurve(outline).getPoints(24), 40).scale(k, k, k * flat); g.computeVertexNormals(); return g; };
    furry(ear, cone(1, 0.5), soft(FUR), [0, 0, 0], [0, 0, 0], 0.075, { layers: 16, droop: -0.2 });
    part(ear, cone(0.68, 0.5), soft(PINK), [0, 0.05, 0.15], [0, 0, 0], 0);
    furry(ear, ball(0.2, 0.1, 0.06), soft(CREAM), [s * -0.06, 0.02, 0.24], [0, 0, 0], 0.24, { droop: -0.9 });
    return ear;
  });
  for (const s of [-1, 1]) for (const [dy, tilt] of [[0.05, 0.12], [-0.05, -0.05]]) {
    part(neck, new T.CylinderGeometry(0.004, 0.011, 0.46, 6).rotateZ(-Math.PI / 2), new T.MeshBasicMaterial({ color: '#b08a72' }),
      [s * 1.06, HEAD_Y - 0.36 + dy, 0.7], [0, s > 0 ? -0.25 : Math.PI + 0.25, s > 0 ? tilt : -tilt], 0);
  }

  // The coat never changes, so paint it once and stamp it under the eyes and mouth.
  const fur = document.createElement('canvas');
  fur.width = face.canvas.width; fur.height = face.canvas.height;
  {
    const c = fur.getContext('2d');
    c.setTransform(face.c.getTransform());
    c.fillStyle = FUR; c.fillRect(-2, -2, 4, 4);
    c.fillStyle = CREAM;
    c.beginPath(); c.moveTo(0, 0.34);
    c.bezierCurveTo(0.08, 0, 0.2, -0.2, 0.5, -0.3); c.bezierCurveTo(1.05, -0.42, 1.0, -0.9, 0.7, -1.3);
    c.lineTo(-0.7, -1.3); c.bezierCurveTo(-1.0, -0.9, -1.05, -0.42, -0.5, -0.3); c.bezierCurveTo(-0.2, -0.2, -0.08, 0, 0, 0.34);
    c.fill();
    c.fillStyle = STRIPE;
    leaf(c, 0, 1.05, 0, 0.46, 0.1);
    for (const s of [-1, 1]) {
      leaf(c, s * 0.3, 1.0, s * 0.21, 0.5, 0.09);
      leaf(c, s * 0.62, 0.92, s * 0.44, 0.52, 0.07);
      leaf(c, s * 1.45, 0.1, s * 0.92, -0.04, 0.08);
      leaf(c, s * 1.45, -0.2, s * 0.96, -0.22, 0.08);
      const blush = c.createRadialGradient(s * 0.76, -0.4, 0, s * 0.76, -0.4, 0.2);
      blush.addColorStop(0, 'rgba(255, 120, 110, .55)'); blush.addColorStop(1, 'rgba(255, 120, 110, 0)');
      c.fillStyle = blush; c.fillRect(s * 0.76 - 0.2, -0.6, 0.4, 0.4);
      c.fillStyle = STRIPE;
    }
  }

  let painting = '';
  function paintFace(ex, ey, open, mood, mouth) {
    const key = [ex.toFixed(2), ey.toFixed(2), open.toFixed(1), mood, mouth].join();
    if (key === painting) return;
    painting = key;
    const { c, canvas } = face;
    c.save(); c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(fur, 0, 0, canvas.width, canvas.height); c.restore();
    c.lineCap = c.lineJoin = 'round';
    c.strokeStyle = INK;
    for (const s of [-1, 1]) {
      const x = s * EYE.x, y = EYE.y, rx = EYE.rx, ry = EYE.ry * open;
      if (mood !== 'awake' || open < 0.25) {
        const bend = mood === 'happy' ? 0.2 : -0.14;
        c.lineWidth = 0.055;
        c.beginPath(); c.moveTo(x - 0.22, y - bend / 2); c.quadraticCurveTo(x, y + bend, x + 0.22, y - bend / 2); c.stroke();
        continue;
      }
      c.save();
      oval(c, x, y, rx, ry); c.fillStyle = '#fffaf3'; c.fill(); c.clip();
      const ix = x + ex * 0.09, iy = y + ey * 0.085;
      const iris = c.createLinearGradient(0, iy + 0.25, 0, iy - 0.25);
      iris.addColorStop(0, '#8f3f08'); iris.addColorStop(0.45, '#e8860f'); iris.addColorStop(1, '#ffd257');
      oval(c, ix, iy, 0.252, 0.292); c.fillStyle = iris; c.fill(); c.lineWidth = 0.016; c.stroke();
      oval(c, ix, iy + 0.01, 0.145, 0.19); c.fillStyle = '#2a1510'; c.fill();
      c.fillStyle = '#fff';
      oval(c, ix - 0.085, iy + 0.11, 0.07, 0.08); c.fill();
      oval(c, ix + 0.095, iy - 0.1, 0.036, 0.04); c.fill();
      c.restore();
      c.lineWidth = 0.014; oval(c, x, y, rx, ry); c.stroke();
      c.lineWidth = 0.055;
      c.beginPath(); c.ellipse(x, y, rx, ry, 0, Math.PI * 0.1, Math.PI * 0.9); c.stroke();
    }
    c.lineWidth = 0.026;
    if (mouth) {
      oval(c, 0, -0.46, 0.075, 0.03 + 0.04 * mouth); c.fillStyle = '#ee7b72'; c.fill(); c.stroke();
    }
    c.beginPath();
    c.moveTo(-0.13, -0.4); c.quadraticCurveTo(-0.065, -0.47, 0, -0.39); c.quadraticCurveTo(0.065, -0.47, 0.13, -0.4);
    c.moveTo(0, -0.39); c.lineTo(0, -0.31);
    c.stroke();
    face.map.needsUpdate = true;
  }

  // ---------- Looking around ----------

  const goal = { x: -0.3, y: 0.2 }, now = { x: -0.3, y: 0.2 };
  const clamp = (v) => Math.max(-1, Math.min(1, v));
  function lookAt(e) {
    const r = cat.getBoundingClientRect();
    goal.x = clamp((e.clientX - (r.left + r.width * 0.44)) / 420);
    goal.y = clamp(((r.top + r.height * 0.36) - e.clientY) / 380);
    if (reduced) draw();
  }
  addEventListener('pointermove', lookAt, { passive: true });
  addEventListener('pointerdown', lookAt, { passive: true });

  let blinkAt = 2000;
  draw = (t = performance.now()) => {
    const ease = reduced ? 1 : 0.16;
    const tx = asleep ? 0 : goal.x, ty = asleep ? -0.5 : goal.y;
    now.x += (tx - now.x) * ease;
    now.y += (ty - now.y) * ease;
    const mood = asleep ? 'asleep' : t < Math.max(happyUntil, purrUntil) ? 'happy' : 'awake';
    let open = 1, mouth = 0;
    if (!reduced) {
      neck.rotation.set(-now.y * 0.3, now.x * 0.6, asleep ? 0.12 : -now.x * 0.06);
      const breath = Math.sin(t / (asleep ? 900 : 620));
      body.position.x = -0.18 + (t < purrUntil ? Math.sin(t * 0.09) * 0.014 : 0);
      body.scale.set(1 - breath * 0.004, 1 + breath * 0.008, 1);
      tail.rotation.set(0, Math.sin(t / 900) * (asleep ? 0.03 : 0.16), Math.sin(t / 700) * (asleep ? 0.01 : 0.05));
      ears.forEach((ear, i) => { ear.rotation.x = Math.max(0, Math.sin(t / 1700 + i * 2.1) - 0.93) * 3; });
      if (t > blinkAt) open = Math.min(1, Math.abs(t - blinkAt - 90) / 90);
      if (t > blinkAt + 180) blinkAt = t + 2200 + Math.random() * 3500;
      if (t < talkUntil) mouth = Math.round(1 + Math.sin(t / 70));
    }
    // The eyes travel further than the head, so the gaze lands on the cursor first.
    paintFace(clamp(goal.x * 1.6), clamp(goal.y * 1.6), open, mood, mouth);
    renderer.render(scene, camera);
  };

  function resize() {
    renderer.setSize(cat.clientWidth, cat.clientHeight, false);
    draw();
  }
  cat.append(renderer.domElement);
  resize();
  addEventListener('resize', resize);
  if (reduced) return;

  // 30 frames a second is plenty for a cat. The browser pauses this while the tab is hidden.
  let last = 0;
  requestAnimationFrame(function loop(t) {
    requestAnimationFrame(loop);
    if (t - last < 32) return;
    last = t;
    draw(t);
  });
}

async function start() {
  document.body.append(root);
  document.body.classList.add('has-neko');
  // No WebGL or no network: the bubble still works, with a plain cat to click.
  try { await buildCat(); } catch (error) { console.warn('Neko could not load in 3D:', error); cat.textContent = '🐱'; }
  nap(asleep);
  root.classList.add('is-ready');
  if (!asleep && !store(sessionStorage, 'neko-met')) {
    store(sessionStorage, 'neko-met', '1');
    setTimeout(() => { if (bubble.hidden && !asleep) say(['Hi, I am Neko! I keep an eye on this site for Ishraq. Click me for a fact or two.']); }, 1500);
  }
  setInterval(speakUp, 45000);
  if (!reduced) purrLater();
}
if (document.readyState === 'complete') start(); else addEventListener('load', start);
