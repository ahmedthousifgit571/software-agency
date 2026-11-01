import * as THREE from 'three';
import { spiralRibbon } from '@/components/orb/ribbon';
import { gsap } from '@/lib/gsap';

export type Orb = {
  setActive: (active: boolean) => void;
  setMotion: (motion: boolean) => void;
  spin: (x: number, y: number) => void;
  pulse: () => void;
  destroy: () => void;
};

const FOV = 24;
const STAR_COUNT = 640;
const FRONT = new THREE.Vector3(0, 0, 1);
const UP = new THREE.Vector3(0, 1, 0);
const HOME_AXIS = new THREE.Vector3(0.38, 0.5, 0.78).normalize();
const IDLE_WHIRL = 0.34;
const MAX_SPIN = 7;

const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

// Polished metal is only as good as what it reflects: a dark room whose walls fade into soft light, so the
// ribbons shade smoothly, plus a few thin bright strips that draw the crisp lines along their edges.
function buildStudio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene();

  room.add(
    new THREE.Mesh(
      new THREE.SphereGeometry(12, 32, 16),
      new THREE.ShaderMaterial({
        side: THREE.BackSide,
        vertexShader: /* glsl */ `
          varying vec3 vDir;

          void main() {
            vDir = position;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          varying vec3 vDir;

          void main() {
            vec3 dir = normalize(vDir);
            float key = pow(max(dot(dir, normalize(vec3(-0.5, 0.75, 0.5))), 0.0), 2.6);
            float fill = pow(max(dot(dir, normalize(vec3(0.75, -0.1, 0.65))), 0.0), 3.0);
            float bounce = pow(max(-dir.y, 0.0), 2.0);
            gl_FragColor = vec4(vec3(0.05) + vec3(1.9) * key + vec3(0.7) * fill + vec3(1.2, 0.12, 0.08) * bounce, 1.0);
          }
        `,
      }),
    ),
  );

  const panels: [string, number, number, number, [number, number, number]][] = [
    ['#ffffff', 14, 0.3, 8, [-6, 0, 2]],
    ['#ffe8e2', 10, 0.26, 8, [6, 1, 2]],
    ['#ffffff', 16, 5, 0.2, [0, 3.5, 6]],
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

/* --- The ribbon's metal. Everything that bends it happens in the vertex shader, so no mesh gets rebuilt. --- */
type Bend = {
  uStretch: { value: number };
  uTwist: { value: number };
  uPress: { value: number };
  uWave: { value: number };
};

const BEND_HEAD = /* glsl */ `
  uniform float uStretch;
  uniform float uTwist;
  uniform float uPress;
  uniform float uWave;
  uniform vec3 uPressAt;
  uniform vec3 uWaveAt;

  vec3 bent(vec3 p) {
    vec3 dir = normalize(p);

    // A slinky: pulled along its axis, it narrows and its windings open up.
    vec3 q = vec3(p.x * (1.0 - uStretch * 0.16), p.y * (1.0 + uStretch * 0.55), p.z * (1.0 - uStretch * 0.16));

    float a = uTwist * p.y;
    q.xz = mat2(cos(a), -sin(a), sin(a), cos(a)) * q.xz;

    // The metal swells toward the pointer, and a click sends a ring around the sphere from that spot.
    q += dir * exp((dot(dir, uPressAt) - 1.0) * 7.0) * uPress * 0.13;
    float front = acos(clamp(dot(dir, uWaveAt), -1.0, 1.0)) - uWave * 3.6;
    q += dir * exp(-front * front * 16.0) * (1.0 - uWave) * 0.2;

    return q;
  }
`;

const BEND_NORMAL = /* glsl */ `
  vec3 sideA = normalize(cross(objectNormal, abs(objectNormal.y) < 0.99 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 sideB = cross(objectNormal, sideA);
  vec3 bentAt = bent(position);
  objectNormal = normalize(cross(bent(position + sideA * 0.01) - bentAt, bent(position + sideB * 0.01) - bentAt));
`;

function ribbonMaterial(color: string, bend: Bend, pressAt: THREE.Vector3, waveAt: THREE.Vector3) {
  const material = new THREE.MeshPhysicalMaterial({
    color,
    metalness: 1,
    roughness: 0.16,
    clearcoat: 1,
    clearcoatRoughness: 0.04,
    vertexColors: true,
  });

  material.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, bend, { uPressAt: { value: pressAt }, uWaveAt: { value: waveAt } });
    shader.vertexShader = shader.vertexShader
      .replace('#include <common>', `#include <common>\n${BEND_HEAD}`)
      .replace('#include <beginnormal_vertex>', `#include <beginnormal_vertex>\n${BEND_NORMAL}`)
      .replace('#include <begin_vertex>', 'vec3 transformed = bentAt;');
    // The coat has to fall into shadow with the metal, or the inside of the sphere glints white.
    shader.fragmentShader = shader.fragmentShader.replace(
      '#include <lights_physical_fragment>',
      '#include <lights_physical_fragment>\nmaterial.clearcoat *= vColor.r;',
    );
  };
  return material;
}

