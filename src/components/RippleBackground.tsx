import {useEffect, useRef, useState} from 'react';
import {useReducedMotion} from '../hooks/useReducedMotion';

export interface RippleBackgroundProps {
  amplitude?: number;
  wavelength?: number;
  rings?: number;
  speed?: number;
  decay?: number;
  refraction?: number;
  dispersion?: number;
  shine?: number;
  interval?: number;
  className?: string;
}

interface RipplePulse {
  x: number;
  y: number;
  start: number;
}

function supportsWebGL(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(canvas.getContext('webgl') || canvas.getContext('experimental-webgl'));
  } catch {
    return false;
  }
}

const VERT_SRC = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAG_SRC = `
  precision highp float;
  varying vec2 v_uv;

  uniform vec2 u_resolution;
  uniform float u_time;
  uniform float u_amplitude;
  uniform float u_wavelength;
  uniform float u_rings;
  uniform float u_speed;
  uniform float u_decay;
  uniform float u_refraction;
  uniform float u_dispersion;
  uniform float u_shine;
  uniform vec3 u_ripples[8]; // x, y (pixels), startTime (seconds)

  float waveHeight(vec2 px, float t) {
    float sum = 0.0;
    for (int i = 0; i < 8; i++) {
      vec3 r = u_ripples[i];
      if (r.z < 0.0) continue;
      float age = t - r.z;
      if (age < 0.0 || age > 4.5) continue;

      float dist = distance(px, r.xy);
      float front = age * u_speed * 520.0;
      float band = abs(dist - front);
      float maxSpread = max(18.0, u_wavelength * u_rings);
      if (band < maxSpread) {
        float phase = (dist - front) / max(12.0, u_wavelength * 0.35);
        float env = exp(-band / max(14.0, u_wavelength * 0.55)) * exp(-age * u_decay * 0.85);
        sum += sin(phase * 6.283185) * env * u_amplitude;
      }
    }
    return sum;
  }

  vec3 baseBackdrop(vec2 uv) {
    vec3 voidCol = vec3(0.0196, 0.0275, 0.047);
    float g1 = exp(-distance(uv, vec2(0.24, 0.72)) * 2.8);
    float g2 = exp(-distance(uv, vec2(0.78, 0.34)) * 2.6);
    vec3 cyanGlow = vec3(0.07, 0.35, 0.58) * g1 * 0.45;
    vec3 violetGlow = vec3(0.28, 0.14, 0.56) * g2 * 0.38;
    return voidCol + cyanGlow + violetGlow;
  }

  void main() {
    vec2 px = vec2(v_uv.x * u_resolution.x, (1.0 - v_uv.y) * u_resolution.y);
    float hC = waveHeight(px, u_time);
    float hX = waveHeight(px + vec2(2.0, 0.0), u_time);
    float hY = waveHeight(px + vec2(0.0, 2.0), u_time);
    vec2 grad = vec2(hX - hC, hY - hC);

    vec2 refr = grad * (u_refraction * 0.00055);
    vec2 disp = grad * (u_dispersion * 0.00045);

    float r = baseBackdrop(v_uv + refr + disp).r;
    float g = baseBackdrop(v_uv + refr).g;
    float b = baseBackdrop(v_uv + refr - disp).b;

    vec3 col = vec3(r, g, b);
    float spec = pow(clamp(length(grad) * 6.5, 0.0, 1.0), 1.4) * u_shine;
    col += vec3(0.32, 0.78, 1.0) * spec * 0.55;

    gl_FragColor = vec4(col, 0.85);
  }
`;

