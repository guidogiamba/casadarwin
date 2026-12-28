import { Box } from "@chakra-ui/react";
import { iconFor, plantIcons } from "../lib/plantIcons";

/** Dibujo de la especie en su maceta, para reconocerla en la lista. */
export function PlantIcon({ name, icon, onClick }: { name: string; icon?: string | null; onClick?: () => void }) {
  return (
    <Box boxSize="14" flexShrink="0" bg="bg.muted" borderRadius="lg" p="1" onClick={onClick}>
      <svg
        viewBox="0 0 48 48"
        width="100%"
        height="100%"
        aria-hidden
        dangerouslySetInnerHTML={{
          // Los dibujos son constantes del código, nunca texto de la persona.
          __html: `${(icon && plantIcons[icon]) || plantIcons[iconFor(name)]}<path d="M15 37h18l-2.5 10h-13z" fill="#B07A45"/>`,
        }}
      />
    </Box>
  );
}
