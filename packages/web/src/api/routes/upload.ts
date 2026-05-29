import { Hono } from "hono";
import { randomUUID } from "crypto";
import { mkdir, writeFile } from "fs/promises";
import { join } from "path";
import { fileURLToPath } from "url";

// Works in both Bun (import.meta.dir) and Node/Vite (import.meta.url)
const _dir = (import.meta as Record<string, unknown>).dir as string | undefined
  ?? join(fileURLToPath(import.meta.url), "..");

const UPLOADS_DIR = join(_dir, "../../../uploads");

export const upload = new Hono()
  .post("/", async (c) => {
    try {
      await mkdir(UPLOADS_DIR, { recursive: true });

      const formData = await c.req.formData();
      const file = formData.get("file") as File | null;

      if (!file) return c.json({ error: "Nenhum arquivo enviado" }, 400);
      if (!file.type.startsWith("image/")) return c.json({ error: "Apenas imagens são permitidas" }, 400);

      const maxSize = 5 * 1024 * 1024; // 5MB
      if (file.size > maxSize) return c.json({ error: "Arquivo muito grande (máx 5MB)" }, 400);

      const ext = file.name.split(".").pop()?.toLowerCase() ?? "png";
      const filename = `${randomUUID()}.${ext}`;
      const filePath = join(UPLOADS_DIR, filename);

      const buffer = await file.arrayBuffer();
      // Bun.write if available, otherwise Node's writeFile
      if (typeof Bun !== "undefined") {
        await Bun.write(filePath, buffer);
      } else {
        await writeFile(filePath, Buffer.from(buffer));
      }

      return c.json({ url: `/uploads/${filename}` }, 201);
    } catch (err) {
      console.error("Upload error:", err);
      return c.json({ error: "Erro ao processar upload" }, 500);
    }
  });
