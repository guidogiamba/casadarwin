import { Badge } from "@chakra-ui/react";
import { LuUser } from "react-icons/lu";
import type { Member } from "../lib/types";

// Un color por persona (según el orden alfabético), sin usar el rosa de lo pendiente.
const palettes = ["sofa", "wood"];

export function ResponsibleBadge({ members, id }: { members: Member[]; id: string | null }) {
  const sorted = [...members].sort((a, b) => a.display_name.localeCompare(b.display_name));
  const index = sorted.findIndex((m) => m.user_id === id);

  if (index < 0) {
    return (
      <Badge size="md" variant="outline">
        Sin responsable
      </Badge>
    );
  }
  return (
    <Badge size="md" variant="solid" colorPalette={palettes[index % palettes.length]} borderRadius="full" px="2.5">
      <LuUser />
      {sorted[index].display_name}
    </Badge>
  );
}
