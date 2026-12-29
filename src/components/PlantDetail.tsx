import { Badge, Box, Button, Center, HStack, Heading, Image, Input, SimpleGrid, Stack, Switch, Text, Textarea } from "@chakra-ui/react";
import { type FormEvent, type ReactNode, useState } from "react";
import { LuCamera, LuChevronDown, LuChevronLeft, LuPencil, LuSprout } from "react-icons/lu";
import { iconFor } from "../lib/plantIcons";
import type { Member, Plant, Watering } from "../lib/types";
import type { Write } from "../lib/useHouseData";
import { formatDate, sinceLabel, type PlantStatus } from "../lib/watering";
import { BottomSheet } from "./BottomSheet";
import { PhotoPicker } from "./PhotoPicker";
import { PlaceBadgeLabel, placeOptions } from "./place";
import { responsibleColors } from "./ResponsibleBadge";

type Editing = "name" | "frequency" | "responsible" | "place" | "photo" | "tips" | "past";

const titles: Record<Editing, string> = {
  name: "Nombre",
  frequency: "Regar cada cuántos días",
  responsible: "Responsable",
  place: "Lugar",
  photo: "Foto",
  tips: "Consejos",
  past: "Anotar un riego",
};

type Props = {
  status: PlantStatus;
  waterings: Watering[];
  members: Member[];
  today: string;
  write: Write;
  onBack: () => void;
  onWater: () => void;
  /** Aviso y botón de búsqueda de consejos, solo si todavía no tiene. */
  searching: boolean;
  notice: string | null;
  onFindTips: () => void;
};

const Card = ({ children }: { children: ReactNode }) => (
  <Box bg="bg.panel" borderWidth="1px" borderRadius="2xl" overflow="hidden">
    {children}
  </Box>
);

const Label = ({ children }: { children: string }) => (
  <Text textStyle="sm" color="fg.muted" mt="2" px="1">
    {children}
  </Text>
);

