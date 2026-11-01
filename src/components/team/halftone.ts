import { gsap } from '@/lib/gsap';

export type Halftone = {
  setVisible: (visible: boolean) => void;
  setPointer: (u: number, v: number) => void;
  setOpen: (open: boolean) => void;
  play: () => void;
  destroy: () => void;
};

const PHOTO_RATIO = 0.8; // Every portrait in public/team is 800x1000.
const LENS = 0.3; // How far the colour reaches around the pointer, in card heights.
const FULL = 1.5; // Far enough to cover the card from any corner.
const LINGER = 0.85; // Seconds on a portrait before the lens opens into the whole photo.
const INTRO_SECONDS = 1.9;

const follow = (rate: number, dt: number) => 1 - Math.exp(-dt * rate);

const VERTEX = /* glsl */ `#version 300 es
in vec2 position;
out vec2 vUv;

void main() {
  vUv = position * 0.5 + 0.5;
  gl_Position = vec4(position, 0.0, 1.0);
}
`;

// A print screen, drawn live: tones become dots at 45 degrees, in the site's lilac on its ink. Inside the
// lens each dot opens up to show the photo behind it, so colour arrives the way the print is made.
const FRAGMENT = /* glsl */ `#version 300 es
precision highp float;

uniform sampler2D uImage;
uniform vec2 uResolution;
uniform vec2 uPointer;
uniform float uCell;
uniform float uLens;
uniform float uIntro;
uniform float uTime;
uniform vec2 uTone;
in vec2 vUv;
out vec4 outColor;

const float TAU = 6.2831853;
const vec3 INK = vec3(0.039);

vec2 cover(vec2 uv) {
  float frame = uResolution.x / uResolution.y;
  vec2 scale = frame > ${PHOTO_RATIO.toFixed(2)} ? vec2(1.0, ${PHOTO_RATIO.toFixed(2)} / frame) : vec2(frame / ${PHOTO_RATIO.toFixed(2)}, 1.0);
  return (uv - 0.5) * scale + 0.5;
}

vec3 paper(vec2 uv) {
  float m = clamp(uv.x * 0.55 + (1.0 - uv.y) * 0.45 + 0.08 * sin(uTime * 0.4 + uv.y * 3.0), 0.0, 1.0);
  vec3 cool = vec3(0.72, 0.69, 1.0);
  vec3 mid = vec3(0.82, 0.71, 1.0);
  vec3 warm = vec3(0.96, 0.76, 0.94);
  return m < 0.5 ? mix(cool, mid, m * 2.0) : mix(mid, warm, m * 2.0 - 1.0);
}

void main() {
  vec2 frame = vec2(uResolution.x / uResolution.y, 1.0);
  vec2 lean = (uPointer - 0.5) * 0.014 * smoothstep(0.0, 0.2, uLens);
  vec2 uv = cover(mix(vec2(0.5), vUv, 0.97) + lean);

  // Read from a slightly softer mip, so the dots follow the shape of a face and not the grain of the photo.
  float tone = dot(texture(uImage, uv, 1.2).rgb, vec3(0.299, 0.587, 0.114));
  tone = smoothstep(uTone.x, uTone.y, tone);
  tone *= smoothstep(0.0, 0.42, uIntro * 1.42 - vUv.y);

  vec2 grid = mat2(0.7071, 0.7071, -0.7071, 0.7071) * (vUv * uResolution) / uCell;
  float screen = 0.5 + 0.25 * (cos(TAU * grid.x) + cos(TAU * grid.y));
  screen += 0.018 * sin(uTime * 0.9 + (vUv.x + vUv.y) * 7.0);
  float soft = max(fwidth(screen), 0.03);
  vec3 color = mix(INK, paper(vUv), smoothstep(screen - soft, screen + soft, tone));

  if (uLens > 0.001) {
    vec2 cell = floor(grid) + 0.5;
    vec2 centre = (mat2(0.7071, -0.7071, 0.7071, 0.7071) * cell * uCell) / uResolution;
    float open = smoothstep(uLens + 0.07, uLens - 0.07, length((centre - uPointer) * frame));
    if (open > 0.001) {
      float edge = 1.5 / uCell;
      color = mix(color, texture(uImage, uv).rgb, 1.0 - smoothstep(open * 0.8 - edge, open * 0.8 + edge, length(fract(grid) - 0.5)));
    }
  }

  outColor = vec4(color, 1.0);
}
`;

