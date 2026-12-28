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
