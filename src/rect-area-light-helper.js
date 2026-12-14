/**
 * RectAreaLightHelper, rebuilt against the THREE instance that A-Frame exposes.
 *
 * The upstream helper lives in three/examples/jsm/helpers/RectAreaLightHelper.js.
 * Importing that module would pull a second copy of THREE into a component that is
 * also distributed as a plain script tag, so the geometry is rebuilt here with
 * AFRAME.THREE instead.
 */
export function defineRectAreaLightHelper (THREE) {
  const outlinePositions = [1, 1, 0, -1, 1, 0, -1, -1, 0, 1, -1, 0, 1, 1, 0]
  const fillPositions = [1, 1, 0, -1, 1, 0, -1, -1, 0, 1, 1, 0, -1, -1, 0, 1, -1, 0]

  class RectAreaLightHelper extends THREE.Line {
    constructor (light, color) {
      const geometry = new THREE.BufferGeometry()
      geometry.setAttribute('position', new THREE.Float32BufferAttribute(outlinePositions, 3))
      geometry.computeBoundingSphere()

      super(geometry, new THREE.LineBasicMaterial({ fog: false }))

      this.type = 'RectAreaLightHelper'
      this.light = light
      this.color = color

      const fillGeometry = new THREE.BufferGeometry()
      fillGeometry.setAttribute('position', new THREE.Float32BufferAttribute(fillPositions, 3))
      fillGeometry.computeBoundingSphere()

      this.add(new THREE.Mesh(
        fillGeometry,
        new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false })
      ))
    }

    updateMatrixWorld () {
      this.scale.set(0.5 * this.light.width, 0.5 * this.light.height, 1)

      if (this.color !== undefined) {
        this.material.color.set(this.color)
        this.children[0].material.color.set(this.color)
      } else {
        this.material.color.copy(this.light.color).multiplyScalar(this.light.intensity)

        const color = this.material.color
        const max = Math.max(color.r, color.g, color.b)
        if (max > 1) color.multiplyScalar(1 / max)

        this.children[0].material.color.copy(this.material.color)
      }

      this.matrixWorld
        .extractRotation(this.light.matrixWorld)
        .scale(this.scale)
        .copyPosition(this.light.matrixWorld)

      this.children[0].matrixWorld.copy(this.matrixWorld)
    }

    dispose () {
      this.geometry.dispose()
      this.material.dispose()
      this.children[0].geometry.dispose()
      this.children[0].material.dispose()
    }
  }

  return RectAreaLightHelper
}
