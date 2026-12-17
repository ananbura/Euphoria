// ============================================
// Floating Luminous Particles
// Additive-blended point cloud with drift
// ============================================

import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class ParticleField {
  constructor(perfManager) {
    const cfg = perfManager.getParticleConfig();
    this.count = cfg.count;
    this.spread = cfg.spread;
    this.height = cfg.height;
    this.driftSpeed = CONFIG.particles.driftSpeed;
    this.swaySpeed = CONFIG.particles.swaySpeed;

    this._buildGeometry();
    this._buildMaterial();

    this.points = new THREE.Points(this.geometry, this.material);
    this.points.frustumCulled = false;
  }

  _buildGeometry() {
    const positions = new Float32Array(this.count * 3);
    this.basePositions = new Float32Array(this.count * 3);
    this.seeds = new Float32Array(this.count); // per-particle phase

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const x = (Math.random() - 0.5) * this.spread;
      const y = Math.random() * this.height - this.height * 0.3;
      const z = (Math.random() - 0.5) * this.spread;

      positions[i3]     = x;
      positions[i3 + 1] = y;
      positions[i3 + 2] = z;

      this.basePositions[i3]     = x;
      this.basePositions[i3 + 1] = y;
      this.basePositions[i3 + 2] = z;

      this.seeds[i] = Math.random() * Math.PI * 2;
    }

    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute(
      'position',
      new THREE.BufferAttribute(positions, 3)
    );
  }

  _buildMaterial() {
    // Procedural soft-glow sprite texture
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0.0, 'rgba(255, 255, 255, 1.0)');
    grad.addColorStop(0.2, 'rgba(255, 210, 235, 0.8)');
    grad.addColorStop(0.5, 'rgba(255, 158, 205, 0.3)');
    grad.addColorStop(1.0, 'rgba(184, 164, 212, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 64, 64);

    const texture = new THREE.CanvasTexture(canvas);

    this.material = new THREE.PointsMaterial({
      map: texture,
      size: 0.18,
      sizeAttenuation: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
      vertexColors: false,
    });

    // Per-particle color variation via vertex colors
    const colors = new Float32Array(this.count * 3);
    const pink   = new THREE.Color(CONFIG.palette.dreamPink);
    const lav    = new THREE.Color(CONFIG.palette.softLavender);
    const gold   = new THREE.Color(CONFIG.palette.warmGold);
    const tmp    = new THREE.Color();

    for (let i = 0; i < this.count; i++) {
      const r = Math.random();
      if (r < 0.6)      tmp.copy(pink);
      else if (r < 0.9) tmp.copy(lav);
      else              tmp.copy(gold);

      // Slight random variation
      tmp.offsetHSL(
        (Math.random() - 0.5) * 0.05,
        (Math.random() - 0.5) * 0.1,
        (Math.random() - 0.5) * 0.1
      );

      const i3 = i * 3;
      colors[i3]     = tmp.r;
      colors[i3 + 1] = tmp.g;
      colors[i3 + 2] = tmp.b;
    }

    this.geometry.setAttribute(
      'color',
      new THREE.BufferAttribute(colors, 3)
    );
    this.material.vertexColors = true;
  }

  update(time) {
    const positions = this.geometry.attributes.position.array;
    const halfHeight = this.height * 0.7;

    for (let i = 0; i < this.count; i++) {
      const i3 = i * 3;
      const seed = this.seeds[i];

      // Slow upward drift
      let y = this.basePositions[i3 + 1] + time * this.driftSpeed * (0.5 + (seed / (Math.PI * 2)) * 0.5);

      // Wrap around when above ceiling
      const range = this.height;
      y = ((y + this.height * 0.3) % range) - this.height * 0.3;

      // Gentle horizontal sway
      const swayX = Math.sin(time * this.swaySpeed + seed) * 0.15;
      const swayZ = Math.cos(time * this.swaySpeed * 0.7 + seed) * 0.15;

      positions[i3]     = this.basePositions[i3]     + swayX;
      positions[i3 + 1] = y;
      positions[i3 + 2] = this.basePositions[i3 + 2] + swayZ;
    }

    this.geometry.attributes.position.needsUpdate = true;
  }

  addTo(parent) {
    parent.add(this.points);
  }

  setVisible(visible) {
    this.points.visible = visible;
  }
}