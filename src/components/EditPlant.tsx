import { Button, Field, Input, Stack } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { iconFor } from "../lib/plantIcons";
import type { Plant } from "../lib/types";
import type { Write } from "../lib/useHouseData";
import { BottomSheet } from "./BottomSheet";
import { Select } from "./Select";

type Props = { plant: Plant; memberOptions: { value: string; label: string }[]; write: Write };

const fields = (plant: Plant) => ({
  name: plant.name,
  frequency: String(plant.frequency_days),
  responsible: plant.responsible_id ?? "",
  place: plant.outdoor ? "outdoor" : "indoor",
});

export function EditPlant({ plant, memberOptions, write }: Props) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState(() => fields(plant));
  const set = (values: Partial<typeof form>) => setForm({ ...form, ...values });

  function save(event: FormEvent) {
    event.preventDefault();
    const name = form.name.trim();
    if (!name || !form.frequency) return;
    setOpen(false);
    void write({
      table: "plants",
      op: "update",
      match: { id: plant.id },
      values: {
        name,
        frequency_days: Number(form.frequency),
        responsible_id: form.responsible || null,
        outdoor: form.place === "outdoor",
        // Con otro nombre el dibujo ya no se deduce: se guarda el que tenía.
        ...(name !== plant.name && { icon: plant.icon ?? iconFor(plant.name) }),
      },
    });
  }

  return (
    <>
      <Button
        variant="outline"
        onClick={() => {
          setForm(fields(plant));
          setOpen(true);
        }}
      >
        Editar planta
      </Button>
      <BottomSheet title="Editar planta" open={open} onOpenChange={setOpen}>
        <form onSubmit={save}>
          <Stack gap="3">
            <Field.Root>
              <Field.Label>Nombre</Field.Label>
              <Input required maxLength={60} value={form.name} onChange={(e) => set({ name: e.target.value })} />
            </Field.Root>
            <Field.Root>
              <Field.Label>Regar cada cuántos días</Field.Label>
              <Input type="number" min="1" max="365" required value={form.frequency} onChange={(e) => set({ frequency: e.target.value })} />
            </Field.Root>
            <Select label="Responsable" value={form.responsible} options={memberOptions} onChange={(responsible) => set({ responsible })} />
            <Select label="Lugar" value={form.place} options={placeOptions} onChange={(place) => set({ place })} />
            <Button type="submit">Guardar cambios</Button>
          </Stack>
        </form>
      </BottomSheet>
    </>
  );
}

export const placeOptions = [
  { value: "indoor", label: "Interior" },
  { value: "outdoor", label: "Exterior" },
];
