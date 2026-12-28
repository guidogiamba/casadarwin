/** Dibujos en un lienzo de 48×48, sin maceta. La especie se reconoce por el nombre. */
const D = "#4F5A3C";
const M = "#7C8560";
const L = "#B4BD99";
const PINK = "#C4528C";
const PURPLE = "#6B2F6B";
const CREAM = "#F2D4CA";
const BROWN = "#93642F";

const path = (d: string, fill: string) => `<path d="${d}" fill="${fill}"/>`;
const line = (d: string, color = D, width = 2) => `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
const dot = (x: number, y: number, r: number, fill: string) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;
const leaf = (x: number, y: number, rx: number, ry: number, angle: number, fill: string) =>
  `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${fill}" transform="rotate(${angle} ${x} ${y})"/>`;
const flower = (x: number, y: number, color: string) => dot(x, y, 2.8, color) + dot(x, y, 1, "#FFFDF9");

const bush = leaf(17, 24, 11, 9, -20, M) + leaf(31, 24, 11, 9, 20, D) + leaf(24, 17, 10, 9, 0, M);

export const plantIcons: Record<string, string> = {
  hardenbergia:
    line("M24 38C18 30 30 24 22 16S26 8 24 5", BROWN) +
    [[17, 30, -30], [31, 24, 35], [15, 18, -45], [31, 11, 40]].map(([x, y, a]) => leaf(x!, y!, 7.5, 3.6, a!, M)).join(""),
  cupheaRosa: bush + flower(15, 21, PINK) + flower(26, 14, PINK) + flower(33, 26, PINK) + flower(23, 28, PINK),
  cupheaBlanca: bush + flower(15, 21, "#FFFDF9") + flower(26, 14, "#FFFDF9") + flower(33, 26, "#FFFDF9") + flower(23, 28, "#FFFDF9"),
  lavanda:
    [[14, 12], [20, 6], [27, 8], [34, 13]].map(([x, y]) => line(`M24 36L${x} ${y! + 6}`, M, 1.6) + leaf(x!, y!, 2.6, 6, (x! - 24) * 2, "#8E6BA8")).join("") +
    leaf(19, 33, 3, 8, -45, L) + leaf(29, 33, 3, 8, 45, L),
  junipero:
    [[24, 6, 16], [24, 16, 20], [24, 26, 22]].map(([x, y, w], i) => path(`M${x} ${y}l${w! / 2 + 2} 13h-${w! + 4}z`, [M, D, "#5F7F76"][i]!)).join(""),
  tradPurpura:
    [-65, -35, 0, 35, 65].map((a) => `<path d="M24 38C19 28 20 18 24 7c4 11 5 21 0 31z" fill="${a === 0 ? "#8A4B8A" : PURPLE}" transform="rotate(${a} 24 38)"/>`).join(""),
  centaurea:
    dot(19, 29, 8, "#C9CFC4") + dot(29, 29, 8, "#B7BEB3") + dot(24, 24, 8, "#D8DDD3") +
    [[13, 10], [25, 7], [36, 13]].map(([x, y]) => line(`M24 25L${x} ${y}`, "#9AA295", 1.5) + flower(x!, y!, PINK)).join(""),
  epiphyllum:
    path("M22 38C20 30 14 28 18 22c-6-4-1-10 3-9-3-6 3-9 5-8 4 3 0 7 2 10 5 2 3 8-1 9 3 4 0 9-2 14z", M) + line("M24 37C23 27 23 16 24 8", L, 1.4),
  aptenia:
    [[14, 30], [24, 27], [34, 30], [19, 20], [30, 19]].map(([x, y]) => leaf(x!, y!, 6, 4, -35, L) + leaf(x! + 1, y! - 3, 5, 3.4, 40, M)).join("") +
    flower(25, 13, "#C0392B"),
  ficusLyrata:
    line("M24 38V14", BROWN, 2.4) +
    path("M24 16c-8 1-9-4-6-7s2-6 6-6 3 3 6 6 2 8-6 7z", D) +
    path("M23 29c-4 6-15 3-14-3 1-4 5-2 7-5 3-3 9 1 7 8z", M) +
    path("M25 31c4 6 15 3 14-3-1-4-5-2-7-5-3-3-9 1-7 8z", M),
  gomero:
    line("M24 38V16", BROWN, 2.4) +
    leaf(15, 27, 11, 5.5, 25, D) + leaf(33, 24, 11, 5.5, -30, D) + leaf(17, 15, 10, 5, 50, "#3E4730") + path("M24 17c-2-5 0-10 2-13 2 5 1 10-2 13z", "#944340"),
  monstera:
    path("M24 38C10 34 4 22 8 13c3-7 11-9 16-4 5-5 13-3 16 4 4 9-2 21-16 25z", D) +
    line("M24 36V12", L, 1.6) +
    [[9, 17], [10, 26], [39, 17], [38, 26]].map(([x, y]) => line(`M${x} ${y}L${x! < 24 ? x! + 9 : x! - 9} ${y! + 2}`, "#F3EFE6", 2.6)).join("") +
    dot(19, 16, 1.6, "#F3EFE6") + dot(29, 20, 1.6, "#F3EFE6"),
  filodendro:
    [-70, -42, -14, 14, 42, 70].map((a) => `<ellipse cx="24" cy="18" rx="3.4" ry="15" fill="${a % 28 === 0 ? D : M}" transform="rotate(${a} 24 34)"/>`).join("") +
    dot(24, 30, 7, D),
  pilea:
    [[13, 15], [34, 13], [24, 8], [10, 27], [37, 26], [24, 21]].map(([x, y]) => line(`M24 37L${x} ${y}`, L, 1.4) + dot(x!, y!, 6, x! > 24 ? D : M) + dot(x!, y!, 1.3, CREAM)).join(""),
  tradVerde:
    line("M24 16C12 18 10 28 11 38", PURPLE, 1.6) + line("M24 16C36 18 38 28 37 38", PURPLE, 1.6) + line("M24 16V30", PURPLE, 1.6) +
    [[17, 14, -30], [31, 14, 30], [12, 24, -70], [36, 24, 70], [11, 35, -80], [37, 35, 80], [24, 28, 90], [24, 11, 0]].map(([x, y, a]) => leaf(x!, y!, 3.4, 6.2, a!, M)).join(""),
  stromanthe:
    [-48, -16, 16, 48].map((a) => `<g transform="rotate(${a} 24 38)"><ellipse cx="24" cy="21" rx="6" ry="17" fill="${D}"/><ellipse cx="24" cy="20" rx="2.6" ry="13" fill="${CREAM}"/><path d="M24 34V8" stroke="${D}" stroke-width="1.2"/></g>`).join(""),
  dracaena:
    line("M24 38V8", BROWN, 2.6) +
    [[24, 13], [24, 22], [24, 31]].map(([x, y]) => line(`M${x} ${y}q-9-7-16 4`, D, 2.6) + line(`M${x} ${y! - 3}q9-7 16 4`, M, 2.6)).join("") +
    line("M24 9q1-4 6-6", M, 2.6),
  dracaenaChica:
    line("M20 38V20", BROWN, 2.4) + line("M30 38V26", BROWN, 2.4) +
    [[20, 20], [30, 26]].map(([x, y]) => [-12, 0, 12].map((dx) => line(`M${x} ${y}q${dx / 2}-12 ${dx} -9`, dx === 0 ? M : D, 2.6)).join("")).join(""),
  alocasia:
    line("M22 38C22 30 18 26 16 22", M, 2) + line("M26 38C27 26 30 22 31 18", M, 2) +
    path("M31 2c9 5 11 16 5 23l-5-6-6 5c-6-8-2-18 6-22z", D) + line("M31 19V7", L, 1.4) +
    path("M9 12c9-2 16 3 17 12l-8-1-3 9C8 28 6 19 9 12z", M) + line("M18 23L11 15", L, 1.4),
  jazmin:
    line("M24 38C20 28 28 22 22 12", M, 2) + leaf(15, 30, 8, 3.2, 25, D) + leaf(33, 27, 8, 3.2, -30, D) + leaf(15, 20, 7, 3, -25, M) +
    [[22, 10], [33, 16], [13, 12], [28, 22]].map(([x, y]) => [0, 72, 144, 216, 288].map((a) => `<ellipse cx="${x}" cy="${y! - 2.8}" rx="1.5" ry="2.8" fill="#FFFDF9" stroke="${M}" stroke-width=".4" transform="rotate(${a} ${x} ${y})"/>`).join("") + dot(x!, y!, 1.1, "#E0B84C")).join(""),
  potus:
    line("M24 37C14 36 9 40 8 45", M, 1.6) + line("M24 37C34 36 39 40 40 45", M, 1.6) +
    [[14, 27, -40], [34, 27, 40], [24, 18, 0], [15, 15, -25], [33, 14, 30], [8, 43, -20], [40, 43, 20]]
      .map(([x, y, a], i) => `<path d="M${x} ${y! + 7}c-9-4-8-14-3-14 2 0 3 1 3 3 0-2 1-3 3-3 5 0 6 10-3 14z" fill="${i % 2 ? D : M}" transform="rotate(${a} ${x} ${y})"/>`)
      .join("") + dot(21, 17, 1.6, "#E0D27A") + dot(32, 27, 1.4, "#E0D27A"),
  generica: line("M24 38V18", D, 2.4) + leaf(16, 18, 9, 5, 35, M) + leaf(32, 14, 9, 5, -35, D),
};

