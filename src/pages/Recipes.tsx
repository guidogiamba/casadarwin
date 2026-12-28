import { Badge, Box, Button, Checkbox, Heading, HStack, Input, Link, Separator, Stack, Text, Textarea } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { BottomSheet } from "../components/BottomSheet";
import { categories } from "../lib/categories";
import { supabase } from "../lib/supabase";
import type { Category, Recipe, ShoppingItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";

type Ingredient = { name: string; detail: string; category: Category };
type Props = { recipes: Recipe[]; shopping: ShoppingItem[]; run: Run };

export function Recipes({ recipes, shopping, run }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [content, setContent] = useState("");
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [reading, setReading] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [proposal, setProposal] = useState<{ recipeId: string; list: (Ingredient & { checked: boolean })[] } | null>(null);

  const selected = recipes.find((r) => r.id === selectedId);
  const pendingOf = (recipeId: string) => shopping.filter((i) => i.recipe_id === recipeId && !i.bought);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    if (!link.trim() && !content.trim()) return setFormError("Pegá el link o el texto de la receta.");
    const saved = await run(
      supabase!.from("recipes").insert({ name: name.trim(), link: link.trim() || null, content: content.trim() || null }),
    );
    if (!saved) return setFormError("No se pudo guardar. Revisá que el link empiece con http.");
    setFormError(null);
    setAdding(false);
    setName("");
    setLink("");
    setContent("");
  }

  async function read(recipeId: string) {
    setReading(true);
    setNotice(null);
    setProposal(null);
    const { data, error } = await supabase!.functions.invoke("recipe-ingredients", { body: { recipeId } });
    if (error) {
      const detail = await (error as { context?: Response }).context?.json?.().catch(() => null);
      setNotice(detail?.error ?? "No se pudo completar. Probá de nuevo.");
    } else {
      setProposal({ recipeId, list: (data.ingredients as Ingredient[]).map((i) => ({ ...i, checked: true })) });
    }
    setReading(false);
  }

  async function send() {
    if (!proposal) return;
    const rows = proposal.list
      .filter((i) => i.checked)
      .map((i) => ({
        name: i.name.slice(0, 120),
        detail: i.detail.slice(0, 80) || null,
        category: i.category,
        recipe_id: proposal.recipeId,
      }));
    // Reemplaza lo pendiente de esta receta, así leerla dos veces no duplica.
    const clean = supabase!.from("shopping_items").delete().eq("recipe_id", proposal.recipeId).eq("bought", false);
    if (!(await run(clean))) return;
    if (await run(supabase!.from("shopping_items").insert(rows))) setProposal(null);
  }

  if (selected) {
    const sent = pendingOf(selected.id).length;
    const current = proposal?.recipeId === selected.id ? proposal : null;
    const chosen = current?.list.filter((i) => i.checked).length ?? 0;
    return (
      <Stack gap="4" align="stretch">
        <Button variant="ghost" alignSelf="flex-start" onClick={() => { setSelectedId(null); setNotice(null); setProposal(null); }}>
          ‹ Recetas
        </Button>
        <Heading size="lg">{selected.name}</Heading>
        {selected.link && (
          <Link href={selected.link} target="_blank" rel="noreferrer" color="sofa.700">
            Abrir link ↗
          </Link>
        )}
        {selected.content && (
          <Box bg="bg.panel" borderWidth="1px" borderRadius="xl" p="4" maxH="40" overflowY="auto">
            <Text textStyle="sm" whiteSpace="pre-wrap">{selected.content}</Text>
          </Box>
        )}
        <Separator />
        {sent > 0 && <Text>{sent} {sent === 1 ? "cosa pendiente" : "cosas pendientes"} en el súper.</Text>}
        {current ? (
          <Stack gap="3">
            <Heading size="sm">¿Qué hay que comprar?</Heading>
            <Text textStyle="sm" color="fg.muted">Destildá lo que ya tienen.</Text>
            {current.list.map((ingredient, index) => (
              <Checkbox.Root
                key={index}
                checked={ingredient.checked}
                onCheckedChange={(e) =>
                  setProposal({
                    ...current,
                    list: current.list.map((x, i) => (i === index ? { ...x, checked: e.checked === true } : x)),
                  })
                }
              >
                <Checkbox.HiddenInput />
                <Checkbox.Control />
                <Checkbox.Label>
                  {categories.find((c) => c.value === ingredient.category)?.emoji} {ingredient.name}
                  {ingredient.detail && <Text as="span" color="fg.muted"> · {ingredient.detail}</Text>}
                </Checkbox.Label>
              </Checkbox.Root>
            ))}
            <Button onClick={() => void send()} disabled={chosen === 0}>Mandar {chosen} al súper</Button>
          </Stack>
        ) : (
          <Button onClick={() => void read(selected.id)} loading={reading} loadingText="Leyendo la receta…">
            {sent > 0 ? "Volver a leer la receta" : "Armar las compras con Claude"}
          </Button>
        )}
        {notice && <Text color="fg.error">{notice}</Text>}
        <Button
          variant="ghost"
          colorPalette="rug"
          alignSelf="flex-start"
          onClick={async () => {
            if (!window.confirm(`¿Borrar ${selected.name} y sus compras?`)) return;
            if (await run(supabase!.from("recipes").delete().eq("id", selected.id))) setSelectedId(null);
          }}
        >
          Borrar receta
        </Button>
      </Stack>
    );
  }

  return (
    <Stack gap="4">
      <Heading size="lg">Recetas</Heading>
      <Separator />
      <Stack gap="0">
        {recipes.map((recipe) => {
          const sent = pendingOf(recipe.id).length;
          return (
            <HStack as="button" key={recipe.id} justify="space-between" py="3" borderBottomWidth="1px" cursor="pointer" textAlign="start" onClick={() => { setSelectedId(recipe.id); setNotice(null); }}>
              <Text fontWeight="medium">{recipe.name}</Text>
              <HStack flexShrink="0">
                {sent > 0 && <Badge bg="pink.200" color="pink.900">{sent} por comprar</Badge>}
                <Text color="fg.muted">›</Text>
              </HStack>
            </HStack>
          );
        })}
        {recipes.length === 0 && <Text color="fg.muted">Todavía no hay recetas.</Text>}
      </Stack>
      <BottomSheet title="Agregar receta" trigger="+ Agregar receta" open={adding} onOpenChange={setAdding}>
        <form onSubmit={add}>
          <Stack gap="3">
            <Input placeholder="Nombre" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input type="url" placeholder="Link (opcional)" aria-label="Link" value={link} onChange={(e) => setLink(e.target.value)} />
            <Textarea placeholder="O pegá acá la receta" aria-label="Receta" rows={5} maxLength={10000} value={content} onChange={(e) => setContent(e.target.value)} />
            {formError && <Text color="fg.error">{formError}</Text>}
            <Button type="submit">Guardar</Button>
          </Stack>
        </form>
      </BottomSheet>
    </Stack>
  );
}
