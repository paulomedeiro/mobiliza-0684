import { Hono } from "hono";
import { cors } from "hono/cors";
import { swaggerUI } from "@hono/swagger-ui";
import { logradouros } from "./routes/logradouros";
import { apoiadores } from "./routes/apoiadores";
import { apoiadoresPublic } from "./routes/apoiadoresPublic";
import { grupos, gruposPublic } from "./routes/grupos";
import { tags } from "./routes/tags";
import { configuracoes } from "./routes/configuracoes";
import { candidato } from "./routes/candidato";
import { apiKeys } from "./routes/api-keys";
import { upload } from "./routes/upload";
import { logs } from "./routes/logs";
import { relatorios } from "./routes/relatorios";
import { apiKeyMiddleware } from "./middleware/apiKey";

const app = new Hono()
  .basePath("api")
  .use(cors({ origin: (origin) => origin ?? "*", credentials: true, exposeHeaders: ["set-auth-token"] }))
  .route("/public/apoiadores", apoiadoresPublic)
  .use("/*", apiKeyMiddleware)
  .get("/health", (c) => c.json({ status: "ok" }, 200))
  .get("/docs", swaggerUI({ url: "/api/openapi.json" }))
  .get("/openapi.json", (c) => {
    return c.json({
      openapi: "3.0.0",
      info: { title: "Mobiliza 2026 API", version: "1.0.0", description: "API de mobilização eleitoral 2026" },
      components: {
        securitySchemes: {
          ApiKeyAuth: { type: "apiKey", in: "header", name: "x-api-key" }
        }
      },
      security: [{ ApiKeyAuth: [] }],
      paths: {
        "/api/configuracoes": {
          get: { summary: "Obter configurações", tags: ["Configurações"], responses: { 200: { description: "Configurações" } } },
          put: { summary: "Salvar configurações", tags: ["Configurações"], responses: { 200: { description: "Atualizado" } } },
        },
        "/api/candidato": {
          get: { summary: "Obter dados do candidato", tags: ["Candidato"], responses: { 200: { description: "Candidato" } } },
          put: { summary: "Salvar dados do candidato", tags: ["Candidato"], responses: { 200: { description: "Atualizado" } } },
        },
        "/api/api-keys": {
          get: { summary: "Listar API Keys", tags: ["API Keys"], responses: { 200: { description: "Lista" } } },
          post: { summary: "Criar API Key", tags: ["API Keys"], responses: { 201: { description: "Criado — retorna plaintext UMA vez" } } },
        },
        "/api/api-keys/setup": {
          post: { summary: "Setup inicial (sem autenticação)", tags: ["API Keys"], responses: { 201: { description: "Criado" } } },
        },
        "/api/api-keys/{id}": {
          delete: { summary: "Excluir API Key", tags: ["API Keys"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Excluído" } } },
        },
        "/api/api-keys/{id}/toggle": {
          patch: { summary: "Ativar/revogar API Key", tags: ["API Keys"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Atualizado" } } },
        },
        "/api/upload": {
          post: { summary: "Upload de imagem", tags: ["Upload"], responses: { 201: { description: "URL da imagem" } } },
        },
        "/api/tags": {
          get: { summary: "Listar tags", tags: ["Tags"], responses: { 200: { description: "Lista de tags" } } },
          post: { summary: "Criar tag", tags: ["Tags"], responses: { 201: { description: "Criado" } } },
        },
        "/api/tags/{id}": {
          get: { summary: "Buscar tag por ID", tags: ["Tags"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Tag" } } },
          put: { summary: "Atualizar tag", tags: ["Tags"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Atualizado" } } },
          delete: { summary: "Excluir tag", tags: ["Tags"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Excluído" } } },
        },
        "/api/logradouros": {
          get: { summary: "Listar logradouros", tags: ["Logradouros"], responses: { 200: { description: "Lista" } } },
          post: { summary: "Criar logradouro", tags: ["Logradouros"], responses: { 201: { description: "Criado" } } },
        },
        "/api/logradouros/{id}": {
          get: { summary: "Buscar por ID", tags: ["Logradouros"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Logradouro" } } },
          put: { summary: "Atualizar", tags: ["Logradouros"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Atualizado" } } },
          delete: { summary: "Excluir", tags: ["Logradouros"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Excluído" } } },
        },
        "/api/logradouros/cep/{cep}": {
          get: { summary: "Buscar por CEP", tags: ["Logradouros"], parameters: [{ name: "cep", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Logradouro" } } },
        },
        "/api/apoiadores": {
          get: { summary: "Listar apoiadores", tags: ["Apoiadores"], responses: { 200: { description: "Lista" } } },
          post: { summary: "Criar apoiador", tags: ["Apoiadores"], responses: { 201: { description: "Criado" } } },
        },
        "/api/apoiadores/{id}": {
          get: { summary: "Buscar por ID", tags: ["Apoiadores"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Apoiador" } } },
          put: { summary: "Atualizar", tags: ["Apoiadores"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Atualizado" } } },
          delete: { summary: "Excluir", tags: ["Apoiadores"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Excluído" } } },
        },
        "/api/grupos": {
          get: { summary: "Listar grupos", tags: ["Grupos"], responses: { 200: { description: "Lista" } } },
          post: { summary: "Criar grupo", tags: ["Grupos"], responses: { 201: { description: "Criado" } } },
        },
        "/api/grupos/{id}": {
          get: { summary: "Buscar por ID", tags: ["Grupos"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Grupo" } } },
          put: { summary: "Atualizar", tags: ["Grupos"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Atualizado" } } },
          delete: { summary: "Excluir", tags: ["Grupos"], parameters: [{ name: "id", in: "path", required: true, schema: { type: "integer" } }], responses: { 200: { description: "Excluído" } } },
        },
        "/api/public/grupos/{slug}": {
          get: { summary: "Página pública do grupo", tags: ["Público"], parameters: [{ name: "slug", in: "path", required: true, schema: { type: "string" } }], responses: { 200: { description: "Grupo público" } } },
        },
      },
    }, 200);
  })
  .route("/configuracoes", configuracoes)
  .route("/candidato", candidato)
  .route("/api-keys", apiKeys)
  .route("/upload", upload)
  .route("/tags", tags)
  .route("/logradouros", logradouros)
  .route("/apoiadores", apoiadores)
  .route("/grupos", grupos)
  .route("/public/grupos", gruposPublic)
  .route("/logs", logs)
  .route("/relatorios", relatorios);

export type AppType = typeof app;
export default app;
