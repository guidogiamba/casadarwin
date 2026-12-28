import { Box, Button, Center, Image, Stack, Switch, Text, Textarea } from "@chakra-ui/react";
import { useState } from "react";
import { LuSprout } from "react-icons/lu";
import type { Plant } from "../lib/types";
import type { Write } from "../lib/useHouseData";
import { BottomSheet } from "./BottomSheet";
import { PhotoPicker } from "./PhotoPicker";

/** Foto, alerta y comentario de una planta. */
export function PlantCare({ plant, write }: { plant: Plant; write: Write }) {
  const [draft, setDraft] = useState<string | null>(null);
  const [choosing, setChoosing] = useState(false);
  const save = (values: Partial<Plant>) => void write({ table: "plants", op: "update", match: { id: plant.id }, values });
  const changed = draft !== null && draft.trim() !== (plant.notes ?? "");

  return (
    <Stack gap="4">
      {plant.image_url ? (
        <Image src={plant.image_url} alt={plant.name} w="full" maxH="72" objectFit="contain" bg="white" borderRadius="xl" />
      ) : (
        <Center h="32" bg="bg.muted" color="fg.muted" borderRadius="xl" fontSize="4xl">
          <LuSprout />
        </Center>
      )}
      <Button variant="outline" onClick={() => setChoosing(true)}>
        {plant.image_url ? "Cambiar foto" : "Subir foto"}
      </Button>
      <BottomSheet title={`Foto de ${plant.name}`} open={choosing} onOpenChange={setChoosing}>
        <Stack gap="3">
          <PhotoPicker
            onPick={(image_url) => {
              setChoosing(false);
              save({ image_url });
            }}
          />
          {plant.image_url && (
            <Button
              variant="ghost"
              colorPalette="rug"
              onClick={() => {
                setChoosing(false);
                save({ image_url: null });
              }}
            >
              Quitar foto
            </Button>
          )}
        </Stack>
      </BottomSheet>

      <Box bg={plant.alert ? "rug.100" : "bg.panel"} borderWidth="1px" borderColor={plant.alert ? "rug.400" : "border"} borderRadius="xl" p="3.5">
        <Switch.Root colorPalette="rug" w="full" justifyContent="space-between" checked={plant.alert} onCheckedChange={(e) => save({ alert: e.checked })}>
          <Switch.HiddenInput />
          <Switch.Label>⚠️ Necesita cuidado</Switch.Label>
          <Switch.Control>
            <Switch.Thumb />
          </Switch.Control>
        </Switch.Root>
      </Box>

      <Stack gap="2">
        <Text fontWeight="semibold">Comentarios</Text>
        <Textarea
          aria-label="Comentarios"
          rows={4}
          maxLength={2000}
          bg="bg.panel"
          placeholder="Cómo está: cochinilla, hojas amarillas, recién trasplantada…"
          value={draft ?? plant.notes ?? ""}
          onChange={(e) => setDraft(e.target.value)}
        />
        {changed && (
          <Button
            onClick={() => {
              save({ notes: draft.trim() || null });
              setDraft(null);
            }}
          >
            Guardar comentario
          </Button>
        )}
      </Stack>
    </Stack>
  );
}
