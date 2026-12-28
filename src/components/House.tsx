import { Box, Button, Center, Container, HStack, Spinner, Tabs, Text } from "@chakra-ui/react";
import { useState } from "react";
import { LuCookingPot, LuHouse, LuShoppingBag, LuShoppingCart, LuSprout } from "react-icons/lu";
import { Recipes } from "../pages/Recipes";
import { Plants } from "../pages/Plants";
import { Shopping } from "../pages/Shopping";
import { Today } from "../pages/Today";
import { Wishlist } from "../pages/Wishlist";
import { supabase } from "../lib/supabase";
import { forgetCache, useHouseData } from "../lib/useHouseData";
import { plantStatuses, toDateString } from "../lib/watering";
import { Brand } from "./Brand";
import { Notifications } from "./Notifications";

const tabs = [
  ["today", "Casa", LuHouse],
  ["shopping", "Súper", LuShoppingCart],
  ["plants", "Plantas", LuSprout],
  ["recipes", "Recetas", LuCookingPot],
  ["wishlist", "Wishlist", LuShoppingBag],
] as const;

export function House({ userId }: { userId: string }) {
  const { data, loading, error, write, invoke } = useHouseData(userId);
  const [tab, setTab] = useState<string>("today");

  if (loading) {
    return (
      <Center h="100dvh">
        <Spinner />
      </Center>
    );
  }

  const today = toDateString(new Date());
  const statuses = plantStatuses(data.plants, data.waterings, today);
  const due = statuses.filter((s) => s.daysLeft <= 0);
  const water = (plantId: string) =>
    void write({ table: "waterings", op: "insert", rows: [{ id: crypto.randomUUID(), plant_id: plantId, watered_on: today }] });
  const isMember = data.members.some((m) => m.user_id === userId);

  return (
    <Tabs.Root value={tab} onValueChange={(e) => setTab(e.value)} lazyMount unmountOnExit fitted variant="plain">
      <Container maxW="md" pt="3" pb="24">
        <HStack justify="space-between" mb="4">
          <Brand />
          <HStack>
            <Notifications
              due={due}
              pendingShopping={data.shopping.filter((i) => !i.bought && !i.recipe_id).length}
              onWater={water}
              onGoShopping={() => setTab("shopping")}
            />
            <Button size="xs" variant="ghost" onClick={() => {
              forgetCache();
              void supabase!.auth.signOut();
            }}>
              Salir
            </Button>
          </HStack>
        </HStack>
        {error && (
          <Text color="fg.error" mb="3">
            Error: {error}
          </Text>
        )}
        {!isMember && !error && <Text mb="3">Tu usuario todavía no está habilitado en la casa.</Text>}
        <Tabs.Content value="today">
          <Today data={data} statuses={statuses} onGo={setTab} />
        </Tabs.Content>
        <Tabs.Content value="shopping">
          <Shopping items={data.shopping} staples={data.staples} recipes={data.recipes} members={data.members} write={write} />
        </Tabs.Content>
        <Tabs.Content value="recipes">
          <Recipes recipes={data.recipes} shopping={data.shopping} write={write} />
        </Tabs.Content>
        <Tabs.Content value="wishlist">
          <Wishlist items={data.wishlist} write={write} invoke={invoke} />
        </Tabs.Content>
        <Tabs.Content value="plants">
          <Plants
            statuses={statuses}
            waterings={data.waterings}
            members={data.members}
            today={today}
            write={write}
            invoke={invoke}
            onWater={water}
          />
        </Tabs.Content>
      </Container>
      <Box position="fixed" zIndex="docked" bottom="0" insetX="0" bg="bg.panel" borderTopWidth="1px" pb="env(safe-area-inset-bottom)">
        <Tabs.List maxW="md" mx="auto" px="1.5" py="1.5" gap="0.5">
          {tabs.map(([value, label, Icon]) => (
            <Tabs.Trigger
              key={value}
              value={value}
              h="14"
              minW="0"
              px="0"
              flexDirection="column"
              justifyContent="center"
              gap="1"
              borderRadius="xl"
              fontSize="xs"
              fontWeight="light"
              color="fg.muted"
              _selected={{ bg: "sofa.700", color: "white", fontWeight: "normal", "& svg": { strokeWidth: 2.5 } }}
            >
              <Icon size={22} strokeWidth={1.25} />
              {label}
            </Tabs.Trigger>
          ))}
        </Tabs.List>
      </Box>
    </Tabs.Root>
  );
}
