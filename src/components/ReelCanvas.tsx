'use client';

import { useEffect, useRef } from 'react';
import { gsap } from '@/lib/gsap';

export type ReelScene = { a: number; b: number; mix: number };

const VERTEX = `
attribute vec2 p;
void main() { gl_Position = vec4(p, 0.0, 1.0); }
`;

// Five looks, one per chapter, cut together with a blocky dissolve.
const FRAGMENT = `
#ifdef GL_FRAGMENT_PRECISION_HIGH
precision highp float;
#else
precision mediump float;
#endif

uniform vec2 R;
uniform float T;
uniform float M;
uniform float A;
uniform float B;
uniform vec2 P;

float h21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}

float vn(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(h21(i), h21(i + vec2(1.0, 0.0)), f.x), mix(h21(i + vec2(0.0, 1.0)), h21(i + vec2(1.0, 1.0)), f.x), f.y);
}

float fbm(vec2 p) {
  float a = 0.5;
  float s = 0.0;
  mat2 m = mat2(1.6, 1.2, -1.2, 1.6);
  for (int i = 0; i < 4; i++) {
    s += a * vn(p);
    p = m * p;
    a *= 0.5;
  }
  return s;
}

vec3 liquid(vec2 uv) {
  float t = T * 0.17;
  vec2 q = vec2(fbm(uv * 1.25 + vec2(0.0, t)), fbm(uv * 1.25 + vec2(5.2, -t)));
  float f = fbm(uv * 1.25 + 2.7 * q + vec2(t * 0.6, 1.7));
  vec3 c = mix(vec3(0.03, 0.03, 0.07), vec3(0.22, 0.18, 0.72), smoothstep(0.22, 0.56, f));
  c = mix(c, vec3(0.42, 0.3, 0.98), smoothstep(0.44, 0.68, f));
  c = mix(c, vec3(0.72, 0.42, 0.98), smoothstep(0.58, 0.8, f));
  c = mix(c, vec3(0.8, 0.68, 1.0), pow(smoothstep(0.66, 0.94, f), 2.4));
  c += 0.1 * sin(vec3(0.0, 2.1, 4.2) + f * 24.0 + t * 3.0) * smoothstep(0.34, 0.72, f);
  return c;
}

vec3 halftone(vec2 uv) {
  float t = T * 0.22;
  vec2 q = uv * 1.05 + 0.34 * vec2(fbm(uv + t), fbm(uv - t + 3.0));
  float beams = sin((q.x * 1.5 + q.y * 2.7) * 3.1 + t * 2.4) * 0.5 + 0.5;
  float v = smoothstep(0.12, 0.92, beams * fbm(q * 1.7 + t * 0.7) * 1.85);
  float c60 = 0.825;
  float s60 = 0.565;
  vec2 g = mat2(c60, s60, -s60, c60) * uv * 62.0;
  vec2 f = fract(g) - 0.5;
  float r = sqrt(v) * 0.68;
  float d = smoothstep(r, r - 0.18, length(f));
  vec3 ink = mix(vec3(0.05, 0.82, 0.42), vec3(0.62, 1.0, 0.86), v);
  return mix(vec3(0.028, 0.034, 0.038), ink, d) + vec3(0.0, 0.05, 0.03) * v;
}

vec3 stars(vec2 uv) {
  vec3 c = vec3(0.012, 0.012, 0.026);
  float neb = fbm(uv * 1.15 + T * 0.03);
  c += vec3(0.2, 0.15, 0.55) * pow(neb, 2.6) * 1.5;
  for (int i = 0; i < 4; i++) {
    float fi = float(i);
    float z = fract(T * 0.055 + fi * 0.25);
    float zoom = mix(16.0, 2.4, z);
    vec2 g = uv * zoom + fi * 13.1;
    vec2 id = floor(g);
    vec2 f = fract(g) - 0.5;
    float n = h21(id + fi * 17.0);
    vec2 o = vec2(h21(id + 3.1), h21(id + 9.7)) - 0.5;
    float d = length(f - o * 0.72);
    float fade = z * (1.0 - z) * 4.0;
    c += smoothstep(0.052 * z + 0.012, 0.0, d) * step(0.62, n) * fade * (0.65 + 0.35 * sin(T * 3.0 + n * 40.0));
  }
  return c;
}

vec3 ribbons(vec2 uv) {
  vec3 c = vec3(0.03, 0.012, 0.03);
  float t = T * 0.42;
  for (int i = 0; i < 7; i++) {
    float fi = float(i);
    float y = sin(uv.x * (1.05 + fi * 0.28) + t + fi * 1.27) * 0.3 + (fi - 3.0) * 0.14 + 0.06 * sin(uv.x * 5.0 - t * 1.7 + fi);
    float w = 0.012 + 0.028 * (0.5 + 0.5 * sin(uv.x * 2.0 + t + fi));
    float g = w / (abs(uv.y - y) + 0.012);
    vec3 k = mix(vec3(1.0, 0.36, 0.1), vec3(0.96, 0.14, 0.7), fi / 6.0);
    c += k * g * 0.27;
  }
  c += vec3(0.24, 0.04, 0.16) * (1.0 - length(uv) * 0.7);
  return min(c, vec3(1.0));
}

vec3 blobs(vec2 uv) {
  float t = T * 0.45;
  float s = 0.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    vec2 p = vec2(sin(t * (0.6 + fi * 0.13) + fi * 2.1) * 1.05, cos(t * (0.5 + fi * 0.17) + fi * 1.3) * 0.62);
    vec2 d = uv - p;
    s += 0.082 / (dot(d, d) + 0.02);
  }
  float m = smoothstep(0.92, 1.03, s);
  float e = smoothstep(1.16, 1.32, s);
  float i2 = smoothstep(1.7, 1.86, s);
  vec3 c = mix(vec3(0.27, 0.21, 0.86), vec3(0.78, 1.0, 0.24), m);
  c = mix(c, vec3(0.045, 0.045, 0.06), e);
  c = mix(c, vec3(0.36, 0.28, 0.95), i2);
  return c;
}

vec3 scene(float id, vec2 uv) {
  if (id < 0.5) return liquid(uv);
  if (id < 1.5) return halftone(uv);
  if (id < 2.5) return stars(uv);
  if (id < 3.5) return ribbons(uv);
  return blobs(uv);
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * R) / R.y;
  vec2 screen = gl_FragCoord.xy / R;
  uv += P * 0.035;

  vec3 col = scene(A, uv);
  if (M > 0.001) {
    float aspect = R.x / R.y;
    float block = h21(floor(screen * vec2(26.0 * aspect, 26.0)) + floor(T * 8.0) * 0.0);
    float edge = step(block, M * 1.25 - 0.12);
    if (edge > 0.5) col = scene(B, uv);
  }

  vec2 v = screen - 0.5;
  col *= 1.0 - dot(v, v) * 0.85;
  col += (h21(gl_FragCoord.xy + fract(T) * 61.0) - 0.5) * 0.035;
  gl_FragColor = vec4(col, 1.0);
}
`;