function compile(gl: WebGL2RenderingContext, type: number, source: string) {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    console.error(gl.getShaderInfoLog(shader));
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export function mountHalftone(
  canvas: HTMLCanvasElement,
  src: string,
  tone: readonly [number, number],
  moving: boolean,
  onReady: () => void,
): Halftone | null {
  const gl = canvas.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'low-power' });
  const vs = gl && compile(gl, gl.VERTEX_SHADER, VERTEX);
  const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
  const program = gl?.createProgram();
  if (!gl || !vs || !fs || !program) return null;

  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) return null;
  gl.useProgram(program);

  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const position = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(position);
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);

  const u = {
    resolution: gl.getUniformLocation(program, 'uResolution'),
    pointer: gl.getUniformLocation(program, 'uPointer'),
    cell: gl.getUniformLocation(program, 'uCell'),
    lens: gl.getUniformLocation(program, 'uLens'),
    intro: gl.getUniformLocation(program, 'uIntro'),
    time: gl.getUniformLocation(program, 'uTime'),
  };

  gl.uniform2f(gl.getUniformLocation(program, 'uTone'), tone[0], tone[1]);

  const pointer = { x: 0.5, y: 0.6, tx: 0.5, ty: 0.6 };
  let visible = false;
  let ready = false;
  let open = false;
  let playing = !moving;
  let intro = moving ? 0 : 1;
  let lens = 0;
  let lingered = 0;
  let time = 0;
  let destroyed = false;

  const draw = () => {
    if (!ready) return;
    gl.uniform2f(u.pointer, pointer.x, pointer.y);
    gl.uniform1f(u.lens, lens);
    gl.uniform1f(u.intro, intro);
    gl.uniform1f(u.time, time);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  };

  const resize = () => {
    const scale = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(2, Math.round(canvas.clientWidth * scale));
    const height = Math.max(2, Math.round(canvas.clientHeight * scale));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      gl.viewport(0, 0, width, height);
    }
    gl.uniform2f(u.resolution, width, height);
    // Coarse enough to read as print, with about seventy dots across any card.
    gl.uniform1f(u.cell, Math.max(4.5 * scale, canvas.clientWidth / 70 * scale));
    draw();
  };
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  const image = new Image();
  image.src = src;
  image
    .decode()
    .then(() => {
      if (destroyed) return;
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      ready = true;
      resize();
      onReady();
    })
    .catch(() => {});

  let last = performance.now();
  const tick = () => {
    const now = performance.now();
    const dt = Math.min(now - last, 100) / 1000;
    last = now;
    if (!moving || !visible || !ready) return;

    time += dt;
    if (playing) intro = Math.min(1, intro + dt / INTRO_SECONDS);

    pointer.x += (pointer.tx - pointer.x) * follow(9, dt);
    pointer.y += (pointer.ty - pointer.y) * follow(9, dt);

    // A pass over a portrait is a lens. Staying on it opens the whole photo.
    lingered = open ? lingered + dt : 0;
    const goal = !open ? 0 : lingered < LINGER ? LENS : FULL;
    lens += (goal - lens) * follow(!open ? 5.5 : lingered < LINGER ? 7 : 2.4, dt);
    if (lens < 0.0005) lens = 0;

    draw();
  };
  gsap.ticker.add(tick);

  return {
    setVisible(next) {
      visible = next;
    },
    setPointer(x, y) {
      pointer.tx = x;
      pointer.ty = y;
    },
    setOpen(next) {
      open = next;
      if (moving) return;
      lens = next ? FULL : 0;
      draw();
    },
    play() {
      playing = true;
    },
    destroy() {
      destroyed = true;
      gsap.ticker.remove(tick);
      observer.disconnect();
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    },
  };
}
