import { serializeJsonLd } from "@/lib/seo";

/** Server-rendered JSON-LD block; escapes `<` so the payload cannot close the script. */
export function JsonLd({ graph }: { graph: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(graph) }}
    />
  );
}
