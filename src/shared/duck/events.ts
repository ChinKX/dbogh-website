/** Tiny event bus so any button can open the rubber duck panel. */
export const DUCK_OPEN_EVENT = 'duck:open';

export function openDuck() {
  window.dispatchEvent(new Event(DUCK_OPEN_EVENT));
}
