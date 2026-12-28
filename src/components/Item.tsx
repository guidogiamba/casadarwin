import { Box, Checkbox, HStack, IconButton } from "@chakra-ui/react";
import type { ReactNode } from "react";
import { LuTrash2 } from "react-icons/lu";

type Props = {
  checked: boolean;
  label: string;
  detail?: ReactNode;
  onToggle: (checked: boolean) => void;
  onDelete: () => void;
  extra?: ReactNode;
};

export function Item({ checked, label, detail, onToggle, onDelete, extra }: Props) {
  return (
    <HStack justify="space-between" py="2" borderBottomWidth="1px">
      <Box minW="0" flex="1">
        <Checkbox.Root checked={checked} onCheckedChange={(e) => onToggle(e.checked === true)}>
          <Checkbox.HiddenInput />
          <Checkbox.Control />
          <Checkbox.Label textDecoration={checked ? "line-through" : undefined}>{label}</Checkbox.Label>
        </Checkbox.Root>
        {detail}
      </Box>
      {extra}
      <IconButton aria-label={`Borrar ${label}`} size="sm" variant="ghost" onClick={onDelete}>
        <LuTrash2 />
      </IconButton>
    </HStack>
  );
}
