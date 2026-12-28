import { Button, Heading, Stack, Text } from "@chakra-ui/react";
import { PlantRow } from "../components/PlantRow";
import type { Member } from "../lib/types";
import type { PlantStatus } from "../lib/watering";

type Props = {
  due: PlantStatus[];
  members: Member[];
  pendingShopping: number;
  today: string;
  onWater: (plantId: string) => void;
  onGoShopping: () => void;
};

export function Today({ due, members, pendingShopping, today, onWater, onGoShopping }: Props) {
  return (
    <Stack gap="4">
      <Heading size="lg">Para hoy</Heading>
      {due.length === 0 && pendingShopping === 0 && <Text color="fg.muted">No hay nada pendiente.</Text>}
      {due.length > 0 && (
        <Stack gap="0">
          <Heading size="sm">Regar</Heading>
          {due.map((status) => (
            <PlantRow
              key={status.plant.id}
              status={status}
              today={today}
              responsible={members.find((m) => m.user_id === status.plant.responsible_id)?.display_name}
              onWater={() => onWater(status.plant.id)}
            />
          ))}
        </Stack>
      )}
      {pendingShopping > 0 && (
        <Button variant="subtle" colorPalette="pink" justifyContent="space-between" onClick={onGoShopping}>
          Súper: {pendingShopping} {pendingShopping === 1 ? "pendiente" : "pendientes"} <span>›</span>
        </Button>
      )}
    </Stack>
  );
}
