import { Button, Heading, HStack, Image, Input, Separator, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { BottomSheet } from "../components/BottomSheet";
import { PhotoPicker } from "../components/PhotoPicker";
import { PlantDetail } from "../components/PlantDetail";
import { placeOptions } from "../components/place";
import { PlantRow } from "../components/PlantRow";
import { Select } from "../components/Select";
import { WeekCalendar } from "../components/WeekCalendar";
import type { Member, Watering } from "../lib/types";
import type { Invoke, Write } from "../lib/useHouseData";
import { weekSchedule, type PlantStatus } from "../lib/watering";

const filters = [
  { value: "all", label: "Todas" },
  { value: "outdoor", label: "Exterior" },
  { value: "indoor", label: "Interior" },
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
    return (
      <PlantDetail
        key={selected.plant.id}
        status={selected}
        waterings={waterings}
        members={members}
        today={today}
        write={write}
        onWater={() => onWater(selected.plant.id)}
        onBack={() => {
          setSelectedId(null);
          setNotice(null);
        }}
        searching={searching === selected.plant.id}
        notice={notice}
        onFindTips={() => void findTips(selected.plant.id)}
      />
    );
  }

  return (
    <Stack gap="4">
      <Heading size="3xl">Plantas</Heading>
      {statuses.length > 0 && (
        <HStack gap="2">
          {filters.map(({ value, label }) => (
            <Button
              key={value}
              size="sm"
              h="9"
              px="4"
              borderRadius="full"
              variant="outline"
              bg={filter === value ? "sofa.200" : "transparent"}
              borderColor={filter === value ? "sofa.200" : "border"}
              color={filter === value ? "sofa.900" : "fg.muted"}
              aria-pressed={filter === value}
              onClick={() => {
                setFilter(value);
                localStorage.setItem("plantPlace", value);
              }}
            >
              {label}
            </Button>
          ))}
        </HStack>
      )}
      {statuses.length > 0 && (
        <>
          <WeekCalendar days={weekSchedule(shown, today)} />
          <Separator />
        </>
      )}
      {searching && <Text color="fg.muted">Buscando consejos…</Text>}
      {notice && <Text color="fg.muted">{notice}</Text>}
      <Stack gap="0">
        {shown.map((status) => (
          <PlantRow
            key={status.plant.id}
            status={status}
            today={today}
            members={members}
            onWater={() => onWater(status.plant.id)}
            onOpen={() => {
              setSelectedId(status.plant.id);
              // La ficha arranca arriba, con el botón para volver a la vista.
              window.scrollTo(0, 0);
            }}
          />
        ))}
      </Stack>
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
