"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef } from "react";

export function KeyListener() {
  const comboTriggered = useRef(false);
  const router = useRouter();

  useEffect(() => {
    let animationId: number;

    const checkGamepad = () => {
      const gp = navigator.getGamepads()[0];

      if (gp && gp.mapping === "standard") {
        const LT = gp.buttons[6].value > 0.5;
        const RIGHT = gp.buttons[15].pressed;
        const START = gp.buttons[9].pressed;

        const combo = LT && RIGHT && START;

        if (combo && !comboTriggered.current) {
          comboTriggered.current = true;

          console.log("Reset logic lol");

          keepPushing();
        }

        if (!combo) {
          comboTriggered.current = false;
        }
      }

      animationId = requestAnimationFrame(checkGamepad);
    };

    animationId = requestAnimationFrame(checkGamepad);

    return () => cancelAnimationFrame(animationId);
  }, []);

  const keepPushing = () => {
    router.push("/login");
  };

  return <></>;
}
