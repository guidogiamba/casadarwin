import { Badge, Box, Button, Checkbox, Heading, HStack, Input, Link, Separator, Stack, Text, Textarea } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { BottomSheet } from "../components/BottomSheet";
import { parseIngredients } from "../lib/ingredients";
import { supabase } from "../lib/supabase";
import type { Recipe, ShoppingItem } from "../lib/types";
import type { Run } from "../lib/useHouseData";
import { useOnce } from "../lib/useOnce";

type Props = { recipes: Recipe[]; shopping: ShoppingItem[]; run: Run };

export function Recipes({ recipes, shopping, run }: Props) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [link, setLink] = useState("");
  const [content, setContent] = useState("");
  const [saving, once] = useOnce();
  const [adding, setAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [draft, setDraft] = useState<string | null>(null);
  const [proposal, setProposal] = useState<{ recipeId: string; list: { name: string; checked: boolean }[] } | null>(null);

  const selected = recipes.find((r) => r.id === selectedId);
  const pendingOf = (recipeId: string) => shopping.filter((i) => i.recipe_id === recipeId && !i.bought);

  async function add(event: FormEvent) {
    event.preventDefault();
    if (!name.trim()) return;
    if (!link.trim() && !content.trim()) return setFormError("Sumá el link o los ingredientes.");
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

  function open(recipeId: string | null) {
    setSelectedId(recipeId);
    setDraft(null);
    setProposal(null);
  }

  async function saveIngredients(recipeId: string) {
    const saved = await run(supabase!.from("recipes").update({ content: draft?.trim() || null }).eq("id", recipeId));
    if (!saved) return;
    setDraft(null);
    setProposal(null);
  }

  async function send() {
    if (!proposal) return;
    const rows = proposal.list
      .filter((i) => i.checked)
      .map((i) => ({ name: i.name, category: "none", recipe_id: proposal.recipeId }));
    // Reemplaza lo pendiente de esta receta, así mandarla dos veces no duplica.
    const clean = supabase!.from("shopping_items").delete().eq("recipe_id", proposal.recipeId).eq("bought", false);
    if (!(await run(clean))) return;
    if (await run(supabase!.from("shopping_items").insert(rows))) setProposal(null);
  }

  if (selected) {
    const sent = pendingOf(selected.id).length;
    const current = proposal?.recipeId === selected.id ? proposal : null;
    const chosen = current?.list.filter((i) => i.checked).length ?? 0;
    const ingredients = parseIngredients(selected.content ?? "");
    const editing = draft !== null || ingredients.length === 0;
    return (
      <Stack gap="4" align="stretch">
        <Button variant="ghost" alignSelf="flex-start" onClick={() => open(null)}>
          ‹ Recetas
        </Button>
        <Heading size="lg">{selected.name}</Heading>
        {selected.link && (
          <Link href={selected.link} target="_blank" rel="noreferrer" color="sofa.700">
            Abrir link ↗
          </Link>
        )}
        <Separator />
        {sent > 0 && <Text>{sent} {sent === 1 ? "cosa pendiente" : "cosas pendientes"} en el súper.</Text>}
        {editing ? (
          <Stack gap="3">
            <Heading size="sm">Ingredientes, uno por línea</Heading>
            <Textarea
              aria-label="Ingredientes"
              rows={8}
              maxLength={10000}
              bg="bg.panel"
              placeholder={"200 g de arroz\n1 cebolla"}
              value={draft ?? selected.content ?? ""}
              onChange={(e) => setDraft(e.target.value)}
            />
            <Button onClick={() => void saveIngredients(selected.id)} disabled={!draft?.trim()}>
              Guardar ingredientes
            </Button>
          </Stack>
        ) : current ? (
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
                <Checkbox.Label>{ingredient.name}</Checkbox.Label>
              </Checkbox.Root>
            ))}
            <Button onClick={() => void once(send)} disabled={chosen === 0} loading={saving}>Mandar {chosen} al súper</Button>
          </Stack>
        ) : (
          <Stack gap="3">
            <Box bg="bg.panel" borderWidth="1px" borderRadius="xl" p="4">
              {ingredients.map((line, index) => (
                <Text key={index} textStyle="sm">{line}</Text>
              ))}
            </Box>
            <Button
              onClick={() =>
                setProposal({ recipeId: selected.id, list: ingredients.map((name) => ({ name, checked: true })) })
              }
            >
              Armar las compras
            </Button>
            <Button variant="outline" onClick={() => setDraft(selected.content ?? "")}>
              Editar ingredientes
            </Button>
          </Stack>
        )}
        <Button
          variant="ghost"
          colorPalette="rug"
          alignSelf="flex-start"
          onClick={async () => {
            if (!window.confirm(`¿Borrar ${selected.name} y sus compras?`)) return;
            if (await run(supabase!.from("recipes").delete().eq("id", selected.id))) open(null);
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
            <HStack as="button" key={recipe.id} justify="space-between" py="3" borderBottomWidth="1px" cursor="pointer" textAlign="start" onClick={() => open(recipe.id)}>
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
      <BottomSheet title="Agregar receta" trigger="Agregar receta" open={adding} onOpenChange={setAdding}>
        <form onSubmit={(e) => { e.preventDefault(); void once(() => add(e)); }}>
          <Stack gap="3">
            <Input placeholder="Nombre" aria-label="Nombre" required value={name} onChange={(e) => setName(e.target.value)} />
            <Input type="url" placeholder="Link (opcional)" aria-label="Link" value={link} onChange={(e) => setLink(e.target.value)} />
            <Textarea placeholder="Ingredientes, uno por línea" aria-label="Ingredientes" rows={5} maxLength={10000} value={content} onChange={(e) => setContent(e.target.value)} />
            {formError && <Text color="fg.error">{formError}</Text>}
            <Button type="submit" loading={saving}>Guardar</Button>
          </Stack>
        </form>
      </BottomSheet>
    </Stack>
  );
}
