import { Box, CloseButton, Drawer, HStack, IconButton, Portal, Stack, Text } from "@chakra-ui/react";
import { LuBell } from "react-icons/lu";
import { statusLabel, type PlantStatus } from "../lib/watering";

export function Notifications({ due }: { due: PlantStatus[] }) {
  return (
    <Drawer.Root size="xs">
      <Drawer.Trigger asChild>
        <IconButton aria-label={`Notificaciones: ${due.length}`} variant="ghost">
          <HStack gap="1">
            <LuBell />
            {due.length > 0 && (
              <Box as="span" bg="rug.solid" color="white" borderRadius="full" px="1.5" textStyle="xs">
                {due.length}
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
                {due.length === 0 && <Text color="fg.muted">No hay plantas para regar.</Text>}
                {due.map(({ plant, daysLeft }) => (
                  <Text key={plant.id}>
                    <b>{plant.name}</b>: {daysLeft === 0 ? "regar hoy" : statusLabel(daysLeft).toLowerCase()}
                  </Text>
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
