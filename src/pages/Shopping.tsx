import { Box, Button, Checkbox, Heading, HStack, IconButton, Input, Menu, Portal, Separator, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { LuEllipsisVertical } from "react-icons/lu";
import { BottomSheet } from "../components/BottomSheet";
import { Select } from "../components/Select";
import { categories } from "../lib/categories";
import { itemLabel, units } from "../lib/quantity";
import { supabase } from "../lib/supabase";
import type { Category, Recipe, ShoppingItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";
import { useOnce } from "../lib/useOnce";

const title = (c: (typeof categories)[number]) => (c.emoji ? `${c.emoji} ${c.label}` : c.label);
const options = categories.map((c) => ({ value: c.value, label: title(c) }));
const SHOW_BOUGHT = "showBought";

type Props = { items: ShoppingItem[]; recipes: Recipe[]; run: Run };

export function Shopping({ items, recipes, run }: Props) {
  const [view, setView] = useState<"general" | "recipes">("general");
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("unit");
  const [saving, once] = useOnce();
  const [category, setCategory] = useState<string>("none");
  const [editing, setEditing] = useState<string | null>(null);
  const [showBought, setShowBought] = useState(() => localStorage.getItem(SHOW_BOUGHT) === "yes");
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const table = () => supabase!.from("shopping_items");

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const ok = await run(table().insert({ name: name.trim(), quantity: Number(quantity) || 1, unit, category }));
    setSaveFailed(!ok);
    if (ok) {
      setAdding(false);
      setName("");
      setQuantity("1");
      setUnit("unit");
    }
  }

  function toggleBought() {
    localStorage.setItem(SHOW_BOUGHT, showBought ? "no" : "yes");
    setShowBought(!showBought);
  }

  const row = (item: ShoppingItem) => (
    <Box key={item.id} py="2" borderBottomWidth="1px">
      <HStack justify="space-between">
        <Checkbox.Root
          flex="1"
          checked={item.bought}
          onCheckedChange={(e) => void run(table().update({ bought: e.checked === true }).eq("id", item.id))}
        >
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label textDecoration={item.bought ? "line-through" : undefined}>
            {itemLabel(item.name, item.quantity, item.unit)}
            {item.detail && <Text as="span" color="fg.muted"> · {item.detail}</Text>}
          </Checkbox.Label>
        </Checkbox.Root>
        <Menu.Root
          onSelect={({ value }) => {
            if (value === "category") setEditing(item.id);
            if (value === "delete") void run(table().delete().eq("id", item.id));
          }}
        >
          <Menu.Trigger asChild>
            <IconButton aria-label={`Opciones de ${item.name}`} size="sm" variant="ghost">
              <LuEllipsisVertical />
            </IconButton>
          </Menu.Trigger>
          <Portal>
            <Menu.Positioner>
              <Menu.Content bg="bg.panel">
                <Menu.Item value="category">Editar categoría</Menu.Item>
                <Menu.Item value="delete" color="fg.error">
                  Borrar
                </Menu.Item>
              </Menu.Content>
            </Menu.Positioner>
          </Portal>
        </Menu.Root>
      </HStack>
      {editing === item.id && (
        <HStack pt="2">
          <Select
            label={`Categoría de ${item.name}`}
            value={item.category}
            options={options}
            onChange={(next) => {
              setEditing(null);
              void run(table().update({ category: next }).eq("id", item.id));
            }}
          />
          <Button size="sm" variant="ghost" flexShrink="0" onClick={() => setEditing(null)}>
            Cancelar
          </Button>
        </HStack>
      )}
    </Box>
  );

  const general = items.filter((i) => !i.recipe_id);
  const forRecipes = items.filter((i) => i.recipe_id);
  const shown = view === "general" ? general : forRecipes;
  const pending = general.filter((i) => !i.bought);
  const bought = shown.filter((i) => i.bought);
  const views = [
    ["general", "Lista", pending.length],
    ["recipes", "Para recetas", forRecipes.filter((i) => !i.bought).length],
  ] as const;

  return (
    <Stack gap="4">
      <Heading size="lg">Súper</Heading>
      <HStack>
        {views.map(([value, label, count]) => (
          <Button key={value} flex="1" size="sm" variant={view === value ? "solid" : "outline"} aria-pressed={view === value} onClick={() => setView(value)}>
            {label} ({count})
          </Button>
        ))}
      </HStack>
      <Separator />
      {view === "general" ? (
        <>
        <Stack gap="0">
          {categories.map((c) => {
            const group = pending.filter((i) => i.category === c.value);
            return (
              group.length > 0 && (
                <Stack key={c.value} gap="0" pb="3">
                  <Heading size="sm">{title(c)}</Heading>
                  {group.map(row)}
                </Stack>
              )
            );
          })}
          {pending.length === 0 && <Text color="fg.muted">La lista está vacía.</Text>}
        </Stack>
        <BottomSheet title="Agregar producto" trigger="Agregar producto" open={adding} onOpenChange={setAdding}>
          <form onSubmit={(e) => { e.preventDefault(); void once(() => add(e)); }}>
            <Stack gap="3">
              <Input placeholder="Qué falta" aria-label="Item" required value={name} onChange={(e) => setName(e.target.value)} />
              <Select label="Categoría" value={category} options={options} onChange={setCategory} />
              <HStack>
                <Input
                  type="number"
                  min="0.01"
                  step="any"
                  inputMode="decimal"
                  aria-label="Cantidad"
                  flex="1"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                />
                <Select label="Unidad" value={unit} options={units} onChange={setUnit} />
              </HStack>
              {saveFailed && <Text color="fg.error">No se pudo guardar. Probá de nuevo.</Text>}
              <Button type="submit" loading={saving}>Agregar</Button>
            </Stack>
          </form>
        </BottomSheet>
        </>
      ) : (
        <Stack gap="0">
          {recipes.map((recipe) => {
            const group = forRecipes.filter((i) => i.recipe_id === recipe.id && !i.bought);
            return (
              group.length > 0 && (
                <Stack key={recipe.id} gap="0" pb="3">
                  <Heading size="sm">🍳 {recipe.name}</Heading>
                  {group.map(row)}
                </Stack>
              )
            );
          })}
          {forRecipes.every((i) => i.bought) && <Text color="fg.muted">Nada para recetas. Sumalo desde Recetas.</Text>}
        </Stack>
      )}
      {bought.length > 0 && (
        <Stack gap="0">
          <Button variant="ghost" alignSelf="flex-start" aria-expanded={showBought} onClick={toggleBought}>
            {showBought ? "Ocultar" : "Mostrar"} comprados ({bought.length})
          </Button>
          {showBought && bought.map(row)}
        </Stack>
      )}
    </Stack>
  );
}
