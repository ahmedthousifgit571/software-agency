import * as THREE from 'three';
import type { works } from '@/content/site';

type Work = (typeof works)[number];

export type StageInsets = { top: number; right: number; bottom: number; left: number; poster: number };
export type StageFrame = { position: number; velocity: number; enter: number; dt: number };

// Phones: a lighter scene, images sized for a phone window, and a way out if the GPU still can't keep up.
export type StageOptions = {
  compact?: boolean;
  imageFor?: (work: Work) => string;
  onStruggling?: () => void;
};

export type WorksStage = {
  setInsets: (insets: StageInsets) => void;
  setPointer: (nx: number, ny: number, inside: boolean) => void;
  pick: (nx: number, ny: number) => boolean;
  render: (frame: StageFrame) => boolean;
  destroy: () => void;
};

const FOV = 30;
const REST = 5; // How far the camera stops from a card.
const GAP = 7.5; // Depth between one project and the next.
const POSTER_BACK = 1.8;
const CARD_RATIO = 1.6; // Every image in public/works is 1600x1000.
const CORNER = 0.03;
const DUST_COUNT = 900;
const POSTER_HEIGHT = 420;
const POSTER_STRETCH = 1.15; // Matches the .poster utility's vertical stretch.
const STRUGGLE_FRAME_MS = 50; // Under 20 frames a second.
const STRUGGLE_FRAMES = 70;

const { clamp, lerp, smoothstep } = THREE.MathUtils;
const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

// Shaders here write display colours directly, so hex values stay as they are rather than going linear.
const raw = (hex: string) => new THREE.Color().setStyle(hex, THREE.NoColorSpace);
const WHITE = new THREE.Color(1, 1, 1);

// The flight path. The camera swings between these, so every project arrives from a different side.
const pathX = (i: number) => Math.sin(i * 2.3) * 1.5;
const pathY = (i: number) => Math.cos(i * 1.7) * 0.45;

const ROUNDED_BOX = /* glsl */ `
  float roundedBox(vec2 p, vec2 size, float radius) {
    vec2 q = abs(p) - size + radius;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - radius;
  }
`;

const FLAT_VERTEX = /* glsl */ `
  uniform vec2 uSize;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * uSize, 0.0, 1.0);
  }
`;

