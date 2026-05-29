import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { desc, and, gte, lte, eq, like, or, sql } from "drizzle-orm";

export const logs = new Hono()
  .get("/", async (c) => {
    const page = Math.max(1, parseInt(c.req.query("page") ?? "1"));
    const limit = Math.min(100, Math.max(1, parseInt(c.req.query("limit") ?? "50")));
    const offset = (page - 1) * limit;

    const dataInicio = c.req.query("dataInicio"); // ISO date string
    const dataFim = c.req.query("dataFim");
    const evento = c.req.query("evento");
    const q = c.req.query("q");

    const conditions = [];

    if (dataInicio) {
      const ts = new Date(dataInicio);
      if (!isNaN(ts.getTime())) {
        conditions.push(gte(schema.activityLogs.createdAt, ts));
      }
    }

    if (dataFim) {
      const ts = new Date(dataFim);
      if (!isNaN(ts.getTime())) {
        ts.setHours(23, 59, 59, 999);
        conditions.push(lte(schema.activityLogs.createdAt, ts));
      }
    }

    if (evento && evento !== "todos") {
      conditions.push(eq(schema.activityLogs.evento, evento));
    }

    if (q) {
      const pattern = `%${q}%`;
      conditions.push(
        or(
          like(schema.activityLogs.path, pattern),
          like(schema.activityLogs.ip, pattern),
          like(schema.activityLogs.userAgent, pattern),
          like(schema.activityLogs.evento, pattern),
          like(schema.activityLogs.apiKeyNome, pattern),
        )
      );
    }

    const where = conditions.length > 0 ? and(...conditions) : undefined;

    const [rows, countResult] = await Promise.all([
      db.select().from(schema.activityLogs)
        .where(where)
        .orderBy(desc(schema.activityLogs.createdAt))
        .limit(limit)
        .offset(offset),
      db.select({ count: sql<number>`count(*)` })
        .from(schema.activityLogs)
        .where(where),
    ]);

    const total = countResult[0]?.count ?? 0;
    const pages = Math.ceil(total / limit);

    return c.json({ logs: rows, total, page, pages, limit });
  })
  .get("/eventos", async (c) => {
    // Return distinct evento values for filter dropdown
    const rows = await db
      .selectDistinct({ evento: schema.activityLogs.evento })
      .from(schema.activityLogs)
      .orderBy(schema.activityLogs.evento);
    return c.json(rows.map(r => r.evento).filter(Boolean));
  });
