import { Badge, Box, Button, Center, HStack, Image, Text } from "@chakra-ui/react";
import { LuSprout } from "react-icons/lu";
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
      {/* En el detalle la foto va grande, así que acá no se repite. */}
      {onOpen &&
        (plant.image_url ? (
          <Image src={plant.image_url} alt="" boxSize="14" flexShrink="0" objectFit="cover" borderRadius="lg" onClick={onOpen} />
        ) : (
          <Center boxSize="14" flexShrink="0" bg="bg.muted" color="fg.muted" borderRadius="lg" fontSize="xl" onClick={onOpen}>
            <LuSprout />
          </Center>
        ))}
      <Box
        as={onOpen ? "button" : "div"}
        textAlign="start"
        flex="1"
        cursor={onOpen ? "pointer" : undefined}
        onClick={onOpen}
      >
        <HStack flexWrap="wrap">
          <Text fontWeight="medium">{plant.name}</Text>
          <Badge {...tone}>{statusLabel(daysLeft)}</Badge>
          {plant.alert && (
            <Badge bg="rug.600" color="white">
              ⚠️ Cuidado
            </Badge>
          )}
        </HStack>
        <HStack mt="1.5">
          <ResponsibleBadge members={members} id={plant.responsible_id} />
          <Text textStyle="sm" color="fg.muted">
            Cada {plant.frequency_days} días
          </Text>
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
