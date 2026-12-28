import { Button, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { PlantRow } from "../components/PlantRow";
import { supabase } from "../lib/supabase";
import type { Member, Watering } from "../lib/types";
import type { Run } from "../lib/useHouseData";
import { formatDate, type PlantStatus } from "../lib/watering";

type Props = {
  statuses: PlantStatus[];
  waterings: Watering[];
  members: Member[];
  today: string;
  run: Run;
  onWater: (plantId: string) => void;
};

export function Plants({ statuses, waterings, members, today, run, onWater }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [frequency, setFrequency] = useState("");
  const selected = statuses.find((s) => s.plant.id === selectedId);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim() || !frequency) return;
    const ok = await run(
      supabase!.from("plants").insert({
        name: name.trim(),
        location: location.trim() || null,
        frequency_days: Number(frequency),
      }),
    );
    if (ok) {
      setName("");
      setLocation("");
      setFrequency("");
    }
  }

  if (selected) {
    const { plant, nextDate } = selected;
    const history = waterings.filter((w) => w.plant_id === plant.id);
    const who = (id: string | null) => members.find((m) => m.user_id === id)?.display_name ?? "—";

    return (
      <Stack gap="4">
        <Button variant="ghost" alignSelf="flex-start" onClick={() => setSelectedId(null)}>
          ‹ Plantas
        </Button>
        <PlantRow status={selected} today={today} onWater={() => onWater(plant.id)} />
        <Text>Próximo riego: {formatDate(nextDate)}</Text>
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
          colorPalette="red"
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
      <Stack gap="0">
        {statuses.map((status) => (
          <PlantRow
            key={status.plant.id}
            status={status}
            today={today}
            onWater={() => onWater(status.plant.id)}
            onOpen={() => setSelectedId(status.plant.id)}
          />
        ))}
        {statuses.length === 0 && <Text color="fg.muted">Todavía no hay plantas.</Text>}
      </Stack>
      <form onSubmit={add}>
        <Stack gap="2">
          <Heading size="sm">Nueva planta</Heading>
          <Input placeholder="Nombre" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
          <Input placeholder="Ubicación (opcional)" aria-label="Ubicación" value={location} onChange={(e) => setLocation(e.target.value)} />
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
          <Button type="submit">Agregar planta</Button>
        </Stack>
      </form>
    </Stack>
  );
}
