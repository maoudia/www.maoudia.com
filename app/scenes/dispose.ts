import type { Material, Mesh, Object3D, Texture } from 'three'

type Painted = Material & { map?: Texture | null }

/** Frees what the graphics card holds for a scene: shapes, materials and their pictures. */
export function disposeScene(scene: Object3D) {
  scene.traverse((item) => {
    const { geometry, material } = item as Partial<Mesh>
    geometry?.dispose()
    for (const one of [material ?? []].flat() as Painted[]) {
      one.map?.dispose()
      one.dispose()
    }
  })
}
