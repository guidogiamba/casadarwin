import { Heading } from "@chakra-ui/react";

/** Banda de color que queda fija arriba mientras se recorre su sección. */
export function SectionTitle({ tint, children }: { tint: string; children: string }) {
  return (
    <Heading position="sticky" top="env(safe-area-inset-top)" zIndex="1" bg={tint} borderRadius="xl" px="3.5" py="3" size="md">
      {children}
    </Heading>
  );
}
