import { Box, Button, CloseButton, Drawer, HStack, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { LuBell } from "react-icons/lu";
import { statusLabel, type PlantStatus } from "../lib/watering";

type Props = {
  due: PlantStatus[];
  onWater: (plantId: string) => void;
};

/** Solo lo que hay que hacer hoy: hoy por hoy, los riegos. */
export function Notifications({ due, onWater }: Props) {
  const [open, setOpen] = useState(false);
  const total = due.length;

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
                {total === 0 && <Text color="fg.muted">No hay nada para hoy.</Text>}
                {due.map(({ plant, daysLeft }) => (
                  <HStack key={plant.id} justify="space-between">
                    <Text>
                      <b>{plant.name}</b>: {daysLeft === 0 ? "regar hoy" : statusLabel(daysLeft).toLowerCase()}
                    </Text>
                    <Button size="sm" variant="outline" flexShrink="0" onClick={() => onWater(plant.id)}>
                      Regué
                    </Button>
                  </HStack>
                ))}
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
