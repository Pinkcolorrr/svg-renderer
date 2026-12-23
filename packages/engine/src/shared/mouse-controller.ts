interface MouseMoveEvent<T extends PointerEvent> {
  event: T;
  xDir: "left" | "right";
  yDir: "up" | "down";
  xSpeed: number;
  ySpeed: number;
}

interface MouseWheelEvent<T extends WheelEvent> {
  event: T;
  smoothSpeed: number;
  rawSpeed: number;
  dir: "down" | "up";
}

const MOUSE_SENSITIVITY = 0.02;

export class MouseController {
  static onWheel<T extends (event: MouseWheelEvent<WheelEvent>) => void>(fn: T) {
    let lastTime = new Date().getTime();
    let smoothSpeed = 0;
    const alpha = 0.2;

    const handler = (e: WheelEvent) => {
      const now = Date.now();
      const timeDiff = Math.max(now - lastTime, 1);
      lastTime = now;
      const delta = e.deltaY;
      const rawSpeed = Math.abs(delta / timeDiff);
      smoothSpeed = smoothSpeed * (1 - alpha) + rawSpeed * alpha;

      fn({
        event: e,
        smoothSpeed,
        rawSpeed,
        dir: delta > 0 ? "down" : "up",
      });
    };

    window.addEventListener("wheel", handler);

    return () => {
      window.removeEventListener("wheel", handler);
    };
  }

  static onPointerDownMove<T extends (event: MouseMoveEvent<PointerEvent>) => void>(fn: T) {
    let isDown = false;
    let lastX: number | null = null;
    let lastY: number | null = null;

    const downHandler = () => (isDown = true);
    const upHandler = () => {
      isDown = false;
      lastX = null;
      lastY = null;
    };
    const moveHandler = (e: PointerEvent) => {
      if (isDown) {
        if (lastX && lastY) {
          const dx = e.clientX - lastX;
          const dy = e.clientY - lastY;

          fn({
            event: e,
            xDir: dx > 0 ? "right" : "left",
            yDir: dy > 0 ? "down" : "up",
            xSpeed: Math.abs(dx) * MOUSE_SENSITIVITY,
            ySpeed: Math.abs(dy) * MOUSE_SENSITIVITY,
          });
        }

        lastX = e.clientX;
        lastY = e.clientY;
      }
    };

    window.addEventListener("pointerdown", downHandler);
    window.addEventListener("pointerup", upHandler);
    window.addEventListener("pointermove", moveHandler);

    return () => {
      window.removeEventListener("pointerdown", downHandler);
      window.removeEventListener("pointerup", upHandler);
      window.removeEventListener("pointermove", moveHandler);
    };
  }
}
