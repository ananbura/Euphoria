// ============================================
// Procedural Glowing Butterfly
// Two-wing silhouette + emissive materials
// ============================================

import * as THREE from 'three';
import { CONFIG } from '../config.js';

export class Butterfly {
  constructor() {
    this.group = new THREE.Group();
    this.group.name = 'butterfly';

    this.rightWingPivot = new THREE.Group();
    this.leftWingPivot = new THREE.Group();

    this._buildBody();
    this._buildWings();
    this._buildHalo();

    this.group.scale.setScalar(CONFIG.butterfly.scale);

    this.flightProgress = 0;     // 0 = start, 1 = arrived
    this.isFlying = false;
    this.flightStartTime = 0;

    // Flight path endpoints (set by entrance scene)
    this.flightStart = new THREE.Vector3();
    this.flightEnd = new THREE.Vector3();
  }

  _buildBody() {
    // Small capsule body
    const bodyGeo = new THREE.CapsuleGeometry(0.06, 0.35, 4, 8);
    const bodyMat = new THREE.MeshStandardMaterial({
      color: CONFIG.palette.roseGold,
      emissive: CONFIG.palette.dreamPink,
      emissiveIntensity: 0.6,
      roughness: 0.4,
      metalness: 0.3,
    });
    const body = new THREE.Mesh(bodyGeo, bodyMat);
    body.rotation.x = Math.PI / 2; // orient along Z
    body.position.z = 0;
    this.group.add(body);
    this.body = body;
  }

  _buildWings() {
    const wingShape = this._createWingShape();
    const wingGeo = new THREE.ShapeGeometry(wingShape, 24);

    // Upper wing material — pink with soft glow
    const wingMat = new THREE.MeshStandardMaterial({
      color: CONFIG.palette.dreamPink,
      emissive: CONFIG.palette.dreamPink,
      emissiveIntensity: 0.8,
      roughness: 0.5,
      metalness: 0.1,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.92,
    });

    // Inner accent layer (slightly smaller, warmer glow)
    const innerShape = this._createWingShape(0.7);
    const innerGeo = new THREE.ShapeGeometry(innerShape, 16);
    const innerMat = new THREE.MeshStandardMaterial({
      color: CONFIG.palette.warmGold,
      emissive: CONFIG.palette.warmGold,
      emissiveIntensity: 1.0,
      roughness: 0.4,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.7,
    });

    // Right wing
    const rightWing = new THREE.Mesh(wingGeo, wingMat);
    const rightInner = new THREE.Mesh(innerGeo, innerMat);
    rightInner.position.z = 0.005;
    this.rightWingPivot.add(rightWing);
    this.rightWingPivot.add(rightInner);
    this.rightWingPivot.position.set(0, 0, 0);

    // Left wing (mirrored)
    const leftWing = new THREE.Mesh(wingGeo, wingMat.clone());
    const leftInner = new THREE.Mesh(innerGeo, innerMat.clone());
    leftInner.position.z = 0.005;
    this.leftWingPivot.add(leftWing);
    this.leftWingPivot.add(leftInner);
    this.leftWingPivot.scale.x = -1; // mirror

    this.group.add(this.rightWingPivot);
    this.group.add(this.leftWingPivot);

    this.wingMat = wingMat;
    this.innerMat = innerMat;
  }

  _createWingShape(scaleFactor = 1.0) {
    const s = new THREE.Shape();
    const S = scaleFactor;

    // Hinge at origin, wing extends in +X
    s.moveTo(0, 0);

    // Upper wing — large lobe
    s.bezierCurveTo(
      0.10 * S, 0.40 * S,
      0.55 * S, 0.70 * S,
      0.80 * S, 0.45 * S
    );
    // Outer curve of upper wing
    s.bezierCurveTo(
      1.00 * S, 0.25 * S,
      0.90 * S, 0.05 * S,
      0.70 * S, 0.00 * S
    );
    // Notch between upper and lower wing
    s.bezierCurveTo(
      0.58 * S, -0.02 * S,
      0.52 * S, -0.06 * S,
      0.48 * S, -0.12 * S
    );
    // Lower wing — smaller lobe
    s.bezierCurveTo(
      0.68 * S, -0.28 * S,
      0.55 * S, -0.48 * S,
      0.30 * S, -0.42 * S
    );
    // Return to hinge
    s.bezierCurveTo(
      0.10 * S, -0.35 * S,
      0.02 * S, -0.15 * S,
      0, 0
    );

    return s;
  }