/* --- The project window: bends as it flies, ripples under the pointer, burns away as it passes --- */
function buildCard(geometry: THREE.BufferGeometry, accent: THREE.Color, seed: number) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: null },
      uSize: { value: new THREE.Vector2(1, 1) },
      uPointer: { value: new THREE.Vector2(0.5, 0.5) },
      uAccent: { value: accent },
      uBend: { value: 0 },
      uHover: { value: 0 },
      uLoaded: { value: 0 },
      uDim: { value: 1 },
      uOpacity: { value: 1 },
      uDissolve: { value: 0 },
      uShift: { value: 0 },
      uTime: { value: 0 },
      uSeed: { value: seed },
    },
    vertexShader: /* glsl */ `
      uniform vec2 uSize;
      uniform vec2 uPointer;
      uniform float uBend;
      uniform float uHover;
      varying vec2 vUv;

      void main() {
        vUv = uv;
        vec2 aspect = vec2(uSize.x / uSize.y, 1.0);
        vec2 fromCentre = (uv - 0.5) * aspect;
        vec2 fromPointer = (uv - uPointer) * aspect;

        vec3 p = vec3(position.xy * uSize, 0.0);
        // A sheet of glass flexes as it flies, and lifts toward the pointer.
        p.z += uBend * dot(fromCentre, fromCentre);
        p.z += exp(-dot(fromPointer, fromPointer) * 14.0) * uHover * 0.09;

        gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec2 uSize;
      uniform vec2 uPointer;
      uniform vec3 uAccent;
      uniform float uHover;
      uniform float uLoaded;
      uniform float uDim;
      uniform float uOpacity;
      uniform float uDissolve;
      uniform float uShift;
      uniform float uTime;
      uniform float uSeed;
      varying vec2 vUv;

      ${ROUNDED_BOX}

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        f = f * f * (3.0 - 2.0 * f);
        return mix(mix(hash(i), hash(i + vec2(1.0, 0.0)), f.x), mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), f.x), f.y);
      }

      void main() {
        float edge = roundedBox((vUv - 0.5) * uSize, uSize * 0.5, ${CORNER.toFixed(3)});
        float soft = fwidth(edge);
        float shape = 1.0 - smoothstep(-soft, soft, edge);
        if (shape < 0.002) discard;

        vec2 aspect = vec2(uSize.x / uSize.y, 1.0);
        vec2 rel = (vUv - uPointer) * aspect;
        float dist = length(rel);
        vec2 dir = rel / max(dist, 0.0001);
        float lens = exp(-dist * 6.5) * uHover;

        // A lens that ripples out from the pointer. The colours split around it, and as the window moves.
        vec2 uv = vUv + dir * sin(dist * 38.0 - uTime * 4.5) * lens * 0.006;
        vec2 split = dir * lens * 0.0035 + vec2(0.0, uShift * 0.012);
        vec3 color = vec3(texture2D(uMap, uv + split).r, texture2D(uMap, uv).g, texture2D(uMap, uv - split).b);
        color = mix(uAccent * 0.16 + 0.03, color, uLoaded);

        // Glass: a soft sheen under the pointer and a bright hairline around the rim.
        color += pow(max(0.0, 1.0 - dist * 1.35), 3.0) * uHover * 0.09;
        color += (uAccent * 0.5 + 0.3) * smoothstep(-0.014, -0.003, edge) * 0.5;
        color *= uDim;

        float alpha = shape * uOpacity;
        if (uDissolve > 0.001) {
          vec2 grain = vUv * aspect * 5.0 + uSeed;
          float n = noise(grain) * 0.55 + noise(grain * 2.1 + 3.7) * 0.3 + noise(grain * 4.3 + 1.3) * 0.15;
          float burn = n * 0.72 + (1.0 - length(vUv - 0.5) * 1.1) * 0.28 - uDissolve * 1.04;
          if (burn < 0.0) discard;
          color = mix(color, uAccent * 1.5 + 0.4, 1.0 - smoothstep(0.0, 0.065, burn));
        }

        gl_FragColor = vec4(color, alpha);
      }
    `,
    transparent: true,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms };
}

