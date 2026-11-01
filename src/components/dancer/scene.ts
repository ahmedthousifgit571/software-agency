import * as THREE from 'three';
import { BPM, CHANNEL_COUNT, CH, FOLLOW, gagsAt, samplePose, STILL_BEAT } from '@/components/dancer/choreography';
import { createRig, softDisc } from '@/components/dancer/rig';
import { lookAt } from '@/components/InteractiveGlyph';
import { FINE_POINTER, gsap } from '@/lib/gsap';

export type Dancer = {
  setActive: (active: boolean) => void;
  setMotion: (motion: boolean) => void;
  setHype: (hype: boolean) => void;
  destroy: () => void;
};

const FOV = 26;
const EMBER_COUNT = 64;

const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

// Chrome is only as good as what it reflects, so the room is a dark stage with the brand's colours for lights.
function buildStage(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();
  room.background = new THREE.Color('#04040a');

  const panels: [string, number, number, number, [number, number, number]][] = [
    ['#ffffff', 14, 5, 1.4, [0, 6, 3]],
    ['#ffffff', 12, 0.6, 8, [-5, 1, 3.5]],
    ['#ffffff', 6, 0.5, 7, [4.6, 0.5, 5]],
    ['#6366f1', 16, 1.2, 8, [-6, 1, -2]],
    ['#a855f7', 14, 1.2, 8, [6, 1, -2]],
    ['#ff7a1a', 7, 7, 0.9, [0, -4, 3]],
  ];
  for (const [color, power, width, height, position] of panels) {
    const panel = new THREE.Mesh(
      new THREE.PlaneGeometry(width, height),
      new THREE.MeshBasicMaterial({ color: new THREE.Color(color).multiplyScalar(power), side: THREE.DoubleSide }),
    );
    panel.position.set(...position);
    panel.lookAt(0, 0, 0);
    room.add(panel);
  }

  const pmrem = new THREE.PMREMGenerator(renderer);
  const target = pmrem.fromScene(room, 0.02);
  pmrem.dispose();
  room.traverse((node) => {
    if (node instanceof THREE.Mesh) {
      node.geometry.dispose();
      node.material.dispose();
    }
  });
  return target;
}

