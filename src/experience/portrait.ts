import type { PerspectiveCamera, Scene } from 'three';
import { create } from './identity';

// The private build replaces only this adapter. The public build neither knows
// the location of the study nor requests its assets.
export async function portrait(scene: Scene, camera: PerspectiveCamera, signal: AbortSignal) {
  signal.throwIfAborted();
  return {
    draw: create(scene, camera),
    shadows: false,
    dispose() { /* The renderer owns all public resources. */ },
  };
}
