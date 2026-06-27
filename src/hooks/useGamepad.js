import { useEffect, useRef } from 'react';

const DEADZONE = 0.2;

const ARROW_KEYS = ['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'];

export function useGamepad(keysRef) {
  const prevBtnRef = useRef(false);

  useEffect(() => {
    let rafId;

    const dispatchSpace = (type) =>
      window.dispatchEvent(
        new KeyboardEvent(type, { code: 'Space', key: ' ', bubbles: true, cancelable: true })
      );

    const clearGamepadState = () => {
      ARROW_KEYS.forEach(k => { keysRef.current[k] = false; });
      if (prevBtnRef.current) {
        dispatchSpace('keyup');
        prevBtnRef.current = false;
      }
    };

    const poll = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = Array.from(pads).find(p => p != null);

      if (gp) {
        const ax = gp.axes[0] ?? 0;
        const ay = gp.axes[1] ?? 0;

        keysRef.current['ArrowLeft']  = ax < -DEADZONE;
        keysRef.current['ArrowRight'] = ax >  DEADZONE;
        keysRef.current['ArrowUp']    = ay < -DEADZONE;
        keysRef.current['ArrowDown']  = ay >  DEADZONE;

        const aPressed = gp.buttons[0]?.pressed ?? false;
        if (aPressed && !prevBtnRef.current) {
          dispatchSpace('keydown');
        } else if (!aPressed && prevBtnRef.current) {
          dispatchSpace('keyup');
        }
        prevBtnRef.current = aPressed;
      }

      rafId = requestAnimationFrame(poll);
    };

    window.addEventListener('gamepaddisconnected', clearGamepadState);
    rafId = requestAnimationFrame(poll);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('gamepaddisconnected', clearGamepadState);
      clearGamepadState();
    };
  }, [keysRef]);
}
