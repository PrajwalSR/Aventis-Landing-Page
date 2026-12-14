import { type RefObject, useEffect, useRef } from 'react'
import * as THREE from 'three'
import type { City, ExamplePayment } from '../data/corridors'
import landDots from '../data/land-dots.json'
import { clamp, easeInOut, easeOut } from '../lib/format'
import type { LoopState } from '../lib/paymentLoop'
import './Globe.css'

type Props = {
  payments: ExamplePayment[]
  loopRef: RefObject<LoopState>
  /** stop rendering (off screen, or paused by the visitor) */
  active: boolean
  /** draw one still frame with every route lit; no animation */
  still: boolean
}

const COLORS = {
  core: new THREE.Color('#071a2e'),
  rim: new THREE.Color('#1f4a7c'),
  glow: new THREE.Color('#3f78b8'),
  dot: new THREE.Color('#9db4cc'),
  route: new THREE.Color('#6f8cab'),
  beacon: new THREE.Color('#ffb02e'),
  mist: new THREE.Color('#dfe8f0'),
}

const CAMERA_Z = 5.7
const FOV = 28
const TILT = 0.5 // radians; tips the north pole toward the viewer
// The right edge of the globe runs off the page, so the point of interest is held left of centre.
const VIEW_SHIFT = 0.34

const toRad = (deg: number) => (deg * Math.PI) / 180

/** lat/lon in degrees -> point on the unit sphere. Longitude 0 faces +z. */
function onSphere(lat: number, lon: number, radius = 1): THREE.Vector3 {
  const phi = toRad(lat)
  const lambda = toRad(lon)
  return new THREE.Vector3(
    Math.cos(phi) * Math.sin(lambda) * radius,
    Math.sin(phi) * radius,
    Math.cos(phi) * Math.cos(lambda) * radius,
  )
}

/** Great-circle path between two cities, lifted off the surface in the middle. */
class RouteCurve extends THREE.Curve<THREE.Vector3> {
  private a: THREE.Vector3
  private b: THREE.Vector3
  private omega: number
  private lift: number

  constructor(from: City, to: City) {
    super()
    this.a = onSphere(from.lat, from.lon)
    this.b = onSphere(to.lat, to.lon)
    this.omega = this.a.angleTo(this.b)
    this.lift = clamp(this.omega * 0.17, 0.07, 0.33)
  }

  override getPoint(t: number, target = new THREE.Vector3()): THREE.Vector3 {
    const sin = Math.sin(this.omega)
    const wa = Math.sin((1 - t) * this.omega) / sin
    const wb = Math.sin(t * this.omega) / sin
    target.set(
      this.a.x * wa + this.b.x * wb,
      this.a.y * wa + this.b.y * wb,
      this.a.z * wa + this.b.z * wb,
    )
    return target.multiplyScalar(1.004 + this.lift * Math.sin(Math.PI * t))
  }
}

/** Longitude (radians) of a point, in the same convention as onSphere. */
const longitudeOf = (p: THREE.Vector3) => Math.atan2(p.x, p.z)

/** Smallest signed difference between two angles. */
const angleDelta = (from: number, to: number) => {
  let d = (to - from) % (Math.PI * 2)
  if (d > Math.PI) d -= Math.PI * 2
  if (d < -Math.PI) d += Math.PI * 2
  return d
}

