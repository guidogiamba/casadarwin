import { Box, Heading, HStack, Image, Separator, Stack, Text } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { LuCookingPot, LuShoppingBag, LuShoppingCart, LuSprout } from "react-icons/lu";
import { recentActivity, relativeDay } from "../lib/activity";
import { categories } from "../lib/categories";
import type { HouseData } from "../lib/useHouseData";
import { statusLabel, type PlantStatus } from "../lib/watering";

type Props = {
  data: HouseData;
  statuses: PlantStatus[];
  onGo: (tab: string) => void;
};

function Card({ icon, title, onClick, children }: { icon: ReactNode; title: string; onClick: () => void; children: ReactNode }) {
  return (
    <Box as="button" onClick={onClick} textAlign="start" bg="bg.panel" borderWidth="1px" borderRadius="xl" p="4" cursor="pointer">
      <HStack justify="space-between" mb="1">
        <HStack color="sofa.700" fontWeight="semibold">
          {icon}
          <Text>{title}</Text>
        </HStack>
        <Text color="fg.muted">›</Text>
      </HStack>
      {children}
    </Box>
  );
}

export function Today({ data, statuses, onGo }: Props) {
  const next = statuses[0];
  const pending = data.shopping.filter((i) => !i.bought && !i.recipe_id);
  const forRecipes = data.shopping.filter((i) => !i.bought && i.recipe_id).length;
  const byCategory = categories
    .map((c) => ({ ...c, count: pending.filter((i) => i.category === c.value).length }))
    .filter((c) => c.count > 0);
  const wishes = data.wishlist.filter((i) => !i.bought);
  const lastWish = wishes.at(-1);
  const activity = recentActivity(data);
  const now = new Date();

  return (
    <Stack gap="4">
      <Heading size="3xl">Cómo está la casa</Heading>
      <Stack gap="3">
        <Card icon={<LuSprout />} title="Plantas" onClick={() => onGo("plants")}>
          <Text>
            {!next
              ? "Todavía no hay plantas."
              : next.daysLeft <= 0
                ? `${next.plant.name}: ${statusLabel(next.daysLeft).toLowerCase()}`
                : `Todo regado. Sigue ${next.plant.name} en ${next.daysLeft}d.`}
          </Text>
        </Card>
        <Card icon={<LuShoppingCart />} title="Súper" onClick={() => onGo("shopping")}>
          {byCategory.length === 0 ? (
            <Text>No falta nada.</Text>
          ) : (
            <HStack wrap="wrap" gapX="4">
              {byCategory.map((c) => (
                <Text key={c.value}>
                  {c.emoji ?? c.label} {c.count}
                </Text>
              ))}
            </HStack>
          )}
        </Card>
        <Card icon={<LuCookingPot />} title="Recetas" onClick={() => onGo("recipes")}>
          <Text>
            {data.recipes.length === 0
              ? "Sin recetas anotadas."
              : `${data.recipes.length} ${data.recipes.length === 1 ? "receta" : "recetas"}${forRecipes ? ` · ${forRecipes} por comprar` : ""}`}
          </Text>
        </Card>
        <Card icon={<LuShoppingBag />} title="Wishlist" onClick={() => onGo("wishlist")}>
          {!lastWish ? (
            <Text>Sin deseos anotados.</Text>
          ) : (
            <HStack justify="space-between">
              <Text>
                {wishes.length} {wishes.length === 1 ? "deseo" : "deseos"} · último: {lastWish.name}
              </Text>
              {lastWish.image_url && (
                <Image src={lastWish.image_url} alt="" referrerPolicy="no-referrer" boxSize="12" objectFit="contain" borderRadius="md" bg="white" />
              )}
            </HStack>
          )}
        </Card>
      </Stack>
      <Separator />
      <Heading size="sm">Actividad reciente</Heading>
      <Stack gap="2">
        {activity.length === 0 && <Text color="fg.muted">Todavía no hay movimientos.</Text>}
        {activity.map((a) => (
          <HStack key={a.id} justify="space-between" align="baseline">
            <Text textStyle="sm">
              <b>{a.who}</b> {a.text}
            </Text>
            <Text textStyle="xs" color="fg.muted" flexShrink="0">
              {relativeDay(a.at, now)}
            </Text>
          </HStack>
        ))}
      </Stack>
    </Stack>
  );
}
