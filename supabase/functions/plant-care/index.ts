import Anthropic from "npm:@anthropic-ai/sdk@1.25.0";
import { createClient } from "npm:@supabase/supabase-js@2";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  // Cliente con el JWT de quien llama: RLS solo deja leer a los miembros de la casa.
  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { plantId } = await req.json().catch(() => ({}));
  const { data: plant } = await supabase.from("plants").select("id, name").eq("id", plantId).maybeSingle();
  if (!plant) return reply({ error: "No encontré esa planta." }, 404);

  if (!Deno.env.get("ANTHROPIC_API_KEY")) {
    return reply({ error: "Falta cargar ANTHROPIC_API_KEY en los secrets de Supabase." }, 503);
  }

  try {
    const anthropic = new Anthropic();
    const messages: Anthropic.Beta.BetaMessageParam[] = [
      {
        role: "user",
        content:
          `Buscá en la web cómo cuidar esta planta de interior o balcón: ${JSON.stringify(plant.name)}. ` +
          "La casa está en Argentina. Respondé en español rioplatense, en texto plano sin markdown, " +
          "con cuatro líneas cortas que empiecen así: Riego:, Luz:, Temperatura:, Ojo con:. " +
          "Sin introducción ni cierre. Si el nombre no es una planta, decilo en una línea.",
      },
    ];

    let response: Anthropic.Beta.BetaMessage;
    let turns = 0;
    do {
      response = await anthropic.beta.messages.create({
        model: "claude-opus-5-6",
        max_tokens: 4000,
        output_config: { effort: "low" },
        tools: [{ type: "web_search_20260318", name: "web_search", max_uses: 3 }],
        betas: ["server-side-fallback-2026-07-01"],
        fallbacks: "default",
        messages,
      });
      messages.push({ role: "assistant", content: response.content });
    } while (response.stop_reason === "pause_turn" && ++turns < 3);

    if (response.stop_reason !== "end_turn") {
      return reply({ error: "No se pudieron generar los consejos." }, 502);
    }

    // La respuesta final es el texto posterior al último bloque que no es texto.
    const last = response.content.findLastIndex((b) => b.type !== "text");
    const tips = response.content
      .slice(last + 1)
      .map((b) => (b.type === "text" ? b.text : ""))
      .join("")
      .trim()
      .slice(0, 4000);
    if (!tips) return reply({ error: "No se pudieron generar los consejos." }, 502);

    const { error } = await supabase.from("plants").update({ care_tips: tips }).eq("id", plant.id);
    if (error) return reply({ error: error.message }, 500);
    return reply({ ok: true });
  } catch (error) {
    console.error(error);
    return reply({ error: "Falló la búsqueda de consejos. Probá de nuevo en un rato." }, 502);
  }
});
