// After a long pause between repaints the movement goes on from the same place instead of a big jump.
const MAX_ELAPSED_SECONDS = 0.1;

export class KeyboardController {
  /**
   * Calls the function before every repaint while at least one of the keys is held.
   *
   * @param codes `KeyboardEvent.code` of the keys: unlike letters, they don't depend on the keyboard layout
   */
  static onKeysHold(codes: string[], fn: (held: ReadonlySet<string>, elapsedSeconds: number) => void) {
    const held = new Set<string>();
    let requestId: number | null = null;
    let lastTime: number | null = null;

    const stop = () => {
      held.clear();
      if (requestId !== null) {
        window.cancelAnimationFrame(requestId);
      }
      requestId = null;
      lastTime = null;
    };

    const loop = (time: number) => {
      requestId = window.requestAnimationFrame(loop);
      if (lastTime !== null) {
        fn(held, Math.min((time - lastTime) / 1000, MAX_ELAPSED_SECONDS));
      }
      lastTime = time;
    };

    const downHandler = (e: KeyboardEvent) => {
      // It is a shortcut. Besides, macOS doesn't report the release of a key pressed together with cmd.
      if (e.metaKey || e.ctrlKey || e.altKey) {
        stop();
        return;
      }
      if (codes.includes(e.code)) {
        held.add(e.code);
        requestId ??= window.requestAnimationFrame(loop);
      }
    };

    const upHandler = (e: KeyboardEvent) => {
      held.delete(e.code);
      if (held.size === 0) {
        stop();
      }
    };

    window.addEventListener("keydown", downHandler);
    window.addEventListener("keyup", upHandler);
    // The page doesn't get the release of a key when the user has switched to another window.
    window.addEventListener("blur", stop);

    return () => {
      stop();
      window.removeEventListener("keydown", downHandler);
      window.removeEventListener("keyup", upHandler);
      window.removeEventListener("blur", stop);
    };
  }
}