export function RippleBackground({
  amplitude = 0.5,
  wavelength = 80,
  rings = 2,
  speed = 0.65,
  decay = 1,
  refraction = 100,
  dispersion = 0.5,
  shine = 0.5,
  interval = 0,
  className = '',
}: RippleBackgroundProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const reduced = useReducedMotion();
  const [webglReady, setWebglReady] = useState(() => supportsWebGL());
  const ripplesRef = useRef<RipplePulse[]>([]);
  const startTimeRef = useRef<number>(performance.now());

  useEffect(() => {
    if (reduced || !webglReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const gl = canvas.getContext('webgl', {alpha: true, antialias: true, powerPreference: 'low-power'});
    if (!gl) {
      setWebglReady(false);
      return;
    }

    const compile = (type: number, src: string) => {
      const sh = gl.createShader(type);
      if (!sh) return null;
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    };

    const vs = compile(gl.VERTEX_SHADER, VERT_SRC);
    const fs = compile(gl.FRAGMENT_SHADER, FRAG_SRC);
    if (!vs || !fs) {
      setWebglReady(false);
      return;
    }

    const prog = gl.createProgram();
    if (!prog) {
      setWebglReady(false);
      return;
    }
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      setWebglReady(false);
      return;
    }
    gl.useProgram(prog);

    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);

    const posLoc = gl.getAttribLocation(prog, 'a_position');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uRes = gl.getUniformLocation(prog, 'u_resolution');
    const uTime = gl.getUniformLocation(prog, 'u_time');
    const uAmp = gl.getUniformLocation(prog, 'u_amplitude');
    const uWave = gl.getUniformLocation(prog, 'u_wavelength');
    const uRings = gl.getUniformLocation(prog, 'u_rings');
    const uSpeed = gl.getUniformLocation(prog, 'u_speed');
    const uDecay = gl.getUniformLocation(prog, 'u_decay');
    const uRefr = gl.getUniformLocation(prog, 'u_refraction');
    const uDisp = gl.getUniformLocation(prog, 'u_dispersion');
    const uShine = gl.getUniformLocation(prog, 'u_shine');
    const uRipples = gl.getUniformLocation(prog, 'u_ripples');

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.round(parent.clientWidth * dpr));
      canvas.height = Math.max(1, Math.round(parent.clientHeight * dpr));
      gl.viewport(0, 0, canvas.width, canvas.height);
    };
    resize();

    const ro = new ResizeObserver(resize);
    if (canvas.parentElement) ro.observe(canvas.parentElement);

    const pushRipple = (clientX: number, clientY: number) => {
      const rect = canvas.getBoundingClientRect();
      if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
        return;
      }
      const dpr = canvas.width / Math.max(1, rect.width);
      const x = (clientX - rect.left) * dpr;
      const y = (clientY - rect.top) * dpr;
      const t = (performance.now() - startTimeRef.current) / 1000;
      ripplesRef.current = [{x, y, start: t}, ...ripplesRef.current].slice(0, 8);
    };

    const onPointerDown = (e: PointerEvent) => {
      pushRipple(e.clientX, e.clientY);
    };

    window.addEventListener('pointerdown', onPointerDown, {passive: true});

    let autoTimer = 0;
    if (interval > 0) {
      autoTimer = window.setInterval(() => {
        const rect = canvas.getBoundingClientRect();
        pushRipple(
          rect.left + rect.width * (0.25 + Math.random() * 0.5),
          rect.top + rect.height * (0.25 + Math.random() * 0.5),
        );
      }, interval * 1000);
    }

    let raf = 0;
    const render = () => {
      const t = (performance.now() - startTimeRef.current) / 1000;
      gl.uniform2f(uRes, canvas.width, canvas.height);
      gl.uniform1f(uTime, t);
      gl.uniform1f(uAmp, amplitude);
      gl.uniform1f(uWave, wavelength);
      gl.uniform1f(uRings, rings);
      gl.uniform1f(uSpeed, speed);
      gl.uniform1f(uDecay, decay);
      gl.uniform1f(uRefr, refraction);
      gl.uniform1f(uDisp, dispersion);
      gl.uniform1f(uShine, shine);

      const packed = new Float32Array(24);
      for (let i = 0; i < 8; i += 1) {
        const r = ripplesRef.current[i];
        if (r) {
          packed[i * 3] = r.x;
          packed[i * 3 + 1] = r.y;
          packed[i * 3 + 2] = r.start;
        } else {
          packed[i * 3 + 2] = -1;
        }
      }
      gl.uniform3fv(uRipples, packed);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      raf = requestAnimationFrame(render);
    };

    raf = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(raf);
      if (autoTimer) window.clearInterval(autoTimer);
      window.removeEventListener('pointerdown', onPointerDown);
      ro.disconnect();
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
      gl.deleteBuffer(buf);
    };
  }, [amplitude, decay, dispersion, interval, reduced, refraction, rings, shine, speed, wavelength, webglReady]);

  if (reduced || !webglReady) {
    return (
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_25%_30%,rgba(56,189,248,0.14),transparent_55%),radial-gradient(ellipse_at_80%_70%,rgba(139,92,246,0.14),transparent_55%)] ${className}`}
      />
    );
  }

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 size-full ${className}`}
    />
  );
}
