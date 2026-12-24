// Generates a compact Binary STL of a 12-tooth mechanical gear (~52 x 52 x 14 mm)
// directly in memory so users can try the WebGL 3D viewer and cost estimation in 1 click.

interface Vec3 {
  x: number
  y: number
  z: number
}

const pushTriangle = (
  triangles: Array<[Vec3, Vec3, Vec3]>,
  a: Vec3,
  b: Vec3,
  c: Vec3
): void => {
  triangles.push([a, b, c])
}

const computeNormal = (a: Vec3, b: Vec3, c: Vec3): Vec3 => {
  const ux = b.x - a.x
  const uy = b.y - a.y
  const uz = b.z - a.z
  const vx = c.x - a.x
  const vy = c.y - a.y
  const vz = c.z - a.z
  const nx = uy * vz - uz * vy
  const ny = uz * vx - ux * vz
  const nz = ux * vy - uy * vx
  const len = Math.hypot(nx, ny, nz) || 1
  return { x: nx / len, y: ny / len, z: nz / len }
}

export const createDemoGearStlBuffer = (): ArrayBuffer => {
  const teeth = 12
  const steps = teeth * 4
  const innerRadius = 9
  const rootRadius = 21
  const tipRadius = 26
  const height = 14

  const outerRing: Array<{ x: number; y: number }> = []
  const innerRing: Array<{ x: number; y: number }> = []

  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * Math.PI * 2
    const phase = i % 4
    const r = phase === 1 || phase === 2 ? tipRadius : rootRadius
    outerRing.push({ x: Math.cos(angle) * r, y: Math.sin(angle) * r })
    innerRing.push({ x: Math.cos(angle) * innerRadius, y: Math.sin(angle) * innerRadius })
  }

  const triangles: Array<[Vec3, Vec3, Vec3]> = []

  for (let i = 0; i < steps; i++) {
    const next = (i + 1) % steps
    const o0 = outerRing[i]
    const o1 = outerRing[next]
    const i0 = innerRing[i]
    const i1 = innerRing[next]

    const ob0: Vec3 = { x: o0.x, y: o0.y, z: 0 }
    const ob1: Vec3 = { x: o1.x, y: o1.y, z: 0 }
    const ot0: Vec3 = { x: o0.x, y: o0.y, z: height }
    const ot1: Vec3 = { x: o1.x, y: o1.y, z: height }

    const ib0: Vec3 = { x: i0.x, y: i0.y, z: 0 }
    const ib1: Vec3 = { x: i1.x, y: i1.y, z: 0 }
    const it0: Vec3 = { x: i0.x, y: i0.y, z: height }
    const it1: Vec3 = { x: i1.x, y: i1.y, z: height }

    // Top annular ring (CCW looking from +Z)
    pushTriangle(triangles, it0, ot0, ot1)
    pushTriangle(triangles, it0, ot1, it1)

    // Bottom annular ring (CW looking from +Z -> normal -Z)
    pushTriangle(triangles, ib0, ob1, ob0)
    pushTriangle(triangles, ib0, ib1, ob1)

    // Outer wall (normal outward)
    pushTriangle(triangles, ob0, ob1, ot1)
    pushTriangle(triangles, ob0, ot1, ot0)

    // Inner bore wall (normal inward)
    pushTriangle(triangles, ib0, it1, ib1)
    pushTriangle(triangles, ib0, it0, it1)
  }

  const buffer = new ArrayBuffer(84 + triangles.length * 50)
  const view = new DataView(buffer)

  // 80-byte binary STL header
  const headerText = "3D Cost & Profit Demo Gear STL"
  for (let i = 0; i < headerText.length; i++) {
    view.setUint8(i, headerText.charCodeAt(i))
  }

  view.setUint32(80, triangles.length, true)

  let offset = 84
  for (const [a, b, c] of triangles) {
    const n = computeNormal(a, b, c)
    view.setFloat32(offset, n.x, true)
    view.setFloat32(offset + 4, n.y, true)
    view.setFloat32(offset + 8, n.z, true)

    view.setFloat32(offset + 12, a.x, true)
    view.setFloat32(offset + 16, a.y, true)
    view.setFloat32(offset + 20, a.z, true)

    view.setFloat32(offset + 24, b.x, true)
    view.setFloat32(offset + 28, b.y, true)
    view.setFloat32(offset + 32, b.z, true)

    view.setFloat32(offset + 36, c.x, true)
    view.setFloat32(offset + 40, c.y, true)
    view.setFloat32(offset + 44, c.z, true)

    view.setUint16(offset + 48, 0, true)
    offset += 50
  }

  return buffer
}
