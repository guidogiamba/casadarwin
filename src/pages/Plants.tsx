import { Button, CloseButton, Drawer, Heading, HStack, Input, Portal, Separator, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { PlantRow } from "../components/PlantRow";
import { Select } from "../components/Select";
import { WeekCalendar } from "../components/WeekCalendar";
import { supabase } from "../lib/supabase";
import type { Member, Watering } from "../lib/types";
import type { Invoke, Run } from "../lib/useHouseData";
import { formatDate, weekSchedule, type PlantStatus } from "../lib/watering";

type Props = {
  statuses: PlantStatus[];
  waterings: Watering[];
  members: Member[];
  today: string;
  run: Run;
  invoke: Invoke;
  onWater: (plantId: string) => void;
};

export function Plants({ statuses, waterings, members, today, run, invoke, onWater }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [responsible, setResponsible] = useState("");
  const [searching, setSearching] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [frequency, setFrequency] = useState("");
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
    const insert = await supabase!
      .from("plants")
      .insert({ name: name.trim(), responsible_id: responsible, frequency_days: Number(frequency) })
      .select("id")
      .single();
    const saved = await run(Promise.resolve(insert));
    setSaveFailed(!saved);
    if (!saved) return;
    setAdding(false);
    setName("");
    setResponsible("");
    setFrequency("");
    await findTips(insert.data!.id);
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
          responsible={memberName(plant.responsible_id)}
          onWater={() => onWater(plant.id)}
        />
        <Select
          label="Responsable"
          value={plant.responsible_id ?? ""}
          options={memberOptions}
          onChange={(id) =>
            void run(supabase!.from("plants").update({ responsible_id: id || null }).eq("id", plant.id))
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
              <Button size="xs" variant="ghost" onClick={() => void run(supabase!.from("waterings").delete().eq("id", w.id))}>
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
              void run(supabase!.from("plants").delete().eq("id", plant.id));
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
      <Heading size="lg">Plantas</Heading>
      <Separator />
      {statuses.length > 0 && (
        <>
          <WeekCalendar days={weekSchedule(statuses, today)} />
          <Separator />
        </>
      )}
      {searching && <Text color="fg.muted">Buscando consejos…</Text>}
      {notice && <Text color="fg.muted">{notice}</Text>}
      <Stack gap="0">
        {statuses.map((status) => (
          <PlantRow
            key={status.plant.id}
            status={status}
            today={today}
            responsible={memberName(status.plant.responsible_id)}
            onWater={() => onWater(status.plant.id)}
            onOpen={() => setSelectedId(status.plant.id)}
          />
        ))}
        {statuses.length === 0 && <Text color="fg.muted">Todavía no hay plantas.</Text>}
      </Stack>
      <Drawer.Root placement="bottom" open={adding} onOpenChange={(e) => setAdding(e.open)}>
        <Drawer.Trigger asChild>
          <Button>+ Nueva planta</Button>
        </Drawer.Trigger>
        <Portal>
          <Drawer.Backdrop />
          <Drawer.Positioner>
            <Drawer.Content bg="bg.panel" borderTopRadius="2xl" maxH="90dvh">
              <Drawer.Header>
                <Drawer.Title>Nueva planta</Drawer.Title>
              </Drawer.Header>
              <Drawer.Body pb="calc(1.5rem + env(safe-area-inset-bottom))">
                <form onSubmit={add}>
                  <Stack gap="3">
                    <Input placeholder="Nombre" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
                    <Select label="Responsable" value={responsible} options={memberOptions} onChange={setResponsible} />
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
                    {saveFailed && <Text color="fg.error">No se pudo guardar. Probá de nuevo.</Text>}
                    <Button type="submit" disabled={!responsible}>
                      Agregar planta
                    </Button>
                  </Stack>
                </form>
              </Drawer.Body>
              <Drawer.CloseTrigger asChild>
                <CloseButton size="sm" />
              </Drawer.CloseTrigger>
            </Drawer.Content>
          </Drawer.Positioner>
        </Portal>
      </Drawer.Root>
    </Stack>
  );
}
