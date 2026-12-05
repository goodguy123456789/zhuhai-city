import { mountDistortionWaves, type DistortionWavesOptions } from "./DistortionWavesEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: DistortionWavesOptions = {}): ReturnType<typeof mountDistortionWaves> {
  return mountDistortionWaves(target, options);
}
export type { DistortionWavesOptions };
