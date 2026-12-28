import { Button, Heading, Input, Link, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { Item } from "../components/Item";
import { supabase } from "../lib/supabase";
import type { WishlistItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";

export function Wishlist({ items, run }: { items: WishlistItem[]; run: Run }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [link, setLink] = useState("");
  const table = () => supabase!.from("wishlist_items");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const ok = await run(
      table().insert({
        name: name.trim(),
        estimated_price: price ? Number(price) : null,
        link: link.trim() || null,
      }),
    );
    if (ok) {
      setName("");
      setPrice("");
      setLink("");
    }
  }

  const row = (item: WishlistItem) => (
    <Item
      key={item.id}
      checked={item.bought}
      label={item.name}
      detail={
        <Text textStyle="sm" color="fg.muted" ps="7">
          {item.estimated_price !== null && `$ ${Number(item.estimated_price).toLocaleString("es-AR")} `}
          {item.link && (
            <Link href={item.link} target="_blank" rel="noreferrer">
              Ver link
            </Link>
          )}
        </Text>
      }
      onToggle={(bought) => void run(table().update({ bought }).eq("id", item.id))}
      onDelete={() => void run(table().delete().eq("id", item.id))}
    />
  );

  const pending = items.filter((i) => !i.bought);
  const bought = items.filter((i) => i.bought);

  return (
    <Stack gap="4">
      <Heading size="lg">Para la casa</Heading>
      <form onSubmit={add}>
        <Stack gap="2">
          <Input placeholder="Qué queremos" aria-label="Nombre" value={name} onChange={(e) => setName(e.target.value)} />
          <Input
            type="number"
            min="0"
            step="0.01"
            placeholder="Precio estimado (opcional)"
            aria-label="Precio estimado"
            value={price}
            onChange={(e) => setPrice(e.target.value)}
          />
          <Input
            type="url"
            pattern="https?://.*"
            placeholder="Link (opcional)"
            aria-label="Link"
            value={link}
            onChange={(e) => setLink(e.target.value)}
          />
          <Button type="submit">Agregar</Button>
        </Stack>
      </form>
      <Stack gap="0">
        {pending.map(row)}
        {pending.length === 0 && <Text color="fg.muted">Todavía no hay nada anotado.</Text>}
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
