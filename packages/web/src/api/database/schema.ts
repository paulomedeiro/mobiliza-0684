import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

export const logradouros = sqliteTable("logradouros", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  logradouro: text("logradouro").notNull(),
  bairro: text("bairro").notNull(),
  localidade: text("localidade").notNull(),
  uf: text("uf", { length: 2 }).notNull(),
  cep: text("cep", { length: 9 }).notNull().unique(),
  latitude: real("latitude"),
  longitude: real("longitude"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const apoiadores = sqliteTable("apoiadores", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cpf: text("cpf", { length: 14 }).notNull().unique(),
  nome: text("nome").notNull(),
  slug: text("slug").unique(),
  liderancaId: integer("lideranca_id").references((): any => apoiadores.id, { onDelete: "set null" }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const apoiadorEmails = sqliteTable("apoiador_emails", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  apoiadorId: integer("apoiador_id").notNull().references(() => apoiadores.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
});

export const apoiadorWhatsapps = sqliteTable("apoiador_whatsapps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  apoiadorId: integer("apoiador_id").notNull().references(() => apoiadores.id, { onDelete: "cascade" }),
  whatsapp: text("whatsapp").notNull(),
});

export const grupos = sqliteTable("grupos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nomeGrupo: text("nome_grupo").notNull(),
  linkWhatsapp: text("link_whatsapp"),
  logradouroId: integer("logradouro_id").references(() => logradouros.id),
  complemento: text("complemento"),
  latitude: real("latitude"),
  longitude: real("longitude"),
  slug: text("slug").notNull().unique(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const grupoResponsaveis = sqliteTable("grupo_responsaveis", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  grupoId: integer("grupo_id").notNull().references(() => grupos.id, { onDelete: "cascade" }),
  apoiadorId: integer("apoiador_id").notNull().references(() => apoiadores.id, { onDelete: "cascade" }),
});

export const tags = sqliteTable("tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nome: text("nome").notNull(),
  cor: text("cor").notNull().default("#16A34A"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const apoiadorTags = sqliteTable("apoiador_tags", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  apoiadorId: integer("apoiador_id").notNull().references(() => apoiadores.id, { onDelete: "cascade" }),
  tagId: integer("tag_id").notNull().references(() => tags.id, { onDelete: "cascade" }),
});

// ─── Configurações da plataforma (singleton id=1) ───────────────────────────
export const configuracoes = sqliteTable("configuracoes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titulo: text("titulo").notNull().default("Mobiliza 2026"),
  faviconUrl: text("favicon_url"),
  logoUrl: text("logo_url"),
  logoDarkUrl: text("logo_dark_url"),
  // IA: chaves de provedores externos
  aiAnthropicKey: text("ai_anthropic_key"),
  aiOpenaiKey: text("ai_openai_key"),
  aiGeminiKey: text("ai_gemini_key"),
  aiOpenrouterKey: text("ai_openrouter_key"),
  aiHiggsFieldKey: text("ai_higgsfield_key"),
  // IA: modelo selecionado para relatórios
  aiModeloRelatorio: text("ai_modelo_relatorio").default("internal/claude-sonnet-4.6"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── Candidato (singleton id=1) ─────────────────────────────────────────────
export const candidato = sqliteTable("candidato", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  cpf: text("cpf", { length: 14 }),
  nomeCompleto: text("nome_completo"),
  nomeUrna: text("nome_urna"),
  partido: text("partido"),
  numeroPartido: text("numero_partido"),
  numeroUrna: text("numero_urna"),
  logoPartidoUrl: text("logo_partido_url"),
  divulgaCandUrl: text("divulga_cand_url"),
  website: text("website"),
  instagram: text("instagram"),
  facebook: text("facebook"),
  kwai: text("kwai"),
  tiktok: text("tiktok"),
  youtube: text("youtube"),
  bio: text("bio"),
  observacoes: text("observacoes"),
  // Novos campos eleitorais
  cargo: text("cargo"),
  genero: text("genero"),
  corRaca: text("cor_raca"),
  uf: text("uf", { length: 2 }),
  municipio: text("municipio"),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  updatedAt: integer("updated_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

export const candidatoWhatsapps = sqliteTable("candidato_whatsapps", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  candidatoId: integer("candidato_id").notNull().references(() => candidato.id, { onDelete: "cascade" }),
  numero: text("numero").notNull(),
  label: text("label").notNull().default("Principal"),
});

export const candidatoEmails = sqliteTable("candidato_emails", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  candidatoId: integer("candidato_id").notNull().references(() => candidato.id, { onDelete: "cascade" }),
  email: text("email").notNull(),
  label: text("label").notNull().default("Principal"),
});

export const candidatoEnderecos = sqliteTable("candidato_enderecos", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  candidatoId: integer("candidato_id").notNull().references(() => candidato.id, { onDelete: "cascade" }),
  tipo: text("tipo").notNull().default("Residência"),
  logradouro: text("logradouro"),
  numero: text("numero"),
  complemento: text("complemento"),
  bairro: text("bairro"),
  localidade: text("localidade"),
  uf: text("uf", { length: 2 }),
  cep: text("cep", { length: 9 }),
});

export const candidatoLinks = sqliteTable("candidato_links", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  candidatoId: integer("candidato_id").notNull().references(() => candidato.id, { onDelete: "cascade" }),
  tipo: text("tipo").notNull(),
  url: text("url").notNull(),
  ordem: integer("ordem").notNull().default(0),
});

// ─── Activity Logs ───────────────────────────────────────────────────────────
export const activityLogs = sqliteTable("activity_logs", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  method: text("method").notNull(),
  path: text("path").notNull(),
  statusCode: integer("status_code"),
  ip: text("ip"),
  userAgent: text("user_agent"),
  apiKeyId: integer("api_key_id"),
  apiKeyNome: text("api_key_nome"),
  durationMs: integer("duration_ms"),
  evento: text("evento"),
});

// ─── Relatórios de IA ────────────────────────────────────────────────────────
export const relatoriosIa = sqliteTable("relatorios_ia", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  candidatoId: integer("candidato_id").notNull().references(() => candidato.id, { onDelete: "cascade" }),
  titulo: text("titulo").notNull(),
  contextoAdicional: text("contexto_adicional"),
  conteudoMd: text("conteudo_md").notNull(),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
});

// ─── API Keys ────────────────────────────────────────────────────────────────
export const apiKeys = sqliteTable("api_keys", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  nome: text("nome").notNull(),
  keyHash: text("key_hash").notNull().unique(),
  keyPrefix: text("key_prefix").notNull(),
  ativo: integer("ativo", { mode: "boolean" }).notNull().default(true),
  createdAt: integer("created_at", { mode: "timestamp" }).$defaultFn(() => new Date()),
  lastUsedAt: integer("last_used_at", { mode: "timestamp" }),
});