function makeGlowTexture(): THREE.CanvasTexture {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  // without a 2D context the sprite stays blank rather than breaking the whole globe
  const ctx = canvas.getContext('2d')
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
    g.addColorStop(0, 'rgba(255,255,255,1)')
    g.addColorStop(0.18, 'rgba(255,214,140,0.85)')
    g.addColorStop(0.45, 'rgba(255,176,46,0.28)')
    g.addColorStop(1, 'rgba(255,176,46,0)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, size, size)
  }
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

export default function Globe({ payments, loopRef, active, still }: Props) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const activeRef = useRef(active)
  activeRef.current = active
  const startRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    } catch {
      host.dataset.fallback = 'true'
      return
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.setClearColor(0x000000, 0)
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 50)
    camera.position.set(0, 0, CAMERA_Z)

    const tilt = new THREE.Group()
    tilt.rotation.x = TILT
    scene.add(tilt)
    const globe = new THREE.Group()
    tilt.add(globe)

    const disposables: { dispose: () => void }[] = []
    const track = <T extends { dispose: () => void }>(item: T): T => {
      disposables.push(item)
      return item
    }

    /* ---- the sphere itself: dark core with a lighter rim ---- */
    const coreMaterial = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uCore: { value: COLORS.core },
          uRim: { value: COLORS.rim },
        },
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vNormal = normalize(normalMatrix * normal);
            vView = normalize(-mv.xyz);
            gl_Position = projectionMatrix * mv;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uCore;
          uniform vec3 uRim;
          varying vec3 vNormal;
          varying vec3 vView;
          void main() {
            float facing = max(dot(normalize(vNormal), normalize(vView)), 0.0);
            float fresnel = pow(1.0 - facing, 2.4);
            float light = max(dot(normalize(vNormal), normalize(vec3(-0.55, 0.65, 0.5))), 0.0);
            vec3 color = mix(uCore, uRim, fresnel * 0.9) + uRim * light * 0.16;
            gl_FragColor = vec4(color, 1.0);
          }
        `,
      }),
    )
    const coreGeometry = track(new THREE.SphereGeometry(0.992, 96, 96))
    globe.add(new THREE.Mesh(coreGeometry, coreMaterial))

    /* ---- soft halo just outside the silhouette ---- */
    const haloMaterial = track(
      new THREE.ShaderMaterial({
        uniforms: { uColor: { value: COLORS.glow } },
        side: THREE.BackSide,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        vertexShader: /* glsl */ `
          varying vec3 vNormal;
          void main() {
            vNormal = normalize(normalMatrix * normal);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying vec3 vNormal;
          void main() {
            float edge = clamp(-normalize(vNormal).z / 0.5, 0.0, 1.0);
            float intensity = pow(edge, 2.2) * 0.5;
            gl_FragColor = vec4(uColor * intensity, intensity);
          }
        `,
      }),
    )
    const haloGeometry = track(new THREE.SphereGeometry(1.16, 64, 64))
    scene.add(new THREE.Mesh(haloGeometry, haloMaterial))

    /* ---- land, drawn as dots ---- */
    const dotCount = landDots.length / 2
    const dotPositions = new Float32Array(dotCount * 3)
    for (let i = 0; i < dotCount; i++) {
      const p = onSphere(landDots[i * 2], landDots[i * 2 + 1])
      dotPositions[i * 3] = p.x
      dotPositions[i * 3 + 1] = p.y
      dotPositions[i * 3 + 2] = p.z
    }
    const dotGeometry = track(new THREE.BufferGeometry())
    dotGeometry.setAttribute('position', new THREE.BufferAttribute(dotPositions, 3))
    const dotMaterial = track(
      new THREE.ShaderMaterial({
        uniforms: {
          uColor: { value: COLORS.dot },
          uScale: { value: 1 },
          uSize: { value: 0.0118 },
        },
        transparent: true,
        depthWrite: false,
        vertexShader: /* glsl */ `
          uniform float uScale;
          uniform float uSize;
          varying float vFacing;
          void main() {
            vec4 mv = modelViewMatrix * vec4(position, 1.0);
            vec3 n = normalize(normalMatrix * position);
            vFacing = dot(n, normalize(-mv.xyz));
            gl_Position = projectionMatrix * mv;
            gl_PointSize = uSize * uScale / -mv.z;
          }
        `,
        fragmentShader: /* glsl */ `
          uniform vec3 uColor;
          varying float vFacing;
          void main() {
            float d = length(gl_PointCoord - 0.5);
            if (d > 0.5) discard;
            float soft = 1.0 - smoothstep(0.34, 0.5, d);
            float alpha = soft * smoothstep(-0.05, 0.55, vFacing) * 0.82;
            gl_FragColor = vec4(uColor, alpha);
          }
        `,
      }),
    )
    globe.add(new THREE.Points(dotGeometry, dotMaterial))

    /* ---- city markers ---- */
    const cityGeometry = track(new THREE.CircleGeometry(0.0125, 20))
    const cityMaterial = track(
      new THREE.MeshBasicMaterial({ color: COLORS.mist, transparent: true, opacity: 0.9 }),
    )
    const seen = new Set<string>()
    for (const payment of payments) {
      for (const city of [payment.from, payment.to]) {
        if (seen.has(city.name)) continue
        seen.add(city.name)
        const marker = new THREE.Mesh(cityGeometry, cityMaterial)
        const p = onSphere(city.lat, city.lon, 1.003)
        marker.position.copy(p)
        marker.lookAt(p.clone().multiplyScalar(2))
        globe.add(marker)
      }
    }

    /* ---- routes ---- */
    const routeVertex = /* glsl */ `
      varying float vAlong;
      void main() {
        vAlong = uv.x;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `
    const routeFragment = /* glsl */ `
      uniform vec3 uBase;
      uniform vec3 uLit;
      uniform float uHead;   // 0..1 position of the payment along the route, below 0 when idle
      uniform float uGlow;   // 0..1 how strongly the travelled part is lit
      varying float vAlong;
      void main() {
        float behind = uHead - vAlong;
        float travelled = step(0.0, behind);
        float nearHead = travelled * (1.0 - smoothstep(0.0, 0.3, behind));
        float lit = travelled * uGlow * (0.55 + 0.45 * nearHead);
        vec3 color = mix(uBase, uLit, clamp(lit * 1.3, 0.0, 1.0));
        float alpha = 0.42 + lit * 0.58;
        gl_FragColor = vec4(color, alpha);
      }
    `

    const routes = payments.map((payment) => {
      const curve = new RouteCurve(payment.from, payment.to)
      const geometry = track(new THREE.TubeGeometry(curve, 120, 0.005, 6, false))
      const material = track(
        new THREE.ShaderMaterial({
          uniforms: {
            uBase: { value: COLORS.route },
            uLit: { value: COLORS.beacon },
            uHead: { value: -1 },
            uGlow: { value: 0 },
          },
          transparent: true,
          depthWrite: false,
          vertexShader: routeVertex,
          fragmentShader: routeFragment,
        }),
      )
      globe.add(new THREE.Mesh(geometry, material))
      return { curve, material }
    })

    /* ---- the payment itself, and the ripple where it lands ---- */
    const glowTexture = track(makeGlowTexture())
    const headMaterial = track(
      new THREE.SpriteMaterial({
        map: glowTexture,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    const head = new THREE.Sprite(headMaterial)
    head.scale.setScalar(0.13)
    head.visible = false
    globe.add(head)

    const rippleGeometry = track(new THREE.RingGeometry(0.9, 1, 48))
    const rippleMaterial = track(
      new THREE.MeshBasicMaterial({
        color: COLORS.beacon,
        transparent: true,
        opacity: 0,
        side: THREE.DoubleSide,
        depthWrite: false,
      }),
    )
    const ripple = new THREE.Mesh(rippleGeometry, rippleMaterial)
    ripple.visible = false
    globe.add(ripple)

    const originGeometry = track(new THREE.CircleGeometry(0.019, 24))
    const originMaterial = track(
      new THREE.MeshBasicMaterial({ color: COLORS.beacon, transparent: true, opacity: 0 }),
    )
    const origin = new THREE.Mesh(originGeometry, originMaterial)
    globe.add(origin)

    const placeOnSurface = (mesh: THREE.Object3D, city: City, radius: number) => {
      const p = onSphere(city.lat, city.lon, radius)
      mesh.position.copy(p)
      mesh.lookAt(p.clone().multiplyScalar(2))
    }

    /* ---- sizing ---- */
    let viewShift = 0
    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (!width || !height) return
      // only hold the payment left of centre when the globe is cropped by the page edge
      viewShift = host.getBoundingClientRect().right > window.innerWidth + 8 ? VIEW_SHIFT : 0
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      dotMaterial.uniforms.uScale.value = renderer.domElement.height / 2 / Math.tan(toRad(FOV) / 2)
    }
    const resizeObserver = new ResizeObserver(resize)
    resizeObserver.observe(host)
    resize()

    /* ---- drag to turn ---- */
    const drag = { active: false, x: 0, y: 0, offsetY: 0, offsetX: 0 }
    const onPointerDown = (event: PointerEvent) => {
      drag.active = true
      drag.x = event.clientX
      drag.y = event.clientY
      host.setPointerCapture(event.pointerId)
      host.dataset.dragging = 'true'
    }
    const onPointerMove = (event: PointerEvent) => {
      if (!drag.active) return
      drag.offsetY += (event.clientX - drag.x) * 0.006
      drag.offsetX = clamp(drag.offsetX + (event.clientY - drag.y) * 0.004, -0.5, 0.5)
      drag.x = event.clientX
      drag.y = event.clientY
      if (still) render(0)
    }
    const onPointerUp = (event: PointerEvent) => {
      drag.active = false
      if (host.hasPointerCapture(event.pointerId)) host.releasePointerCapture(event.pointerId)
      delete host.dataset.dragging
    }
    host.addEventListener('pointerdown', onPointerDown)
    host.addEventListener('pointermove', onPointerMove)
    host.addEventListener('pointerup', onPointerUp)
    host.addEventListener('pointercancel', onPointerUp)

    /* ---- frame ---- */
    let rotation = 0
    let rotationReady = false
    const scratch = new THREE.Vector3()

    const render = (dt: number) => {
      const state = loopRef.current
      const index = state.index % routes.length
      const payment = payments[index]
      const route = routes[index]

      let headAt = -1
      let glow = 0
      if (state.phase === 'flight') {
        headAt = easeInOut(state.t)
        glow = 1
      } else if (state.phase === 'settled') {
        headAt = 1
        glow = 1 - easeInOut(clamp((state.t - 0.45) / 0.55))
      }

      for (const [i, r] of routes.entries()) {
        if (still) {
          r.material.uniforms.uHead.value = 1
          r.material.uniforms.uGlow.value = 0.85
        } else {
          r.material.uniforms.uHead.value = i === index ? headAt : -1
          r.material.uniforms.uGlow.value = i === index ? glow : 0
        }
      }

      // origin marker lights up as soon as the invoice is approved
      placeOnSurface(origin, payment.from, 1.005)
      originMaterial.opacity = still
        ? 0
        : state.phase === 'approved'
          ? easeOut(state.t)
          : state.phase === 'settled'
            ? 1 - clamp(state.t * 1.6)
            : 1
      const pulse = state.phase === 'routing' ? 1 + 0.35 * Math.sin(state.t * Math.PI * 4) : 1
      origin.scale.setScalar(pulse)

      // the travelling payment
      head.visible = !still && state.phase === 'flight'
      if (head.visible) {
        route.curve.getPoint(headAt, scratch)
        head.position.copy(scratch)
      }

      // ripple at the destination when it lands
      ripple.visible = !still && state.phase === 'settled' && state.t < 0.7
      if (ripple.visible) {
        const k = easeOut(clamp(state.t / 0.7))
        placeOnSurface(ripple, payment.to, 1.006)
        ripple.scale.setScalar(0.02 + k * 0.09)
        rippleMaterial.opacity = (1 - k) * 0.9
      }

      // turn the globe so the payment stays in view, following it as it travels
      const follow =
        state.phase === 'flight' ? 0.12 + 0.63 * headAt : state.phase === 'settled' ? 0.75 : 0.12
      const focus = still ? 0.5 : follow
      const target =
        -longitudeOf(routes[still ? 0 : index].curve.getPoint(focus, scratch)) - viewShift
      if (!rotationReady) {
        rotation = target
        rotationReady = true
      } else {
        rotation += angleDelta(rotation, target) * (1 - Math.exp(-dt * 1.7))
      }

      if (!drag.active) {
        // ease back to the automatic view after the visitor lets go
        const settle = 1 - Math.exp(-dt * 1.1)
        drag.offsetY -= drag.offsetY * settle
        drag.offsetX -= drag.offsetX * settle
      }

      globe.rotation.y = rotation + drag.offsetY
      tilt.rotation.x = TILT + drag.offsetX
      renderer.render(scene, camera)
    }

    let frame = 0
    let last = performance.now()
    const loop = (now: number) => {
      frame = 0
      if (!activeRef.current) return
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000))
      last = now
      render(dt)
      frame = requestAnimationFrame(loop)
    }
    const start = () => {
      if (still) {
        render(0)
        return
      }
      if (!frame) {
        last = performance.now()
        frame = requestAnimationFrame(loop)
      }
    }
    startRef.current = start
    start()

    return () => {
      startRef.current = null
      if (frame) cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      host.removeEventListener('pointerdown', onPointerDown)
      host.removeEventListener('pointermove', onPointerMove)
      host.removeEventListener('pointerup', onPointerUp)
      host.removeEventListener('pointercancel', onPointerUp)
      for (const item of disposables) item.dispose()
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [payments, loopRef, still])

  // resume the frame loop when the globe comes back on screen
  useEffect(() => {
    if (active) startRef.current?.()
  }, [active])

  return (
    <div
      ref={hostRef}
      className="globe"
      role="img"
      aria-label="A globe showing example payments travelling from the United States to India and Mexico"
    />
  )
}
