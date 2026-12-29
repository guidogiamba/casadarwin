import { Badge, Box, Button, HStack, Text } from "@chakra-ui/react";
import type { Member } from "../lib/types";
import { sinceLabel, statusLabel, type PlantStatus } from "../lib/watering";
import { PlaceBadgeLabel } from "./place";
import { PlantIcon } from "./PlantIcon";
import { ResponsibleBadge } from "./ResponsibleBadge";

type Props = {
  status: PlantStatus;
  today: string;
  members: Member[];
  onWater: () => void;
  onOpen: () => void;
};

export function PlantRow({ status, today, members, onWater, onOpen }: Props) {
  const { plant, daysLeft, lastWatered, lastWateredBy } = status;
  const who = members.find((m) => m.user_id === lastWateredBy)?.display_name;
  // Lo pendiente va en el rosa del almohadón: avisa sin parecer un error.
  const tone = daysLeft <= 0 ? { bg: daysLeft < 0 ? "pink.300" : "pink.200", color: "pink.900" } : {};
  const wateredToday = lastWatered === today;

  return (
    <HStack justify="space-between" py="3" borderBottomWidth="1px">
      <PlantIcon name={plant.name} icon={plant.icon} onClick={onOpen} />
      <Box
        as="button"
        textAlign="start"
        flex="1"
        cursor="pointer"
        onClick={onOpen}
      >
        <HStack flexWrap="wrap">
          <Text fontWeight="medium">{plant.name}</Text>
          {plant.alert && (
            <Badge bg="rug.600" color="white">
              ⚠️ Cuidado
            </Badge>
          )}
        </HStack>
        <HStack mt="1.5" flexWrap="wrap">
          <Badge {...tone}>{statusLabel(daysLeft)}</Badge>
          <Badge variant="outline" borderRadius="full" px="2" color="fg.muted">
            <PlaceBadgeLabel outdoor={plant.outdoor} />
          </Badge>
          {plant.responsible_id && <ResponsibleBadge members={members} id={plant.responsible_id} />}
        </HStack>
        <Text mt="1" textStyle="xs" color="fg.muted">
          {lastWatered ? `Regada ${sinceLabel(lastWatered, today)}${who ? ` por ${who}` : ""}` : "Sin riegos anotados"}
        </Text>
        {plant.alert && plant.notes && (
          <Text mt="1" textStyle="sm" color="rug.700" lineClamp="1">
            {plant.notes}
          </Text>
        )}
      </Box>
      <Button size="sm" variant="outline" disabled={wateredToday} onClick={onWater}>
        {wateredToday ? "Regada" : "Regué"}
      </Button>
    </HStack>
  );
}
