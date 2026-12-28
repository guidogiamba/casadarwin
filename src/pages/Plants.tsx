import { Button, Circle, Heading, HStack, Image, Input, Separator, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { BottomSheet } from "../components/BottomSheet";
import { PhotoPicker } from "../components/PhotoPicker";
import { PlantCare } from "../components/PlantCare";
import { PlantRow } from "../components/PlantRow";
import { SectionTitle } from "../components/SectionTitle";
import { Select } from "../components/Select";
import { WeekCalendar } from "../components/WeekCalendar";
import type { Member, Watering } from "../lib/types";
import type { Invoke, Write } from "../lib/useHouseData";
import { formatDate, weekSchedule, type PlantStatus } from "../lib/watering";

const places = [
  { value: "outdoor", title: "☀️ Exterior", tint: "#F3E3C3" },
  { value: "indoor", title: "🏠 Interior", tint: "#E6E9DA" },
];
const placeOptions = [
  { value: "indoor", label: "Interior" },
  { value: "outdoor", label: "Exterior" },
];

type Props = {
  statuses: PlantStatus[];
  waterings: Watering[];
  members: Member[];
  today: string;
  write: Write;
  invoke: Invoke;
  onWater: (plantId: string) => void;
};

export function Plants({ statuses, waterings, members, today, write, invoke, onWater }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [responsible, setResponsible] = useState("");
  const [searching, setSearching] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [frequency, setFrequency] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [place, setPlace] = useState("indoor");
  // El filtro queda guardado en cada teléfono.
  const [filter, setFilter] = useState(() => localStorage.getItem("plantPlace") ?? "all");
  const inPlace = (s: PlantStatus, value: string) => value === "all" || s.plant.outdoor === (value === "outdoor");
  const shown = statuses.filter((s) => inPlace(s, filter));
  const selected = statuses.find((s) => s.plant.id === selectedId);

  const memberName = (id: string | null) => members.find((m) => m.user_id === id)?.display_name;
  const memberOptions = [
    { value: "", label: "Responsable" },
    ...members.map((m) => ({ value: m.user_id, label: m.display_name })),
  ];

  async function findTips(plantId: string) {
    setSearching(plantId);
    setNotice(null);
    setNotice(await invoke("plant-care", { plantId }));
    setSearching(null);
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !frequency || !responsible) return;
    const plant = { id: crypto.randomUUID(), name: name.trim(), responsible_id: responsible, frequency_days: Number(frequency), image_url: photo, outdoor: place === "outdoor" };
    setSaveFailed(false);
    setAdding(false);
    setName("");
    setResponsible("");
    setFrequency("");
    setPhoto(null);
    setPlace("indoor");
    if (await write({ table: "plants", op: "insert", rows: [plant] })) return findTips(plant.id);
    setSaveFailed(true);
    setAdding(true);
    setName(plant.name);
    setResponsible(plant.responsible_id);
    setFrequency(String(plant.frequency_days));
    setPhoto(plant.image_url);
    setPlace(plant.outdoor ? "outdoor" : "indoor");
  }

  if (selected) {
    const { plant, nextDate } = selected;
    const history = waterings.filter((w) => w.plant_id === plant.id);
    const who = (id: string | null) => memberName(id) ?? "—";

    return (
      <Stack gap="4">
        <Button variant="ghost" alignSelf="flex-start" onClick={() => {
            setSelectedId(null);
            setNotice(null);
          }}>
          ‹ Plantas
        </Button>
        <PlantRow
          status={selected}
          today={today}
          members={members}
          onWater={() => onWater(plant.id)}
        />
        <PlantCare key={plant.id} plant={plant} write={write} />
        <Select
          label="Lugar"
          value={plant.outdoor ? "outdoor" : "indoor"}
          options={placeOptions}
          onChange={(value) =>
            void write({ table: "plants", op: "update", match: { id: plant.id }, values: { outdoor: value === "outdoor" } })
          }
        />
        <Select
          label="Responsable"
          value={plant.responsible_id ?? ""}
          options={memberOptions}
          onChange={(id) =>
            void write({ table: "plants", op: "update", match: { id: plant.id }, values: { responsible_id: id || null } })
          }
        />
        <Text>Próximo riego: {formatDate(nextDate)}</Text>
        <Heading size="sm">Consejos</Heading>
        {plant.care_tips && <Text whiteSpace="pre-line">{plant.care_tips}</Text>}
        {notice && <Text color="fg.muted">{notice}</Text>}
        <Button variant="subtle" loading={searching === plant.id} onClick={() => void findTips(plant.id)}>
          {plant.care_tips ? "Actualizar consejos" : "Buscar consejos"}
        </Button>
        <Heading size="sm">Historial</Heading>
        <Stack gap="1">
          {history.length === 0 && <Text color="fg.muted">Sin riegos registrados.</Text>}
          {history.map((w) => (
            <HStack key={w.id} justify="space-between">
              <Text>
                {formatDate(w.watered_on)} · {who(w.watered_by)}
              </Text>
              <Button size="xs" variant="ghost" onClick={() => void write({ table: "waterings", op: "delete", match: { id: w.id } })}>
                Deshacer
              </Button>
            </HStack>
          ))}
        </Stack>
        <Button
          colorPalette="rug"
          variant="outline"
          onClick={() => {
            if (window.confirm(`¿Borrar ${plant.name} y su historial?`)) {
              void write({ table: "plants", op: "delete", match: { id: plant.id } });
              setSelectedId(null);
            }
          }}
        >
          Borrar planta
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="4">
      <Heading size="3xl">Plantas</Heading>
      <Separator />
      {statuses.length > 0 && (
        <>
          <HStack>
            {[{ value: "all", label: "Todas" }, { value: "outdoor", label: "Exterior" }, { value: "indoor", label: "Interior" }].map(({ value, label }) => (
              <Button
                key={value}
                flex="1"
                size="sm"
                px="1"
                gap="1.5"
                variant={filter === value ? "solid" : "outline"}
                aria-pressed={filter === value}
                onClick={() => {
                  setFilter(value);
                  localStorage.setItem("plantPlace", value);
                }}
              >
                {label}
                <Circle as="span" size="5" bg={filter === value ? "bg" : "sofa.100"} color="sofa.800" fontSize="2xs" fontVariantNumeric="tabular-nums">
                  {statuses.filter((s) => inPlace(s, value)).length}
                </Circle>
              </Button>
            ))}
          </HStack>
          <WeekCalendar days={weekSchedule(shown, today)} />
          <Separator />
        </>
      )}
      {searching && <Text color="fg.muted">Buscando consejos…</Text>}
      {notice && <Text color="fg.muted">{notice}</Text>}
      {places.map(({ value, title, tint }) => {
        const group = shown.filter((s) => inPlace(s, value));
        return (
          group.length > 0 && (
            <Stack key={value} gap="0" pb="3">
              <SectionTitle tint={tint}>{title}</SectionTitle>
              {group.map((status) => (
                <PlantRow
                  key={status.plant.id}
                  status={status}
                  today={today}
                  members={members}
                  onWater={() => onWater(status.plant.id)}
                  onOpen={() => setSelectedId(status.plant.id)}
                />
              ))}
            </Stack>
          )
        );
      })}
      {statuses.length === 0 && <Text color="fg.muted">Todavía no hay plantas.</Text>}
      <BottomSheet title="Agregar planta" trigger="Agregar planta" open={adding} onOpenChange={setAdding}>
                <form onSubmit={(e) => void add(e)}>
                  <Stack gap="3">
                    <Input placeholder="Nombre" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
                    <Select label="Responsable" value={responsible} options={memberOptions} onChange={setResponsible} />
                    <Select label="Lugar" value={place} options={placeOptions} onChange={setPlace} />
                    <Input
                      type="number"
                      min="1"
                      max="365"
                      required
                      placeholder="Regar cada cuántos días"
                      aria-label="Frecuencia en días"
                      value={frequency}
                      onChange={(e) => setFrequency(e.target.value)}
                    />
                    <PhotoPicker onPick={setPhoto} />
                    {photo && (
                      <HStack>
                        <Image src={photo} alt="Foto elegida" boxSize="20" objectFit="cover" borderRadius="md" />
                        <Button type="button" variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                          Quitar foto
                        </Button>
                      </HStack>
                    )}
                    {saveFailed && <Text color="fg.error">No se pudo guardar. Probá de nuevo.</Text>}
                    <Button type="submit" disabled={!responsible}>
                      Agregar planta
                    </Button>
                  </Stack>
                </form>
      </BottomSheet>
    </Stack>
  );
}
