import { useState } from "react";
import { drawLine, drawSecondLine } from "../lib/animations";
import { nextStroke, strokes } from "../lib/strokes";

let last = -1;
const chosen = new Map<string, number>();

/** Cada item conserva su trazo mientras está tachado. Si se vuelve a tildar, sale otro. */
function strokeFor(id: string, fresh: boolean) {
  const saved = chosen.get(id);
  if (saved !== undefined && !fresh) return saved;
  last = nextStroke(last);
  chosen.set(id, last);
  return last;
}

/** Trazo "a mano" que cruza el texto; el padre tiene que ser position: relative. */
export function Strike({ id, animate }: { id: string; animate: boolean }) {
  // Se elige al aparecer y no cambia mientras se dibuja.
  const [stroke] = useState(() => strokeFor(id, animate));
  return strokes[stroke].map((path, pass) => (
    <svg
      key={path}
      ref={animate ? (pass === 0 ? drawLine : drawSecondLine) : undefined}
      aria-hidden
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: -2, top: "50%", marginTop: -5, width: "calc(100% + 4px)", height: 10, overflow: "visible" }}
    >
      <path d={path} fill="none" stroke="var(--chakra-colors-sofa-700)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
    </svg>
  ));
}
