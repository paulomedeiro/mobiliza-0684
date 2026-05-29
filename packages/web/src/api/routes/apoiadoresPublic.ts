import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { nanoid } from "nanoid";

export const apoiadoresPublic = new Hono()
  // GET /api/public/apoiadores/:slug — dados públicos (sem CPF)
  .get("/:slug", async (c) => {
    const slug = c.req.param("slug");
    const rows = await db
      .select({ id: schema.apoiadores.id, nome: schema.apoiadores.nome, slug: schema.apoiadores.slug })
      .from(schema.apoiadores)
      .where(eq(schema.apoiadores.slug, slug));
    if (!rows.length) return c.json({ error: "Apoiador não encontrado" }, 404);
    return c.json({ apoiador: rows[0] }, 200);
  })

  // POST /api/public/apoiadores/:slug/indicar — cadastra novo apoiador vinculado ao líder
  .post("/:slug/indicar", async (c) => {
    const slug = c.req.param("slug");

    // buscar o líder pelo slug
    const liderRows = await db
      .select({ id: schema.apoiadores.id })
      .from(schema.apoiadores)
      .where(eq(schema.apoiadores.slug, slug));
    if (!liderRows.length) return c.json({ error: "Link inválido" }, 404);
    const liderancaId = liderRows[0].id;

    const body = await c.req.json();

    // validação básica
    if (!body.cpf || !body.nome) {
      return c.json({ error: "CPF e nome são obrigatórios" }, 400);
    }

    // checar CPF duplicado
    const existing = await db
      .select({ id: schema.apoiadores.id })
      .from(schema.apoiadores)
      .where(eq(schema.apoiadores.cpf, body.cpf));
    if (existing.length) {
      return c.json({ error: "CPF já cadastrado" }, 409);
    }

    const novoSlug = nanoid(10);
    const [row] = await db.insert(schema.apoiadores).values({
      cpf: body.cpf,
      nome: body.nome,
      slug: novoSlug,
      liderancaId,
    }).returning();

    if (body.emails?.length) {
      await db.insert(schema.apoiadorEmails).values(
        body.emails.filter((e: string) => e.trim()).map((e: string) => ({ apoiadorId: row.id, email: e }))
      );
    }
    if (body.whatsapps?.length) {
      await db.insert(schema.apoiadorWhatsapps).values(
        body.whatsapps.filter((w: string) => w.trim()).map((w: string) => ({ apoiadorId: row.id, whatsapp: w }))
      );
    }

    return c.json({
      apoiador: {
        id: row.id,
        nome: row.nome,
        slug: row.slug,
      }
    }, 201);
  });
