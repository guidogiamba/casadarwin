import { Button, Heading, Stack, Text } from "@chakra-ui/react";
import { PlantRow } from "../components/PlantRow";
import type { PlantStatus } from "../lib/watering";

type Props = {
  due: PlantStatus[];
  pendingShopping: number;
  today: string;
  onWater: (plantId: string) => void;
  onGoShopping: () => void;
};

export function Today({ due, pendingShopping, today, onWater, onGoShopping }: Props) {
  return (
    <Stack gap="4">
      <Heading size="lg">Para hoy</Heading>
      {due.length === 0 && pendingShopping === 0 && <Text color="fg.muted">No hay nada pendiente.</Text>}
      {due.length > 0 && (
        <Stack gap="0">
          <Heading size="sm">Regar</Heading>
          {due.map((status) => (
            <PlantRow key={status.plant.id} status={status} today={today} onWater={() => onWater(status.plant.id)} />
          ))}
        </Stack>
      )}
      {pendingShopping > 0 && (
        <Button variant="subtle" justifyContent="space-between" onClick={onGoShopping}>
          Súper: {pendingShopping} {pendingShopping === 1 ? "pendiente" : "pendientes"} <span>›</span>
        </Button>
      )}
    </Stack>
  );
}
