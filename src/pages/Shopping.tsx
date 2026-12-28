import { Button, Heading, HStack, Input, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { Item } from "../components/Item";
import { supabase } from "../lib/supabase";
import type { ShoppingItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";

export function Shopping({ items, run }: { items: ShoppingItem[]; run: Run }) {
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const table = () => supabase!.from("shopping_items");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const ok = await run(table().insert({ name: name.trim(), quantity: Number(quantity) || 1 }));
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
    />
  );

  const pending = items.filter((i) => !i.bought);
  const bought = items.filter((i) => i.bought);

  return (
    <Stack gap="4">
      <Heading size="lg">Súper</Heading>
      <form onSubmit={add}>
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
      </form>
      <Stack gap="0">
        {pending.map(row)}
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
