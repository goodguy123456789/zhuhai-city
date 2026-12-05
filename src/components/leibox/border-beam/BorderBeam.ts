import { mountBorderBeam, type BorderBeamOptions } from "./BorderBeamEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: BorderBeamOptions = {}): ReturnType<typeof mountBorderBeam> {
  return mountBorderBeam(target, options);
}
export type { BorderBeamOptions };
