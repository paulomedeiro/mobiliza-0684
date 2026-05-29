import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

async function enrichApoiador(a: typeof schema.apoiadores.$inferSelect) {
  const emails = await db.select().from(schema.apoiadorEmails).where(eq(schema.apoiadorEmails.apoiadorId, a.id));
  const whatsapps = await db.select().from(schema.apoiadorWhatsapps).where(eq(schema.apoiadorWhatsapps.apoiadorId, a.id));
  const tagRows = await db
    .select({ tag: schema.tags })
    .from(schema.apoiadorTags)
    .innerJoin(schema.tags, eq(schema.apoiadorTags.tagId, schema.tags.id))
    .where(eq(schema.apoiadorTags.apoiadorId, a.id));

  let lider = null;
  if (a.liderancaId) {
    const rows = await db.select({ id: schema.apoiadores.id, nome: schema.apoiadores.nome })
      .from(schema.apoiadores)
      .where(eq(schema.apoiadores.id, a.liderancaId));
    lider = rows[0] ?? null;
  }

  return {
    ...a,
    emails: emails.map(e => e.email),
    whatsapps: whatsapps.map(w => w.whatsapp),
    tags: tagRows.map(r => r.tag),
    lider,
  };
}

export const apoiadores = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.apoiadores).orderBy(schema.apoiadores.nome);
    const enriched = await Promise.all(rows.map(enrichApoiador));
    return c.json({ apoiadores: enriched }, 200);
  })
  .get("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.apoiadores).where(eq(schema.apoiadores.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ apoiador: await enrichApoiador(rows[0]) }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const slug = nanoid(10);
    const [row] = await db.insert(schema.apoiadores).values({
      cpf: body.cpf,
      nome: body.nome,
      slug,
      liderancaId: body.liderancaId ?? null,
    }).returning();
    if (body.emails?.length) {
      await db.insert(schema.apoiadorEmails).values(body.emails.map((e: string) => ({ apoiadorId: row.id, email: e })));
    }
    if (body.whatsapps?.length) {
      await db.insert(schema.apoiadorWhatsapps).values(body.whatsapps.map((w: string) => ({ apoiadorId: row.id, whatsapp: w })));
    }
    if (body.tagIds?.length) {
      await db.insert(schema.apoiadorTags).values(body.tagIds.map((tid: number) => ({ apoiadorId: row.id, tagId: tid })));
    }
    return c.json({ apoiador: await enrichApoiador(row) }, 201);
  })
  .put("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.apoiadores).set({
      cpf: body.cpf,
      nome: body.nome,
      liderancaId: body.liderancaId ?? null,
      updatedAt: new Date(),
    }).where(eq(schema.apoiadores.id, id)).returning();
    if (!row) return c.json({ error: "Não encontrado" }, 404);
    await db.delete(schema.apoiadorEmails).where(eq(schema.apoiadorEmails.apoiadorId, id));
    if (body.emails?.length) {
      await db.insert(schema.apoiadorEmails).values(body.emails.map((e: string) => ({ apoiadorId: id, email: e })));
    }
    await db.delete(schema.apoiadorWhatsapps).where(eq(schema.apoiadorWhatsapps.apoiadorId, id));
    if (body.whatsapps?.length) {
      await db.insert(schema.apoiadorWhatsapps).values(body.whatsapps.map((w: string) => ({ apoiadorId: id, whatsapp: w })));
    }
    await db.delete(schema.apoiadorTags).where(eq(schema.apoiadorTags.apoiadorId, id));
    if (body.tagIds?.length) {
      await db.insert(schema.apoiadorTags).values(body.tagIds.map((tid: number) => ({ apoiadorId: id, tagId: tid })));
    }
    return c.json({ apoiador: await enrichApoiador(row) }, 200);
  })
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.apoiadores).where(eq(schema.apoiadores.id, id));
    return c.json({ success: true }, 200);
  });