/* --- The light a window throws on the dark behind it. The noise stops the falloff from banding. --- */
function buildHalo(geometry: THREE.BufferGeometry, accent: THREE.Color) {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uSize: { value: new THREE.Vector2(1, 1) },
      uCard: { value: new THREE.Vector2(1, 1) },
      uColor: { value: accent },
      uPower: { value: 0 },
    },
    vertexShader: FLAT_VERTEX,
    fragmentShader: /* glsl */ `
      uniform vec2 uSize;
      uniform vec2 uCard;
      uniform vec3 uColor;
      uniform float uPower;
      varying vec2 vUv;

      ${ROUNDED_BOX}

      void main() {
        float d = roundedBox((vUv - 0.5) * uSize, uCard * 0.5, 0.1);
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        float glow = exp(-max(d, 0.0) * 3.4) * uPower * smoothstep(0.5, 0.42, length(vUv - 0.5));
        gl_FragColor = vec4(uColor, glow + (grain - 0.5) / 255.0 * step(0.001, glow));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms };
}

/* --- The giant word behind each window: a slow marquee in the site's poster type, so its letters drift
   through the gaps beside the window and short words fill the stage as well as long ones --- */
function buildPoster(word: string, accent: THREE.Color, geometry: THREE.BufferGeometry, anisotropy: number, canvasHeight: number) {
  const family = getComputedStyle(document.documentElement).getPropertyValue('--font-anton').trim() || 'Impact';
  const font = `400 400px ${family}`;

  const canvas = document.createElement('canvas');
  const context = canvas.getContext('2d');
  if (!context) return null;
  context.font = font;
  const metrics = context.measureText(word);
  const tall = (metrics.actualBoundingBoxAscent + metrics.actualBoundingBoxDescent) * POSTER_STRETCH;
  const scale = canvasHeight / tall;
  const ascent = metrics.actualBoundingBoxAscent * scale * POSTER_STRETCH;
  canvas.width = Math.ceil(metrics.width * scale + canvasHeight * 0.34);
  canvas.height = canvasHeight;
  context.font = font;
  context.fillStyle = '#ffffff';
  context.setTransform(scale, 0, 0, scale * POSTER_STRETCH, canvasHeight * 0.17, ascent);
  context.fillText(word, 0, 0);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.NoColorSpace;
  texture.anisotropy = anisotropy;
  texture.wrapS = THREE.RepeatWrapping;

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uMap: { value: texture },
      uSize: { value: new THREE.Vector2(1, 1) },
      uAccent: { value: accent },
      uOpacity: { value: 0 },
      uRepeat: { value: 1 },
      uScroll: { value: 0 },
      uWave: { value: 0 },
      uTime: { value: 0 },
    },
    vertexShader: FLAT_VERTEX,
    fragmentShader: /* glsl */ `
      uniform sampler2D uMap;
      uniform vec3 uAccent;
      uniform float uOpacity;
      uniform float uRepeat;
      uniform float uScroll;
      uniform float uWave;
      uniform float uTime;
      varying vec2 vUv;

      void main() {
        vec2 uv = vec2(vUv.x * uRepeat + uScroll + sin(vUv.y * 14.0 + uTime * 2.0) * uWave * 0.008, vUv.y);
        vec3 color = mix(uAccent, vec3(1.0), 0.72);
        // Bright at the crown and gone by mid-height, so it never fights the window or the rail beside it.
        gl_FragColor = vec4(color, texture2D(uMap, uv).a * uOpacity * smoothstep(0.26, 1.0, vUv.y) * 0.95);
      }
    `,
    transparent: true,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.frustumCulled = false;
  return { mesh, uniforms: material.uniforms, ratio: canvas.width / canvas.height, offsetY: 0, texture };
}

/* --- The room: each project's colours pooled in the dark. Computed per vertex on a coarse grid, so it costs almost nothing. --- */
function buildBackdrop() {
  const material = new THREE.ShaderMaterial({
    uniforms: {
      uA: { value: new THREE.Color() },
      uB: { value: new THREE.Color() },
      uC: { value: new THREE.Color() },
      uTime: { value: 0 },
      uAspect: { value: 1 },
      uCentre: { value: new THREE.Vector2() },
      uPower: { value: 0.7 },
    },
    vertexShader: /* glsl */ `
      uniform vec3 uA;
      uniform vec3 uB;
      uniform vec3 uC;
      uniform float uTime;
      uniform float uAspect;
      uniform float uPower;
      uniform vec2 uCentre;
      varying vec3 vColor;

      float flow(vec2 p, float t) {
        return sin(p.x * 1.4 + t) * cos(p.y * 1.1 - t * 0.7) + 0.5 * sin((p.x + p.y) * 1.9 - t * 1.2);
      }

      void main() {
        vec2 q = position.xy * vec2(uAspect, 1.0);
        float a = flow(q, uTime * 0.16);
        float b = flow(q * 0.8 + a * 0.5, -uTime * 0.11 + 2.0);

        vec3 color = mix(uB, uA, smoothstep(-0.9, 0.9, a));
        color = mix(color, uC, smoothstep(0.2, 1.3, b) * 0.5);

        vec2 fromCentre = (position.xy - uCentre) * vec2(uAspect, 1.0) * vec2(0.62, 0.9);
        // Always back to the page colour at the bottom edge, so the stage hands over to the next section without a seam.
        float toEdge = smoothstep(-1.02, -0.58, position.y);
        vColor = mix(vec3(0.039), color, exp(-dot(fromCentre, fromCentre) * 0.9) * uPower * toEdge);
        gl_Position = vec4(position.xy, 0.9999, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      varying vec3 vColor;

      void main() {
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        gl_FragColor = vec4(vColor + (grain - 0.5) * 2.5 / 255.0, 1.0);
      }
    `,
    depthTest: false,
    depthWrite: false,
  });

  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(2, 2, 44, 26), material);
  mesh.frustumCulled = false;
  mesh.renderOrder = -10;
  return { mesh, uniforms: material.uniforms };
}

/* --- Dust hanging in the corridor. It's what makes the flight read as depth. --- */
function buildDust(length: number, count: number) {
  const positions = new Float32Array(count * 3);
  const seeds = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions.set([(Math.random() - 0.5) * 15, (Math.random() - 0.5) * 8, 7 - Math.random() * length], i * 3);
    seeds[i] = Math.random();
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSeed', new THREE.BufferAttribute(seeds, 1));

  const material = new THREE.ShaderMaterial({
    uniforms: { uTime: { value: 0 }, uPixel: { value: 1 }, uColor: { value: new THREE.Color() } },
    vertexShader: /* glsl */ `
      attribute float aSeed;
      uniform float uTime;
      uniform float uPixel;
      varying float vGlow;

      void main() {
        vec4 view = modelViewMatrix * vec4(position, 1.0);
        float depth = -view.z;
        gl_Position = projectionMatrix * view;
        gl_PointSize = uPixel * (1.0 + aSeed * 2.2) * (${REST.toFixed(1)} / max(depth, 0.5));
        vGlow = smoothstep(0.5, 1.8, depth) * (1.0 - smoothstep(10.0, 26.0, depth)) * (0.35 + 0.35 * sin(uTime * (0.6 + aSeed) + aSeed * 50.0));
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      varying float vGlow;

      void main() {
        gl_FragColor = vec4(uColor, smoothstep(1.0, 0.1, length(gl_PointCoord - 0.5) * 2.0) * vGlow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const points = new THREE.Points(geometry, material);
  points.frustumCulled = false;
  points.renderOrder = 5;
  return { points, uniforms: material.uniforms };
}

export function mountWorksStage(
  canvas: HTMLCanvasElement,
  list: readonly Work[],
  onReady: () => void,
  { compact = false, imageFor = (work) => work.image, onStruggling }: StageOptions = {},
): WorksStage | null {
  let renderer: THREE.WebGLRenderer;
  try {
    // The card shader softens its own edges, so phones can skip the multisampling and its memory.
    renderer = new THREE.WebGLRenderer({ canvas, antialias: !compact, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor('#0a0a0a');

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 90);
  const anisotropy = Math.min(compact ? 4 : 8, renderer.capabilities.getMaxAnisotropy());

  const backdrop = buildBackdrop();
  scene.add(backdrop.mesh);
  const dust = buildDust((list.length - 1) * GAP + 30, compact ? Math.round(DUST_COUNT * 0.4) : DUST_COUNT);
  scene.add(dust.points);

  const palettes = list.map((work) => work.palette.map(raw));
  const accents = list.map((work) => raw(work.accent));

  const cardGeometry = compact ? new THREE.PlaneGeometry(1, 1, 18, 12) : new THREE.PlaneGeometry(1, 1, 36, 24);
  const flatGeometry = new THREE.PlaneGeometry(1, 1, 1, 1);
  const posters: (ReturnType<typeof buildPoster> | undefined)[] = list.map(() => undefined);

  const cards = list.map((work, i) => {
    const card = buildCard(cardGeometry, accents[i], i * 7.3);
    const halo = buildHalo(flatGeometry, accents[i]);
    scene.add(halo.mesh, card.mesh);
    return { ...card, halo, requested: false, loaded: false, sized: true, texture: null as THREE.Texture | null };
  });

  let destroyed = false;
  let announced = false;

  /* --- Images and posters load as the camera nears them, so the page never pays for all eight up front --- */
  const load = (k: number) => {
    const card = cards[k];
    if (!card || card.requested) return;
    card.requested = true;

    const image = new Image();
    image.src = card.sized ? imageFor(list[k]) : list[k].image;
    image
      .decode()
      .then(() => {
        if (destroyed) return;
        const texture = new THREE.Texture(image);
        texture.anisotropy = anisotropy;
        texture.needsUpdate = true;
        renderer.initTexture(texture);
        card.texture = texture;
        card.uniforms.uMap.value = texture;
        card.loaded = true;
        if (!announced) {
          announced = true;
          onReady();
        }
      })
      .catch(() => {
        // If the sized version can't be had, the next attempt asks for the original.
        card.sized = false;
        card.requested = false;
      });

    const family = getComputedStyle(document.documentElement).getPropertyValue('--font-anton').trim();
    (family ? document.fonts.load(`400 400px ${family}`, list[k].poster) : Promise.resolve([]))
      .catch(() => [])
      .then(() => {
        if (destroyed || posters[k]) return;
        const poster = buildPoster(list[k].poster, accents[k], flatGeometry, anisotropy, compact ? Math.round(POSTER_HEIGHT * 0.65) : POSTER_HEIGHT);
        if (!poster) return;
        posters[k] = poster;
        scene.add(poster.mesh);
        layoutPoster(poster);
      });
  };

  /* --- Framing: the window fills whatever space the page's overlays leave free --- */
  let insets: StageInsets = { top: 120, right: 240, bottom: 180, left: 240, poster: 96 };
  let quality = clamp(window.devicePixelRatio || 1, 1, compact ? 1.5 : 1.75);
  let viewHeight = 1;
  let centreX = 0;
  let centreY = 0;
  let windowTop = 0;

  const layoutPoster = (poster: NonNullable<ReturnType<typeof buildPoster>>) => {
    const scale = (REST + POSTER_BACK) / REST;
    const fullHeight = viewHeight * scale;
    const canvasHeight = Math.max(2, canvas.clientHeight);
    // An upright screen has no room beside the window, so the word stands in the space above it and tucks in behind.
    const height = camera.aspect < 1 ? fullHeight * (Math.max((windowTop - insets.poster) * 1.5, 120) / canvasHeight) : fullHeight * 0.5;
    const width = fullHeight * camera.aspect * 1.2;
    poster.uniforms.uSize.value.set(width, height);
    poster.uniforms.uRepeat.value = width / (height * poster.ratio);
    poster.offsetY = -centreY + fullHeight / 2 - (insets.poster / Math.max(2, canvas.clientHeight)) * fullHeight - height / 2;
  };

  const layout = () => {
    const width = Math.max(2, canvas.clientWidth);
    const height = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(quality);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();

    viewHeight = 2 * REST * Math.tan(THREE.MathUtils.degToRad(FOV / 2));
    const perPixel = viewHeight / height;
    const cardHeight = Math.min(Math.max(height - insets.top - insets.bottom, 140) * perPixel, (Math.max(width - insets.left - insets.right, 220) * perPixel) / CARD_RATIO);
    centreX = ((insets.right - insets.left) / 2) * perPixel;
    centreY = ((insets.bottom - insets.top) / 2) * perPixel;
    windowTop = (height - cardHeight / perPixel + insets.top - insets.bottom) / 2;

    cards.forEach(({ uniforms, halo }) => {
      uniforms.uSize.value.set(cardHeight * CARD_RATIO, cardHeight);
      halo.uniforms.uCard.value.set(cardHeight * CARD_RATIO, cardHeight);
      halo.uniforms.uSize.value.set(cardHeight * CARD_RATIO + 3, cardHeight + 3);
    });
    posters.forEach((poster) => poster && layoutPoster(poster));

    backdrop.uniforms.uAspect.value = camera.aspect;
    backdrop.uniforms.uCentre.value.set(0, centreY / (viewHeight / 2));
    dust.uniforms.uPixel.value = quality;
  };
  layout();

  // Resizing clears the canvas, and the next frame repaints it.
  const observer = new ResizeObserver(layout);
  observer.observe(canvas);

  /* --- Pointer --- */
  const pointer = { x: 0, y: 0, inside: false };
  const look = { x: 0, y: 0 };
  const ndc = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const hitUv = new THREE.Vector2(0.5, 0.5);
  const cardPosition = new THREE.Vector3();

  let settled = 0;
  let hover = 0;
  let clock = 0;
  let slow = 0;
  let struggling = 0;
  let lastFrame = performance.now();

  // Which part of the resting window sits under a point on screen, if any.
  const hitCard = (nx: number, ny: number) => {
    const k = Math.round(settled);
    const card = cards[k];
    if (!card || Math.abs(settled - k) > 0.08) return false;

    ndc.set(nx, -ny);
    camera.updateMatrixWorld();
    raycaster.setFromCamera(ndc, camera);
    const { origin, direction } = raycaster.ray;
    cardPosition.copy(card.mesh.position);
    const distance = (cardPosition.z - origin.z) / direction.z;
    const { x: width, y: height } = card.uniforms.uSize.value as THREE.Vector2;
    const u = (origin.x + direction.x * distance - cardPosition.x) / width + 0.5;
    const v = (origin.y + direction.y * distance - cardPosition.y) / height + 0.5;
    if (u < 0 || u > 1 || v < 0 || v > 1) return false;
    hitUv.set(u, v);
    return true;
  };

  /* --- Every frame is a pure function of where the camera is, so scrubbing backward just works --- */
  const render = ({ position, velocity, enter, dt }: StageFrame) => {
    clock += dt;

    const last = cards.length - 1;
    const at = clamp(position, 0, last);
    settled = at;
    const from = Math.floor(at);
    const to = Math.min(from + 1, last);
    const between = at - from;
    const arc = Math.sin(Math.PI * between);
    const swing = pathX(to) - pathX(from);
    const rise = pathY(to) - pathY(from);
    const speed = clamp(velocity, -1.6, 1.6);

    look.x += (pointer.x - look.x) * follow(4, dt);
    look.y += (pointer.y - look.y) * follow(4, dt);

    camera.position.set(
      lerp(pathX(from), pathX(to), between) + centreX + look.x * 0.2,
      lerp(pathY(from), pathY(to), between) - centreY - look.y * 0.12,
      REST - at * GAP + (1 - enter) * 3,
    );
    camera.rotation.set(rise * arc * 0.05, -swing * arc * 0.05, swing * arc * 0.04);

    const blend = smoothstep(between, 0.15, 0.85);
    (['uA', 'uB', 'uC'] as const).forEach((name, slot) => {
      backdrop.uniforms[name].value.copy(palettes[from][slot]).lerp(palettes[to][slot], blend);
    });
    backdrop.uniforms.uTime.value = clock;
    backdrop.uniforms.uPower.value = (0.56 + Math.min(0.24, Math.abs(speed) * 0.16)) * (0.55 + 0.45 * enter);
    dust.uniforms.uColor.value.copy(accents[from]).lerp(accents[to], blend).lerp(WHITE, 0.45);
    dust.uniforms.uTime.value = clock;

    const active = Math.round(at);
    const over = pointer.inside && hitCard(pointer.x, pointer.y);
    hover += ((over ? 1 : 0) - hover) * follow(over ? 9 : 5, dt);

    cards.forEach((card, k) => {
      const rel = at - k;
      if (rel > -2.7 && rel < 0.68) load(k);

      // The next project stays hidden until the flight starts, so it never shows as a sliver beside the window.
      const shown = rel > -1 && rel < 0.68;
      const poster = posters[k];
      card.mesh.visible = card.halo.mesh.visible = shown;
      if (poster) poster.mesh.visible = shown;
      if (!shown) return;

      const ahead = Math.max(0, -rel);
      const past = Math.max(0, rel);
      const side = k % 2 ? -1 : 1;
      const resting = 1 - Math.min(1, Math.abs(rel) / 0.25);
      const bob = Math.sin(clock * 0.55 + k * 2.1);

      card.mesh.position.set(pathX(k), pathY(k) + past * past * 3.2 + bob * 0.016 * resting, -k * GAP);
      card.mesh.rotation.set(
        -past * 0.9 + ahead * 0.05 + look.y * 0.06 * resting,
        side * (ahead * 0.32 + past * 0.3) + look.x * 0.09 * resting,
        side * ahead * 0.06 + bob * 0.004,
      );
      card.halo.mesh.position.copy(card.mesh.position).setZ(-k * GAP - 0.04);
      card.halo.mesh.rotation.copy(card.mesh.rotation);

      const { uniforms } = card;
      uniforms.uBend.value = speed * 0.5 + past * 1.6;
      uniforms.uShift.value = speed;
      uniforms.uDim.value = Math.exp(-ahead * 0.7);
      uniforms.uOpacity.value = smoothstep(rel, -1, -0.7);
      uniforms.uDissolve.value = smoothstep(rel, 0.05, 0.62);
      uniforms.uTime.value = clock;
      uniforms.uHover.value = k === active ? hover : 0;
      if (k === active && over) uniforms.uPointer.value.lerp(hitUv, follow(12, dt));
      if (card.loaded) uniforms.uLoaded.value = Math.min(1, uniforms.uLoaded.value + dt / 0.6);
      card.halo.uniforms.uPower.value = 0.42 * smoothstep(rel, -1, -0.7) * Math.exp(-ahead * 1.1) * (1 - smoothstep(past, 0, 0.32));

      if (poster) {
        poster.mesh.position.set(pathX(k) + look.x * 0.05, pathY(k) + poster.offsetY + past * 2, -k * GAP - POSTER_BACK);
        poster.uniforms.uOpacity.value = smoothstep(rel, -1, -0.12) * (1 - smoothstep(rel, 0.02, 0.26));
        poster.uniforms.uScroll.value = (clock * 0.035 + rel * 0.3) * side;
        poster.uniforms.uWave.value = Math.abs(speed);
        poster.uniforms.uTime.value = clock;
      }
    });

    renderer.render(scene, camera);

    const now = performance.now();
    const frameMs = now - lastFrame;
    slow = frameMs > 34 ? slow + 1 : Math.max(0, slow - 1);
    lastFrame = now;
    if (slow > 40 && quality > 1) {
      quality = Math.max(1, quality - 0.25);
      slow = 0;
      layout();
    }

    // Already at the lowest resolution and still dropping well below smooth. A pause between frames doesn't count.
    if (onStruggling && quality <= 1 && frameMs < 500) {
      struggling = frameMs > STRUGGLE_FRAME_MS ? struggling + 1 : Math.max(0, struggling - 2);
      if (struggling > STRUGGLE_FRAMES) onStruggling();
    }

    return over;
  };

  load(0);
  load(1);

  return {
    setInsets(next) {
      insets = next;
      layout();
    },
    setPointer(nx, ny, inside) {
      pointer.x = nx;
      pointer.y = ny;
      pointer.inside = inside;
    },
    pick: hitCard,
    render,
    destroy() {
      destroyed = true;
      observer.disconnect();
      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Points) {
          geometries.add(node.geometry);
          materials.add(node.material as THREE.Material);
        }
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      cards.forEach((card) => card.texture?.dispose());
      posters.forEach((poster) => poster?.texture.dispose());
      renderer.dispose();
    },
  };
}
