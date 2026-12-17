// ============================================
// EUPHORIA — Centralized configuration
// ============================================

export const CONFIG = {
  // Palette (mirrors CSS vars, used in Three.js)
  palette: {
    deepViolet:     0x1a0b2e,
    midnightPurple: 0x2d1b4e,
    softLavender:   0xb8a4d4,
    dreamPink:      0xff9ecd,
    roseGold:       0xe8b4bc,
    pearlWhite:     0xf5efff,
    warmGold:       0xffd89c,
  },

  // Camera positions for each scene (single-scene architecture)
  camera: {
    entrance: {
      position: { x: 0, y: 1.5, z: 6 },
      target:   { x: 0, y: 1.2, z: 0 },
    },
    garden: {
      position: { x: 0, y: 2.0, z: 8 },
      target:   { x: 0, y: 1.0, z: 0 },
    },
    memories: {
      position: { x: 0, y: 1.5, z: 6 },
      target:   { x: 0, y: 1.5, z: 0 },
    },
    letter: {
      position: { x: 0, y: 1.5, z: 4 },
      target:   { x: 0, y: 1.5, z: 0 },
    },
    finale: {
      position: { x: 0, y: 2.0, z: 7 },
      target:   { x: 0, y: 1.5, z: 0 },
    },
  },

  // Entrance sequence timing (seconds)
  entrance: {
    butterflyStartDelay: 0.8,
    butterflyFlightDuration: 4.0,
    butterflyStart: { x: 0, y: 1.8, z: -12 },
    butterflyEnd:   { x: 0, y: 1.5, z: 1.5 },
    cameraStart: { x: 0, y: 1.5, z: 10 },
    cameraEnd:   { x: 0, y: 1.5, z: 6 },
  },

  // Butterfly animation
  butterfly: {
    flapSpeed: 8.0,          // radians per second
    flapAmplitude: 0.9,      // max wing rotation
    bobSpeed: 1.2,
    bobAmplitude: 0.08,
    swaySpeed: 0.6,
    swayAmplitude: 0.15,
    scale: 0.55,
  },

  // Particles
  particles: {
    desktop: { count: 900,  spread: 20, height: 12 },
    mobile:  { count: 300,  spread: 16, height: 10 },
    lowEnd:  { count: 120,  spread: 14, height: 8 },
    driftSpeed: 0.08,
    swaySpeed: 0.3,
  },

  // Performance thresholds
  performance: {
    maxPixelRatio: 2,
    mobileBreakpoint: 768,
    lowCoreThreshold: 4,
  },

  // Scene IDs
  scenes: ['entrance', 'garden', 'memories', 'letter', 'finale'],
};