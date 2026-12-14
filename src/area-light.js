import { defineRectAreaLightHelper } from './rect-area-light-helper.js'

if (typeof AFRAME === 'undefined') {
  throw new Error('aframe-area-light-component must be loaded after A-Frame')
}

const THREE = AFRAME.THREE
const RectAreaLightHelper = defineRectAreaLightHelper(THREE)

/**
 * Area light backed by THREE.RectAreaLight.
 *
 * RectAreaLight emits from a rectangle, so it lights a scene the way a softbox or
 * a light panel does. Three needs the LTC lookup tables for this light type; they
 * are part of AFRAME.THREE since r165, so no extra init call is required.
 */
AFRAME.registerComponent('area-light', {
  schema: {
    intensity: { type: 'number', default: 1.0 },
    color: { type: 'color', default: '#FFFFFF' },
    width: { type: 'number', default: 2.0 },
    height: { type: 'number', default: 2.0 },
    showHelper: { type: 'boolean', default: true },
    helperColor: { type: 'color', default: '' }
  },

  init: function () {
    this.light = new THREE.RectAreaLight(
      this.data.color,
      this.data.intensity,
      this.data.width,
      this.data.height
    )

    // The light panel starts at the entity origin and extends along +X, matching
    // the placement of the original 0.x component.
    this.light.position.set(this.data.width / 2, 0, 0)

    this.el.object3D.add(this.light)
    this.syncHelper()
  },

  update: function (_oldData) {
    if (!this.light) return

    this.light.color.set(this.data.color)
    this.light.intensity = this.data.intensity
    this.light.width = this.data.width
    this.light.height = this.data.height
    this.light.position.set(this.data.width / 2, 0, 0)

    this.syncHelper()

    if (this.helper) {
      this.helper.updateMatrixWorld()
    }
  },

  syncHelper: function () {
    const wantsHelper = this.data.showHelper

    if (wantsHelper && !this.helper) {
      this.helper = new RectAreaLightHelper(this.light, this.data.helperColor || undefined)
      this.light.add(this.helper)
    }

    if (!this.helper) return

    this.helper.visible = wantsHelper
    this.helper.color = this.data.helperColor || undefined
    this.helper.updateMatrixWorld()
  },


  remove: function () {
    if (this.helper) {
      this.helper.removeFromParent()
      this.helper.dispose()
      this.helper = null
    }

    if (this.light) {
      this.light.removeFromParent()
      this.light.dispose()
      this.light = null
    }
  }
})