function compile(gl: WebGLRenderingContext, type: number, source: string) {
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

export default function ReelCanvas({
  sceneRef,
  runningRef,
  onUnsupported,
}: {
  sceneRef: React.RefObject<ReelScene>;
  runningRef: React.RefObject<boolean>;
  onUnsupported: () => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', { antialias: false, alpha: false, powerPreference: 'high-performance' });
    const vs = gl && compile(gl, gl.VERTEX_SHADER, VERTEX);
    const fs = gl && compile(gl, gl.FRAGMENT_SHADER, FRAGMENT);
    const program = gl?.createProgram();
    if (!gl || !vs || !fs || !program) {
      onUnsupported();
      return;
    }

    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      onUnsupported();
      return;
    }
    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const loc = gl.getAttribLocation(program, 'p');
    gl.enableVertexAttribArray(loc);
    gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

    const u = {
      R: gl.getUniformLocation(program, 'R'),
      T: gl.getUniformLocation(program, 'T'),
      M: gl.getUniformLocation(program, 'M'),
      A: gl.getUniformLocation(program, 'A'),
      B: gl.getUniformLocation(program, 'B'),
      P: gl.getUniformLocation(program, 'P'),
    };

    // Starts at a video-like resolution and backs off if the GPU can't hold the frame rate.
    let quality = 0.7;
    const resize = () => {
      const w = Math.max(2, Math.floor(canvas.clientWidth * quality));
      const h = Math.max(2, Math.floor(canvas.clientHeight * quality));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
        gl.viewport(0, 0, w, h);
      }
      gl.uniform2f(u.R, w, h);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(canvas);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onPointer = (e: PointerEvent) => {
      pointer.tx = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.ty = (e.clientY / window.innerHeight - 0.5) * -2;
    };
    window.addEventListener('pointermove', onPointer, { passive: true });

    let time = 0;
    let frame = 0;
    let slow = 0;
    let last = performance.now();

    const draw = () => {
      const scene = sceneRef.current;
      gl.uniform1f(u.T, time);
      gl.uniform1f(u.M, scene.mix);
      gl.uniform1f(u.A, scene.a);
      gl.uniform1f(u.B, scene.b);
      gl.uniform2f(u.P, pointer.x, pointer.y);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };

    const tick = () => {
      const now = performance.now();
      const delta = now - last;
      last = now;
      if (!runningRef.current) return;

      time += Math.min(delta, 100) / 1000;
      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;

      frame += 1;
      if (frame % 2 === 0) return;

      draw();

      slow = delta > 34 ? slow + 1 : Math.max(0, slow - 1);
      if (slow > 40 && quality > 0.34) {
        quality = Math.max(0.34, quality - 0.14);
        slow = 0;
        resize();
      }
    };

    draw();
    gsap.ticker.add(tick);

    return () => {
      gsap.ticker.remove(tick);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buffer);
    };
  }, [onUnsupported, runningRef, sceneRef]);

  return <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />;
}
