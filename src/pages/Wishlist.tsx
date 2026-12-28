import { Box, Button, Center, Checkbox, Heading, HStack, IconButton, Image, Input, Link, Separator, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { LuGift, LuTrash2 } from "react-icons/lu";
import { BottomSheet } from "../components/BottomSheet";
import { supabase } from "../lib/supabase";
import type { WishlistItem } from "../lib/types";
import type { Invoke, Run } from "../lib/useHouseData";
import { useOnce } from "../lib/useOnce";

export function Wishlist({ items, run, invoke }: { items: WishlistItem[]; run: Run; invoke: Invoke }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [saving, once] = useOnce();
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const table = () => supabase!.from("wishlist_items");

  async function findPhoto(itemId: string) {
    setBusy(itemId);
    setNotice(await invoke("link-preview", { itemId }));
    setBusy(null);
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const insert = await table()
      .insert({ name: name.trim(), estimated_price: price ? Number(price) : null, link: link.trim() || null })
      .select("id")
      .single();
    // run() refresca la lista y muestra el error si el insert falló.
    const saved = await run(Promise.resolve(insert));
    setSaveFailed(!saved);
    if (!saved) return;
    setAdding(false);
    setName("");
    setPrice("");
    setLink("");
    if (link.trim()) await findPhoto(insert.data!.id);
  }

  const card = (item: WishlistItem) => {
    const photo = item.image_url ? (
      <Image
        src={item.image_url}
        alt={item.name}
        referrerPolicy="no-referrer"
        aspectRatio={1}
        objectFit="contain"
        w="full"
        bg="white"
      />
    ) : (
      <Center aspectRatio={1} bg="bg.muted" color="fg.muted" fontSize="4xl">
        <LuGift />
      </Center>
    );
    return (
      <Box key={item.id} bg="bg.panel" borderWidth="1px" borderRadius="lg" overflow="hidden" opacity={item.bought ? 0.6 : 1}>
        {item.link ? (
          <Link href={item.link} target="_blank" rel="noreferrer" display="block" aria-label={`Ver ${item.name}`}>
            {photo}
          </Link>
        ) : (
          photo
        )}
        <Stack p="2" gap="1">
          <Text fontWeight="medium" lineClamp="2">
            {item.name}
          </Text>
          {item.estimated_price !== null && (
            <Text textStyle="sm" color="fg.muted">
              $ {Number(item.estimated_price).toLocaleString("es-AR")}
            </Text>
          )}
          {item.link && !item.image_url && (
            <Button size="xs" variant="subtle" loading={busy === item.id} onClick={() => void findPhoto(item.id)}>
              Buscar foto
            </Button>
          )}
          <HStack justify="space-between">
            <Checkbox.Root
              size="sm"
              checked={item.bought}
              onCheckedChange={(e) => void run(table().update({ bought: e.checked === true }).eq("id", item.id))}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Comprado</Checkbox.Label>
            </Checkbox.Root>
            <IconButton
              aria-label={`Borrar ${item.name}`}
              size="xs"
              variant="ghost"
              onClick={() => void run(table().delete().eq("id", item.id))}
            >
              <LuTrash2 />
            </IconButton>
          </HStack>
        </Stack>
      </Box>
    );
  };

  const pending = items.filter((i) => !i.bought);
  const bought = items.filter((i) => i.bought);

  return (
    <Stack gap="4">
      <Heading size="lg">Wishlist</Heading>
      <Separator />
      {notice && <Text color="fg.muted">{notice}</Text>}
      {pending.length === 0 && <Text color="fg.muted">Todavía no hay nada anotado.</Text>}
      <SimpleGrid columns={2} gap="3">
        {pending.map(card)}
      </SimpleGrid>
      <BottomSheet title="Agregar compra" trigger="Agregar compra" open={adding} onOpenChange={setAdding}>
        <form onSubmit={(e) => { e.preventDefault(); void once(() => add(e)); }}>
          <Stack gap="3">
            <Input placeholder="Qué queremos" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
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
            {saveFailed && <Text color="fg.error">No se pudo guardar. Probá de nuevo.</Text>}
            <Button type="submit" loading={saving}>Agregar</Button>
          </Stack>
        </form>
      </BottomSheet>
      {bought.length > 0 && (
        <Stack gap="2">
          <Heading size="sm">Comprados ({bought.length})</Heading>
          <SimpleGrid columns={2} gap="3">
            {bought.map(card)}
          </SimpleGrid>
        </Stack>
      )}
    </Stack>
  );
}
