import { useEffect, useRef } from 'react'

/*
  A slow flowing band of grey silk behind the top of the hero, in the spirit of a mesh
  gradient but kept to the page's greys. Drawn with one small WebGL shader (no library),
  at half resolution since it is all soft gradients. It moves only while the hero is on
  screen, and shows a single still frame under reduced motion.
*/

const VERTEX = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`

// 3D simplex noise (after Ashima Arts / Ian McEwan, MIT), then a grey palette
const FRAGMENT = `
precision highp float;
uniform vec2 uRes;
uniform float uTime;

vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }

float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0)) +
    i.y + vec4(0.0, i1.y, i2.y, 1.0)) +
    i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x; p1 *= norm.y; p2 *= norm.z; p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}

void main() {
  vec2 uv = gl_FragCoord.xy / uRes;
  vec2 p = vec2(uv.x * uRes.x / uRes.y, uv.y);
  float t = uTime * 0.055;

  // long diagonal folds: stretch the noise along a tilted axis, then warp it
  vec2 q = vec2(p.x * 0.55 + p.y * 0.35, p.y * 1.25 - p.x * 0.2);
  float w = snoise(vec3(q * 1.1, t));
  float w2 = snoise(vec3(q * 1.9 + w * 0.55, t * 1.25 + 3.0));
  float f = snoise(vec3(q.x * 0.9 + w2 * 0.45, q.y * 1.6 + w * 0.5, t * 0.8 + 7.0));
  float v = 0.5 + 0.5 * f;

  // light silk with soft darker folds
  vec3 col = mix(vec3(0.985), vec3(0.915), smoothstep(0.18, 0.52, v));
  col = mix(col, vec3(0.82), smoothstep(0.52, 0.8, v));
  col = mix(col, vec3(0.72), smoothstep(0.8, 1.0, v) * 0.7);
  // a thin sheen along the ridges
  col += smoothstep(0.22, 0.0, abs(w2)) * 0.045;

  // a little grain so the gradients do not band
  float n = fract(sin(dot(gl_FragCoord.xy, vec2(12.9898, 78.233))) * 43758.5453);
  col += (n - 0.5) / 160.0;

  gl_FragColor = vec4(col, 1.0);
}
`

function compile(gl: WebGLRenderingContext, type: number, source: string) {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  return shader
}

/**
 * Builds the shader program and the one triangle that covers the canvas. Returns null if the
 * GPU refuses any part of it; the hero then keeps its plain ground.
 */
function createScene(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  const vertex = compile(gl, gl.VERTEX_SHADER, VERTEX)
  const fragment = compile(gl, gl.FRAGMENT_SHADER, FRAGMENT)
  const buffer = gl.createBuffer()
  if (!program || !vertex || !fragment || !buffer) return null

  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  // the program keeps what it needs once linked
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program)
    gl.deleteBuffer(buffer)
    return null
  }
  // biome-ignore lint/correctness/useHookAtTopLevel: WebGL's useProgram, not a React hook
  gl.useProgram(program)

  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const aPos = gl.getAttribLocation(program, 'aPos')
  gl.enableVertexAttribArray(aPos)
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0)

  return {
    program,
    buffer,
    uRes: gl.getUniformLocation(program, 'uRes'),
    uTime: gl.getUniformLocation(program, 'uTime'),
  }
}

export default function HeroFlow({ active, still }: { active: boolean; still: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const startRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false })
    if (!gl) return
    const scene = createScene(gl)
    if (!scene) return
    const { program, buffer, uRes, uTime } = scene

    let clock = 12 // start partway in, so the first frame is already folded
    const draw = () => {
      gl.uniform1f(uTime, clock)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    // half resolution: it is all soft gradients, and the browser smooths the upscale
    const resize = () => {
      const scale = Math.min(window.devicePixelRatio, 2) * 0.5
      const width = Math.max(1, Math.round(canvas.clientWidth * scale))
      const height = Math.max(1, Math.round(canvas.clientHeight * scale))
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width
        canvas.height = height
        gl.viewport(0, 0, width, height)
      }
      gl.uniform2f(uRes, width, height)
    }
    const resizeObserver = new ResizeObserver(() => {
      resize()
      if (still) draw()
    })
    resizeObserver.observe(canvas)

    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      frame = 0
      if (!activeRef.current) return
      clock += Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      draw()
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      if (still) return draw()
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }
    startRef.current = start
    resize()
    draw()
    start()

    return () => {
      startRef.current = null
      if (frame) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [still])

  useEffect(() => {
    if (active) startRef.current?.()
  }, [active])

  // biome-ignore lint/a11y/noAriaHiddenOnFocusable: a canvas without tabIndex is not focusable; this one is pure decoration
  return <canvas ref={canvasRef} className="hero-flow" aria-hidden="true" />
}
