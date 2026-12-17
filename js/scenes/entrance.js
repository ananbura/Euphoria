// ============================================
// Scene 01 — Enchanted Entrance
// Butterfly approach + welcome message
// ============================================

import { CONFIG } from '../config.js';
import { Butterfly } from '../objects/butterfly.js';
import { ParticleField } from '../objects/particles.js';

export class EntranceScene {
  constructor(scene, camera, perfManager) {
    this.scene = scene;
    this.camera = camera;
    this.perfManager = perfManager;
    this.sceneTime = 0;
    this.phase = 'idle'; // 'idle' | 'butterfly-approach' | 'welcome'

    this.butterfly = new Butterfly();
    this.particles = new ParticleField(perfManager);

    this._buildLighting();
    this._buildVignette();

    this.butterfly.addTo(scene);
    this.butterfly.setVisible(false);
    this.particles.addTo(scene);

    this._bindUI();
  }

  _buildLighting() {
    // Soft ambient
    this.ambient = new THREE.AmbientLight(0x6a4a8a, 0.5);
    this.scene.add(this.ambient);

    // Pink key light
    this.pinkLight = new THREE.PointLight(CONFIG.palette.dreamPink, 2.5, 20, 1.5);
    this.pinkLight.position.set(2, 3, 3);
    this.scene.add(this.pinkLight);

    // Lavender fill
    this.lavenderLight = new THREE.PointLight(CONFIG.palette.softLavender, 1.5, 20, 1.5);
    this.lavenderLight.position.set(-3, 2, -2);
    this.scene.add(this.lavenderLight);

    // Subtle warm backlight
    this.backLight = new THREE.PointLight(CONFIG.palette.warmGold, 0.6, 15, 2);
    this.backLight.position.set(0, 1, -5);
    this.scene.add(this.backLight);
  }

  _buildVignette() {
    // Fog for depth
    this.scene.fog = new THREE.FogExp2(CONFIG.palette.deepViolet, 0.05);
  }

  _bindUI() {
    this.enterBtn = document.getElementById('enter-garden-btn');
    if (this.enterBtn) {
      this.enterBtn.addEventListener('click', () => this._onEnterGarden());
    }
  }

  async enter() {
    this.sceneTime = 0;
    this.phase = 'butterfly-approach';

    // Set initial camera position (farther back for approach)
    const camStart = CONFIG.entrance.cameraStart;
    this.camera.position.set(camStart.x, camStart.y, camStart.z);

    // Start butterfly flight after brief delay
    const cfg = CONFIG.entrance;
    const start = new THREE.Vector3(cfg.butterflyStart.x, cfg.butterflyStart.y, cfg.butterflyStart.z);
    const end   = new THREE.Vector3(cfg.butterflyEnd.x, cfg.butterflyEnd.y, cfg.butterflyEnd.z);

    this.butterfly.setVisible(true);
    this.butterfly.beginFlight(start, end, cfg.butterflyFlightDuration);

    // Camera dolly during approach
    this._cameraDollyActive = true;
    this._cameraDollyStart = { ...camStart };
    this._cameraDollyEnd = { ...CONFIG.entrance.cameraEnd };
    this._cameraDollyDuration = cfg.butterflyFlightDuration;
    this._cameraDollyElapsed = 0;
  }

  async exit() {
    this._cameraDollyActive = false;
    // Fade out entrance UI
    const el = document.getElementById('scene-entrance');
    if (el) el.classList.remove('reveal');
  }

  update(time, delta) {
    this.sceneTime = time;

    // Update butterfly
    this.butterfly.update(time, delta);

    // Update particles
    this.particles.update(time);

    // Camera dolly during butterfly approach
    if (this._cameraDollyActive) {
      this._cameraDollyElapsed += delta;
      const t = Math.min(this._cameraDollyElapsed / this._cameraDollyDuration, 1);
      const eased = this._easeOutCubic(t);

      const s = this._cameraDollyStart;
      const e = this._cameraDollyEnd;
      this.camera.position.set(
        s.x + (e.x - s.x) * eased,
        s.y + (e.y - s.y) * eased,
        s.z + (e.z - s.z) * eased
      );
      this.camera.lookAt(0, 1.3, 0);

      if (t >= 1) {
        this._cameraDollyActive = false;
        this._onButterflyArrived();
      }
    }

    // Subtle light animation
    if (this.pinkLight) {
      this.pinkLight.intensity = 2.5 + Math.sin(time * 1.2) * 0.3;
    }
  }

  _onButterflyArrived() {
    if (this.phase === 'welcome') return;
    this.phase = 'welcome';

    // Enable the enter button
    if (this.enterBtn) {
      this.enterBtn.disabled = false;
    }
  }

  _onEnterGarden() {
    // Milestone 01 stub — in Milestone 02 this triggers transition to garden
    console.log('[Entrance] → Garden (stub — arriving in Milestone 02)');

    // Brief fade feedback
    const overlay = document.getElementById('ui-overlay');
    if (overlay) {
      overlay.style.transition = 'opacity 1200ms ease';
      overlay.style.opacity = '0';
      setTimeout(() => {
        overlay.style.opacity = '1';
      }, 1400);
    }
  }

  _easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }
}