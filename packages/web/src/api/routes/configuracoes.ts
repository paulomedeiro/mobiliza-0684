import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

async function getOrCreate() {
  const rows = await db.select().from(schema.configuracoes).limit(1);
  if (rows.length) return rows[0];
  const [row] = await db.insert(schema.configuracoes).values({ titulo: "Mobiliza 2026" }).returning();
  return row;
}

/** Remove chaves sensíveis da resposta, expõe apenas flags booleanas */
function maskCfg(cfg: any) {
  const { aiAnthropicKey, aiOpenaiKey, aiGeminiKey, aiOpenrouterKey, aiHiggsFieldKey, ...rest } = cfg;
  return {
    ...rest,
    hasAnthropicKey: !!aiAnthropicKey,
    hasOpenaiKey: !!aiOpenaiKey,
    hasGeminiKey: !!aiGeminiKey,
    hasOpenrouterKey: !!aiOpenrouterKey,
    hasHiggsFieldKey: !!aiHiggsFieldKey,
  };
}

export const configuracoes = new Hono()
  .get("/", async (c) => {
    const cfg = await getOrCreate();
    return c.json({ configuracoes: maskCfg(cfg) }, 200);
  })
  .put("/", async (c) => {
    const body = await c.req.json();
    const cfg = await getOrCreate();

    // Para chaves de IA: "" limpa, undefined mantém o valor atual, qualquer outro valor salva
    function resolveKey(bodyVal: any, current: string | null | undefined) {
      if (bodyVal === "") return null;          // limpar
      if (bodyVal === undefined) return current; // sem mudança
      return bodyVal;                            // novo valor
    }

    const [updated] = await db.update(schema.configuracoes)
      .set({
        titulo: body.titulo ?? cfg.titulo,
        faviconUrl: body.faviconUrl ?? cfg.faviconUrl,
        logoUrl: body.logoUrl ?? cfg.logoUrl,
        logoDarkUrl: body.logoDarkUrl ?? cfg.logoDarkUrl,
        aiAnthropicKey: resolveKey(body.aiAnthropicKey, cfg.aiAnthropicKey),
        aiOpenaiKey: resolveKey(body.aiOpenaiKey, cfg.aiOpenaiKey),
        aiGeminiKey: resolveKey(body.aiGeminiKey, cfg.aiGeminiKey),
        aiOpenrouterKey: resolveKey(body.aiOpenrouterKey, cfg.aiOpenrouterKey),
        aiHiggsFieldKey: resolveKey(body.aiHiggsFieldKey, cfg.aiHiggsFieldKey),
        aiModeloRelatorio: body.aiModeloRelatorio ?? cfg.aiModeloRelatorio,
        updatedAt: new Date(),
      })
      .where(eq(schema.configuracoes.id, cfg.id))
      .returning();
    return c.json({ configuracoes: maskCfg(updated) }, 200);
  });
