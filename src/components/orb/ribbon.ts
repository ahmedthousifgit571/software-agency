import * as THREE from 'three';

export type RibbonOptions = {
  radius: number;
  thickness: number;
  bevel: number;
  turns: number;
  fill: number; // Share of each winding the band covers; the rest is the gap you see through.
  polar: number; // Angle left open around each pole, in radians.
  steps: number;
  shade: { inner: number; outer: number }; // Baked occlusion for the faces looking into and out of the sphere.
};

const ROUND = 3;
const FACE = 6;
const TIP = 0.04; // Share of the length that each end spends tapering to a rounded point.

// The band's outline, walked clockwise from the outer face. `edge` scales with the band's width at that
// step, so the rounded edges keep their radius while the band narrows.
function crossSection(thickness: number, bevel: number) {
  const wall = thickness / 2 - bevel;
  const points: { edge: number; across: number; through: number }[] = [];

  [[1, 1], [1, -1], [-1, -1], [-1, 1]].forEach(([edge, side], corner) => {
    for (let i = 0; i <= ROUND; i++) {
      const angle = ((corner + i / ROUND) * Math.PI) / 2;
      points.push({ edge, across: bevel * Math.sin(angle), through: side * wall + bevel * Math.cos(angle) });
    }
    if (corner % 2 === 0) return;
    for (let i = 1; i < FACE; i++) {
      points.push({ edge: edge * (1 - (2 * i) / FACE), across: 0, through: side * (wall + bevel) });
    }
  });

  return points;
}

// One long band wound from pole to pole around a sphere, the way an orange peels in a single strip.
export function spiralRibbon({ radius, thickness, bevel, turns, fill, polar, steps, shade }: RibbonOptions) {
  const section = crossSection(thickness, bevel);
  const ring = section.length;
  const span = Math.PI - 2 * polar;
  const halfBand = (fill * span * radius) / turns / 2;

  const positions = new Float32Array((steps + 1) * ring * 3);
  const colors = new Float32Array((steps + 1) * ring * 3);
  const indices: number[] = [];

  for (let s = 0; s <= steps; s++) {
    const u = s / steps;
    const latitude = polar + span * u;
    const longitude = Math.PI * 2 * turns * u;

    const toEnd = Math.min(u, 1 - u) / TIP;
    const tip = toEnd >= 1 ? 1 : Math.sqrt(1 - (1 - toEnd) ** 2);
    const band = halfBand * (0.82 + 0.18 * Math.sin(Math.PI * u)) * tip;

    section.forEach(({ edge, across, through }, p) => {
      const lift = radius + through * tip;
      const theta = latitude + (edge * Math.max(0, band - bevel) + across * tip) / radius;
      const at = (s * ring + p) * 3;
      positions[at] = lift * Math.sin(theta) * Math.cos(longitude);
      positions[at + 1] = lift * Math.cos(theta);
      positions[at + 2] = lift * Math.sin(theta) * Math.sin(longitude);

      const outward = THREE.MathUtils.smoothstep(through, -thickness / 2, thickness / 2);
      colors[at] = colors[at + 1] = colors[at + 2] = THREE.MathUtils.lerp(shade.inner, shade.outer, outward);

      if (s === steps) return;
      const a = s * ring + p;
      const b = a + ring;
      const next = (p + 1) % ring;
      const d = s * ring + next;
      const c = d + ring;
      indices.push(a, b, d, b, c, d);
    });
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}
