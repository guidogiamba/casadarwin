import { Heading, HStack, Image, Text } from "@chakra-ui/react";

/** Isologo: ícono más nombre. */
export function Brand({ size = "md" }: { size?: "md" | "xl" }) {
  return (
    <HStack gap="2">
      <Image src="/logo-mark.svg" alt="" h={size === "xl" ? "16" : "9"} />
      <Heading size={size === "xl" ? "3xl" : "lg"}>
        darwin
        <Text as="span" color="sofa.600">
          casa
        </Text>
      </Heading>
    </HStack>
  );
}
