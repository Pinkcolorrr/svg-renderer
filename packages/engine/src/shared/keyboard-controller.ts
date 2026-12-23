export class KeyboardController {
  static onKeyHold(keyCode: string, fn: (e: KeyboardEvent) => void) {
    let isKeyDown = false;
    let intervalId: number | null = null;
    const downHandler = (e: KeyboardEvent) => {
      if ((e.code === keyCode || e.key.toLowerCase() === keyCode) && !isKeyDown) {
        isKeyDown = true;

        intervalId = window.setInterval(() => {
          fn(e);
        }, 44);
      }
    };

    const upHandler = (e: KeyboardEvent) => {
      if (e.code === keyCode || e.key.toLowerCase() === keyCode) {
        isKeyDown = false;
        if (intervalId) {
          clearInterval(intervalId);
          intervalId = null;
        }
      }
    };

    window.addEventListener("keydown", downHandler);
    window.addEventListener("keyup", upHandler);

    return () => {
      if (intervalId) {
        clearInterval(intervalId);
      }
      window.removeEventListener("keydown", downHandler);
      window.removeEventListener("keyup", upHandler);
    };
  }
}
