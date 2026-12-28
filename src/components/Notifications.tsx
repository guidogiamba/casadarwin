import { Box, Button, CloseButton, Drawer, HStack, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { LuBell } from "react-icons/lu";
import { statusLabel, type PlantStatus } from "../lib/watering";

type Props = {
  due: PlantStatus[];
  pendingShopping: number;
  onWater: (plantId: string) => void;
  onGoShopping: () => void;
};

export function Notifications({ due, pendingShopping, onWater, onGoShopping }: Props) {
  const [open, setOpen] = useState(false);
  const total = due.length + (pendingShopping > 0 ? 1 : 0);

  return (
    <Drawer.Root size="xs" open={open} onOpenChange={(e) => setOpen(e.open)}>
      <Drawer.Trigger asChild>
        <IconButton aria-label={`Notificaciones: ${total}`} variant="ghost">
          <HStack gap="1">
            <LuBell />
            {total > 0 && (
              <Box as="span" bg="pink.400" color="fg" borderRadius="full" px="1.5" textStyle="xs">
                {total}
              </Box>
            )}
          </HStack>
        </IconButton>
      </Drawer.Trigger>
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel">
            <Drawer.Header>
              <Drawer.Title>Notificaciones</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body>
              <Stack gap="3">
                {total === 0 && <Text color="fg.muted">No hay nada pendiente.</Text>}
                {due.map(({ plant, daysLeft }) => (
                  <HStack key={plant.id} justify="space-between">
                    <Text>
                      <b>{plant.name}</b>: {daysLeft === 0 ? "regar hoy" : statusLabel(daysLeft).toLowerCase()}
                    </Text>
                    <Button size="sm" variant="outline" flexShrink="0" onClick={() => onWater(plant.id)}>
                      Regar
                    </Button>
                  </HStack>
                ))}
                {pendingShopping > 0 && (
                  <Button
                    variant="subtle"
                    colorPalette="pink"
                    justifyContent="space-between"
                    onClick={() => {
                      setOpen(false);
                      onGoShopping();
                    }}
                  >
                    Súper: {pendingShopping} {pendingShopping === 1 ? "pendiente" : "pendientes"} <span>›</span>
                  </Button>
                )}
              </Stack>
            </Drawer.Body>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
