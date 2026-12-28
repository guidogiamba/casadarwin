// Funciones estables para usar como ref: animan una sola vez, cuando el elemento aparece.
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function pop(element: HTMLElement | null) {
  if (!element || calm()) return;
  element.animate([{ transform: "scale(1)" }, { transform: "scale(1.2)" }, { transform: "scale(1)" }], 260);
}

export function floatUp(element: HTMLElement | null) {
  if (!element || calm()) return;
  element.animate(
    [
      { transform: "translateY(6px)", opacity: 0 },
      { transform: "translateY(-10px)", opacity: 1 },
      { transform: "translateY(-22px)", opacity: 0 },
    ],
    650,
  );
}

export function drawLine(element: SVGSVGElement | null) {
  if (!element || calm()) return;
  element.animate([{ clipPath: "inset(-5px 100% -5px 0)" }, { clipPath: "inset(-5px -5px -5px 0)" }], {
    duration: 380,
    easing: "ease-in-out",
    fill: "backwards",
  });
}

/** Espera a que se dibuje el trazo y pliega la fila. Llamar a cancel() después de guardar. */
export async function strikeAndFold(row: HTMLElement | null): Promise<{ cancel: () => void }> {
  if (!row || calm()) return { cancel: () => {} };
  await new Promise((resolve) => setTimeout(resolve, 550));
  const fold = row.animate(
    [
      { height: `${row.offsetHeight}px`, opacity: 1, overflow: "hidden" },
      { height: "0px", paddingTop: "0px", paddingBottom: "0px", borderBottomWidth: "0px", opacity: 0, overflow: "hidden" },
    ],
    { duration: 220, easing: "ease-in-out", fill: "forwards" },
  );
  await fold.finished;
  return fold;
}
