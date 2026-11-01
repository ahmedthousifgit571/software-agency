import * as THREE from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { CH } from '@/components/dancer/choreography';

const THIGH = 0.44;
const SHIN = 0.42;
const ANKLE = 0.085;
const HIP_WIDTH = 0.095;
const HIP_HEIGHT = 0.93;
const UPPER_ARM = 0.3;
const FOREARM = 0.27;
const PUMPKIN = 0.235;
const PUMPKIN_LOBES = 11; // Odd, so a crease lands on the sphere's seam at the back.

const vec = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

/* --- Geometry helpers: everything is built as a bone hanging down -Y from its joint --- */
function strut(a: THREE.Vector3, b: THREE.Vector3, radius: number, radial = 8) {
  const along = b.clone().sub(a);
  const geometry = new THREE.CapsuleGeometry(radius, along.length(), 3, radial);
  geometry.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(vec(0, 1, 0), along.normalize()));
  geometry.translate((a.x + b.x) / 2, (a.y + b.y) / 2, (a.z + b.z) / 2);
  return geometry;
}

function blob(x: number, y: number, z: number, rx: number, ry = rx, rz = rx, tilt?: [number, number, number]) {
  const geometry = new THREE.SphereGeometry(1, 14, 10);
  geometry.scale(rx, ry, rz);
  if (tilt) geometry.applyMatrix4(new THREE.Matrix4().makeRotationFromEuler(new THREE.Euler(...tilt)));
  geometry.translate(x, y, z);
  return geometry;
}

// A turned shaft that swells into a knob at each end, the way a long bone does.
function longBone(length: number, radius: number, topFlare: number, bottomFlare: number) {
  const profile: THREE.Vector2[] = [];
  const steps = 22;
  for (let i = 0; i <= steps; i++) {
    const t = i / steps;
    const edge = Math.abs(2 * t - 1);
    const flare = t < 0.5 ? bottomFlare : topFlare;
    const swell = 1 + (flare - 1) * Math.pow(edge, 5);
    const cap = Math.sqrt(Math.max(0, 1 - Math.pow(edge, 28)));
    profile.push(new THREE.Vector2(radius * swell * cap, -length * (1 - t)));
  }
  return new THREE.LatheGeometry(profile, 12);
}

/* --- Torso --- */
const spineZ = (y: number) => -0.04 - 0.065 * Math.sin((Math.PI * y) / 0.37);

function ribcage() {
  const parts: THREE.BufferGeometry[] = [];
  let sternumTop = vec(0, 0, 0);
  let sternumBottom = vec(0, 0, 0);

  for (let i = 0; i < 7; i++) {
    const t = i / 6;
    const y = 0.31 - t * 0.25;
    const halfWidth = 0.1 + 0.085 * Math.sin(Math.PI * (0.12 + t * 0.62));
    const depth = halfWidth * 0.72;
    const back = spineZ(y);
    const reach = i < 5 ? 0.93 : i === 5 ? 0.78 : 0.6; // The bottom two are floating ribs.
    const drop = 0.045 + t * 0.03;
    const thick = 0.0105 + (1 - Math.abs(t - 0.5)) * 0.002;

    for (const side of [-1, 1]) {
      const points: THREE.Vector3[] = [];
      for (let k = 0; k <= 8; k++) {
        const a = (k / 8) * reach;
        const angle = a * Math.PI;
        points.push(
          vec(
            side * halfWidth * Math.sin(angle),
            y - drop * Math.pow(a, 1.4) + 0.012 * Math.sin(angle),
            back + depth * (1 - Math.cos(angle)),
          ),
        );
      }
      parts.push(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 20, thick, 6));
      const tip = points[points.length - 1];
      parts.push(blob(tip.x, tip.y, tip.z, thick * 1.1));
    }

    const frontAngle = reach * Math.PI;
    const front = vec(0, y - drop * Math.pow(reach, 1.4), back + depth * (1 - Math.cos(frontAngle)));
    if (i === 0) sternumTop = front;
    if (i === 4) sternumBottom = front;
  }

  parts.push(strut(sternumTop, sternumBottom, 0.016));
  parts.push(blob(sternumTop.x, sternumTop.y + 0.012, sternumTop.z, 0.034, 0.024, 0.012));

  for (let i = 0; i < 9; i++) {
    const y = 0.02 + (i / 8) * 0.33;
    const z = spineZ(y);
    parts.push(blob(0, y, z, 0.027, 0.014, 0.026));
    parts.push(strut(vec(0, y, z - 0.015), vec(0, y - 0.02, z - 0.05), 0.006, 6));
  }

  for (const side of [-1, 1]) {
    const inner = vec(side * 0.02, sternumTop.y + 0.018, sternumTop.z);
    const mid = vec(side * 0.1, 0.335, 0.06);
    const outer = vec(side * 0.195, 0.34, -0.015);
    parts.push(strut(inner, mid, 0.0105), strut(mid, outer, 0.0105));
    parts.push(blob(side * 0.115, 0.24, -0.13, 0.05, 0.068, 0.007, [0, side * 0.5, side * 0.15]));
  }

  return mergeGeometries(parts);
}

