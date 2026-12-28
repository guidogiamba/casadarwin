import { describe, expect, it } from "vitest";
import { findImage, isPublicUrl } from "../../supabase/functions/link-preview/parse";

describe("findImage", () => {
  const base = "https://tienda.example/p/1";
  it("lee og:image sin importar el orden de los atributos", () => {
    expect(findImage('<meta content="/a.jpg?x=1&amp;y=2" property="og:image">', base)).toBe(
      "https://tienda.example/a.jpg?x=1&y=2",
    );
  });
  it("pasa a https y usa twitter:image como alternativa", () => {
    expect(findImage("<meta name='twitter:image' content='http://cdn.example/b.png'>", base)).toBe(
      "https://cdn.example/b.png",
    );
  });
  it("devuelve null si no hay imagen o no es web", () => {
    expect(findImage("<title>x</title>", base)).toBeNull();
    expect(findImage('<meta property="og:image" content="data:image/png;base64,AA">', base)).toBeNull();
  });
  it("rechaza destinos internos", () => {
    for (const url of ["http://localhost/", "http://169.254.169.254/", "http://[::1]/", "ftp://a.com/", "http://x.internal/"]) {
      expect(isPublicUrl(new URL(url))).toBe(false);
    }
    expect(isPublicUrl(new URL("https://www.example.com/p"))).toBe(true);
  });
});
