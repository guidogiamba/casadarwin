import { Badge, Box, Button, HStack, Text } from "@chakra-ui/react";
import type { Member } from "../lib/types";
import { statusLabel, type PlantStatus } from "../lib/watering";
import { PlantIcon } from "./PlantIcon";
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
      {onOpen && <PlantIcon name={plant.name} icon={plant.icon} onClick={onOpen} />}
      <Box
        as={onOpen ? "button" : "div"}
        textAlign="start"
        flex="1"
        cursor={onOpen ? "pointer" : undefined}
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
          {onOpen && (
            <Badge variant="outline" borderRadius="full" px="2" color="fg.muted">
              {plant.outdoor ? "☀️ Exterior" : "🏠 Interior"}
            </Badge>
          )}
          {plant.responsible_id && <ResponsibleBadge members={members} id={plant.responsible_id} />}
          {!onOpen && (
            <Text textStyle="sm" color="fg.muted">
              Cada {plant.frequency_days} días
            </Text>
          )}
        </HStack>
        {onOpen && plant.alert && plant.notes && (
          <Text mt="1" textStyle="sm" color="rug.700" lineClamp="1">
            {plant.notes}
          </Text>
        )}
      </Box>
      <Button size="sm" variant="outline" disabled={wateredToday} onClick={onWater}>
        {wateredToday ? "Regada" : "Regar"}
      </Button>
    </HStack>
  );
}
