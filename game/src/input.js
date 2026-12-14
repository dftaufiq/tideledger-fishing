// input.js — keyboard and mouse: hold to reel, tap to strike, number keys
// for spots and gear, L for the ledger book.
export function attachInput(canvas, handlers) {
  const held = { action: false };
  const press = (down) => {
    if (down && !held.action) handlers.onActionDown();
    if (!down && held.action) handlers.onActionUp();
    held.action = down;
  };
  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') { e.preventDefault(); press(true); }
    else if (e.key >= '1' && e.key <= '6') handlers.onNumberKey(e.key);
    else if (e.key === 'l' || e.key === 'L' || e.key === 'Tab') { e.preventDefault(); handlers.onLedgerKey(); }
    else if (e.key === 's' || e.key === 'S') handlers.onSettleKey('sold');
    else if (e.key === 'k' || e.key === 'K') handlers.onSettleKey('kept');
    else if (e.key === 'ArrowLeft' || e.key === 'a') handlers.onSpotStep(-1);
    else if (e.key === 'ArrowRight' || e.key === 'd') handlers.onSpotStep(1);
    else if (e.key === 'r' || e.key === 'R') handlers.onRestartKey();
  });
  window.addEventListener('keyup', (e) => {
    if (e.code === 'Space') press(false);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const rect = canvas.getBoundingClientRect();
    const x = (e.clientX - rect.left) * (canvas.width / rect.width);
    const y = (e.clientY - rect.top) * (canvas.height / rect.height);
    if (!handlers.onCanvasClick(x, y)) press(true);
  });
  window.addEventListener('pointerup', () => press(false));
  return held;
}