function lumbarSpine() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 4; i++) parts.push(blob(0, i * 0.038, 0, 0.034, 0.017, 0.03));
  return mergeGeometries(parts);
}

function neckBones() {
  const parts: THREE.BufferGeometry[] = [];
  for (let i = 0; i < 3; i++) parts.push(blob(0, 0.012 + i * 0.033, 0, 0.022, 0.012, 0.022));
  return mergeGeometries(parts);
}

function pelvis() {
  const parts: THREE.BufferGeometry[] = [blob(0, 0.022, -0.045, 0.04, 0.066, 0.016, [-0.25, 0, 0])];
  for (const side of [-1, 1]) {
    const socket = vec(side * HIP_WIDTH, -0.03, 0.005);
    const pubis = vec(side * 0.018, -0.062, 0.06);
    const sit = vec(side * 0.045, -0.1, 0.01);
    // Leaf-shaped and tilted outward. Curved on purpose: a flat blade would mirror one flat colour.
    parts.push(blob(side * 0.083, 0.045, -0.008, 0.062, 0.088, 0.014, [0.05, side * -0.6, side * -0.55]));
    parts.push(blob(socket.x, socket.y, socket.z, 0.024));
    parts.push(strut(socket, pubis, 0.011), strut(pubis, sit, 0.009));
    parts.push(strut(sit, vec(side * HIP_WIDTH * 0.95, -0.05, -0.01), 0.01));
  }
  return mergeGeometries(parts);
}

/* --- Limbs --- */
function upperArm() {
  return mergeGeometries([longBone(UPPER_ARM, 0.0145, 2, 1.9), blob(0, 0, 0, 0.031)]);
}

function forearm() {
  return mergeGeometries([
    strut(vec(0.012, 0, 0.005), vec(0.016, -FOREARM, 0), 0.0085),
    strut(vec(-0.012, 0, -0.005), vec(-0.016, -FOREARM, 0), 0.0085),
    blob(0, 0, -0.006, 0.021, 0.021, 0.02),
  ]);
}

// Palm towards the body, fingers curling into it, which reads as a claw when the arm comes up.
function hand(side: number) {
  const parts: THREE.BufferGeometry[] = [blob(0, -0.016, 0, 0.012, 0.018, 0.03)];
  [-0.027, -0.009, 0.009, 0.027].forEach((z, i) => {
    const knuckle = vec(0, -0.088 + Math.abs(i - 1.2) * 0.004, z * 1.15);
    parts.push(strut(vec(0, -0.026, z * 0.55), knuckle, 0.0062, 6));
    let at = knuckle;
    let bend = 0.35;
    for (const length of [0.04, 0.03, 0.024]) {
      const next = at.clone().add(vec(-side * Math.sin(bend) * length, -Math.cos(bend) * length, z * 0.06));
      parts.push(strut(at, next, 0.0056, 6));
      at = next;
      bend += 0.42;
    }
  });
  const thumb = vec(-side * 0.01, -0.055, 0.052);
  parts.push(strut(vec(-side * 0.004, -0.022, 0.028), thumb, 0.0065, 6));
  parts.push(strut(thumb, vec(-side * 0.018, -0.085, 0.06), 0.0055, 6));
  return mergeGeometries(parts);
}

