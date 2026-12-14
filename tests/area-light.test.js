import { beforeAll, describe, expect, it, vi } from 'vitest'
import * as THREE from 'three'

const registered = {}

const componentDefaults = {
  intensity: 1,
  color: '#ffffff',
  width: 2,
  height: 2,
  showHelper: true,
  helperColor: ''
}

beforeAll(async () => {
  vi.stubGlobal('AFRAME', {
    THREE,
    registerComponent: (name, definition) => {
      registered[name] = definition
    }
  })

  await import('../index.js')
})

function createComponent (overrides = {}) {
  const definition = registered['area-light']
  if (!definition) throw new Error('area-light component was not registered')

  const el = {
    object3D: new THREE.Group(),
    emit: vi.fn()
  }

  const component = Object.create(definition)
  component.el = el
  component.data = { ...componentDefaults, ...overrides }

  definition.init.call(component)
  definition.update.call(component, component.data)

  return { component, el, definition }
}

describe('area-light', () => {
  it('registers a light under the entity', () => {
    const { component, el } = createComponent({ width: 3, height: 1, intensity: 4, color: '#ff9900' })

    expect(component.light).toBeInstanceOf(THREE.RectAreaLight)
    expect(component.light.parent).toBe(el.object3D)
    expect(component.light.width).toBe(3)
    expect(component.light.height).toBe(1)
    expect(component.light.intensity).toBe(4)
    expect(component.light.color.getHexString()).toBe('ff9900')
    expect(component.light.position.toArray()).toEqual([1.5, 0, 0])
  })

  it('attaches the helper to the light by default', () => {
    const { component } = createComponent()

    expect(component.helper).toBeDefined()
    expect(component.helper.parent).toBe(component.light)
    expect(component.helper.visible).toBe(true)
    expect(component.helper.color).toBeUndefined()
  })

  it('uses helperColor when given', () => {
    const { component } = createComponent({ helperColor: '#00ff00', intensity: 10 })

    component.light.updateMatrixWorld(true)
    component.helper.updateMatrixWorld()

    expect(component.helper.color).toBe('#00ff00')
    expect(component.helper.material.color.getHexString()).toBe('00ff00')
  })

  it('sizes the helper to the light rectangle', () => {
    const { component } = createComponent({ width: 4, height: 2 })

    component.light.updateMatrixWorld(true)
    component.helper.updateMatrixWorld()

    expect(component.helper.scale.toArray()).toEqual([2, 1, 1])
  })

  it('applies updates to the live light', () => {
    const { component, definition } = createComponent()

    component.data = {
      ...component.data,
      intensity: 2.5,
      color: '#123456',
      width: 5,
      height: 6
    }
    definition.update.call(component, {})

    expect(component.light.intensity).toBe(2.5)
    expect(component.light.color.getHexString()).toBe('123456')
    expect(component.light.width).toBe(5)
    expect(component.light.height).toBe(6)
    expect(component.light.position.toArray()).toEqual([2.5, 0, 0])
  })

  it('hides the helper when showHelper is disabled', () => {
    const { component, definition } = createComponent()

    component.data = { ...component.data, showHelper: false }
    definition.update.call(component, {})

    expect(component.helper.visible).toBe(false)
  })

  it('removes the light and disposes the helper', () => {
    const { component, definition, el } = createComponent()
    const lightDispose = vi.spyOn(component.light, 'dispose')
    const helperDispose = vi.spyOn(component.helper, 'dispose')

    definition.remove.call(component)

    expect(lightDispose).toHaveBeenCalled()
    expect(helperDispose).toHaveBeenCalled()
    expect(el.object3D.children).toHaveLength(0)
    expect(component.light).toBeNull()
    expect(component.helper).toBeNull()
  })
})
