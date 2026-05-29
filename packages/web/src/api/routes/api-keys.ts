import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { createHash, randomBytes } from "crypto";

function hashKey(key: string) {
  return createHash("sha256").update(key).digest("hex");
}

export const apiKeys = new Hono()
  // List (never returns hash)
  .get("/", async (c) => {
    const rows = await db.select({
      id: schema.apiKeys.id,
      nome: schema.apiKeys.nome,
      keyPrefix: schema.apiKeys.keyPrefix,
      ativo: schema.apiKeys.ativo,
      createdAt: schema.apiKeys.createdAt,
      lastUsedAt: schema.apiKeys.lastUsedAt,
    }).from(schema.apiKeys).orderBy(schema.apiKeys.createdAt);
    return c.json({ apiKeys: rows }, 200);
  })

  // Create new key — returns plaintext ONCE
  .post("/", async (c) => {
    const body = await c.req.json();
    const nome = body.nome ?? "Chave padrão";
    const rawKey = randomBytes(32).toString("hex");
    const keyPrefix = rawKey.slice(0, 8);
    const keyHash = hashKey(rawKey);

    const [row] = await db.insert(schema.apiKeys).values({
      nome,
      keyHash,
      keyPrefix,
      ativo: true,
    }).returning();

    return c.json({
      apiKey: {
        id: row.id,
        nome: row.nome,
        keyPrefix: row.keyPrefix,
        ativo: row.ativo,
        createdAt: row.createdAt,
        // Only returned once:
        plaintext: rawKey,
      }
    }, 201);
  })

  // Setup — same as POST but no auth required when no keys exist (handled in middleware)
  .post("/setup", async (c) => {
    const body = await c.req.json();
    const nome = body.nome ?? "Chave inicial";
    const rawKey = randomBytes(32).toString("hex");
    const keyPrefix = rawKey.slice(0, 8);
    const keyHash = hashKey(rawKey);

    const [row] = await db.insert(schema.apiKeys).values({
      nome,
      keyHash,
      keyPrefix,
      ativo: true,
    }).returning();

    return c.json({
      apiKey: {
        id: row.id,
        nome: row.nome,
        keyPrefix: row.keyPrefix,
        ativo: row.ativo,
        createdAt: row.createdAt,
        plaintext: rawKey,
      }
    }, 201);
  })

  // Toggle ativo
  .patch("/:id/toggle", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.apiKeys).where(eq(schema.apiKeys.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    const [updated] = await db.update(schema.apiKeys)
      .set({ ativo: !rows[0].ativo })
      .where(eq(schema.apiKeys.id, id))
      .returning();
    return c.json({ apiKey: { id: updated.id, nome: updated.nome, ativo: updated.ativo } }, 200);
  })

  // Delete
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.apiKeys).where(eq(schema.apiKeys.id, id));
    return c.json({ success: true }, 200);
  });
