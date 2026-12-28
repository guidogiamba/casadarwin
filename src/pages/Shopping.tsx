import { Box, Button, Checkbox, Circle, HStack, Heading, IconButton, Input, Menu, Portal, Separator, Stack, Switch, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { flushSync } from "react-dom";
import { LuEllipsisVertical, LuX } from "react-icons/lu";
import { floatUp, pop, strikeAndFold } from "../lib/animations";
import { BottomSheet } from "../components/BottomSheet";
import { ResponsibleBadge } from "../components/ResponsibleBadge";
import { SectionTitle } from "../components/SectionTitle";
import { Select } from "../components/Select";
import { Strike } from "../components/Strike";
import { categories } from "../lib/categories";
import { itemLabel, units } from "../lib/quantity";
import { matches } from "../lib/staples";
import type { Category, Member, Recipe, ShoppingItem, Staple } from "../lib/types";
import type { Write } from "../lib/useHouseData";

const title = (c: (typeof categories)[number]) => (c.emoji ? `${c.emoji} ${c.label}` : c.label);
const options = categories.map((c) => ({ value: c.value, label: title(c) }));
const SHOW_BOUGHT = "showBought";

type Props = { items: ShoppingItem[]; staples: Staple[]; recipes: Recipe[]; members: Member[]; write: Write };

export function Shopping({ items, staples, recipes, members, write }: Props) {
  const [view, setView] = useState<"general" | "staples" | "recipes">("general");
  const [name, setName] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [unit, setUnit] = useState("unit");
  const [category, setCategory] = useState<string>("none");
  const [editing, setEditing] = useState<string | null>(null);
  const [showBought, setShowBought] = useState(() => localStorage.getItem(SHOW_BOUGHT) === "yes");
  const [adding, setAdding] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const update = (id: string, values: Record<string, unknown>) => write({ table: "shopping_items", op: "update", match: { id }, values });
  const addItem = (values: Record<string, unknown>) =>
    write({ table: "shopping_items", op: "insert", rows: [{ id: crypto.randomUUID(), ...values }] });
  const removeStaple = (id: string) => write({ table: "staples", op: "delete", match: { id } });
  // Fijos recién mandados (muestran ✓ un instante) y cuántos "+1" salieron.
  const [justAdded, setJustAdded] = useState<string[]>([]);
  const [plusOnes, setPlusOnes] = useState(0);

  const stapleFor = (item: ShoppingItem) => staples.find((s) => matches(item, s, staples));
  const isListed = (staple: Staple) => items.some((i) => !i.recipe_id && !i.bought && matches(i, staple, staples));

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    const values = { id: crypto.randomUUID(), name: name.trim(), quantity: Number(quantity) || 1, unit, category };
    const table = view === "staples" ? "staples" : "shopping_items";
    // La pantalla se actualiza ya; si el guardado falla, se vuelve a abrir con lo escrito.
    setSaveFailed(false);
    setAdding(false);
    setName("");
    setQuantity("1");
    setUnit("unit");
    if (await write({ table, op: "insert", rows: [values] })) return;
    setSaveFailed(true);
    setAdding(true);
    setName(values.name);
    setQuantity(String(values.quantity));
    setUnit(values.unit);
  }

  function toggleBought() {
    localStorage.setItem(SHOW_BOUGHT, showBought ? "no" : "yes");
    setShowBought(!showBought);
  }

  const [striking, setStriking] = useState<string[]>([]);

  async function tick(item: ShoppingItem, bought: boolean) {
    if (striking.includes(item.id)) return;
    if (!bought) return void update(item.id, { bought });
    setStriking((ids) => [...ids, item.id]);
    // Se guarda ya; la animación corre en paralelo.
    void update(item.id, { bought });
    // Si los tachados se ven, la fila se queda; si no, se pliega.
    const fold = await strikeAndFold(document.getElementById(`item-${item.id}`), !showBought);
    flushSync(() => setStriking((ids) => ids.filter((id) => id !== item.id)));
    fold.cancel();
  }

  const row = (item: ShoppingItem) => (
    <Box key={item.id} id={`item-${item.id}`} py="2" borderBottomWidth="1px">
      <HStack justify="space-between">
        <Checkbox.Root
          flex="1"
          checked={item.bought || striking.includes(item.id)}
          onCheckedChange={(e) => void tick(item, e.checked === true)}
        >
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label>
            <Box as="span" position="relative" color={item.bought || striking.includes(item.id) ? "fg.muted" : undefined}>
              {itemLabel(item.name, item.quantity, item.unit)}
              {item.detail && <Text as="span" color="fg.muted"> · {item.detail}</Text>}
              {(item.bought || striking.includes(item.id)) && (
                <Strike id={item.id} animate={striking.includes(item.id)} />
              )}
            </Box>
          </Checkbox.Label>
        </Checkbox.Root>
        {!item.recipe_id && item.added_by && <ResponsibleBadge members={members} id={item.added_by} />}
        <Menu.Root
          onSelect={({ value }) => {
            if (value === "category") setEditing(item.id);
            if (value === "staple") {
              const staple = stapleFor(item);
              if (staple) void removeStaple(staple.id);
              else {
                const { name, category, quantity, unit } = item;
                void write({ table: "staples", op: "insert", rows: [{ id: crypto.randomUUID(), name, category, quantity, unit: unit ?? "unit" }] });
              }
            }
            if (value === "delete") void write({ table: "shopping_items", op: "delete", match: { id: item.id } });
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
                  <Menu.Item value="staple">{stapleFor(item) ? "Quitar de Fijos" : "Agregar a Fijos"}</Menu.Item>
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
              void update(item.id, { category: next });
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
  const pending = general.filter((i) => !i.bought);
  const bought = (view === "general" ? general : forRecipes).filter((i) => i.bought);
  // Con los tachados a la vista, van al final de su grupo.
  // Mientras se está tachando, la fila se queda en su lugar.
  const done = (i: ShoppingItem) => i.bought && !striking.includes(i.id);
  const visible = (group: ShoppingItem[]) => [...group.filter((i) => !done(i)), ...(showBought ? group.filter(done) : [])];
  const views = [
    ["general", "Lista", pending.length],
    ["staples", "Fijos", staples.length],
    ["recipes", "Recetas", forRecipes.filter((i) => !i.bought).length],
  ] as const;

  const addLabel = view === "staples" ? "Agregar fijo" : "Agregar producto";
  const addSheet = (
    <BottomSheet title={addLabel} trigger={addLabel} open={adding} onOpenChange={setAdding}>
      <form onSubmit={(e) => void add(e)}>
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
          <Button type="submit">Agregar</Button>
        </Stack>
      </form>
    </BottomSheet>
  );

  function addStaple(staple: Staple) {
    void addItem({ name: staple.name, category: staple.category, quantity: staple.quantity, unit: staple.unit });
    setPlusOnes((n) => n + 1);
    setJustAdded((ids) => [...ids, staple.id]);
    setTimeout(() => setJustAdded((ids) => ids.filter((id) => id !== staple.id)), 600);
  }

  const stapleRow = (staple: Staple) => (
    <HStack key={staple.id} justify="space-between" py="2" borderBottomWidth="1px">
      <Text flex="1">{itemLabel(staple.name, staple.quantity, staple.unit)}</Text>
      {justAdded.includes(staple.id) ? (
        <Button key="added" ref={pop} size="sm" aria-label={`${staple.name} agregado`}>
          ✓
        </Button>
      ) : isListed(staple) ? (
        <Text textStyle="sm" color="fg.muted">
          En la lista ✓
        </Text>
      ) : (
        <Button key="add" size="sm" variant="outline" onClick={() => addStaple(staple)}>
          Agregar
        </Button>
      )}
      <IconButton
        aria-label={`Quitar ${staple.name} de Fijos`}
        size="sm"
        variant="ghost"
        onClick={() => window.confirm(`¿Quitar ${staple.name} de Fijos?`) && void removeStaple(staple.id)}
      >
        <LuX />
      </IconButton>
    </HStack>
  );

  return (
    <Stack gap="4">
      <HStack justify="space-between" minH="8">
        <Heading size="3xl">Súper</Heading>
        {view !== "staples" && (
          <Switch.Root checked={showBought} onCheckedChange={toggleBought}>
            <Switch.HiddenInput />
            <Switch.Label fontWeight="normal">Ver tachados ({bought.length})</Switch.Label>
            <Switch.Control>
              <Switch.Thumb />
            </Switch.Control>
          </Switch.Root>
        )}
      </HStack>
      <HStack>
        {views.map(([value, label, count]) => (
          <Button key={value} flex="1" position="relative" size="sm" px="1" gap="1.5" variant={view === value ? "solid" : "outline"} aria-pressed={view === value} onClick={() => setView(value)}>
            {label}
            <Circle
              as="span"
              size="5"
              bg={view === value ? "bg" : "sofa.100"}
              color="sofa.800"
              fontSize="2xs"
              fontVariantNumeric="tabular-nums"
            >
              {count}
            </Circle>
            {value === "general" && plusOnes > 0 && (
              <Box as="span" key={plusOnes} ref={floatUp} aria-hidden position="absolute" top="0" right="2" opacity="0" color="sofa.700" fontWeight="bold" pointerEvents="none">
                +1
              </Box>
            )}
          </Button>
        ))}
      </HStack>
      <Separator />
      {view === "general" ? (
        <>
        <Stack gap="0">
          {categories.map((c) => {
            const group = visible(general.filter((i) => i.category === c.value));
            return (
              group.length > 0 && (
                <Stack key={c.value} gap="0" pb="3">
                  <SectionTitle tint={c.tint}>{title(c)}</SectionTitle>
                  {group.map(row)}
                </Stack>
              )
            );
          })}
          {visible(general).length === 0 && <Text color="fg.muted">La lista está vacía.</Text>}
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
                    <SectionTitle tint={c.tint}>{title(c)}</SectionTitle>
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
            const group = visible(forRecipes.filter((i) => i.recipe_id === recipe.id));
            return (
              group.length > 0 && (
                <Stack key={recipe.id} gap="0" pb="3">
                  <SectionTitle tint="#E6E9DA">{`🍳 ${recipe.name}`}</SectionTitle>
                  {group.map(row)}
                </Stack>
              )
            );
          })}
          {visible(forRecipes).length === 0 && <Text color="fg.muted">Nada para recetas. Sumalo desde Recetas.</Text>}
        </Stack>
      )}
    </Stack>
  );
}
