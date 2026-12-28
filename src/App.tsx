import type { Session } from "@supabase/supabase-js";
import { Container, Text } from "@chakra-ui/react";
import { useEffect, useState } from "react";
import { House } from "./components/House";
import { Login } from "./components/Login";
import { supabase } from "./lib/supabase";

export function App() {
  const [session, setSession] = useState<Session | null | undefined>(undefined);

  useEffect(() => {
    if (!supabase) return;
    const { data } = supabase.auth.onAuthStateChange((_event, next) => setSession(next));
    return () => data.subscription.unsubscribe();
  }, []);

  if (!supabase) {
    return (
      <Container py="16">
        <Text>Falta configurar Supabase: copiá .env.example a .env.local y completá los valores.</Text>
      </Container>
    );
  }
  if (session === undefined) return null;
  return session ? <House userId={session.user.id} /> : <Login />;
}
