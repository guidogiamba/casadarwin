import { Badge } from "@chakra-ui/react";
import { LuUser } from "react-icons/lu";
import type { Member } from "../lib/types";

export const responsibleColors: Record<string, { bg: string; color: string }> = {
  Guido: { bg: "#F9E6E0", color: "#7A4436" },
  Luciana: { bg: "#DDF1FA", color: "#215A75" },
};

export function ResponsibleBadge({ members, id }: { members: Member[]; id: string | null }) {
  const name = members.find((m) => m.user_id === id)?.display_name;

  if (!name) {
    return (
      <Badge size="md" variant="outline">
        Sin responsable
      </Badge>
    );
  }
  return (
    <Badge size="md" {...(responsibleColors[name] ?? { bg: "sofa.200", color: "sofa.900" })} borderRadius="full" px="2.5">
      <LuUser />
      {name}
    </Badge>
  );
}
