import { mountPerforatedStampCards, type PerforatedStampCardsOptions } from "./PerforatedStampCardsEngine.js";
import type { MotionController } from "./motion-runtime";

/** Mount into any DOM node. Call update() for options and destroy() on removal. */
export function mount(target: HTMLElement, options: PerforatedStampCardsOptions = {}): ReturnType<typeof mountPerforatedStampCards> {
  return mountPerforatedStampCards(target, options);
}
export type { PerforatedStampCardsOptions };