/** Lo más específico va primero. */
const rules: [RegExp, keyof typeof plantIcons][] = [
  [/jazmin chino/, "jazmin"],
  [/hardenbergia|enredadera|jazmin/, "hardenbergia"],
  [/cuphea.*blanc/, "cupheaBlanca"],
  [/cuphea/, "cupheaRosa"],
  [/lavanda/, "lavanda"],
  [/junipero|enebro/, "junipero"],
  [/tradescantia.*(purpur|pallida)/, "tradPurpura"],
  [/tradescantia/, "tradVerde"],
  [/centaurea/, "centaurea"],
  [/epiphyllum/, "epiphyllum"],
  [/aptenia|rocio/, "aptenia"],
  [/lyrata/, "ficusLyrata"],
  [/gomero|elastica/, "gomero"],
  [/monstera/, "monstera"],
  [/filodendro|philodendron/, "filodendro"],
  [/pilea/, "pilea"],
  [/stromanthe|calathea/, "stromanthe"],
  [/dracaena.*chica/, "dracaenaChica"],
  [/dracaena/, "dracaena"],
  [/alocasia|colocasia/, "alocasia"],
  [/potus|epipremnum/, "potus"],
];

export function iconFor(name: string): keyof typeof plantIcons {
  const plain = name.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase();
  return rules.find(([pattern]) => pattern.test(plain))?.[1] ?? "generica";
}
