// ============================================
// EUPHORIA — Application entry point
// ============================================

import * as THREE from 'three';
import { CONFIG } from './config.js';
import { PerformanceManager } from './systems/performanceManager.js';
import { SceneManager } from './sceneManager.js';
import { EntranceScene } from './scenes/entrance.js';

class Euphoria {
  constructor() {
    this.clock = new THREE.Clock();
    this.isRunning = false;
    this.isPageVisible = true;

    console.log('[EUPHORIA] Initializing...');

    try {
      // 1. Performance detection
      this.perfManager = new PerformanceManager();

      if (!this.perfManager.webglAvailable) {
        console.warn('[EUPHORIA] WebGL not available');
        this._showFallback();
        return;
      }

      // 2. Three.js core
      this._initRenderer();
      this._initScene();
      this._initCamera();
      this._initLights();

      // 3. Scene manager
      this.sceneManager = new SceneManager(
        this.scene, this.camera, this.perfManager
      );

      // 4. Register scenes
      this.entranceScene = new EntranceScene(
        this.scene, this.camera, this.perfManager
      );
      this.sceneManager.register('entrance', this.entranceScene);

      // 5. Lifecycle hooks
      this._bindEvents();
      
      console.log('[EUPHORIA] Initialization complete, starting...');
      
      this._hideLoading();
      this._start();
      this._beginExperience();
      
    } catch (error) {
      console.error('[EUPHORIA] Initialization failed:', error);
      this._showFallback();
    }
  }

  _initRenderer() {
    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: false,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(this.perfManager.pixelRatio);
    this.renderer.setSize(window.innerWidth, window.innerHeight);
    this.renderer.setClearColor(CONFIG.palette.deepViolet, 1);
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    const container = document.getElementById('webgl-canvas');
    if (!container) {
      throw new Error('webgl-canvas container not found');
    }
    container.appendChild(this.renderer.domElement);
  }

  _initScene() {
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(CONFIG.palette.deepViolet);
  }

  _initCamera() {
    const aspect = window.innerWidth / window.innerHeight;
    this.camera = new THREE.PerspectiveCamera(45, aspect, 0.1, 100);
    const cam = CONFIG.camera.entrance;
    this.camera.position.set(cam.position.x, cam.position.y, cam.position.z);
    this.camera.lookAt(cam.target.x, cam.target.y, cam.target.z);
  }

  _initLights() {
    const hemi = new THREE.HemisphereLight(
      CONFIG.palette.softLavender,
      CONFIG.palette.deepViolet,
      0.3
    );
    this.scene.add(hemi);
  }

  _bindEvents() {
    window.addEventListener('resize', () => this._onResize());

    document.addEventListener('visibilitychange', () => {
      this.isPageVisible = !document.hidden;
      if (this.isPageVisible) this.clock.getDelta();
    });
  }

  _onResize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  _hideLoading() {
    const fill = document.getElementById('loading-bar-fill');
    const loadingScreen = document.getElementById('loading-screen');
    
    if (!fill || !loadingScreen) {
      console.warn('[EUPHORIA] Loading elements not found');
      return;
    }

    let progress = 0;
    const tick = () => {
      progress += Math.random() * 25 + 10;
      if (progress > 100) progress = 100;
      
      fill.style.width = progress + '%';
      console.log(`[EUPHORIA] Loading: ${progress.toFixed(0)}%`);
      
      if (progress < 100) {
        setTimeout(tick, 180);
      } else {
        console.log('[EUPHORIA] Loading complete');
        setTimeout(() => {
          loadingScreen.classList.remove('active');
          console.log('[EUPHORIA] Loading screen dismissed');
        }, 400);
      }
    };
    
    setTimeout(tick, 200);

    // Safety timeout: force dismiss after 5 seconds
    setTimeout(() => {
      if (loadingScreen.classList.contains('active')) {
        console.warn('[EUPHORIA] Force-dismissing loading screen');
        loadingScreen.classList.remove('active');
      }
    }, 5000);
  }

  _start() {
    this.isRunning = true;
    this.clock.start();
    this._animate();
  }

  _animate() {
    if (!this.isRunning) return;
    requestAnimationFrame(() => this._animate());

    if (!this.isPageVisible) return;

    const delta = this.clock.getDelta();
    const elapsed = this.clock.getElapsedTime();
    const clampedDelta = Math.min(delta, 0.1);

    try {
      this.sceneManager.update(elapsed, clampedDelta);
      this.renderer.render(this.scene, this.camera);
    } catch (error) {
      console.error('[EUPHORIA] Render error:', error);
    }
  }

  async _beginExperience() {
    console.log('[EUPHORIA] Beginning experience...');
    await new Promise(r => setTimeout(r, 1200));
    
    try {
      await this.sceneManager.transitionTo('entrance');
      console.log('[EUPHORIA] Entrance scene loaded');
    } catch (error) {
      console.error('[EUPHORIA] Failed to load entrance:', error);
    }
  }

  _showFallback() {
    const fallback = document.getElementById('webgl-fallback');
    const loading = document.getElementById('loading-screen');
    if (fallback) fallback.hidden = false;
    if (loading) loading.classList.remove('active');
  }
}

// Boot with error handling
window.addEventListener('DOMContentLoaded', () => {
  console.log('[EUPHORIA] DOM ready');
  try {
    window.__euphoria = new Euphoria();
  } catch (error) {
    console.error('[EUPHORIA] Fatal error:', error);
  }
});

// Fallback if DOMContentLoaded already fired
if (document.readyState === 'complete' || document.readyState === 'interactive') {
  console.log('[EUPHORIA] DOM already ready, booting immediately');
  try {
    window.__euphoria = new Euphoria();
  } catch (error) {
    console.error('[EUPHORIA] Fatal error:', error);
  }
}