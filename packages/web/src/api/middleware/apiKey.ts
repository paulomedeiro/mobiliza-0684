import type { MiddlewareHandler } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

// Routes that bypass API key check
const BYPASS_PREFIXES = [
  "/api/public/",
  "/api/health",
  "/api/docs",
  "/api/openapi.json",
];

// GET-only bypass (read public info)
const BYPASS_GET_PATHS = [
  "/api/configuracoes",
  "/api/candidato",
];

// Derive a short event label from method + path
function deriveEvento(method: string, path: string): string {
  const m = method.toUpperCase();
  // strip query string
  const p = path.split("?")[0].replace(/\/\d+/g, "/:id");

  if (p === "/api/apoiadores" && m === "POST") return "apoiador.criado";
  if (p === "/api/apoiadores/:id" && m === "PUT") return "apoiador.atualizado";
  if (p === "/api/apoiadores/:id" && m === "DELETE") return "apoiador.excluido";
  if (p === "/api/apoiadores" && m === "GET") return "apoiadores.listados";
  if (p.startsWith("/api/apoiadores") && m === "GET") return "apoiador.visualizado";

  if (p === "/api/grupos" && m === "POST") return "grupo.criado";
  if (p === "/api/grupos/:id" && m === "PUT") return "grupo.atualizado";
  if (p === "/api/grupos/:id" && m === "DELETE") return "grupo.excluido";
  if (p === "/api/grupos" && m === "GET") return "grupos.listados";

  if (p === "/api/logradouros" && m === "POST") return "logradouro.criado";
  if (p === "/api/logradouros/:id" && m === "PUT") return "logradouro.atualizado";
  if (p === "/api/logradouros/:id" && m === "DELETE") return "logradouro.excluido";
  if (p === "/api/logradouros" && m === "GET") return "logradouros.listados";

  if (p === "/api/tags" && m === "POST") return "tag.criada";
  if (p === "/api/tags/:id" && m === "PUT") return "tag.atualizada";
  if (p === "/api/tags/:id" && m === "DELETE") return "tag.excluida";
  if (p === "/api/tags" && m === "GET") return "tags.listadas";

  if (p.startsWith("/api/configuracoes") && m === "PUT") return "configuracoes.atualizadas";
  if (p.startsWith("/api/candidato") && m === "PUT") return "candidato.atualizado";

  if (p === "/api/api-keys" && m === "POST") return "api-key.criada";
  if (p === "/api/api-keys/setup" && m === "POST") return "api-key.setup";
  if (p.startsWith("/api/api-keys") && m === "DELETE") return "api-key.excluida";
  if (p.includes("/toggle")) return "api-key.toggle";

  if (p.startsWith("/api/upload")) return "upload";

  if (m === "GET") return `${p.replace("/api/", "").split("/")[0]}.leitura`;
  return `${m.toLowerCase()}.${p.replace("/api/", "").split("/")[0]}`;
}

// Chave interna da aplicação — definida no .env, nunca aparece no banco/UI
const INTERNAL_API_KEY = process.env.INTERNAL_API_KEY ?? "";

// Extrai IP preferindo IPv4 sobre IPv6
function extractIp(forwarded?: string | null, realIp?: string | null): string {
  const candidates = [
    ...(forwarded?.split(",").map(s => s.trim()) ?? []),
    ...(realIp ? [realIp] : []),
  ].filter(Boolean) as string[];
  const ipv4 = candidates.find(ip => /^\d{1,3}(\.\d{1,3}){3}$/.test(ip));
  return ipv4 ?? candidates[0] ?? "unknown";
}

export const apiKeyMiddleware: MiddlewareHandler = async (c, next) => {
  const start = Date.now();
  const path = new URL(c.req.url).pathname;
  const method = c.req.method;

  // Always allow bypassed prefixes (no logging)
  if (BYPASS_PREFIXES.some(p => path.startsWith(p))) {
    return next();
  }

  // Allow GET on public info endpoints (no logging)
  if (method === "GET" && BYPASS_GET_PATHS.some(p => path === p || path.startsWith(p + "/"))) {
    return next();
  }

  // Allow POST /api/api-keys/setup when no keys exist
  if (path === "/api/api-keys/setup" && method === "POST") {
    const existing = await db.select().from(schema.apiKeys).limit(1);
    if (existing.length === 0) return next();
  }

  // Extract key from header or query param
  const rawKey = c.req.header("x-api-key") ?? c.req.query("apiKey");

  // ── Chave interna: bypass total, loga como "Sistema Interno" ─────────────
  if (INTERNAL_API_KEY && rawKey === INTERNAL_API_KEY) {
    await next();
    const durationMs = Date.now() - start;
    const ip = extractIp(c.req.header("x-forwarded-for"), c.req.header("x-real-ip"));
    db.insert(schema.activityLogs).values({
      method,
      path,
      statusCode: c.res.status,
      ip,
      userAgent: c.req.header("user-agent") ?? null,
      apiKeyId: null,
      apiKeyNome: "Sistema Interno",
      durationMs,
      evento: deriveEvento(method, path),
    }).run();
    return;
  }

  if (!rawKey) {
    await next();
    const durationMs = Date.now() - start;
    const ip = extractIp(c.req.header("x-forwarded-for"), c.req.header("x-real-ip"));
    db.insert(schema.activityLogs).values({
      method,
      path,
      statusCode: 401,
      ip,
      userAgent: c.req.header("user-agent") ?? null,
      apiKeyId: null,
      apiKeyNome: null,
      durationMs,
      evento: "auth.sem-chave",
    }).run();
    return c.json({ error: "API key obrigatória" }, 401);
  }

  const hash = createHash("sha256").update(rawKey).digest("hex");
  const rows = await db.select().from(schema.apiKeys)
    .where(eq(schema.apiKeys.keyHash, hash));

  if (!rows.length || !rows[0].ativo) {
    const durationMs = Date.now() - start;
    const ip = extractIp(c.req.header("x-forwarded-for"), c.req.header("x-real-ip"));
    db.insert(schema.activityLogs).values({
      method,
      path,
      statusCode: 401,
      ip,
      userAgent: c.req.header("user-agent") ?? null,
      apiKeyId: null,
      apiKeyNome: null,
      durationMs,
      evento: "auth.chave-invalida",
    }).run();
    return c.json({ error: "API key inválida ou revogada" }, 401);
  }

  const key = rows[0];

  // Update last used
  await db.update(schema.apiKeys)
    .set({ lastUsedAt: new Date() })
    .where(eq(schema.apiKeys.id, key.id));

  await next();

  const durationMs = Date.now() - start;
  const ip = extractIp(c.req.header("x-forwarded-for"), c.req.header("x-real-ip"));
  const statusCode = c.res.status;

  // Fire-and-forget log insert (don't await)
  db.insert(schema.activityLogs).values({
    method,
    path,
    statusCode,
    ip,
    userAgent: c.req.header("user-agent") ?? null,
    apiKeyId: key.id,
    apiKeyNome: key.nome,
    durationMs,
    evento: deriveEvento(method, path),
  }).run();
};
