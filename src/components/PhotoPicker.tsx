import { Button, HStack, Stack, Text } from "@chakra-ui/react";
import { type ClipboardEvent, useRef, useState } from "react";
import { LuClipboardPaste, LuImageUp } from "react-icons/lu";
import { readClipboard, toPhoto } from "../lib/photo";

/** Botones para pegar o cargar una foto. También acepta Ctrl/Cmd+V. */
export function PhotoPicker({ onPick }: { onPick: (photo: string) => void }) {
  const input = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);

  async function pick(photo: () => Promise<string>) {
    setError(null);
    try {
      onPick(await photo());
    } catch {
      setError("No pude leer la imagen. Copiala de nuevo o cargala desde el teléfono.");
    }
  }

  function paste(event: ClipboardEvent) {
    const file = [...event.clipboardData.files].find((f) => f.type.startsWith("image/"));
    if (!file) return;
    event.preventDefault();
    void pick(() => toPhoto(file));
  }

  return (
    <Stack gap="2" onPaste={paste}>
      <HStack>
        <Button type="button" flex="1" variant="outline" onClick={() => void pick(readClipboard)}>
          <LuClipboardPaste /> Pegar foto
        </Button>
        <Button type="button" flex="1" variant="outline" onClick={() => input.current?.click()}>
          <LuImageUp /> Cargar foto
        </Button>
      </HStack>
      <input
        ref={input}
        type="file"
        accept="image/*"
        aria-label="Archivo de foto"
        hidden
        onChange={(e) => {
          const file = e.target.files?.[0];
          e.target.value = "";
          if (file) void pick(() => toPhoto(file));
        }}
      />
      {error && <Text color="fg.error" textStyle="sm">{error}</Text>}
    </Stack>
  );
}
