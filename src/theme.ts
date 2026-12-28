import { createSystem, defaultConfig } from "@chakra-ui/react";

/** Paleta tomada del living: sillón, pared, parquet, almohadón, alfombra y gata. */
const scale = (values: string[]) =>
  Object.fromEntries(
    ["50", "100", "200", "300", "400", "500", "600", "700", "800", "900", "950"].map((step, i) => [
      step,
      { value: values[i] },
    ]),
  );

const palette = (name: string, solid: string, fg: string) => ({
  solid: { value: `{colors.${name}.${solid}}` },
  contrast: { value: "white" },
  fg: { value: `{colors.${name}.${fg}}` },
  subtle: { value: `{colors.${name}.100}` },
  muted: { value: `{colors.${name}.200}` },
  emphasized: { value: `{colors.${name}.300}` },
  focusRing: { value: `{colors.${name}.500}` },
  border: { value: `{colors.${name}.300}` },
});

export const system = createSystem(defaultConfig, {
  globalCss: {
    html: { colorPalette: "sofa" },
    body: { bg: "bg", color: "fg" },
    // Safari en iPhone hace zoom al tocar un campo con letra menor a 16px y no lo deshace.
    "input, select, textarea": { fontSize: "16px !important" },
  },
  theme: {
    tokens: {
      fonts: {
        heading: { value: "'Inter Variable', system-ui, sans-serif" },
        body: { value: "'Inter Variable', system-ui, sans-serif" },
      },
      colors: {
        // sofa.500 = sillón, sofa.700 = sillón oscuro
        sofa: scale(["#F4F6EE", "#E6E9DA", "#D0D6BC", "#B4BD99", "#989F7B", "#7C8560", "#656E4B", "#4F5A3C", "#3E4730", "#2F3625", "#1D2217"]),
        wood: scale(["#FBF5EE", "#F4E6D6", "#E8CDAE", "#D9AF82", "#C5945F", "#B07A45", "#93642F", "#764F27", "#5C3E20", "#432D18", "#2A1C0F"]),
        rug: scale(["#FBF1F0", "#F5DEDC", "#EABDB9", "#D9948F", "#B95F5A", "#944340", "#6E2F2C", "#5C2725", "#481F1D", "#341615", "#1F0D0C"]),
        pink: scale(["#FDF6F3", "#F9E9E3", "#F2D4CA", "#EAC0B1", "#E0AD9B", "#CC8D78", "#AD6E59", "#8A5646", "#693F33", "#482B23", "#2C1A15"]),
      },
    },
    semanticTokens: {
      colors: {
        sofa: palette("sofa", "700", "800"),
        wood: palette("wood", "700", "800"),
        rug: palette("rug", "600", "700"),
        pink: palette("pink", "700", "800"),
        bg: {
          DEFAULT: { value: "#F3EFE6" },
          muted: { value: "#EAE4D7" },
          subtle: { value: "#F8F5EF" },
          panel: { value: "#FFFDF9" },
        },
        fg: {
          DEFAULT: { value: "#1F1C1B" },
          muted: { value: "#5E5850" },
          error: { value: "{colors.rug.600}" },
        },
        border: { DEFAULT: { value: "#DCD4C4" } },
      },
    },
  },
});
