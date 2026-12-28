import { drawLine } from "../lib/animations";

/** Trazo "a mano" que cruza el texto; el padre tiene que ser position: relative. */
export function Strike() {
  return (
    <svg
      ref={drawLine}
      aria-hidden
      viewBox="0 0 100 10"
      preserveAspectRatio="none"
      style={{ position: "absolute", left: -2, top: "50%", marginTop: -5, width: "calc(100% + 4px)", height: 10, overflow: "visible" }}
    >
      <path
        d="M0 6 C 15 2, 25 8, 40 5 S 65 3, 78 6 S 94 4, 100 3"
        fill="none"
        stroke="var(--chakra-colors-sofa-700)"
        strokeWidth="2.2"
        strokeLinecap="round"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}
