import { Box, Button, SimpleGrid, Stack, Text } from "@chakra-ui/react";
import { useState } from "react";
import { formatDate, weekdayLabel, type DaySchedule } from "../lib/watering";

export function WeekCalendar({ days }: { days: DaySchedule[] }) {
  const [index, setIndex] = useState(0);
  const selected = days[index];

  return (
    <Stack gap="2">
      <SimpleGrid columns={7} gap="1">
        {days.map((day, i) => (
          <Button
            key={day.date}
            variant={i === index ? "solid" : "outline"}
            aria-pressed={i === index}
            aria-label={`${weekdayLabel(day.date)} ${formatDate(day.date)}: ${day.plants.length} para regar`}
            h="auto"
            px="0"
            py="2"
            flexDirection="column"
            gap="0"
            onClick={() => setIndex(i)}
          >
            <Text textStyle="xs">{i === 0 ? "Hoy" : weekdayLabel(day.date)}</Text>
            <Text>{Number(day.date.slice(8))}</Text>
            <Box textStyle="xs" h="4">
              {day.plants.length > 0 ? `💧${day.plants.length}` : ""}
            </Box>
          </Button>
        ))}
      </SimpleGrid>
      <Text textStyle="sm" color="fg.muted">
        {selected.plants.length > 0
          ? `Regar: ${selected.plants.map((p) => p.name).join(", ")}`
          : "Ese día no hay que regar."}
      </Text>
    </Stack>
  );
}
