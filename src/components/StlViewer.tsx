"use client"

import { useCallback, useEffect, useRef, useState } from "react"
import type { PointerEvent, WheelEvent } from "react"
import { RotateCcw } from "lucide-react"
import type { StlMeshData } from "@/types/calculator"

interface StlViewerProps {
  mesh: StlMeshData
  colorHex?: string
  onSnapshot?: (dataUrl: string) => void
}

const VERTEX_SHADER_SRC = `
attribute vec3 aPosition;
attribute vec3 aNormal;
uniform mat4 uMvp;
uniform mat3 uNormalMatrix;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vNormal = normalize(uNormalMatrix * aNormal);
  vec4 pos = uMvp * vec4(aPosition, 1.0);
  vViewPos = -pos.xyz;
  gl_Position = pos;
}
`

const FRAGMENT_SHADER_SRC = `
precision mediump float;
uniform vec3 uColor;
varying vec3 vNormal;
varying vec3 vViewPos;

void main() {
  vec3 n = normalize(vNormal);
  if (!gl_FrontFacing) {
    n = -n;
  }

  vec3 keyLight = normalize(vec3(0.65, 0.85, 0.75));
  vec3 fillLight = normalize(vec3(-0.75, 0.3, 0.45));
  vec3 rimLight = normalize(vec3(0.0, -0.5, -1.0));

  float diffKey = max(dot(n, keyLight), 0.0);
  float diffFill = max(dot(n, fillLight), 0.0) * 0.35;
  float diffRim = max(dot(n, rimLight), 0.0) * 0.25;
  float hemi = 0.28 + 0.14 * n.y;

  vec3 viewDir = normalize(vec3(0.0, 0.0, 1.0));
  vec3 halfDir = normalize(keyLight + viewDir);
  float spec = pow(max(dot(n, halfDir), 0.0), 36.0) * 0.22;

  vec3 lit = uColor * (hemi + diffKey * 0.68 + diffFill + diffRim) + vec3(spec);
  gl_FragColor = vec4(clamp(lit, 0.0, 1.0), 1.0);
}
`

const hexToRgb = (hex?: string): [number, number, number] => {
  const clean = (hex || "#22C58B").replace("#", "").trim()
  if (clean.length === 3) {
    const r = Number.parseInt(clean[0] + clean[0], 16) / 255
    const g = Number.parseInt(clean[1] + clean[1], 16) / 255
    const b = Number.parseInt(clean[2] + clean[2], 16) / 255
    return [r, g, b]
  }
  if (clean.length === 6) {
    const r = Number.parseInt(clean.slice(0, 2), 16) / 255
    const g = Number.parseInt(clean.slice(2, 4), 16) / 255
    const b = Number.parseInt(clean.slice(4, 6), 16) / 255
    if (Number.isFinite(r) && Number.isFinite(g) && Number.isFinite(b)) {
      return [r, g, b]
    }
  }
  return [0.133, 0.773, 0.545]
}

const createPerspective = (fovRad: number, aspect: number, near: number, far: number): Float32Array => {
  const f = 1.0 / Math.tan(fovRad * 0.5)
  const nf = 1 / (near - far)
  return new Float32Array([
    f / aspect, 0, 0, 0,
    0, f, 0, 0,
    0, 0, (far + near) * nf, -1,
    0, 0, 2 * far * near * nf, 0
  ])
}

const multiplyMat4 = (a: Float32Array, b: Float32Array): Float32Array => {
  const out = new Float32Array(16)
  for (let col = 0; col < 4; col++) {
    for (let row = 0; row < 4; row++) {
      out[col * 4 + row] =
        a[0 * 4 + row] * b[col * 4 + 0] +
        a[1 * 4 + row] * b[col * 4 + 1] +
        a[2 * 4 + row] * b[col * 4 + 2] +
        a[3 * 4 + row] * b[col * 4 + 3]
    }
  }
  return out
}

