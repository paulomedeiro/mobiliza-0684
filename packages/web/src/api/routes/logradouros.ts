import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

export const logradouros = new Hono()
  .get("/", async (c) => {
    const rows = await db.select().from(schema.logradouros).orderBy(schema.logradouros.id);
    return c.json({ logradouros: rows }, 200);
  })
  .get("/cep/:cep", async (c) => {
    const cep = c.req.param("cep");
    // First check local DB
    const local = await db.select().from(schema.logradouros).where(eq(schema.logradouros.cep, cep));
    if (local.length > 0) return c.json({ logradouro: local[0] }, 200);
    // Fallback to ViaCEP
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep.replace(/-/g, "")}/json/`);
      const data = await res.json() as any;
      if (data.erro) return c.json({ error: "CEP não encontrado" }, 404);
      return c.json({
        logradouro: {
          logradouro: data.logradouro || "",
          bairro: data.bairro || "",
          localidade: data.localidade || "",
          uf: data.uf || "",
          cep: data.cep || cep,
          latitude: null,
          longitude: null,
        }
      }, 200);
    } catch {
      return c.json({ error: "Erro ao consultar CEP" }, 500);
    }
  })
  .get("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.logradouros).where(eq(schema.logradouros.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ logradouro: rows[0] }, 200);
  })
  .post("/", async (c) => {
    const body = await c.req.json();
    const [row] = await db.insert(schema.logradouros).values({
      logradouro: body.logradouro,
      bairro: body.bairro,
      localidade: body.localidade,
      uf: body.uf,
      cep: body.cep,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
    }).returning();
    return c.json({ logradouro: row }, 201);
  })
  .put("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const body = await c.req.json();
    const [row] = await db.update(schema.logradouros).set({
      logradouro: body.logradouro,
      bairro: body.bairro,
      localidade: body.localidade,
      uf: body.uf,
      cep: body.cep,
      latitude: body.latitude ?? null,
      longitude: body.longitude ?? null,
      updatedAt: new Date(),
    }).where(eq(schema.logradouros.id, id)).returning();
    if (!row) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ logradouro: row }, 200);
  })
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.logradouros).where(eq(schema.logradouros.id, id));
    return c.json({ success: true }, 200);
  });
