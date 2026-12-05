// Drag to rotate; hover (mouse) or tap to point at something.
export function bindPointer(canvas, { onDrag, onPoint }) {
  let drag = null;
  canvas.addEventListener('pointerdown', (e) => {
    drag = { x: e.clientX, y: e.clientY, startX: e.clientX, startY: e.clientY, moved: false };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', (e) => {
    if (!drag) {
      if (e.pointerType === 'mouse') onPoint(e.clientX, e.clientY);
      return;
    }
    if (!drag.moved && Math.hypot(e.clientX - drag.startX, e.clientY - drag.startY) > 6) {
      drag.moved = true;
      onPoint(null);
    }
    if (drag.moved) onDrag(e.clientX - drag.x, e.clientY - drag.y);
    drag.x = e.clientX;
    drag.y = e.clientY;
  });
  const release = (e) => {
    if (drag && !drag.moved && e.type === 'pointerup') onPoint(e.clientX, e.clientY);
    drag = null;
  };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);
  canvas.addEventListener('pointerleave', (e) => { if (e.pointerType === 'mouse' && !drag) onPoint(null); });
  return { get dragging() { return Boolean(drag); } };
}
