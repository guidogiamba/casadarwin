import { Box, Button, Checkbox, Heading, HStack, IconButton, Input, Menu, Portal, Separator, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { LuEllipsisVertical, LuX } from "react-icons/lu";
import { BottomSheet } from "../components/BottomSheet";
import { ResponsibleBadge } from "../components/ResponsibleBadge";
import { Select } from "../components/Select";
import { categories } from "../lib/categories";
import { itemLabel, units } from "../lib/quantity";
import { sameName } from "../lib/staples";
import { supabase } from "../lib/supabase";
import type { Category, Member, Recipe, ShoppingItem, Staple } from "../lib/types";
import type { Run } from "../lib/useHouseData";
import { useOnce } from "../lib/useOnce";

const title = (c: (typeof categories)[number]) => (c.emoji ? `${c.emoji} ${c.label}` : c.label);
const options = categories.map((c) => ({ value: c.value, label: title(c) }));
const SHOW_BOUGHT = "showBought";

type Props = { items: ShoppingItem[]; staples: Staple[]; recipes: Recipe[]; members: Member[]; run: Run };

export function Shopping({ items, staples, recipes, members, run }: Props) {
  const [view, setView] = useState<"general" | "staples" | "recipes">("general");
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

  const staplesTable = () => supabase!.from("staples");
  const stapleFor = (itemName: string) => staples.find((s) => sameName(s.name, itemName));
  const isListed = (itemName: string) => items.some((i) => !i.recipe_id && !i.bought && sameName(i.name, itemName));

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const values = { name: name.trim(), quantity: Number(quantity) || 1, unit, category };
    const ok = await run((view === "staples" ? staplesTable() : table()).insert(values));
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
        {!item.recipe_id && item.added_by && <ResponsibleBadge members={members} id={item.added_by} />}
        <Menu.Root
          onSelect={({ value }) => {
            if (value === "category") setEditing(item.id);
            if (value === "staple") {
              const staple = stapleFor(item.name);
              void once(
                () =>
                  run(
                    staple
                      ? staplesTable().delete().eq("id", staple.id)
                      : staplesTable().insert({ name: item.name, category: item.category, quantity: item.quantity, unit: item.unit ?? "unit" }),
                  ),
                item.name,
              );
            }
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
                {!item.recipe_id && (
                  <Menu.Item value="staple">{stapleFor(item.name) ? "Quitar de Fijos" : "Agregar a Fijos"}</Menu.Item>
                )}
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
    ["staples", "Fijos", staples.length],
    ["recipes", "Recetas", forRecipes.filter((i) => !i.bought).length],
  ] as const;

  const addLabel = view === "staples" ? "Agregar fijo" : "Agregar producto";
  const addSheet = (
    <BottomSheet title={addLabel} trigger={addLabel} open={adding} onOpenChange={setAdding}>
      <form onSubmit={(e) => { e.preventDefault(); void once(() => add(e)); }}>
        <Stack gap="3">
          <Input placeholder={view === "staples" ? "Qué compran siempre" : "Qué falta"} aria-label="Item" required value={name} onChange={(e) => setName(e.target.value)} />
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
  );

  const stapleRow = (staple: Staple) => (
    <HStack key={staple.id} justify="space-between" py="2" borderBottomWidth="1px">
      <Text flex="1">{itemLabel(staple.name, staple.quantity, staple.unit)}</Text>
      {isListed(staple.name) ? (
        <Text textStyle="sm" color="fg.muted">
          En la lista ✓
        </Text>
      ) : (
        <Button
          size="sm"
          variant="outline"
          onClick={() =>
            void once(
              () => run(table().insert({ name: staple.name, category: staple.category, quantity: staple.quantity, unit: staple.unit })),
              staple.id,
            )
          }
        >
          Agregar
        </Button>
      )}
      <IconButton
        aria-label={`Quitar ${staple.name} de Fijos`}
        size="sm"
        variant="ghost"
        onClick={() => window.confirm(`¿Quitar ${staple.name} de Fijos?`) && void run(staplesTable().delete().eq("id", staple.id))}
      >
        <LuX />
      </IconButton>
    </HStack>
  );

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
        {addSheet}
        </>
      ) : view === "staples" ? (
        <>
          <Stack gap="0">
            {categories.map((c) => {
              const group = staples.filter((x) => x.category === c.value);
              return (
                group.length > 0 && (
                  <Stack key={c.value} gap="0" pb="3">
                    <Heading size="sm">{title(c)}</Heading>
                    {group.map(stapleRow)}
                  </Stack>
                )
              );
            })}
            {staples.length === 0 && <Text color="fg.muted">Sumá acá lo que compran siempre.</Text>}
          </Stack>
          {addSheet}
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
      {view !== "staples" && bought.length > 0 && (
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
