import { Badge, Box, Button, HStack, Text } from "@chakra-ui/react";
import type { Member } from "../lib/types";
import { statusLabel, type PlantStatus } from "../lib/watering";
import { ResponsibleBadge } from "./ResponsibleBadge";

type Props = {
  status: PlantStatus;
  today: string;
  members: Member[];
  onWater: () => void;
  onOpen?: () => void;
};

export function PlantRow({ status, today, members, onWater, onOpen }: Props) {
  const { plant, daysLeft, lastWatered } = status;
  // Lo pendiente va en el rosa del almohadón: avisa sin parecer un error.
  const tone = daysLeft <= 0 ? { bg: daysLeft < 0 ? "pink.300" : "pink.200", color: "pink.900" } : {};
  const wateredToday = lastWatered === today;

  return (
    <HStack justify="space-between" py="3" borderBottomWidth="1px">
      <Box
        as={onOpen ? "button" : "div"}
        textAlign="start"
        flex="1"
        cursor={onOpen ? "pointer" : undefined}
        onClick={onOpen}
      >
        <HStack>
          <Text fontWeight="medium">{plant.name}</Text>
          <Badge {...tone}>{statusLabel(daysLeft)}</Badge>
        </HStack>
        <HStack mt="1.5">
          <ResponsibleBadge members={members} id={plant.responsible_id} />
          <Text textStyle="sm" color="fg.muted">
            Cada {plant.frequency_days} días
          </Text>
        </HStack>
      </Box>
      <Button size="sm" variant="outline" disabled={wateredToday} onClick={onWater}>
        {wateredToday ? "Regada" : "Regué"}
      </Button>
    </HStack>
  );
}
