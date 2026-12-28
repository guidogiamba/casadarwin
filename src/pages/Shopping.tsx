import { Button, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { Item } from "../components/Item";
import { Select } from "../components/Select";
import { supabase } from "../lib/supabase";
import type { Category, ShoppingItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";

const categories: { value: Category; emoji: string; label: string }[] = [
  { value: "butcher", emoji: "🥩", label: "Carnicería" },
  { value: "greengrocer", emoji: "🥬", label: "Verdulería" },
  { value: "general", emoji: "🛒", label: "General" },
  { value: "none", emoji: "❓", label: "Sin categoría" },
];
const options = categories.map((c) => ({ value: c.value, label: `${c.emoji} ${c.label}` }));

export function Shopping({ items, run }: { items: ShoppingItem[]; run: Run }) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [category, setCategory] = useState<string>("none");
  const table = () => supabase!.from("shopping_items");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const ok = await run(table().insert({ name: name.trim(), quantity: Number(quantity) || 1, category }));
    if (ok) {
      setName("");
      setQuantity("1");
    }
  }

  const row = (item: ShoppingItem) => (
    <Item
      key={item.id}
      checked={item.bought}
      label={item.quantity > 1 ? `${item.name} x${item.quantity}` : item.name}
      onToggle={(bought) => void run(table().update({ bought }).eq("id", item.id))}
      onDelete={() => void run(table().delete().eq("id", item.id))}
      extra={
        <Select
          label={`Categoría de ${item.name}`}
          width="20"
          value={item.category}
          options={categories.map((c) => ({ value: c.value, label: c.emoji }))}
          onChange={(next) => void run(table().update({ category: next }).eq("id", item.id))}
        />
      }
    />
  );

  const pending = items.filter((i) => !i.bought);
  const bought = items.filter((i) => i.bought);

  return (
    <Stack gap="4">
      <Heading size="lg">Súper</Heading>
      <form onSubmit={add}>
        <Stack gap="2">
        <Select label="Categoría" value={category} options={options} onChange={setCategory} />
        <HStack>
          <Input placeholder="Agregar item" aria-label="Item" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            type="number"
            min="1"
            w="20"
            aria-label="Cantidad"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
          />
          <Button type="submit">Sumar</Button>
        </HStack>
        </Stack>
      </form>
      <Stack gap="0">
        {categories.map((c) => {
          const group = pending.filter((i) => i.category === c.value);
          return (
            group.length > 0 && (
              <Stack key={c.value} gap="0" pb="3">
                <Heading size="sm">
                  {c.emoji} {c.label}
                </Heading>
                {group.map(row)}
              </Stack>
            )
          );
        })}
        {pending.length === 0 && <Text color="fg.muted">La lista está vacía.</Text>}
      </Stack>
      {bought.length > 0 && (
        <Stack gap="0">
          <Heading size="sm">Comprados ({bought.length})</Heading>
          {bought.map(row)}
        </Stack>
      )}
    </Stack>
  );
}
