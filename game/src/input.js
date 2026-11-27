// Keyboard and mouse, gathered into the three things the game asks each step: flap, duck, restart.

/** Listen on `target` and return the live control state. */
export function createInput(target) {
  const control = { flapPressed: false, ducking: false, restartPressed: false, startPressed: false };
  const held = new Set();

  function press(code) {
    held.add(code);
    if (code === 'Space' || code === 'ArrowUp' || code === 'KeyW') {
      control.flapPressed = true;
      control.startPressed = true;
    }
    if (code === 'KeyR') control.restartPressed = true;
    if (code === 'Enter') control.startPressed = true;
    control.ducking = held.has('ArrowDown') || held.has('KeyS');
  }

  function release(code) {
    held.delete(code);
    control.ducking = held.has('ArrowDown') || held.has('KeyS');
  }

  target.addEventListener('keydown', (event) => {
    if (['Space', 'ArrowUp', 'ArrowDown', 'KeyW', 'KeyS', 'KeyR', 'Enter'].includes(event.code)) event.preventDefault();
    if (!event.repeat) press(event.code);
  });
  target.addEventListener('keyup', (event) => release(event.code));
  target.addEventListener('mousedown', () => {
    control.flapPressed = true;
    control.startPressed = true;
  });
  target.addEventListener('blur', () => held.clear());

  /** Read and clear the one-shot presses, which must not fire twice. */
  control.take = function take() {
    const taken = {
      flap: control.flapPressed,
      duck: control.ducking,
      restart: control.restartPressed,
      start: control.startPressed,
    };
    control.flapPressed = false;
    control.restartPressed = false;
    control.startPressed = false;
    return taken;
  };

  return control;
}