/* --- A soft disc of light. Drawn in the shader with a touch of noise, because a stretched canvas gradient shows its dither --- */
function buildGlow(color: string, size: number) {
  const material = new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPower: { value: 0 } },
    vertexShader: /* glsl */ `
      varying vec2 vUv;

      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uPower;
      varying vec2 vUv;

      void main() {
        float glow = pow(max(1.0 - length(vUv - 0.5) * 2.0, 0.0), 2.4) * uPower;
        float grain = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
        gl_FragColor = vec4(uColor, glow + (grain - 0.5) / 255.0 * step(0.0005, glow));
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  return { mesh: new THREE.Mesh(new THREE.PlaneGeometry(size, size), material), power: material.uniforms.uPower };
}

/* --- Stars live in screen space, so they fill any card shape and can wrap forever as the orb turns --- */
function buildStars() {
  const positions = new Float32Array(STAR_COUNT * 3);
  const sparks = new Float32Array(STAR_COUNT * 2);
  for (let i = 0; i < STAR_COUNT; i++) {
    const depth = Math.random() ** 2.4;
    positions.set([Math.random(), Math.random(), depth], i * 3);
    sparks.set([Math.random(), 0.9 + depth * 1.5 + (Math.random() > 0.97 ? 1.2 : 0)], i * 2);
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('aSpark', new THREE.BufferAttribute(sparks, 2));

  const material = new THREE.ShaderMaterial({
    uniforms: {
      uTime: { value: 0 },
      uShift: { value: new THREE.Vector2() },
      uKick: { value: 0 },
      uPixel: { value: 1 },
    },
    vertexShader: /* glsl */ `
      attribute vec2 aSpark;
      uniform float uTime;
      uniform float uKick;
      uniform float uPixel;
      uniform vec2 uShift;
      varying float vGlow;

      void main() {
        float depth = position.z;
        vec2 at = fract(position.xy + uShift * (0.2 + depth)) * 2.0 - 1.0;
        at += normalize(at + 0.0001) * uKick * (0.03 + depth * 0.12);
        gl_Position = vec4(at, 0.9999, 1.0);
        gl_PointSize = aSpark.y * uPixel;
        vGlow = mix(0.3, 1.0, depth) * (0.62 + 0.38 * sin(uTime * (0.5 + aSpark.x * 1.6) + aSpark.x * 40.0));
      }
    `,
    fragmentShader: /* glsl */ `
      varying float vGlow;

      void main() {
        float d = length(gl_PointCoord - 0.5) * 2.0;
        gl_FragColor = vec4(vec3(1.0), smoothstep(1.0, 0.2, d) * vGlow);
      }
    `,
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });

  const stars = new THREE.Points(geometry, material);
  stars.frustumCulled = false;
  return { stars, uniforms: material.uniforms };
}

export function mountOrb(canvas: HTMLCanvasElement, startMoving: boolean): Orb | null {
  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch {
    return null;
  }
  renderer.setClearColor(0x000000, 0);
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.02;

  const scene = new THREE.Scene();
  const studio = buildStudio(renderer);
  scene.environment = studio.texture;

  const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 40);

  const key = new THREE.DirectionalLight('#ffffff', 1.1);
  key.position.set(-2.5, 4, 4);
  const rim = new THREE.DirectionalLight('#ff8d7a', 1.4);
  rim.position.set(3.5, -1.5, -2.5);
  const lamp = new THREE.PointLight('#fff4ef', 0, 8, 2);
  scene.add(key, rim, lamp);

  const { stars, uniforms: starUniforms } = buildStars();
  stars.renderOrder = -1;
  scene.add(stars);

  /* --- The model: an outer ribbon with a smaller one counter-turning inside it --- */
  const rig = new THREE.Group();
  const orb = new THREE.Group();
  rig.add(orb);
  scene.add(rig);

  const bend: Bend = { uStretch: { value: 0 }, uTwist: { value: 0 }, uPress: { value: 0 }, uWave: { value: 1 } };
  const shells = [
    {
      geometry: spiralRibbon({ radius: 1, thickness: 0.085, bevel: 0.022, turns: 4.4, fill: 0.64, polar: 0.36, steps: 640, shade: { inner: 0.2, outer: 1 } }),
      color: '#d90b18',
    },
    {
      geometry: spiralRibbon({ radius: 0.7, thickness: 0.07, bevel: 0.018, turns: 3, fill: 0.6, polar: 0.42, steps: 400, shade: { inner: 0.1, outer: 0.48 } }),
      color: '#c40a15',
    },
  ].map(({ geometry, color }) => {
    const pressAt = new THREE.Vector3(0, 0, 1);
    const waveAt = new THREE.Vector3(0, 0, 1);
    const mesh = new THREE.Mesh(geometry, ribbonMaterial(color, bend, pressAt, waveAt));
    orb.add(mesh);
    return { mesh, pressAt, waveAt };
  });
  const inner = shells[1].mesh;
  inner.rotation.set(1.05, 0.5, 0.8);

  // The spiral's eye rests facing the viewer, up and to the right, and the orb whirls around that axis.
  orb.quaternion.setFromUnitVectors(UP, HOME_AXIS);

  /* --- Light that lives inside the sphere and around it --- */
  const core = buildGlow('#ff4a2a', 1.9);
  core.power.value = 0.16;
  rig.add(core.mesh);
  const aura = buildGlow('#ff1f2d', 4.6);
  aura.power.value = 0.2;
  aura.mesh.position.z = -1.5;
  rig.add(aura.mesh);

  /* --- Framing: fits the orb to the card, and drifts right when the card has room beside it --- */
  let quality = THREE.MathUtils.clamp(window.devicePixelRatio || 1, 1.5, 2);
  let viewHeight = 2.2;
  const frame = () => {
    const width = Math.max(2, canvas.clientWidth);
    const height = Math.max(2, canvas.clientHeight);
    renderer.setPixelRatio(quality);
    renderer.setSize(width, height, false);
    starUniforms.uPixel.value = quality;

    const aspect = width / height;
    viewHeight = Math.max(2.2, 2.42 / aspect);
    camera.aspect = aspect;
    camera.position.set(0, 0, viewHeight / (2 * Math.tan(THREE.MathUtils.degToRad(FOV / 2))));
    camera.updateProjectionMatrix();

    rig.position.x = aspect > 1.35 ? viewHeight * aspect * 0.045 : 0;
    rig.position.y = aspect > 1.35 ? 0 : -viewHeight * 0.075;
  };

  /* --- Motion --- */
  const spin = new THREE.Vector3();
  const axis = new THREE.Vector3();
  const home = new THREE.Vector3();
  const pending = new THREE.Vector2();
  const turn = new THREE.Quaternion();
  const turnEuler = new THREE.Euler();
  const look = { x: 0, y: 0, tx: 0, ty: 0 };

  const pointer = new THREE.Vector2();
  const raycaster = new THREE.Raycaster();
  const shell = new THREE.Sphere(new THREE.Vector3(), 1.04);
  const pressDir = new THREE.Vector3(0, 0, 1);
  const hitPoint = new THREE.Vector3();
  const inverse = new THREE.Quaternion();

  let whirl = startMoving ? 3.4 : IDLE_WHIRL;
  let hovering = false;
  let dragging = false;
  let moved = 0;
  let lastX = 0;
  let lastY = 0;
  let stretch = 0;
  let stretchSpeed = 0;
  let twist = 0;
  let twistSpeed = 0;
  let press = 0;
  let flash = 0;
  let kick = 0;
  let clock = 0;
  let active = false;
  let moving = startMoving;
  let dirty = true;
  let slow = 0;
  let last = performance.now();

  const render = () => {
    starUniforms.uTime.value = clock;
    starUniforms.uKick.value = kick;
    renderer.render(scene, camera);
  };

  // Leaves the spot on the sphere under the pointer in hitPoint, as a direction from its centre.
  const aim = () => {
    raycaster.setFromCamera(pointer, camera);
    shell.center.copy(rig.position);
    if (!raycaster.ray.intersectSphere(shell, hitPoint)) return false;
    hitPoint.sub(shell.center).normalize();
    return true;
  };

  const strike = (at: THREE.Vector3) => {
    shells.forEach(({ mesh, waveAt }) => {
      mesh.getWorldQuaternion(inverse).invert();
      waveAt.copy(at).applyQuaternion(inverse);
    });
    bend.uWave.value = 0;
    stretchSpeed += 5.2;
    twistSpeed += 7;
    flash = 1;
    kick = 1;
  };

  const tick = () => {
    const now = performance.now();
    const delta = now - last;
    last = now;
    if (!active || (!moving && !dirty)) return;
    dirty = false;

    const dt = Math.min(delta, 100) / 1000;

    /* A drag turns the orb directly, and letting go hands its speed back to the slow whirl */
    if (dragging) {
      const rate = 1 / Math.max(dt, 0.008);
      spin.x += (pending.y * rate - spin.x) * 0.5;
      spin.y += (pending.x * rate - spin.y) * 0.5;
    } else if (moving) {
      spin.multiplyScalar(1 - follow(1.3, dt));
    }
    spin.clampLength(0, MAX_SPIN);
    const coast = moving && !dragging ? dt : 0;
    orb.quaternion.premultiply(turn.setFromEuler(turnEuler.set(pending.y + spin.x * coast, pending.x + spin.y * coast, 0)));
    pending.set(0, 0);

    if (moving) {
      clock += dt;

      const speed = spin.length();
      whirl += (IDLE_WHIRL - whirl) * follow(1.1, dt);
      orb.rotateY(-whirl * dt);
      inner.rotateY(dt * (0.5 + speed * 0.55));

      // Like a weighted toy, it rights itself after being thrown, with a slight wobble so it never sits dead still.
      if (!dragging) {
        axis.copy(UP).applyQuaternion(orb.quaternion);
        home.copy(HOME_AXIS);
        home.x += Math.sin(clock * 0.31) * 0.1;
        home.y += Math.cos(clock * 0.23) * 0.08;
        orb.quaternion.premultiply(turn.setFromUnitVectors(axis, home.lerp(axis, 1 - follow(0.4, dt)).normalize()));
      }

      /* The ribbons flare with speed like a centrifuge, and ring when struck */
      const flare = Math.min(0.26, Math.max(0, speed - 0.5) * 0.05);
      const step = Math.min(dt, 1 / 40);
      stretchSpeed += (-110 * (stretch - flare) - 8 * stretchSpeed) * step;
      stretch += stretchSpeed * step;
      twistSpeed += (-70 * twist - 6 * twistSpeed) * step;
      twist += twistSpeed * step;
      bend.uStretch.value = stretch;
      bend.uTwist.value = twist;
      bend.uWave.value = Math.min(1, bend.uWave.value + dt / 1.05);

      flash = Math.max(0, flash - dt * 1.5);
      kick += -kick * follow(3.6, dt);

      /* The pointer: the orb leans toward it, a lamp follows it, and the metal swells under it */
      look.x += (look.tx - look.x) * follow(4, dt);
      look.y += (look.ty - look.y) * follow(4, dt);
      rig.rotation.set(look.y * 0.14, look.x * 0.2, 0);
      scene.environmentRotation.y = look.x * 0.5;

      lamp.position.set((look.x * viewHeight * camera.aspect) / 2, (-look.y * viewHeight) / 2, 2.1);
      lamp.intensity += ((hovering ? 9 : 0) + flash * 26 - lamp.intensity) * follow(6, dt);

      const overOrb = hovering && !dragging && aim();
      if (overOrb) pressDir.lerp(hitPoint, follow(12, dt)).normalize();
      press += ((overOrb ? 1 : 0) - press) * follow(overOrb ? 8 : 4, dt);
      bend.uPress.value = press;
      shells.forEach(({ mesh, pressAt }) => {
        mesh.getWorldQuaternion(inverse).invert();
        pressAt.copy(pressDir).applyQuaternion(inverse);
      });

      core.power.value = 0.16 + press * 0.12 + flash * 0.8 + Math.min(0.3, speed * 0.05);
      aura.power.value = 0.2 + press * 0.05 + flash * 0.26;
      starUniforms.uShift.value.x -= (spin.y + whirl * 0.14) * dt * 0.012;
      starUniforms.uShift.value.y += spin.x * dt * 0.012;
    }

    render();

    slow = delta > 34 ? slow + 1 : Math.max(0, slow - 1);
    if (slow > 40 && quality > 0.75) {
      quality = Math.max(0.75, quality - 0.25);
      slow = 0;
      frame();
      render();
    }
  };

  frame();
  render();

  // Resizing clears the canvas, so it gets repainted in the same frame or it would flash empty.
  const observer = new ResizeObserver(() => {
    frame();
    render();
  });
  observer.observe(canvas);

  /* --- Input --- */
  const onMove = (e: PointerEvent) => {
    const rect = canvas.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width;
    const ny = (e.clientY - rect.top) / rect.height;
    pointer.set(nx * 2 - 1, 1 - ny * 2);
    look.tx = nx * 2 - 1;
    look.ty = ny * 2 - 1;
    hovering = e.pointerType === 'mouse';
    if (!dragging) return;

    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;
    moved += Math.abs(dx) + Math.abs(dy);
    const reach = 2.6 / Math.max(canvas.clientHeight, 200);
    pending.x += dx * reach;
    pending.y += dy * reach;
    dirty = true;
  };
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0) return;
    dragging = true;
    moved = 0;
    lastX = e.clientX;
    lastY = e.clientY;
    canvas.setPointerCapture(e.pointerId);
    onMove(e);
  };
  const onUp = () => {
    if (!dragging) return;
    dragging = false;
    if (moved <= 6 && moving && aim()) strike(hitPoint);
  };
  // A touch that turns into a page scroll lands here, and shouldn't leave the orb grabbed.
  const onCancel = () => {
    dragging = false;
    hovering = false;
  };
  const onLeave = () => {
    if (dragging) return;
    hovering = false;
    look.tx = look.ty = 0;
  };

  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onCancel);
  canvas.addEventListener('pointerleave', onLeave);

  gsap.ticker.add(tick);

  return {
    setActive(next) {
      active = next;
      last = performance.now();
    },
    setMotion(next) {
      moving = next;
      dirty = true;
    },
    spin(x, y) {
      if (moving) {
        spin.x += x;
        spin.y += y;
      } else {
        pending.x += y * 0.16;
        pending.y += x * 0.16;
        dirty = true;
      }
    },
    pulse() {
      if (moving) strike(FRONT);
    },
    destroy() {
      gsap.ticker.remove(tick);
      observer.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onCancel);
      canvas.removeEventListener('pointerleave', onLeave);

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
      studio.dispose();
      renderer.dispose();
    },
  };
}