const createModelView = (rotX: number, rotY: number, distance: number): { mv: Float32Array; normalMat: Float32Array } => {
  const cx = Math.cos(rotX)
  const sx = Math.sin(rotX)
  const cy = Math.cos(rotY)
  const sy = Math.sin(rotY)

  // R = Rx * Ry
  const m00 = cy
  const m01 = sx * sy
  const m02 = cx * sy

  const m10 = 0
  const m11 = cx
  const m12 = -sx

  const m20 = -sy
  const m21 = sx * cy
  const m22 = cx * cy

  // Column-major 4x4 with translation (0, 0, -distance)
  const mv = new Float32Array([
    m00, m01, m02, 0,
    m10, m11, m12, 0,
    m20, m21, m22, 0,
    0, 0, -distance, 1
  ])

  const normalMat = new Float32Array([
    m00, m01, m02,
    m10, m11, m12,
    m20, m21, m22
  ])

  return { mv, normalMat }
}

const compileShader = (gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null => {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader)
    return null
  }
  return shader
}

export const StlViewer = ({ mesh, colorHex = "#22C58B", onSnapshot }: StlViewerProps) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const rotRef = useRef({ x: 0.42, y: -0.62, distance: 2.75 })
  const draggingRef = useRef(false)
  const interactedRef = useRef(false)
  const lastPointerRef = useRef({ x: 0, y: 0 })
  const colorRef = useRef<[number, number, number]>(hexToRgb(colorHex))
  const snapshotCallbackRef = useRef(onSnapshot)
  const [webglUnsupported, setWebglUnsupported] = useState(false)

  useEffect(() => {
    snapshotCallbackRef.current = onSnapshot
  }, [onSnapshot])

  const captureSnapshot = useCallback(() => {
    const canvas = canvasRef.current
    if (!canvas || !snapshotCallbackRef.current) return
    try {
      const dataUrl = canvas.toDataURL("image/png")
      if (dataUrl.startsWith("data:image/png;base64,")) {
        snapshotCallbackRef.current(dataUrl)
      }
    } catch {
      // Ignore snapshot errors on restricted contexts
    }
  }, [])

  const renderFrameRef = useRef<(() => void) | null>(null)

  useEffect(() => {
    colorRef.current = hexToRgb(colorHex)
    if (renderFrameRef.current) {
      renderFrameRef.current()
      captureSnapshot()
    }
  }, [colorHex, captureSnapshot])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const gl = canvas.getContext("webgl", {
      antialias: true,
      alpha: true,
      preserveDrawingBuffer: true
    })
    if (!gl) {
      setWebglUnsupported(true)
      return
    }

    const vert = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER_SRC)
    const frag = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER_SRC)
    if (!vert || !frag) {
      setWebglUnsupported(true)
      return
    }

    const program = gl.createProgram()
    if (!program) {
      setWebglUnsupported(true)
      return
    }
    gl.attachShader(program, vert)
    gl.attachShader(program, frag)
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      setWebglUnsupported(true)
      return
    }
    gl.useProgram(program)

    const posBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, posBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, mesh.positions, gl.STATIC_DRAW)
    const posLoc = gl.getAttribLocation(program, "aPosition")
    gl.enableVertexAttribArray(posLoc)
    gl.vertexAttribPointer(posLoc, 3, gl.FLOAT, false, 0, 0)

    const normBuffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, normBuffer)
    gl.bufferData(gl.ARRAY_BUFFER, mesh.normals, gl.STATIC_DRAW)
    const normLoc = gl.getAttribLocation(program, "aNormal")
    gl.enableVertexAttribArray(normLoc)
    gl.vertexAttribPointer(normLoc, 3, gl.FLOAT, false, 0, 0)

    const mvpLoc = gl.getUniformLocation(program, "uMvp")
    const normalMatLoc = gl.getUniformLocation(program, "uNormalMatrix")
    const colorLoc = gl.getUniformLocation(program, "uColor")

    gl.enable(gl.DEPTH_TEST)
    gl.clearColor(0, 0, 0, 0)

    const vertexCount = mesh.positions.length / 3

    const draw = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      const displayW = Math.max(1, Math.floor(canvas.clientWidth * dpr))
      const displayH = Math.max(1, Math.floor(canvas.clientHeight * dpr))
      if (canvas.width !== displayW || canvas.height !== displayH) {
        canvas.width = displayW
        canvas.height = displayH
      }

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)

      const aspect = canvas.width / canvas.height
      const proj = createPerspective((38 * Math.PI) / 180, aspect, 0.1, 50)
      const { mv, normalMat } = createModelView(rotRef.current.x, rotRef.current.y, rotRef.current.distance)
      const mvp = multiplyMat4(proj, mv)

      gl.uniformMatrix4fv(mvpLoc, false, mvp)
      gl.uniformMatrix3fv(normalMatLoc, false, normalMat)
      const [r, g, b] = colorRef.current
      gl.uniform3f(colorLoc, r, g, b)

      gl.drawArrays(gl.TRIANGLES, 0, vertexCount)
    }

    renderFrameRef.current = draw
    rotRef.current = { x: 0.42, y: -0.62, distance: 2.75 }
    interactedRef.current = false
    draw()
    captureSnapshot()

    let rafId = 0
    const tick = () => {
      if (!interactedRef.current && !draggingRef.current) {
        rotRef.current.y += 0.0045
        draw()
      }
      rafId = window.requestAnimationFrame(tick)
    }
    rafId = window.requestAnimationFrame(tick)

    return () => {
      window.cancelAnimationFrame(rafId)
      renderFrameRef.current = null
      gl.deleteBuffer(posBuffer)
      gl.deleteBuffer(normBuffer)
      gl.deleteProgram(program)
      gl.deleteShader(vert)
      gl.deleteShader(frag)
    }
  }, [mesh, captureSnapshot])

  const handlePointerDown = (e: PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true
    interactedRef.current = true
    lastPointerRef.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return
    const dx = e.clientX - lastPointerRef.current.x
    const dy = e.clientY - lastPointerRef.current.y
    lastPointerRef.current = { x: e.clientX, y: e.clientY }

    rotRef.current.y += dx * 0.011
    rotRef.current.x = Math.max(-1.45, Math.min(1.45, rotRef.current.x + dy * 0.011))
    renderFrameRef.current?.()
  }

  const handlePointerUp = () => {
    if (!draggingRef.current) return
    draggingRef.current = false
    captureSnapshot()
  }

  const handleWheel = (e: WheelEvent<HTMLCanvasElement>) => {
    e.preventDefault()
    interactedRef.current = true
    rotRef.current.distance = Math.max(1.45, Math.min(5.2, rotRef.current.distance + e.deltaY * 0.002))
    renderFrameRef.current?.()
    captureSnapshot()
  }

  const handleResetView = () => {
    rotRef.current = { x: 0.42, y: -0.62, distance: 2.75 }
    interactedRef.current = false
    renderFrameRef.current?.()
    captureSnapshot()
  }

  if (webglUnsupported) return null

  return (
    <div className="relative overflow-hidden rounded-xl border border-[#C8D6D1]/70 bg-gradient-to-b from-[#F3F6F5] to-[#E5ECEA] dark:border-[#323E48] dark:from-[#0F1419] dark:to-[#182028]">
      <canvas
        ref={canvasRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onWheel={handleWheel}
        aria-label="Interactive 3D STL preview"
        className="h-48 w-full cursor-grab touch-none active:cursor-grabbing sm:h-56"
      />
      <div className="pointer-events-none absolute bottom-2 left-2.5 flex items-center gap-1.5 rounded-md bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white/90 backdrop-blur-xs">
        <span>3D</span>
        <span>·</span>
        <span>{mesh.triangleCount.toLocaleString()} △</span>
      </div>
      <button
        type="button"
        onClick={handleResetView}
        title="Reset 3D view"
        aria-label="Reset 3D view"
        className="absolute right-2 top-2 inline-flex h-7 w-7 items-center justify-center rounded-lg bg-white/80 text-[#101B18] shadow-xs backdrop-blur-xs transition hover:bg-white dark:bg-[#151B20]/80 dark:text-[#F2F6F5] dark:hover:bg-[#1C242B]"
      >
        <RotateCcw className="h-3.5 w-3.5" />
      </button>
    </div>
  )
}
