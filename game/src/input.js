// input.js — keyboard and pointer, read as plain flags the game polls each
// frame. Jump and duck are the whole moveset; everything else is menu keys.

export function createInput(canvas) {
  const held = { jump: false, duck: false };
  const pressed = { jump: false, duck: false, confirm: false, pause: false, mute: false, restart: false };

  const set = (key, down) => {
    if (key === 'jump') { if (down && !held.jump) pressed.jump = true; held.jump = down; }
    if (key === 'duck') { if (down && !held.duck) pressed.duck = true; held.duck = down; }
    if (down && key === 'confirm') pressed.confirm = true;
    if (down && key === 'pause') pressed.pause = true;
    if (down && key === 'mute') pressed.mute = true;
    if (down && key === 'restart') pressed.restart = true;
  };

  const keyMap = (code) => {
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') return 'jump';
    if (code === 'ArrowDown' || code === 'KeyS') return 'duck';
    if (code === 'Enter') return 'confirm';
    if (code === 'KeyP') return 'pause';
    if (code === 'KeyM') return 'mute';
    if (code === 'KeyR') return 'restart';
    return null;
  };

  addEventListener('keydown', (e) => {
    const k = keyMap(e.code);
    if (k) { set(k, true); if (k === 'jump' || k === 'duck') e.preventDefault(); }
    if (e.code === 'Space') set('confirm', true);
  });
  addEventListener('keyup', (e) => { const k = keyMap(e.code); if (k) set(k, false); });
  canvas.addEventListener('pointerdown', () => { set('jump', true); set('confirm', true); });
  addEventListener('pointerup', () => set('jump', false));

  return {
    held, pressed,
    // One-frame key presses are consumed by whoever reads them first.
    take(name) { const v = pressed[name]; pressed[name] = false; return v; },
    clearPressed() { for (const k of Object.keys(pressed)) pressed[k] = false; },
  };
}
