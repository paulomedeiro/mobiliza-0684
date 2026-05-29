import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

async function enrichGrupo(g: typeof schema.grupos.$inferSelect) {
  const responsaveis = await db
    .select({ apoiador: schema.apoiadores })
    .from(schema.grupoResponsaveis)
    .innerJoin(schema.apoiadores, eq(schema.grupoResponsaveis.apoiadorId, schema.apoiadores.id))
    .where(eq(schema.grupoResponsaveis.grupoId, g.id));

  let logradouro = null;
  if (g.logradouroId) {
    const rows = await db.select().from(schema.logradouros).where(eq(schema.logradouros.id, g.logradouroId));
    logradouro = rows[0] ?? null;
  }

  return {
    ...g,
    responsaveis: responsaveis.map(r => r.apoiador),
    logradouro,
  };
}

export const grupos = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.grupos).orderBy(schema.grupos.nomeGrupo);
    const enriched = await Promise.all(rows.map(enrichGrupo));
    return c.json({ grupos: enriched }, 200);
  })
  .get("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.grupos).where(eq(schema.grupos.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ grupo: await enrichGrupo(rows[0]) }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const slug = nanoid(10);
    const [row] = await db.insert(schema.grupos).values({
      nomeGrupo: body.nomeGrupo,
      linkWhatsapp: body.linkWhatsapp ?? null,
      logradouroId: body.logradouroId ?? null,
      complemento: body.complemento ?? null,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
      slug,
    }).returning();
    if (body.responsavelIds?.length) {
      await db.insert(schema.grupoResponsaveis).values(
        body.responsavelIds.map((aid: number) => ({ grupoId: row.id, apoiadorId: aid }))
      );
    }
    return c.json({ grupo: await enrichGrupo(row) }, 201);
  })
  .put("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.grupos).set({
      nomeGrupo: body.nomeGrupo,
      linkWhatsapp: body.linkWhatsapp ?? null,
      logradouroId: body.logradouroId ?? null,
      complemento: body.complemento ?? null,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
      updatedAt: new Date(),
    }).where(eq(schema.grupos.id, id)).returning();
    if (!row) return c.json({ error: "Não encontrado" }, 404);
    await db.delete(schema.grupoResponsaveis).where(eq(schema.grupoResponsaveis.grupoId, id));
    if (body.responsavelIds?.length) {
      await db.insert(schema.grupoResponsaveis).values(
        body.responsavelIds.map((aid: number) => ({ grupoId: id, apoiadorId: aid }))
      );
    }
    return c.json({ grupo: await enrichGrupo(row) }, 200);
  })
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.grupos).where(eq(schema.grupos.id, id));
    return c.json({ success: true }, 200);
  });

// Public route by slug
export const gruposPublic = new Hono()
  .get("/:slug", async (c) => {
    const slug = c.req.param("slug");
    const rows = await db.select().from(schema.grupos).where(eq(schema.grupos.slug, slug));
    if (!rows.length) return c.json({ error: "Grupo não encontrado" }, 404);
    return c.json({ grupo: await enrichGrupo(rows[0]) }, 200);
  });