  _buildHalo() {
    // Soft additive sprite for glow halo
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 128;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
    grad.addColorStop(0.0, 'rgba(255, 200, 230, 0.9)');
    grad.addColorStop(0.3, 'rgba(255, 158, 205, 0.4)');
    grad.addColorStop(0.7, 'rgba(184, 164, 212, 0.1)');
    grad.addColorStop(1.0, 'rgba(184, 164, 212, 0.0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 128, 128);

    const texture = new THREE.CanvasTexture(canvas);
    const spriteMat = new THREE.SpriteMaterial({
      map: texture,
      blending: THREE.AdditiveBlending,
      transparent: true,
      opacity: 0.7,
      depthWrite: false,
    });
    const halo = new THREE.Sprite(spriteMat);
    halo.scale.set(2.2, 2.2, 1);
    halo.position.z = -0.1;
    this.group.add(halo);
    this.halo = halo;
  }

  /** Begin a flight from `start` to `end` over `duration` seconds. */
  beginFlight(start, end, duration) {
    this.flightStart.copy(start);
    this.flightEnd.copy(end);
    this.flightDuration = duration;
    this.flightProgress = 0;
    this.flightStartTime = -1; // set on first update
    this.isFlying = true;
    this.group.position.copy(start);
  }

  /** Per-frame update. `time` is elapsed seconds since scene start. */
  update(time, delta) {
    // --- Wing flap ---
    const flap = Math.sin(time * CONFIG.butterfly.flapSpeed)
               * CONFIG.butterfly.flapAmplitude;
    this.rightWingPivot.rotation.y = flap;
    this.leftWingPivot.rotation.y  = -flap;

    // --- Emissive breathing ---
    const breath = 0.7 + Math.sin(time * 1.5) * 0.15;
    if (this.wingMat) this.wingMat.emissiveIntensity = breath;

    // --- Flight animation ---
    if (this.isFlying) {
      if (this.flightStartTime < 0) this.flightStartTime = time;
      const elapsed = time - this.flightStartTime;
      const t = Math.min(elapsed / this.flightDuration, 1);
      const eased = this._easeInOutCubic(t);

      // Curved flight path (arc upward mid-flight)
      const arcHeight = 0.8;
      const arc = Math.sin(t * Math.PI) * arcHeight;

      this.group.position.lerpVectors(this.flightStart, this.flightEnd, eased);
      this.group.position.y += arc;

      // Slight sway during flight
      this.group.position.x += Math.sin(time * 2) * 0.05 * (1 - t);

      // Tilt butterfly into direction of travel
      const targetRotationZ = Math.sin(t * Math.PI) * 0.15;
      this.group.rotation.z = targetRotationZ;

      if (t >= 1) {
        this.isFlying = false;
        this.group.position.copy(this.flightEnd);
      }
    } else {
      // --- Idle hover ---
      const bob = Math.sin(time * CONFIG.butterfly.bobSpeed)
                * CONFIG.butterfly.bobAmplitude;
      const sway = Math.sin(time * CONFIG.butterfly.swaySpeed)
                 * CONFIG.butterfly.swayAmplitude;
      this.group.position.y = this.flightEnd.y + bob;
      this.group.position.x = this.flightEnd.x + sway;
      this.group.rotation.z = Math.sin(time * 0.8) * 0.05;
    }

    // --- Halo pulse ---
    if (this.halo) {
      const haloPulse = 1 + Math.sin(time * 2) * 0.08;
      this.halo.scale.set(2.2 * haloPulse, 2.2 * haloPulse, 1);
    }
  }

  _easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }

  /** Attach to a parent Three.js object (usually the scene). */
  addTo(parent) {
    parent.add(this.group);
  }

  setVisible(visible) {
    this.group.visible = visible;
  }
}