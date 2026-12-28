import { createClient } from "npm:@supabase/supabase-js@2";
import { findImage, isPrivateIp, isPublicUrl } from "./parse.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};
const reply = (body: unknown, status = 200) => Response.json(body, { status, headers: cors });

async function assertPublic(url: URL) {
  if (!isPublicUrl(url)) throw new Error("URL no permitida");
  const ips = await Deno.resolveDns(url.hostname, "A").catch(() => [] as string[]);
  if (ips.some(isPrivateIp)) throw new Error("URL no permitida");
}

/** Sigue redirecciones a mano (validando cada salto) y lee como máximo 1 MB. */
async function fetchHtml(link: string): Promise<{ html: string; url: string }> {
  let url = new URL(link);
  const signal = AbortSignal.timeout(8000);
  for (let hop = 0; hop < 5; hop++) {
    await assertPublic(url);
    const res = await fetch(url, {
      redirect: "manual",
      signal,
      headers: { "User-Agent": "Mozilla/5.0 (compatible; LinkPreview/1.0)", Accept: "text/html" },
    });
    const location = res.headers.get("location");
    if (res.status >= 300 && res.status < 400 && location) {
      await res.body?.cancel();
      url = new URL(location, url);
      continue;
    }
    if (!res.ok || !res.body) throw new Error(`El sitio respondió ${res.status}`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let html = "";
    let size = 0;
    while (size < 1_000_000) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.length;
      html += decoder.decode(value, { stream: true });
    }
    await reader.cancel();
    return { html, url: url.href };
  }
  throw new Error("Demasiadas redirecciones");
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: cors });

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
  });
  const { itemId } = await req.json().catch(() => ({}));
  const { data: item } = await supabase.from("wishlist_items").select("id, link").eq("id", itemId).maybeSingle();
  if (!item?.link) return reply({ error: "Ese item no tiene link." }, 404);

  try {
    const page = await fetchHtml(item.link);
    const image = findImage(page.html, page.url);
    if (!image) return reply({ error: "Ese sitio no comparte la foto del artículo." }, 422);
    const { error } = await supabase.from("wishlist_items").update({ image_url: image }).eq("id", item.id);
    if (error) return reply({ error: error.message }, 500);
    return reply({ ok: true });
  } catch (error) {
    console.error(error);
    return reply({ error: "No se pudo leer la página del link." }, 502);
  }
});
