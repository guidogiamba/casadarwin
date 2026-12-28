import { Box, Button, Center, Checkbox, Heading, HStack, IconButton, Image, Input, Link, Separator, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { LuCamera, LuGift, LuTrash2 } from "react-icons/lu";
import { BottomSheet } from "../components/BottomSheet";
import { PhotoPicker } from "../components/PhotoPicker";
import type { WishlistItem } from "../lib/types";
import type { Invoke, Write } from "../lib/useHouseData";

export function Wishlist({ items, write, invoke }: { items: WishlistItem[]; write: Write; invoke: Invoke }) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [link, setLink] = useState("");
  const [photo, setPhoto] = useState<string | null>(null);
  const [photoFor, setPhotoFor] = useState<string | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);

  async function findPhoto(itemId: string) {
    setBusy(itemId);
    setNotice(await invoke("link-preview", { itemId }));
    setBusy(null);
  }

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const item = { id: crypto.randomUUID(), name: name.trim(), estimated_price: price ? Number(price) : null, link: link.trim() || null, image_url: photo };
    setSaveFailed(false);
    setAdding(false);
    setName("");
    setPrice("");
    setLink("");
    setPhoto(null);
    if (await write({ table: "wishlist_items", op: "insert", rows: [item] })) {
      if (item.link && !item.image_url) await findPhoto(item.id);
      return;
    }
    setSaveFailed(true);
    setAdding(true);
    setName(item.name);
    setPrice(price);
    setLink(item.link ?? "");
    setPhoto(item.image_url);
  }

  const setImage = (id: string, image_url: string | null) => {
    setPhotoFor(null);
    void write({ table: "wishlist_items", op: "update", match: { id }, values: { image_url } });
  };
  const photoItem = items.find((i) => i.id === photoFor);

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
        <Box position="relative">
          {item.link ? (
            <Link href={item.link} target="_blank" rel="noreferrer" display="block" aria-label={`Ver ${item.name}`}>
              {photo}
            </Link>
          ) : (
            photo
          )}
          <IconButton
            aria-label={`Foto de ${item.name}`}
            size="xs"
            position="absolute"
            top="1.5"
            right="1.5"
            bg="bg.panel"
            color="fg"
            borderWidth="1px"
            onClick={() => setPhotoFor(item.id)}
          >
            <LuCamera />
          </IconButton>
        </Box>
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
              onCheckedChange={(e) => void write({ table: "wishlist_items", op: "update", match: { id: item.id }, values: { bought: e.checked === true } })}
            >
              <Checkbox.HiddenInput />
              <Checkbox.Control />
              <Checkbox.Label>Comprado</Checkbox.Label>
            </Checkbox.Root>
            <IconButton
              aria-label={`Borrar ${item.name}`}
              size="xs"
              variant="ghost"
              onClick={() => void write({ table: "wishlist_items", op: "delete", match: { id: item.id } })}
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
      <Heading size="3xl">Wishlist</Heading>
      <Separator />
      {notice && <Text color="fg.muted">{notice}</Text>}
      {pending.length === 0 && <Text color="fg.muted">Todavía no hay nada anotado.</Text>}
      <SimpleGrid columns={2} gap="3">
        {pending.map(card)}
      </SimpleGrid>
      <BottomSheet title="Agregar compra" trigger="Agregar compra" open={adding} onOpenChange={setAdding}>
        <form onSubmit={(e) => void add(e)}>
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
            <PhotoPicker onPick={setPhoto} />
            {photo && (
              <HStack>
                <Image src={photo} alt="Foto elegida" boxSize="20" objectFit="contain" bg="white" borderRadius="md" />
                <Button type="button" variant="ghost" size="sm" onClick={() => setPhoto(null)}>
                  Quitar foto
                </Button>
              </HStack>
            )}
            {saveFailed && <Text color="fg.error">No se pudo guardar. Probá de nuevo.</Text>}
            <Button type="submit">Agregar</Button>
          </Stack>
        </form>
      </BottomSheet>
      <BottomSheet title={`Foto de ${photoItem?.name ?? ""}`} open={photoItem !== undefined} onOpenChange={(open) => !open && setPhotoFor(null)}>
        {photoItem && (
          <Stack gap="3">
            <PhotoPicker onPick={(picked) => setImage(photoItem.id, picked)} />
            {photoItem.image_url && (
              <Button variant="ghost" colorPalette="rug" onClick={() => setImage(photoItem.id, null)}>
                Quitar foto
              </Button>
            )}
          </Stack>
        )}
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
