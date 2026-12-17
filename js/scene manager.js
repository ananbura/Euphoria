// ============================================
// Scene Manager
// Single-scene architecture with camera paths
// ============================================

import * as THREE from 'three';
import { CONFIG } from './config.js';

export class SceneManager {
  constructor(scene, camera, perfManager) {
    this.scene = scene;
    this.camera = camera;
    this.perfManager = perfManager;

    this.currentScene = null;
    this.sceneHandlers = new Map();

    // Camera transition state
    this.cameraTransition = {
      active: false,
      startPos: new THREE.Vector3(),
      endPos: new THREE.Vector3(),
      startTarget: new THREE.Vector3(),
      endTarget: new THREE.Vector3(),
      progress: 0,
      duration: 2.0,
    };

    this.currentTarget = new THREE.Vector3();
    this.camera.lookAt(0, 1.2, 0);
  }

  register(name, handler) {
    this.sceneHandlers.set(name, handler);
  }

  async transitionTo(sceneName) {
    if (this.currentScene === sceneName) return;

    const prevHandler = this.currentScene
      ? this.sceneHandlers.get(this.currentScene)
      : null;
    const nextHandler = this.sceneHandlers.get(sceneName);

    if (!nextHandler) {
      console.warn(`[SceneManager] No handler for scene: ${sceneName}`);
      return;
    }

    // Exit current scene
    if (prevHandler && prevHandler.exit) {
      await prevHandler.exit();
    }

    // Hide previous UI screen
    if (this.currentScene) {
      const prevEl = document.getElementById(`scene-${this.currentScene}`);
      if (prevEl) prevEl.classList.remove('active', 'reveal');
    }

    // Camera transition
    const camCfg = CONFIG.camera[sceneName];
    if (camCfg) {
      this._startCameraTransition(
        new THREE.Vector3(camCfg.position.x, camCfg.position.y, camCfg.position.z),
        new THREE.Vector3(camCfg.target.x, camCfg.target.y, camCfg.target.z),
        2.2
      );
    }

    // Enter next scene
    if (nextHandler.enter) {
      await nextHandler.enter();
    }

    // Show next UI screen
    const nextEl = document.getElementById(`scene-${sceneName}`);
    if (nextEl) {
      nextEl.classList.add('active');
      // Delay 'reveal' class so CSS transitions cascade properly
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          nextEl.classList.add('reveal');
        });
      });
    }

    this.currentScene = sceneName;
  }

  _startCameraTransition(endPos, endTarget, duration) {
    const ct = this.cameraTransition;
    ct.startPos.copy(this.camera.position);
    ct.endPos.copy(endPos);
    ct.startTarget.copy(this.currentTarget);
    ct.endTarget.copy(endTarget);
    ct.progress = 0;
    ct.duration = duration;
    ct.active = true;
  }

  update(time, delta) {
    // Camera transition
    const ct = this.cameraTransition;
    if (ct.active) {
      ct.progress += delta / ct.duration;
      if (ct.progress >= 1) {
        ct.progress = 1;
        ct.active = false;
      }
      const t = this._easeInOutCubic(ct.progress);
      this.camera.position.lerpVectors(ct.startPos, ct.endPos, t);
      this.currentTarget.lerpVectors(ct.startTarget, ct.endTarget, t);
      this.camera.lookAt(this.currentTarget);
    }

    // Update current scene handler
    const handler = this.currentScene
      ? this.sceneHandlers.get(this.currentScene)
      : null;
    if (handler && handler.update) {
      handler.update(time, delta);
    }
  }

  _easeInOutCubic(t) {
    return t < 0.5
      ? 4 * t * t * t
      : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
}