export function mountDancer(canvas: HTMLCanvasElement, startMoving: boolean): Dancer | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const stage = buildStage(renderer);
  scene.environment = stage.texture;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 30);

  const key = new THREE.DirectionalLight('#ffffff', 1.25);
  key.position.set(-2, 4, 5);
  const rim = new THREE.DirectionalLight('#a855f7', 1);
  rim.position.set(3, 2, -3);
  scene.add(key, rim);

  const rig = createRig(stage.texture);
  scene.add(rig.root);

  /* --- The floor: a pool of pumpkin light that kicks on the beat --- */
  const poolTexture = softDisc([
    [0, 'rgba(255,128,40,0.5)'],
    [0.32, 'rgba(190,84,200,0.2)'],
    [0.68, 'rgba(99,102,241,0.06)'],
    [1, 'rgba(99,102,241,0)'],
  ]);
  const poolMaterial = new THREE.MeshBasicMaterial({ map: poolTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), poolMaterial);
  pool.rotation.x = -Math.PI / 2;
  scene.add(pool);

  /* --- Mist: slow, wide, barely-there layers along the floor --- */
  const mistTexture = softDisc([
    [0, 'rgba(176,160,255,0.11)'],
    [0.5, 'rgba(140,120,240,0.04)'],
    [1, 'rgba(120,100,230,0)'],
  ]);
  const mist = [0, 1, 2].map((i) => {
    const puff = new THREE.Mesh(
      new THREE.PlaneGeometry(2.4, 0.7),
      new THREE.MeshBasicMaterial({ map: mistTexture, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
    );
    puff.position.set((i - 1) * 0.5, 0.14 + (i % 2) * 0.08, i % 2 ? 0.6 : -0.6);
    scene.add(puff);
    return puff;
  });

  /* --- Embers drifting up out of the stage --- */
  const emberPositions = new Float32Array(EMBER_COUNT * 3);
  const embers = Array.from({ length: EMBER_COUNT }, (_, i) => {
    const ember = {
      x: (Math.random() - 0.5) * 2.3,
      y: Math.random() * 2.6,
      z: (Math.random() - 0.5) * 2.4 - 0.2,
      speed: 0.09 + Math.random() * 0.2,
      phase: Math.random() * Math.PI * 2,
    };
    emberPositions.set([ember.x, ember.y, ember.z], i * 3);
    return ember;
  });
  const emberGeometry = new THREE.BufferGeometry();
  emberGeometry.setAttribute('position', new THREE.BufferAttribute(emberPositions, 3));
  const emberTexture = softDisc([
    [0, 'rgba(255,214,150,1)'],
    [0.35, 'rgba(255,130,40,0.6)'],
    [1, 'rgba(255,90,10,0)'],
  ]);
  const emberCloud = new THREE.Points(
    emberGeometry,
    new THREE.PointsMaterial({ map: emberTexture, size: 0.034, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }),
  );
  scene.add(emberCloud);

  /* --- Framing: fits the figure to the stage height, leaving headroom for the pumpkin toss --- */
  // Thin bones shimmer at 1x, so even standard displays start supersampled. The loop backs off if it can't hold.
  let quality = THREE.MathUtils.clamp(window.devicePixelRatio || 1, 1.5, 2);
  const frame = () => {
    const width = Math.max(2, canvas.clientWidth);
    const height = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(quality);
    renderer.setSize(width, height, false);

    const aspect = width / height;
    const worldHeight = Math.max(2.62, 1.7 / aspect);
    const distance = worldHeight / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2)));
    const centre = worldHeight / 2 - worldHeight * 0.045;
    camera.aspect = aspect;
    camera.position.set(0, centre + 0.22, distance);
    camera.lookAt(0, centre, 0);
    camera.updateProjectionMatrix();
  };

  const target = new Float32Array(CHANNEL_COUNT);
  const body = new Float32Array(CHANNEL_COUNT);
  const previous = new Float32Array(CHANNEL_COUNT);
  const wrists: [number, number] = [0.25, 0.25];
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  let flameNow = 1;
  const renderPose = (at: number, flame: number) => {
    flameNow = flame;
    rig.apply(body, at, gagsAt(at), look.x, look.y, wrists);
    rig.setFlame(flame);
    renderer.render(scene, camera);
  };

  const still = () => {
    samplePose(STILL_BEAT, target);
    body.set(target);
    previous.set(target);
    renderPose(STILL_BEAT, 1);
  };

  let beat = 0;
  let clock = 0;
  let lit = 0;
  let hype = 0;
  let hypeTarget = 0;
  let active = false;
  let moving = startMoving;
  let slow = 0;
  let last = performance.now();

  // Three sines out of step read as a candle; one reads as a warning light.
  const flicker = (t: number) => 0.9 + 0.1 * ((Math.sin(t * 13) + Math.sin(t * 29 + 1.3) + Math.sin(t * 47 + 0.7)) / 3);

  const tick = () => {
    const now = performance.now();
    const delta = now - last;
    last = now;
    if (!active || !moving) return;

    const dt = Math.min(delta, 100) / 1000;
    clock += dt;
    hype += (hypeTarget - hype) * follow(6, dt);
    beat += dt * (BPM / 60) * (1 + hype * 0.28);
    lit = Math.min(1, lit + dt / 1.1);

    look.x += (look.tx - look.x) * follow(5, dt);
    look.y += (look.ty - look.y) * follow(5, dt);

    samplePose(beat, target);
    previous.set(body);
    for (let i = 0; i < CHANNEL_COUNT; i++) body[i] += (target[i] - body[i]) * follow(FOLLOW[i], dt);

    // Hands trail the arm: they flop against whichever way it just moved.
    [CH.armL, CH.armR].forEach((arm, i) => {
      const swing = (body[arm] - previous[arm] + body[arm + 3] - previous[arm + 3]) / Math.max(dt, 0.001);
      const flop = 0.25 + THREE.MathUtils.clamp(swing * 0.07, -0.6, 0.7);
      wrists[i] += (flop - wrists[i]) * follow(11, dt);
    });

    const kick = Math.exp(-5 * (beat % 1));
    poolMaterial.opacity = 0.62 + 0.38 * kick + hype * 0.25;

    for (let i = 0; i < EMBER_COUNT; i++) {
      const ember = embers[i];
      ember.y += ember.speed * dt;
      if (ember.y > 2.7) ember.y = 0;
      emberPositions[i * 3] = ember.x + Math.sin(clock * 0.8 + ember.phase) * 0.14;
      emberPositions[i * 3 + 1] = ember.y;
    }
    emberGeometry.attributes.position.needsUpdate = true;

    mist.forEach((puff, i) => {
      puff.position.x = (i - 1) * 0.5 + Math.sin(clock * 0.16 + i * 1.9) * 0.3;
    });

    renderPose(beat, lit * (flicker(clock) + kick * 0.16 + hype * 0.5));

    slow = delta > 34 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && quality > 0.75) {
      quality = Math.max(0.75, quality - 0.25);
      slow = 0;
      frame();
      renderPose(beat, flameNow);
    }
  };

  frame();
  still();

  // Resizing clears the canvas, so it gets repainted in the same frame or it would flash empty.
  const observer = new ResizeObserver(() => {
    frame();
    if (moving) renderPose(beat, flameNow);
    else still();
  });
  observer.observe(canvas);

  const onPointer = (e: PointerEvent) => {
    const { nx, ny } = lookAt(canvas, e.clientX, e.clientY);
    look.tx = nx;
    look.ty = ny;
  };
  const tracksPointer = window.matchMedia(FINE_POINTER).matches;
  if (tracksPointer) window.addEventListener('pointermove', onPointer, { passive: true });

  gsap.ticker.add(tick);

  return {
    setActive(next) {
      active = next;
    },
    setMotion(next) {
      moving = next;
      if (!next) {
        look.x = look.y = 0;
        still();
      }
    },
    setHype(next) {
      hypeTarget = next ? 1 : 0;
    },
    destroy() {
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);

      const geometries = new Set<THREE.BufferGeometry>();
      const materials = new Set<THREE.Material>();
      scene.traverse((node) => {
        if (node instanceof THREE.Mesh || node instanceof THREE.Points) {
          geometries.add(node.geometry);
          materials.add(node.material as THREE.Material);
        }
        if (node instanceof THREE.Sprite) materials.add(node.material);
      });
      geometries.forEach((geometry) => geometry.dispose());
      materials.forEach((material) => material.dispose());
      [poolTexture, mistTexture, emberTexture, ...rig.textures].forEach((texture) => texture.dispose());
      stage.dispose();
      renderer.dispose();
    },
  };
}
