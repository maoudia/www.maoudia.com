// A small Symbiose for the 3D scenes: a ball half orange, half blue, a dark visor, two eyes of light and two hands. It looks towards +z.
import {
  CanvasTexture,
  CapsuleGeometry,
  Group,
  Mesh,
  MeshPhysicalMaterial,
  SphereGeometry,
  SRGBColorSpace,
} from 'three'

export function littleSymbiose() {
  const draw = (paint: (pen: CanvasRenderingContext2D) => void) => {
    const canvas = Object.assign(document.createElement('canvas'), { width: 1024, height: 512 }),
      pen = canvas.getContext('2d')!
    paint(pen)
    const map = new CanvasTexture(canvas)
    map.colorSpace = SRGBColorSpace
    map.anisotropy = 4
    return map
  }
  // The face is in the middle of the first half of the map.
  const eyes = (pen: CanvasRenderingContext2D) => {
    pen.fillStyle = '#fff'
    for (const side of [-1, 1]) {
      pen.beginPath()
      pen.roundRect(256 + side * 42 - 14, 204, 28, 74, 14)
      pen.fill()
    }
  }
  const map = draw((pen) => {
      const skin = pen.createLinearGradient(0, 0, 1024, 0)
      for (const [at, color] of [
        [0, '#ff7a1c'],
        [0.215, '#ff7a1c'],
        [0.25, '#f3c4e6'],
        [0.285, '#2f7cf6'],
        [0.715, '#2f7cf6'],
        [0.75, '#c58be0'],
        [0.785, '#ff7a1c'],
        [1, '#ff7a1c'],
      ] as const)
        skin.addColorStop(at, color)
      pen.fillStyle = skin
      pen.fillRect(0, 0, 1024, 512)
      pen.fillStyle = '#0a0e1c'
      pen.beginPath()
      pen.roundRect(118, 158, 276, 188, 84)
      pen.fill()
      eyes(pen)
    }),
    glow = draw((pen) => {
      pen.fillStyle = '#000'
      pen.fillRect(0, 0, 1024, 512)
      eyes(pen)
    })
  const skin = new MeshPhysicalMaterial({
      map,
      emissiveMap: glow,
      emissive: '#fff',
      emissiveIntensity: 1.2,
      roughness: 0.25,
      clearcoat: 0.8,
      envMapIntensity: 0.6,
    }),
    warm = new MeshPhysicalMaterial({ color: '#ff7a1c', roughness: 0.3, clearcoat: 0.8 }),
    cool = new MeshPhysicalMaterial({ color: '#2f7cf6', roughness: 0.3, clearcoat: 0.8 })
  const ball = new SphereGeometry(1, 48, 32),
    palm = new CapsuleGeometry(0.17, 0.12, 8, 20)
  return {
    /** The body, then the two hands. */
    make(size: number) {
      const one = new Group(),
        all = [new Mesh(ball, skin), new Mesh(palm, warm), new Mesh(palm, cool)]
      all.forEach((mesh, i) => {
        mesh.castShadow = true
        if (i) mesh.position.set(i === 1 ? -1.18 : 1.18, -0.6, 0.45)
        one.add(mesh)
      })
      one.scale.setScalar(size)
      return one
    },
    destroy() {
      map.dispose()
      glow.dispose()
    },
  }
}
