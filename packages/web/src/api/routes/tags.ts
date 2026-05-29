import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const tags = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.tags).orderBy(schema.tags.nome);
    return c.json({ tags: rows }, 200);
  })
  .get("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.tags).where(eq(schema.tags.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ tag: rows[0] }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [row] = await db.insert(schema.tags).values({ nome: body.nome, cor: body.cor }).returning();
    return c.json({ tag: row }, 201);
  })
  .put("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.tags).set({ nome: body.nome, cor: body.cor, updatedAt: new Date() })
      .where(eq(schema.tags.id, id)).returning();
    if (!row) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ tag: row }, 200);
  })
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.tags).where(eq(schema.tags.id, id));
    return c.json({ success: true }, 200);
  });
