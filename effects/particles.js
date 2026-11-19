/**
 * 3D Particle & Constellation Card Dynamics
 * Adapted from brunoimbrizi/interactive-particles, codrops-image-to-grid & lenis-smooth-motion
 * 
 * Features:
 * - Fibonacci sphere uniform surface distribution
 * - Aerodynamic air-drag & 3D rotational card flutter
 * - Continuous 3D Ring -> 2D Editorial Grid morphing (eliminates hard cut)
 * - Deterministic harmonic spring settling
 */

import * as THREE from '../node_modules/three/build/three.module.js';

export function calculateFibonacciSpherePoints(numPoints, radius = 393) {
  const points = [];
  for (let i = 0; i < numPoints; i++) {
    const phi = Math.acos(1 - 2 * (i + 0.5) / numPoints);
    const theta = Math.PI * (1 + Math.sqrt(5)) * i;

    const nx = Math.sin(phi) * Math.cos(theta);
    const ny = Math.cos(phi);
    const nz = Math.sin(phi) * Math.sin(theta);

    points.push({
      normal: new THREE.Vector3(nx, ny, nz),
      position: new THREE.Vector3(nx * radius, ny * radius, nz * radius),
      index: i
    });
  }
  return points;
}

export function calculateCarouselRingTarget(index, totalCount, ringRadius = 460, ringY = 25) {
  const angle = (2 * Math.PI * index) / totalCount;
  return {
    x: ringRadius * Math.sin(angle),
    y: ringY,
    z: ringRadius * Math.cos(angle),
    rotY: -angle + Math.PI / 2 + 0.22,
    angle
  };
}

/**
 * Aerodynamic 3D Card Flutter calculation
 * Simulates real card tumble and turbulence without non-deterministic random state
 */
export function calculateCardFlutter(index, t, intensity = 1.0) {
  const freq = 3.5 + (index % 5) * 0.4;
  const phase = index * 1.618;
  return {
    flutterX: Math.sin(t * freq + phase) * 0.08 * intensity,
    flutterY: Math.cos(t * freq * 0.8 + phase) * 0.06 * intensity,
    flutterZ: Math.sin(t * freq * 1.2 + phase) * 0.12 * intensity,
    tumbleZ: Math.cos(t * freq * 0.5 + phase) * 0.05 * intensity
  };
}

/**
 * Continuous 3D Ring to 2D Editorial Card Morph (ImageToGridTransition)
 * Maps 3D ring cards to screen-projected coordinates of the 2D Moodboard
 */
export function morphCardTo2DGrid(cardPos, gridScreenPos, progress) {
  const p = Math.max(0, Math.min(1, progress));
  // Smooth cubic-bezier easeInOut
  const ease = p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;

  return {
    x: cardPos.x + (gridScreenPos.x - cardPos.x) * ease,
    y: cardPos.y + (gridScreenPos.y - cardPos.y) * ease,
    z: cardPos.z + (gridScreenPos.z - cardPos.z) * ease,
    scale: 1.0 + (gridScreenPos.scale - 1.0) * ease,
    opacity: 1.0 - ease * 0.2
  };
}