function femur() {
  return mergeGeometries([
    longBone(THIGH, 0.019, 1.9, 2.1),
    blob(0, 0, 0, 0.028),
    blob(0.02, -THIGH, 0, 0.024),
    blob(-0.02, -THIGH, 0, 0.024),
  ]);
}

function shin(side: number) {
  return mergeGeometries([
    longBone(SHIN, 0.0165, 2.1, 1.6),
    strut(vec(side * 0.03, -0.03, -0.006), vec(side * 0.026, -SHIN, 0), 0.0075),
    blob(0, 0.012, 0.03, 0.022, 0.026, 0.012),
    blob(side * 0.027, -SHIN, 0, 0.016),
    blob(-side * 0.02, -SHIN, 0, 0.016),
  ]);
}

function footBones(side: number) {
  const parts: THREE.BufferGeometry[] = [blob(0, -0.03, -0.035, 0.03, 0.04, 0.05), blob(0, -0.04, 0.025, 0.04, 0.028, 0.05)];
  for (let i = -2; i <= 2; i++) {
    const x = i * 0.016 + side * 0.002;
    const ball = vec(x, -0.072, 0.125);
    const length = 0.168 - Math.abs(i + side * 2) * 0.006;
    parts.push(strut(vec(x * 0.7, -0.048, 0.055), ball, 0.0082, 6));
    parts.push(strut(ball, vec(x * 1.05, -0.0765, length), 0.0078, 6));
  }
  return mergeGeometries(parts);
}

/* --- The pumpkin --- */
function pumpkinShell(widthSegments: number, heightSegments: number) {
  const geometry = new THREE.SphereGeometry(1, widthSegments, heightSegments);
  geometry.rotateY(-Math.PI / 2); // Moves the seam to the back and the texture's centre to the front.

  const position = geometry.getAttribute('position');
  const colors = new Float32Array(position.count * 3);
  const crease = new THREE.Color('#6b2402');
  const lobe = new THREE.Color('#ff7c0a');
  const color = new THREE.Color();

  for (let i = 0; i < position.count; i++) {
    const x = position.getX(i);
    const y = position.getY(i);
    const z = position.getZ(i);
    const around = Math.sqrt(Math.max(0, 1 - y * y));
    const bulge = Math.pow(Math.abs(Math.cos((Math.atan2(x, z) * PUMPKIN_LOBES) / 2)), 0.55);
    const radius = PUMPKIN * (0.9 + 0.1 * bulge * Math.pow(around, 0.6));
    const dimple = 1 - 0.24 * Math.pow(Math.abs(y), 8);
    position.setXYZ(i, x * radius, y * 0.8 * PUMPKIN * dimple * (0.96 + 0.04 * bulge), z * radius);

    color.lerpColors(crease, lobe, Math.pow(bulge, 1.4)).multiplyScalar(0.55 + 0.45 * Math.pow(around, 0.5));
    colors.set([color.r, color.g, color.b], i * 3);
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.computeVertexNormals();
  return geometry;
}

// Black is carved away. The sphere's texture is equirectangular, so 2048px spans the full 360 degrees.
function carvedFace() {
  const canvas = document.createElement('canvas');
  canvas.width = 2048;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const mid = canvas.width / 2;
  const fill = (color: string, points: [number, number][]) => {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
    ctx.closePath();
    ctx.fill();
  };

  for (const side of [-1, 1]) {
    fill('#000', [
      [mid + side * 92, 462],
      [mid + side * 262, 436],
      [mid + side * 150, 296],
    ]);
  }
  fill('#000', [
    [mid - 34, 546],
    [mid + 34, 546],
    [mid, 486],
  ]);

  const upper = (dx: number) => 618 - 0.0011 * dx * dx;
  const lower = (dx: number) => 716 - 0.00165 * dx * dx;
  const span = 322;
  const outline: [number, number][] = [];
  for (let dx = -span; dx <= span; dx += 16) outline.push([mid + dx, upper(dx)]);
  for (let dx = span; dx >= -span; dx -= 16) outline.push([mid + dx, lower(dx)]);
  fill('#000', outline);

  // Teeth are the wall left standing, so they are painted back in over the mouth.
  const tooth = (from: number, to: number, fromTop: boolean, height: number) => {
    const edge = fromTop ? upper : lower;
    const reach = fromTop ? height : -height;
    fill('#fff', [
      [mid + from, edge(from) - (fromTop ? 8 : -8)],
      [mid + to, edge(to) - (fromTop ? 8 : -8)],
      [mid + to, edge(to) + reach],
      [mid + from, edge(from) + reach],
    ]);
  };
  tooth(-132, -66, true, 42);
  tooth(66, 132, true, 42);
  tooth(-30, 30, false, 40);
  tooth(-212, -160, false, 34);
  tooth(160, 212, false, 34);

  const texture = new THREE.CanvasTexture(canvas);
  texture.anisotropy = 8;
  return texture;
}

function pumpkinStem() {
  const height = 0.15;
  const geometry = new THREE.CylinderGeometry(0.026, 0.062, height, 10, 8);
  geometry.translate(0, height / 2, 0);
  const position = geometry.getAttribute('position');
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    const k = y / height;
    const ridge = 1 + 0.16 * Math.cos(5 * Math.atan2(position.getZ(i), position.getX(i)));
    position.setXYZ(i, position.getX(i) * ridge + 0.05 * k * k, y, position.getZ(i) * ridge - 0.018 * k * k);
  }
  geometry.computeVertexNormals();
  return geometry;
}

