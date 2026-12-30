import type { PointerEvent } from 'react';

/** Paper turns a little towards the cursor. CSS reads `--mx` and `--my`, from -0.5 to 0.5. */
export const tilt = {
  onPointerMove(e: PointerEvent<HTMLElement>) {
    if (e.pointerType === 'touch') return;
    const node = e.currentTarget,
      r = node.getBoundingClientRect();
    node.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
    node.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
  },
  onPointerLeave(e: PointerEvent<HTMLElement>) {
    e.currentTarget.style.setProperty('--mx', '0');
    e.currentTarget.style.setProperty('--my', '0');
  },
};
