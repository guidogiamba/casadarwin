import { useState } from "react";
import { drawLine, drawSecondLine } from "../lib/animations";
import { nextStroke, strokes } from "../lib/strokes";

let last = -1;

/** Trazo "a mano" que cruza el texto; el padre tiene que ser position: relative. */
export function Strike() {
  // Se elige al aparecer y no cambia mientras se dibuja.
  const [stroke] = useState(() => (last = nextStroke(last)));
  return strokes[stroke].map((path, pass) => (
    <svg
      key={path}
      ref={pass === 0 ? drawLine : drawSecondLine}
      aria-hidden
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: -2, top: "50%", marginTop: -5, width: "calc(100% + 4px)", height: 10, overflow: "visible" }}
    >
      <path d={path} fill="none" stroke="var(--chakra-colors-sofa-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  ));
}
