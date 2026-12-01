/**
 * Tracks whether a modal dialog is open, so background effects (edge glow,
 * flashlight) can pause while they are hidden behind it.
 * Sets `data-modal` on <html> (used by CSS) and fires MODAL_EVENT on window.
 */
export const MODAL_EVENT = 'modalchange';

let openCount = 0;

export function isModalOpen(): boolean {
  return openCount > 0;
}

function update() {
  document.documentElement.toggleAttribute('data-modal', openCount > 0);
  window.dispatchEvent(new Event(MODAL_EVENT));
}

/** Call when a modal opens; returns the function to call when it closes. */
export function registerModal(): () => void {
  openCount++;
  update();
  let closed = false;
  return () => {
    if (closed) return;
    closed = true;
    openCount--;
    update();
  };
}
