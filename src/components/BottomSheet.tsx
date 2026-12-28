import { Button, CloseButton, Drawer, Portal } from "@chakra-ui/react";
import type { ReactNode } from "react";

type Props = {
  title: string;
  /** Texto del botón que la abre; sin él, se abre solo desde afuera. */
  trigger?: string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  children: ReactNode;
};

export function BottomSheet({ title, trigger, open, onOpenChange, children }: Props) {
  return (
    <Drawer.Root placement="bottom" open={open} onOpenChange={(e) => onOpenChange(e.open)}>
      {trigger && (
        <Drawer.Trigger asChild>
          {/* Píldora fija arriba de la navbar, alineada a la derecha del contenido. */}
          <Button
            position="fixed"
            zIndex="docked"
            bottom="calc(5rem + env(safe-area-inset-bottom))"
            right="max(1rem, calc(50% - 13rem))"
            h="12"
            px="6"
            borderRadius="full"
            boxShadow="lg"
          >
            {trigger}
          </Button>
        </Drawer.Trigger>
      )}
      <Portal>
        <Drawer.Backdrop />
        <Drawer.Positioner>
          <Drawer.Content bg="bg.panel" borderTopRadius="2xl" maxH="90dvh">
            <Drawer.Header>
              <Drawer.Title>{title}</Drawer.Title>
            </Drawer.Header>
            <Drawer.Body pb="calc(1.5rem + env(safe-area-inset-bottom))">{children}</Drawer.Body>
            <Drawer.CloseTrigger asChild>
              <CloseButton size="sm" />
            </Drawer.CloseTrigger>
          </Drawer.Content>
        </Drawer.Positioner>
      </Portal>
    </Drawer.Root>
  );
}
