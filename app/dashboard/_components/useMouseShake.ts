import { useEffect, useEffectEvent } from "react";

const MIN_STROKE_PX = 50;
const MAX_STROKE_MS = 200;
const REQUIRED_STROKES = 4;

function trackAxis() {
  let extreme = 0;
  let direction = 0;
  let strokes = 0;
  let lastStroke = -Infinity;

  return (position: number, time: number) => {
    if (time - lastStroke > MAX_STROKE_MS) {
      extreme = position;
      lastStroke = time;
      direction = 0;
      strokes = 0;
      return false;
    }

    const delta = position - extreme;
    if (Math.sign(delta) === direction) {
      extreme = position;
    } else if (Math.abs(delta) >= MIN_STROKE_PX) {
      extreme = position;
      direction = Math.sign(delta);
      lastStroke = time;
      strokes++;
    }
    return strokes >= REQUIRED_STROKES;
  };
}

export function useMouseShake(enabled: boolean, onShake: () => void) {
  const handleShake = useEffectEvent(onShake);

  useEffect(() => {
    if (!enabled) return;

    let horizontal = trackAxis();
    let vertical = trackAxis();

    function reset() {
      horizontal = trackAxis();
      vertical = trackAxis();
    }

    function onMove(event: PointerEvent) {
      if (event.pointerType !== "mouse" || event.buttons !== 0) return;
      const { clientX, clientY, timeStamp } = event;
      if (horizontal(clientX, timeStamp) || vertical(clientY, timeStamp)) {
        reset();
        if (!document.querySelector('[role="dialog"], [role="alertdialog"], dialog[open]')) {
          handleShake();
        }
      }
    }

    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerdown", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerdown", reset);
      window.removeEventListener("blur", reset);
    };
  }, [enabled]);
}