export function PlantDetail({ status, waterings, members, today, write, onBack, onWater, searching, notice, onFindTips }: Props) {
  const { plant, daysLeft, lastWatered, lastWateredBy } = status;
  const [editing, setEditing] = useState<Editing | null>(null);
  const [value, setValue] = useState("");
  const [notes, setNotes] = useState<string | null>(null);
  const history = waterings.filter((w) => w.plant_id === plant.id).sort((a, b) => b.watered_on.localeCompare(a.watered_on));
  const name = (id: string | null) => members.find((m) => m.user_id === id)?.display_name;
  const responsible = name(plant.responsible_id);
  const wateredToday = lastWatered === today;
  const changedNotes = notes !== null && notes.trim() !== (plant.notes ?? "");

  const save = (values: Partial<Plant>) => {
    setEditing(null);
    void write({ table: "plants", op: "update", match: { id: plant.id }, values });
  };
  const edit = (field: Editing, initial = "") => {
    setValue(initial);
    setEditing(field);
  };

  function submit(event: FormEvent) {
    event.preventDefault();
    const text = value.trim();
    if (editing === "name" && text && text !== plant.name) {
      // Con otro nombre el dibujo ya no se deduce: se guarda el que tenía.
      return save({ name: text, icon: plant.icon ?? iconFor(plant.name) });
    }
    if (editing === "frequency" && text) return save({ frequency_days: Number(text) });
    if (editing === "tips") return save({ care_tips: text || null });
    setEditing(null);
    if (editing === "past" && text && !history.some((w) => w.watered_on === text)) {
      void write({ table: "waterings", op: "insert", rows: [{ id: crypto.randomUUID(), plant_id: plant.id, watered_on: text }] });
    }
  }

  const choose = (options: { value: string; label: string }[], current: string, onChoose: (value: string) => void) => (
    <Stack gap="2">
      {options.map((o) => (
        <Button key={o.value} h="12" variant={o.value === current ? "solid" : "outline"} onClick={() => onChoose(o.value)}>
          {o.label}
        </Button>
      ))}
    </Stack>
  );

  return (
    <Stack gap="0">
      <Box position="relative" mx="-4" mt="-1">
        {plant.image_url ? (
          <Image src={plant.image_url} alt={plant.name} w="full" h="80" objectFit="cover" />
        ) : (
          <Center h="56" bg="bg.muted" color="fg.muted" fontSize="5xl">
            <LuSprout />
          </Center>
        )}
        <Button position="absolute" top="3" left="3" h="11" pl="3" pr="5" gap="1.5" borderRadius="full" bg="bg/90" color="fg" _hover={{ bg: "bg" }} onClick={onBack}>
          <LuChevronLeft />
          Plantas
        </Button>
        <Button position="absolute" bottom="9" right="3" size="sm" borderRadius="full" bg="bg/90" color="fg" _hover={{ bg: "bg" }} onClick={() => edit("photo")}>
          <LuCamera />
          {plant.image_url ? "Cambiar foto" : "Subir foto"}
        </Button>
      </Box>

      <Stack position="relative" mt="-6" mx="-4" px="4" pt="5" gap="3" bg="bg" borderTopRadius="3xl">
        <Box as="button" textAlign="start" cursor="pointer" aria-label="Cambiar nombre" onClick={() => edit("name", plant.name)}>
          <Heading size="3xl">
            {plant.name}{" "}
            <Box as="span" display="inline-block" verticalAlign="middle" color="fg.muted" fontSize="md">
              <LuPencil />
            </Box>
          </Heading>
        </Box>
        <HStack flexWrap="wrap">
          <Button size="sm" variant="outline" borderRadius="full" onClick={() => edit("place")}>
            <PlaceBadgeLabel outdoor={plant.outdoor} />
            <LuChevronDown />
          </Button>
          <Button size="sm" borderRadius="full" {...((responsible && responsibleColors[responsible]) || { bg: "bg.muted", color: "fg" })} onClick={() => edit("responsible")}>
            {responsible ?? "Sin responsable"}
            <LuChevronDown />
          </Button>
          {daysLeft <= 0 && (
            <Badge bg="pink.200" color="pink.900" size="md">
              {daysLeft < 0 ? `Atrasada ${-daysLeft}d` : "Toca hoy"}
            </Badge>
          )}
        </HStack>

        <SimpleGrid columns={2} gap="2">
          <Box as="button" textAlign="start" cursor="pointer" bg="bg.panel" borderWidth="1px" borderRadius="2xl" p="3" onClick={() => edit("frequency", String(plant.frequency_days))}>
            <HStack gap="1.5" color="fg.muted" textStyle="xs">
              Regar cada <LuPencil />
            </HStack>
            <Text fontSize="xl" fontWeight="bold">
              {plant.frequency_days} {plant.frequency_days === 1 ? "día" : "días"}
            </Text>
          </Box>
          <Box bg="bg.panel" borderWidth="1px" borderRadius="2xl" p="3">
            <Text textStyle="xs" color="fg.muted">
              Próximo riego
            </Text>
            <Text fontSize="xl" fontWeight="bold">
              {daysLeft <= 0 ? "Hoy" : formatDate(status.nextDate)}
            </Text>
          </Box>
        </SimpleGrid>

        <Box bg="sofa.100" borderRadius="2xl" p="3">
          <Text textStyle="xs" color="fg.muted">
            Último riego
          </Text>
          <Text fontSize="lg" fontWeight="bold">
            {lastWatered
              ? `${sinceLabel(lastWatered, today).replace(/^./, (c) => c.toUpperCase())} (${formatDate(lastWatered)})${name(lastWateredBy) ? ` · ${name(lastWateredBy)}` : ""}`
              : "Sin riegos anotados"}
          </Text>
        </Box>

        <Box bg={plant.alert ? "rug.100" : "bg.panel"} borderWidth="1px" borderColor={plant.alert ? "rug.400" : "border"} borderRadius="2xl" p="3.5">
          <Switch.Root colorPalette="rug" w="full" justifyContent="space-between" checked={plant.alert} onCheckedChange={(e) => save({ alert: e.checked })}>
            <Switch.HiddenInput />
            <Switch.Label>⚠️ Necesita cuidado</Switch.Label>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Root>
        </Box>

        <Label>Comentarios</Label>
        <Textarea
          aria-label="Comentarios"
          rows={3}
          maxLength={2000}
          bg="bg.panel"
          borderRadius="2xl"
          placeholder="Cómo está: cochinilla, hojas amarillas, recién trasplantada…"
          value={notes ?? plant.notes ?? ""}
          onChange={(e) => setNotes(e.target.value)}
        />
        {changedNotes && (
          <Button
            onClick={() => {
              save({ notes: notes.trim() || null });
              setNotes(null);
            }}
          >
            Guardar comentario
          </Button>
        )}

        <Label>Consejos</Label>
        <Card>
          <HStack as="button" w="full" textAlign="start" cursor="pointer" p="3.5" justify="space-between" align="start" onClick={() => edit("tips", plant.care_tips ?? "")}>
            <Text whiteSpace="pre-line" color={plant.care_tips ? undefined : "fg.muted"}>
              {plant.care_tips ?? "Escribir consejos"}
            </Text>
            <Box color="fg.muted" pt="1">
              <LuPencil />
            </Box>
          </HStack>
        </Card>
        {notice && <Text color="fg.muted">{notice}</Text>}
        {!plant.care_tips && (
          <Button variant="subtle" loading={searching} onClick={onFindTips}>
            Buscar consejos
          </Button>
        )}

        <Label>Historial</Label>
        <Card>
          {history.map((w) => (
            <HStack key={w.id} justify="space-between" px="3.5" py="2.5" borderBottomWidth="1px">
              <Text>
                {formatDate(w.watered_on)} · {name(w.watered_by) ?? "—"}
              </Text>
              <Button size="xs" variant="ghost" onClick={() => void write({ table: "waterings", op: "delete", match: { id: w.id } })}>
                Deshacer
              </Button>
            </HStack>
          ))}
          <Button w="full" h="12" variant="ghost" onClick={() => edit("past", today)}>
            Anotar un riego de otro día
          </Button>
        </Card>

        <Button
          colorPalette="rug"
          variant="ghost"
          mt="3"
          onClick={() => {
            if (window.confirm(`¿Borrar ${plant.name} y su historial?`)) {
              void write({ table: "plants", op: "delete", match: { id: plant.id } });
              onBack();
            }
          }}
        >
          Borrar planta
        </Button>
      </Stack>

      <Box position="fixed" zIndex="docked" insetX="0" bottom="calc(4.25rem + env(safe-area-inset-bottom))" bg="bg.panel" borderTopWidth="1px">
        <Box maxW="md" mx="auto" px="4" py="2.5">
          <Button w="full" h="12" borderRadius="full" disabled={wateredToday} onClick={onWater}>
            {wateredToday ? "Regada hoy ✓" : "💧 Regué hoy"}
          </Button>
        </Box>
      </Box>

      <BottomSheet title={editing ? titles[editing] : ""} open={editing !== null} onOpenChange={(open) => !open && setEditing(null)}>
        {editing === "responsible" &&
          choose(
            [...members.map((m) => ({ value: m.user_id, label: m.display_name })), { value: "", label: "Sin responsable" }],
            plant.responsible_id ?? "",
            (id) => save({ responsible_id: id || null }),
          )}
        {editing === "place" && choose(placeOptions, plant.outdoor ? "outdoor" : "indoor", (place) => save({ outdoor: place === "outdoor" }))}
        {editing === "photo" && (
          <Stack gap="3">
            <PhotoPicker onPick={(image_url) => save({ image_url })} />
            {plant.image_url && (
              <Button variant="ghost" colorPalette="rug" onClick={() => save({ image_url: null })}>
                Quitar foto
              </Button>
            )}
          </Stack>
        )}
        {(editing === "name" || editing === "frequency" || editing === "tips" || editing === "past") && (
          <form onSubmit={submit}>
            <Stack gap="3">
              {editing === "tips" ? (
                <Textarea aria-label={titles.tips} rows={5} maxLength={4000} value={value} onChange={(e) => setValue(e.target.value)} />
              ) : (
                <Input
                  aria-label={titles[editing]}
                  required
                  value={value}
                  onChange={(e) => setValue(e.target.value)}
                  {...(editing === "name" && { maxLength: 60 })}
                  {...(editing === "frequency" && { type: "number", min: 1, max: 365 })}
                  {...(editing === "past" && { type: "date", max: today })}
                />
              )}
              <Button type="submit">{editing === "past" ? "Anotar riego" : "Guardar"}</Button>
            </Stack>
          </form>
        )}
      </BottomSheet>
    </Stack>
  );
}
