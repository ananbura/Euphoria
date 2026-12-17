// ============================================
// Performance Manager
// Detects device capability and sets render budget
// ============================================

import { CONFIG } from '../config.js';

export class PerformanceManager {
  constructor() {
    this.tier = 'desktop'; // 'desktop' | 'mobile' | 'lowEnd'
    this.pixelRatio = 1;
    this.particleCount = CONFIG.particles.desktop.count;
    this.prefersReducedMotion = false;
    this.webglAvailable = true;

    this._detect();
  }

  _detect() {
    // Reduced motion preference
    this.prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // WebGL availability
    try {
      const canvas = document.createElement('canvas');
      const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
      if (!gl) {
        this.webglAvailable = false;
        return;
      }
      // Check max texture size as a rough GPU capability signal
      const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE);
      if (maxTex < 4096) {
        this.tier = 'lowEnd';
      }
    } catch (e) {
      this.webglAvailable = false;
      return;
    }

    // Mobile detection (touch + screen width)
    const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
    const isNarrow = window.innerWidth < CONFIG.performance.mobileBreakpoint;
    const cores = navigator.hardwareConcurrency || 2;

    if (isTouch && isNarrow) {
      this.tier = 'mobile';
    }

    if (cores <= CONFIG.performance.lowCoreThreshold && this.tier === 'mobile') {
      this.tier = 'lowEnd';
    }

    // Pixel ratio (capped)
    const devicePR = window.devicePixelRatio || 1;
    this.pixelRatio = Math.min(devicePR, CONFIG.performance.maxPixelRatio);

    // Particle budget
    const particleConfig = CONFIG.particles[this.tier];
    this.particleCount = particleConfig.count;

    console.log(
      `[EUPHORIA] Performance tier: ${this.tier} | ` +
      `PR: ${this.pixelRatio.toFixed(2)} | ` +
      `Particles: ${this.particleCount} | ` +
      `Reduced motion: ${this.prefersReducedMotion}`
    );
  }

  getParticleConfig() {
    return CONFIG.particles[this.tier];
  }
}