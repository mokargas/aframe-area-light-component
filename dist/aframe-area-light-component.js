var AFrameAreaLight = (function(exports) {
	Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
	// src/rect-area-light-helper.js
	/**
	* RectAreaLightHelper, rebuilt against the THREE instance that A-Frame exposes.
	*
	* The upstream helper lives in three/examples/jsm/helpers/RectAreaLightHelper.js.
	* Importing that module would pull a second copy of THREE into a component that is
	* also distributed as a plain script tag, so the geometry is rebuilt here with
	* AFRAME.THREE instead.
	*/
	function defineRectAreaLightHelper(THREE) {
		const outlinePositions = [
			1,
			1,
			0,
			-1,
			1,
			0,
			-1,
			-1,
			0,
			1,
			-1,
			0,
			1,
			1,
			0
		];
		const fillPositions = [
			1,
			1,
			0,
			-1,
			1,
			0,
			-1,
			-1,
			0,
			1,
			1,
			0,
			-1,
			-1,
			0,
			1,
			-1,
			0
		];
		class RectAreaLightHelper extends THREE.Line {
			constructor(light, color) {
				const geometry = new THREE.BufferGeometry();
				geometry.setAttribute("position", new THREE.Float32BufferAttribute(outlinePositions, 3));
				geometry.computeBoundingSphere();
				super(geometry, new THREE.LineBasicMaterial({ fog: false }));
				this.type = "RectAreaLightHelper";
				this.light = light;
				this.color = color;
				const fillGeometry = new THREE.BufferGeometry();
				fillGeometry.setAttribute("position", new THREE.Float32BufferAttribute(fillPositions, 3));
				fillGeometry.computeBoundingSphere();
				this.add(new THREE.Mesh(fillGeometry, new THREE.MeshBasicMaterial({
					side: THREE.BackSide,
					fog: false
				})));
			}
			updateMatrixWorld() {
				this.scale.set(.5 * this.light.width, .5 * this.light.height, 1);
				if (this.color !== void 0) {
					this.material.color.set(this.color);
					this.children[0].material.color.set(this.color);
				} else {
					this.material.color.copy(this.light.color).multiplyScalar(this.light.intensity);
					const color = this.material.color;
					const max = Math.max(color.r, color.g, color.b);
					if (max > 1) color.multiplyScalar(1 / max);
					this.children[0].material.color.copy(this.material.color);
				}
				this.matrixWorld.extractRotation(this.light.matrixWorld).scale(this.scale).copyPosition(this.light.matrixWorld);
				this.children[0].matrixWorld.copy(this.matrixWorld);
			}
			dispose() {
				this.geometry.dispose();
				this.material.dispose();
				this.children[0].geometry.dispose();
				this.children[0].material.dispose();
			}
		}
		return RectAreaLightHelper;
	}
	// src/area-light.js
	if (typeof AFRAME === "undefined") throw new Error("aframe-area-light-component must be loaded after A-Frame");
	var THREE = AFRAME.THREE;
	var RectAreaLightHelper = defineRectAreaLightHelper(THREE);
	/**
	* Area light backed by THREE.RectAreaLight.
	*
	* RectAreaLight emits from a rectangle, so it lights a scene the way a softbox or
	* a light panel does. Three needs the LTC lookup tables for this light type; they
	* are part of AFRAME.THREE since r165, so no extra init call is required.
	*/
	AFRAME.registerComponent("area-light", {
		schema: {
			intensity: {
				type: "number",
				default: 1
			},
			color: {
				type: "color",
				default: "#FFFFFF"
			},
			width: {
				type: "number",
				default: 2
			},
			height: {
				type: "number",
				default: 2
			},
			showHelper: {
				type: "boolean",
				default: true
			},
			helperColor: {
				type: "color",
				default: ""
			}
		},
		init: function() {
			this.light = new THREE.RectAreaLight(this.data.color, this.data.intensity, this.data.width, this.data.height);
			this.light.position.set(this.data.width / 2, 0, 0);
			this.el.object3D.add(this.light);
			this.syncHelper();
		},
		update: function(_oldData) {
			if (!this.light) return;
			this.light.color.set(this.data.color);
			this.light.intensity = this.data.intensity;
			this.light.width = this.data.width;
			this.light.height = this.data.height;
			this.light.position.set(this.data.width / 2, 0, 0);
			this.syncHelper();
			if (this.helper) this.helper.updateMatrixWorld();
		},
		syncHelper: function() {
			const wantsHelper = this.data.showHelper;
			if (wantsHelper && !this.helper) {
				this.helper = new RectAreaLightHelper(this.light, this.data.helperColor || void 0);
				this.light.add(this.helper);
			}
			if (!this.helper) return;
			this.helper.visible = wantsHelper;
			this.helper.color = this.data.helperColor || void 0;
			this.helper.updateMatrixWorld();
		},
		remove: function() {
			if (this.helper) {
				this.helper.removeFromParent();
				this.helper.dispose();
				this.helper = null;
			}
			if (this.light) {
				this.light.removeFromParent();
				this.light.dispose();
				this.light = null;
			}
		}
	});
	exports.defineRectAreaLightHelper = defineRectAreaLightHelper;
	return exports;
})({});
