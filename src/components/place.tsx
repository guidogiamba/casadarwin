export const placeOptions = [
  { value: "indoor", label: "Interior" },
  { value: "outdoor", label: "Exterior" },
];

export function PlaceBadgeLabel({ outdoor }: { outdoor: boolean }) {
  return <>{outdoor ? "☀️ Exterior" : "🏠 Interior"}</>;
}
