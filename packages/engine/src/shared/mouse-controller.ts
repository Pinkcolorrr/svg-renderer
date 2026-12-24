const LINE_HEIGHT = 16;

export class MouseController {
  /** Passes the scrolled distance in pixels, positive when scrolling down. */
  static onWheel(fn: (delta: number) => void) {
    const handler = (e: WheelEvent) => {
      const isInLines = e.deltaMode === 1;
      fn(isInLines ? e.deltaY * LINE_HEIGHT : e.deltaY);
    };

    window.addEventListener("wheel", handler);

    return () => window.removeEventListener("wheel", handler);
  }

  /** Passes the distance in pixels between the moves of a pressed pointer: a mouse, a finger or a pen. */
  static onDrag(fn: (dx: number, dy: number) => void) {
    let last: { id: number; x: number; y: number } | null = null;

    const downHandler = (e: PointerEvent) => {
      if (e.button === 0 && !last) {
        last = { id: e.pointerId, x: e.clientX, y: e.clientY };
      }
    };
    const upHandler = (e: PointerEvent) => {
      if (e.pointerId === last?.id) {
        last = null;
      }
    };
    const moveHandler = (e: PointerEvent) => {
      if (e.pointerId !== last?.id) {
        return;
      }
      if (e.buttons === 0) {
        // The button was released outside of the page.
        last = null;
        return;
      }
      const [dx, dy] = [e.clientX - last.x, e.clientY - last.y];
      last = { id: e.pointerId, x: e.clientX, y: e.clientY };
      fn(dx, dy);
    };

    window.addEventListener("pointerdown", downHandler);
    window.addEventListener("pointerup", upHandler);
    window.addEventListener("pointercancel", upHandler);
    window.addEventListener("pointermove", moveHandler);

    return () => {
      window.removeEventListener("pointerdown", downHandler);
      window.removeEventListener("pointerup", upHandler);
      window.removeEventListener("pointercancel", upHandler);
      window.removeEventListener("pointermove", moveHandler);
    };
  }
}
