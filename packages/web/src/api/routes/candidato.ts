import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";

async function getOrCreate() {
  const rows = await db.select().from(schema.candidato).limit(1);
  if (rows.length) return rows[0];
  const [row] = await db.insert(schema.candidato).values({}).returning();
  return row;
}

async function enrichCandidato(c: typeof schema.candidato.$inferSelect) {
  const whatsapps = await db.select().from(schema.candidatoWhatsapps)
    .where(eq(schema.candidatoWhatsapps.candidatoId, c.id));
  const emails = await db.select().from(schema.candidatoEmails)
    .where(eq(schema.candidatoEmails.candidatoId, c.id));
  const enderecos = await db.select().from(schema.candidatoEnderecos)
    .where(eq(schema.candidatoEnderecos.candidatoId, c.id));
  const links = await db.select().from(schema.candidatoLinks)
    .where(eq(schema.candidatoLinks.candidatoId, c.id))
    .orderBy(schema.candidatoLinks.ordem);
  return { ...c, whatsapps, emails, enderecos, links };
}

export const candidato = new Hono()
  .get("/", async (c) => {
    const cand = await getOrCreate();
    return c.json({ candidato: await enrichCandidato(cand) }, 200);
  })
  .put("/", async (c) => {
    const body = await c.req.json();
    const cand = await getOrCreate();

    const [updated] = await db.update(schema.candidato).set({
      cpf: body.cpf ?? null,
      nomeCompleto: body.nomeCompleto ?? null,
      nomeUrna: body.nomeUrna ?? null,
      partido: body.partido ?? null,
      numeroPartido: body.numeroPartido ?? null,
      numeroUrna: body.numeroUrna ?? null,
      logoPartidoUrl: body.logoPartidoUrl ?? null,
      divulgaCandUrl: body.divulgaCandUrl ?? null,
      bio: body.bio ?? null,
      observacoes: body.observacoes ?? null,
      cargo: body.cargo ?? null,
      genero: body.genero ?? null,
      corRaca: body.corRaca ?? null,
      uf: body.uf ?? null,
      municipio: body.municipio ?? null,
      updatedAt: new Date(),
    }).where(eq(schema.candidato.id, cand.id)).returning();

    // Replace whatsapps
    await db.delete(schema.candidatoWhatsapps).where(eq(schema.candidatoWhatsapps.candidatoId, cand.id));
    if (body.whatsapps?.length) {
      await db.insert(schema.candidatoWhatsapps).values(
        body.whatsapps.map((w: { numero: string; label: string }) => ({
          candidatoId: cand.id,
          numero: w.numero,
          label: w.label ?? "Principal",
        }))
      );
    }

    // Replace emails
    await db.delete(schema.candidatoEmails).where(eq(schema.candidatoEmails.candidatoId, cand.id));
    if (body.emails?.length) {
      await db.insert(schema.candidatoEmails).values(
        body.emails.map((e: { email: string; label: string }) => ({
          candidatoId: cand.id,
          email: e.email,
          label: e.label ?? "Principal",
        }))
      );
    }

    // Replace enderecos
    await db.delete(schema.candidatoEnderecos).where(eq(schema.candidatoEnderecos.candidatoId, cand.id));
    if (body.enderecos?.length) {
      await db.insert(schema.candidatoEnderecos).values(
        body.enderecos.map((e: any) => ({
          candidatoId: cand.id,
          tipo: e.tipo ?? "Residência",
          logradouro: e.logradouro ?? null,
          numero: e.numero ?? null,
          complemento: e.complemento ?? null,
          bairro: e.bairro ?? null,
          localidade: e.localidade ?? null,
          uf: e.uf ?? null,
          cep: e.cep ?? null,
        }))
      );
    }

    // Replace links
    await db.delete(schema.candidatoLinks).where(eq(schema.candidatoLinks.candidatoId, cand.id));
    if (body.links?.length) {
      await db.insert(schema.candidatoLinks).values(
        body.links.map((l: { tipo: string; url: string }, idx: number) => ({
          candidatoId: cand.id,
          tipo: l.tipo,
          url: l.url,
          ordem: idx,
        }))
      );
    }

    return c.json({ candidato: await enrichCandidato(updated) }, 200);
  });