export function softDisc(stops: [number, string][]) {
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext('2d')!;
  const gradient = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  stops.forEach(([at, color]) => gradient.addColorStop(at, color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 256, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export type RigGags = { turn: number; pop: number; spin: number };

export function createRig(environment: THREE.Texture) {
  const chrome = new THREE.MeshStandardMaterial({ color: '#d4d7e2', metalness: 1, roughness: 0.2 });

  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material = chrome) => new THREE.Mesh(geometry, material);
  const group = (parent: THREE.Object3D, x = 0, y = 0, z = 0, order: THREE.EulerOrder = 'XYZ') => {
    const g = new THREE.Group();
    g.position.set(x, y, z);
    g.rotation.order = order;
    parent.add(g);
    return g;
  };

  const root = new THREE.Group();

  const hips = group(root, 0, HIP_HEIGHT, 0, 'YXZ');
  hips.add(mesh(pelvis()));

  const lumbar = group(hips, 0, 0.075, -0.02, 'YXZ');
  lumbar.add(mesh(lumbarSpine()));

  const chest = group(lumbar, 0, 0.125, -0.02, 'YXZ');
  chest.add(mesh(ribcage()));

  const neck = group(chest, 0, 0.37, -0.035, 'YXZ');
  neck.add(mesh(neckBones()));

  const head = group(neck, 0, 0.1, 0.01, 'YXZ');
  const pumpkin = group(head, 0, 0.16, 0.01);

  /* The face is really cut out: the rind and the walls behind it share one mask, with a lit core inside. */
  const faceMask = carvedFace();
  const rind = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.5,
    clearcoat: 0.4,
    clearcoatRoughness: 0.3,
    envMap: environment,
    envMapIntensity: 0.28,
    emissive: '#ff4a00',
    emissiveIntensity: 0.06,
    alphaMap: faceMask,
    alphaTest: 0.5,
    alphaToCoverage: true,
  });
  pumpkin.add(mesh(pumpkinShell(128, 80), rind));

  const innerShell = pumpkinShell(64, 40);
  const walls = [
    { scale: 0.985, base: new THREE.Color(1, 0.36, 0.05) },
    { scale: 0.965, base: new THREE.Color(1, 0.48, 0.1) },
    { scale: 0.945, base: new THREE.Color(1, 0.6, 0.18) },
  ].map(({ scale, base }) => {
    const material = new THREE.MeshBasicMaterial({ color: base.clone(), alphaMap: faceMask, alphaTest: 0.5, alphaToCoverage: true, toneMapped: false });
    const wall = mesh(innerShell, material);
    wall.scale.setScalar(scale);
    pumpkin.add(wall);
    return { material, base };
  });

  const coreBase = new THREE.Color(1, 0.8, 0.34);
  const coreMaterial = new THREE.MeshBasicMaterial({ color: coreBase.clone(), toneMapped: false });
  const core = mesh(innerShell, coreMaterial);
  core.scale.setScalar(0.92);
  pumpkin.add(core);

  const stemMesh = mesh(pumpkinStem(), new THREE.MeshStandardMaterial({ color: '#7c8f3a', roughness: 0.55 }));
  stemMesh.position.y = PUMPKIN * 0.58;
  pumpkin.add(stemMesh);

  const glowTexture = softDisc([
    [0, 'rgba(255,186,92,0.95)'],
    [0.28, 'rgba(255,122,28,0.42)'],
    [0.62, 'rgba(255,84,8,0.1)'],
    [1, 'rgba(255,70,0,0)'],
  ]);
  // Sits at the pumpkin's centre, so the head always hides the middle of it. Whichever way the head
  // spins, only a halo shows around the edge and the carved face stays crisp.
  const glowMaterial = new THREE.SpriteMaterial({ map: glowTexture, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true });
  const glow = new THREE.Sprite(glowMaterial);
  glow.scale.setScalar(1.25);
  pumpkin.add(glow);

  // Throws the jack-o'-lantern's light down over the ribs and collarbones.
  const lantern = new THREE.PointLight('#ff8a2a', 1, 2.6, 2);
  lantern.position.set(0, -0.36, 0.2);
  pumpkin.add(lantern);

  const makeArm = (side: number) => {
    const shoulder = group(chest, side * 0.205, 0.325, -0.01, 'ZXY');
    shoulder.add(mesh(upperArm()));
    const elbow = group(shoulder, 0, -UPPER_ARM, 0);
    elbow.add(mesh(forearm()));
    const wrist = group(elbow, 0, -FOREARM, 0);
    wrist.add(mesh(hand(side)));
    return { side, shoulder, elbow, wrist };
  };
  const arms = [makeArm(1), makeArm(-1)];

  const femurGeometry = femur();
  const makeLeg = (side: number) => {
    const thigh = group(root);
    thigh.add(mesh(femurGeometry));
    const lower = group(root);
    lower.add(mesh(shin(side)));
    const foot = group(root, 0, 0, 0, 'YXZ');
    foot.add(mesh(footBones(side)));
    return { side, thigh, lower, foot };
  };
  const legs = [makeLeg(1), makeLeg(-1)];

  const footShadowTexture = softDisc([
    [0, 'rgba(0,0,0,0.85)'],
    [0.55, 'rgba(0,0,0,0.5)'],
    [1, 'rgba(0,0,0,0)'],
  ]);
  const footShadows = legs.map(() => {
    const shadow = mesh(
      new THREE.PlaneGeometry(0.36, 0.5),
      new THREE.MeshBasicMaterial({ map: footShadowTexture, transparent: true, depthWrite: false }),
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.renderOrder = 1;
    root.add(shadow);
    return shadow;
  });

  /* Legs are solved in root space, so planted feet stay nailed down however the hips move. */
  const hipJoint = vec(0, 0, 0);
  const ankle = vec(0, 0, 0);
  const toAnkle = vec(0, 0, 0);
  const pole = vec(0, 0, 0);
  const knee = vec(0, 0, 0);
  const xAxis = vec(0, 0, 0);
  const yAxis = vec(0, 0, 0);
  const zAxis = vec(0, 0, 0);
  const basis = new THREE.Matrix4();

  const placeBone = (bone: THREE.Object3D, from: THREE.Vector3, to: THREE.Vector3, forward: THREE.Vector3) => {
    bone.position.copy(from);
    yAxis.subVectors(from, to).normalize();
    xAxis.crossVectors(yAxis, forward).normalize();
    zAxis.crossVectors(xAxis, yAxis);
    basis.makeBasis(xAxis, yAxis, zAxis);
    bone.quaternion.setFromRotationMatrix(basis);
  };

  const solveLeg = (leg: (typeof legs)[number], channels: Float32Array, offset: number) => {
    const { side } = leg;
    const yaw = channels[offset + 3];

    hipJoint.set(side * HIP_WIDTH, -0.03, 0.005).applyMatrix4(hips.matrix);
    ankle.set(channels[offset], ANKLE + Math.max(0, channels[offset + 1]), channels[offset + 2]);

    toAnkle.subVectors(ankle, hipJoint);
    const longest = THIGH + SHIN - 0.002;
    const reach = Math.min(toAnkle.length(), longest);
    toAnkle.normalize();
    ankle.copy(hipJoint).addScaledVector(toAnkle, reach);

    pole.set(side * (Math.sin(yaw) + channels[offset + 5] * 0.5), 0, Math.cos(yaw));
    pole.addScaledVector(toAnkle, -pole.dot(toAnkle)).normalize();

    const along = (THIGH * THIGH - SHIN * SHIN + reach * reach) / (2 * reach);
    const out = Math.sqrt(Math.max(0, THIGH * THIGH - along * along));
    knee.copy(hipJoint).addScaledVector(toAnkle, along).addScaledVector(pole, out);

    placeBone(leg.thigh, hipJoint, knee, pole);
    placeBone(leg.lower, knee, ankle, pole);
    leg.foot.position.copy(ankle);
    leg.foot.rotation.set(-channels[offset + 4], side * yaw, 0);
  };

  return {
    root,
    /** Puts the whole body into the pose held in `p`. Everything here allocates nothing, it runs every frame. */
    apply(p: Float32Array, beat: number, gags: RigGags, lookX: number, lookY: number, wrists: [number, number]) {
      const bob = p[CH.bounce] * (0.5 + 0.5 * Math.cos(beat * Math.PI * 2));
      const nod = (p[CH.bounce] / 0.035) * 0.07 * Math.cos((beat - 0.08) * Math.PI * 2);

      root.rotation.y = gags.turn;

      hips.position.set(p[CH.hip], HIP_HEIGHT + p[CH.hip + 1] - bob, p[CH.hip + 2]);
      hips.rotation.set(p[CH.hipRot], p[CH.hipRot + 1], p[CH.hipRot + 2]);
      hips.updateMatrix();

      lumbar.rotation.set(p[CH.chest] * 0.4, p[CH.chest + 1] * 0.4, p[CH.chest + 2] * 0.4);
      chest.rotation.set(p[CH.chest] * 0.6, p[CH.chest + 1] * 0.6, p[CH.chest + 2] * 0.6);

      const headPitch = p[CH.head] + nod + lookY * 0.3;
      const headYaw = p[CH.head + 1] + lookX * 0.65;
      neck.rotation.set(headPitch * 0.3, headYaw * 0.3, p[CH.head + 2] * 0.3);
      head.rotation.set(headPitch * 0.7, headYaw * 0.7, p[CH.head + 2] * 0.7);
      pumpkin.position.y = 0.16 + gags.pop;
      pumpkin.rotation.y = gags.spin;

      arms.forEach((arm, i) => {
        const at = i === 0 ? CH.armL : CH.armR;
        arm.shoulder.rotation.set(-p[at], arm.side * p[at + 2], arm.side * p[at + 1]);
        arm.elbow.rotation.x = -p[at + 3];
        arm.wrist.rotation.x = -wrists[i];
      });

      legs.forEach((leg, i) => {
        const at = i === 0 ? CH.footL : CH.footR;
        solveLeg(leg, p, at);
        footShadows[i].position.set(p[at], 0.004, p[at + 2] + 0.05);
        const lifted = 1 - Math.min(1, Math.max(0, p[at + 1]) * 3);
        footShadows[i].scale.setScalar(0.65 + 0.35 * lifted);
        footShadows[i].rotation.z = -leg.side * p[at + 3];
        (footShadows[i].material as THREE.MeshBasicMaterial).opacity = 0.35 + 0.55 * lifted;
      });
    },
    /** 1 is a steady candle; the scene drives this with flicker and the beat. */
    setFlame(flame: number) {
      walls.forEach(({ material, base }) => material.color.copy(base).multiplyScalar(flame));
      coreMaterial.color.copy(coreBase).multiplyScalar(flame);
      rind.emissiveIntensity = 0.06 * flame;
      glowMaterial.opacity = Math.min(1, 0.6 * flame);
      lantern.intensity = flame;
    },
    textures: [faceMask, glowTexture, footShadowTexture],
  };
}
