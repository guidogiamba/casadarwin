import { Button, Container, Field, Heading, Input, Stack, Text } from "@chakra-ui/react";
import { type FormEvent, useState } from "react";
import { supabase } from "../lib/supabase";

export function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setError("");
    const { error } = await supabase!.auth.signInWithPassword({ email, password });
    if (error) setError("No se pudo entrar. Revisá el email y la contraseña.");
    setBusy(false);
  }

  return (
    <Container maxW="sm" py="16">
      <form onSubmit={submit}>
        <Stack gap="4">
          <Heading>casadarwin</Heading>
          <Field.Root required>
            <Field.Label>Email</Field.Label>
            <Input type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field.Root>
          <Field.Root required>
            <Field.Label>Contraseña</Field.Label>
            <Input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </Field.Root>
          {error && <Text color="fg.error">{error}</Text>}
          <Button type="submit" loading={busy}>
            Entrar
          </Button>
        </Stack>
      </form>
    </Container>
  );
}
