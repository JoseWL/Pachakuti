import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { BokehPass } from 'three/addons/postprocessing/BokehPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

// Corrección de color cinematográfica: viñeta, tinte, saturación, contraste,
// aberración cromática leve en los bordes y grano de película muy sutil.
const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    time: { value: 0 },
    tint: { value: new THREE.Vector3(1, 1, 1) },
    saturation: { value: 1.0 },
    contrast: { value: 1.0 },
    vignette: { value: 0.0 },
    aberration: { value: 0.0014 },
    grain: { value: 0.028 },
    flash: { value: 0.0 }
  },
  vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
  fragmentShader: `
    uniform sampler2D tDiffuse; uniform float time, saturation, contrast, vignette, aberration, grain, flash; uniform vec3 tint; varying vec2 vUv;
    float hash(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233)) + time) * 43758.5453); }
    void main(){
      vec2 c = vUv - 0.5; float r2 = dot(c, c);
      vec2 off = c * r2 * aberration * 6.0;
      vec3 col = vec3(texture2D(tDiffuse, vUv + off).r, texture2D(tDiffuse, vUv).g, texture2D(tDiffuse, vUv - off).b);
      col *= tint;
      float l = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(l), col, saturation);
      col = (col - 0.18) * contrast + 0.18;
      col *= 1.0 - vignette * smoothstep(0.18, 0.78, r2 * 2.2);
      col += (hash(vUv * 1000.0) - 0.5) * grain;
      col += vec3(1.0, 0.55, 0.2) * flash;
      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }`
};

export class HD2DPipeline {
  constructor(renderer, scene, camera) {
    this.renderer = renderer;
    this.scene = scene;
    this.camera = camera;
    this.fxEnabled = true;
    this.quality = 'high';

    this._configureRenderer();
    this._initComposer();
  }

  _configureRenderer() {
    const pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    this.renderer.setPixelRatio(pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.08;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
  }

  _initComposer() {
    const width = window.innerWidth;
    const height = window.innerHeight;

    this.composer = new EffectComposer(this.renderer);
    this.renderPass = new RenderPass(this.scene, this.camera);
    this.composer.addPass(this.renderPass);

    this.bloomPass = new UnrealBloomPass(
      new THREE.Vector2(width, height),
      0.42,
      0.65,
      0.82
    );
    this.composer.addPass(this.bloomPass);

    this.bokehPass = new BokehPass(this.scene, this.camera, {
      focus: 14.0,
      aperture: 0.00018,
      maxblur: 0.0065
    });
    this.composer.addPass(this.bokehPass);

    this.gradePass = new ShaderPass(GradeShader);
    this.composer.addPass(this.gradePass);

    this.outputPass = new OutputPass();
    this.composer.addPass(this.outputPass);
  }

  /** Gradación de color por mundo: { tint:[r,g,b], sat, contrast, vignette } */
  setGrade(grade) {
    const u = this.gradePass.uniforms;
    if (!grade) {
      u.tint.value.set(1, 1, 1); u.saturation.value = 1.0; u.contrast.value = 1.0; u.vignette.value = 0.0;
      return;
    }
    u.tint.value.set(...(grade.tint || [1, 1, 1]));
    u.saturation.value = grade.sat ?? 1.0;
    u.contrast.value = grade.contrast ?? 1.0;
    u.vignette.value = grade.vignette ?? 0.0;
  }

  setFlash(v) {
    this.gradePass.uniforms.flash.value = v;
  }

  setFocalDistance(distanceToTarget) {
    if (this.bokehPass?.uniforms?.focus) {
      this.bokehPass.uniforms.focus.value = THREE.MathUtils.clamp(distanceToTarget, 4.0, 45.0);
    }
  }

  setFXEnabled(enabled) {
    this.fxEnabled = Boolean(enabled);
    this.applyQualityPreset(this.quality);
  }

  applyQualityPreset(preset) {
    this.quality = preset;

    if (!this.fxEnabled || preset === 'low') {
      this.renderer.setPixelRatio(1);
      this.renderer.shadowMap.enabled = preset !== 'low';
      this.bloomPass.enabled = false;
      this.bokehPass.enabled = false;
      this.gradePass.enabled = false;
    } else if (preset === 'medium') {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
      this.renderer.shadowMap.enabled = true;
      this.bloomPass.enabled = true;
      this.bloomPass.strength = 0.35;
      this.bokehPass.enabled = false;
      this.gradePass.enabled = true;
    } else {
      this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      this.renderer.shadowMap.enabled = true;
      this.bloomPass.enabled = true;
      this.bloomPass.strength = 0.42;
      this.bokehPass.enabled = true;
      this.gradePass.enabled = true;
    }

    this.onResize(window.innerWidth, window.innerHeight);
  }

  onResize(width, height) {
    this.renderer.setSize(width, height);
    this.composer.setSize(width, height);
    if (this.bloomPass) {
      this.bloomPass.resolution.set(width, height);
    }
  }

  render() {
    if (this.fxEnabled && (this.bloomPass.enabled || this.bokehPass.enabled)) {
      this.gradePass.uniforms.time.value = (performance.now() % 100000) / 1000;
      this.composer.render();
    } else {
      this.renderer.render(this.scene, this.camera);
    }
  }
}