// Pointer and keyboard input, translated into game coordinates.
// The canvas is scaled to fit the window; clicks are mapped back into
// the 1280x860 view. Hover position drives hotspot labels and cursors.

export function createInput(canvas, onClick, onKey) {
  let mouse = { x: -1, y: -1, inside: false };
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function updateTransform() {
    const rect = canvas.getBoundingClientRect();
    scale = Math.min(rect.width / 1280, rect.height / 860);
    offsetX = (rect.width - 1280 * scale) / 2;
    offsetY = (rect.height - 860 * scale) / 2;
  }

  function toGame(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    updateTransform();
    return {
      x: (clientX - rect.left - offsetX) / scale,
      y: (clientY - rect.top - offsetY) / scale,
    };
  }

  canvas.addEventListener('pointermove', (e) => {
    mouse = { ...toGame(e.clientX, e.clientY), inside: true };
  });
  canvas.addEventListener('pointerleave', () => { mouse.inside = false; });
  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e.clientX, e.clientY);
    onClick(p.x, p.y, e.button);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    onKey(e.key);
  });

  return {
    get mouse() { return mouse; },
    updateTransform,
  };
}
