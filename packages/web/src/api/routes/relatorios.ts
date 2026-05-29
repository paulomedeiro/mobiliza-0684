import { Hono } from "hono";
import { db } from "../database";
import * as schema from "../database/schema";
import { eq, desc } from "drizzle-orm";
import { generateText } from "ai";
import { createAnthropic } from "@ai-sdk/anthropic";
import { createOpenAI } from "@ai-sdk/openai";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { gateway } from "../agent/gateway";
import { marked } from "marked";
import puppeteer from "puppeteer";

/** Retorna o modelo correto: chave própria tem prioridade, fallback = gateway interno */
async function getAiModel() {
  const rows = await db.select().from(schema.configuracoes).limit(1);
  const cfg = rows[0];
  if (!cfg) return gateway("anthropic/claude-sonnet-4.6");

  const modelo = cfg.aiModeloRelatorio ?? "internal/claude-sonnet-4.6";

  // Gateway interno — sempre disponível, sem precisar de chave externa
  if (modelo.startsWith("internal/")) {
    const gatewayModel = modelo.replace("internal/", "anthropic/");
    return gateway(gatewayModel);
  }

  if (modelo.startsWith("anthropic/") && cfg.aiAnthropicKey) {
    const p = createAnthropic({ apiKey: cfg.aiAnthropicKey });
    return p(modelo.replace("anthropic/", ""));
  }
  if (modelo.startsWith("openai/") && cfg.aiOpenaiKey) {
    const p = createOpenAI({ apiKey: cfg.aiOpenaiKey });
    return p(modelo.replace("openai/", ""));
  }
  if (modelo.startsWith("gemini/") && cfg.aiGeminiKey) {
    const p = createGoogleGenerativeAI({ apiKey: cfg.aiGeminiKey });
    return p(modelo.replace("gemini/", ""));
  }
  if (modelo.startsWith("openrouter/") && cfg.aiOpenrouterKey) {
    const p = createOpenAI({
      apiKey: cfg.aiOpenrouterKey,
      baseURL: "https://openrouter.ai/api/v1",
    });
    return p(modelo.replace("openrouter/", ""));
  }

  // Fallback: gateway interno
  return gateway("anthropic/claude-sonnet-4.6");
}

const CARGOS_MAP: Record<string, string> = {
  "dep_federal": "Deputado(a) Federal",
  "dep_estadual": "Deputado(a) Estadual",
  "dep_distrital": "Deputado(a) Distrital",
  "senador": "Senador(a)",
  "governador": "Governador(a)",
  "presidente": "Presidente da República",
  "vereador": "Vereador(a)",
  "prefeito": "Prefeito(a)",
};

async function getCandidato() {
  const rows = await db.select().from(schema.candidato).limit(1);
  if (!rows.length) throw new Error("Candidato não cadastrado");
  const c = rows[0];
  const links = await db.select().from(schema.candidatoLinks)
    .where(eq(schema.candidatoLinks.candidatoId, c.id))
    .orderBy(schema.candidatoLinks.ordem);
  return { ...c, links };
}

function buildPrompt(candidato: any, contextoAdicional: string): string {
  const cargo = CARGOS_MAP[candidato.cargo ?? ""] ?? candidato.cargo ?? "Não informado";
  const linksStr = candidato.links?.length
    ? candidato.links.map((l: any) => `${l.tipo}: ${l.url}`).join(", ")
    : "Não informado";

  return `Você é um especialista em estratégia política e eleitoral brasileira com profundo conhecimento do sistema proporcional e majoritário nas eleições de 2026.

Sua tarefa é gerar um **Relatório Completo de Estratégia Política e Eleitoral** para o seguinte candidato:

---
## DADOS DO CANDIDATO

- **Nome completo:** ${candidato.nomeCompleto ?? "Não informado"}
- **Nome na urna:** ${candidato.nomeUrna ?? "Não informado"}
- **Partido:** ${candidato.partido ?? "Não informado"} (Número: ${candidato.numeroPartido ?? "–"})
- **Número na urna:** ${candidato.numeroUrna ?? "Não informado"}
- **Cargo pretendido:** ${cargo}
- **UF:** ${candidato.uf ?? "Não informado"}
- **Município:** ${candidato.municipio ?? "Não informado"}
- **Gênero:** ${candidato.genero ?? "Não informado"}
- **Cor/Raça:** ${candidato.corRaca ?? "Não informado"}
- **Bio:** ${candidato.bio ?? "Não informado"}
- **Redes/Links:** ${linksStr}

---
## CONTEXTO ADICIONAL FORNECIDO PELO USUÁRIO

${contextoAdicional?.trim() || "Nenhum contexto adicional fornecido."}

---
## INSTRUÇÕES

Você deve **pesquisar na internet** dados atualizados (2024–2026) para enriquecer a análise. Busque:

1. Dados eleitorais do TSE para o município/UF: número de eleitores, histórico de votação por partido, desempenho do partido do candidato
2. Principais candidatos ao cargo majoritário correspondente (governador/senador para estaduais; presidente para federais; prefeito para vereadores) e como influenciam as candidaturas proporcionais — efeito "puxada de voto"
3. Perfil socioeconômico e demográfico do município/UF (IBGE, PNUD): IDH, renda, urbanização, faixa etária, predominância de gênero e raça no eleitorado
4. Principais problemas e demandas da população local
5. Desempenho recente do partido do candidato na região
6. Tendências eleitorais para 2026 no estado

---
## ESTRUTURA DO RELATÓRIO

Gere o relatório em Markdown com as seguintes seções obrigatórias:

### 1. Perfil do Candidato
Resumo dos dados cadastrados, posicionamento político, potencial de penetração no eleitorado com base em gênero, raça e cargo.

### 2. Contexto Eleitoral — ${candidato.municipio ?? "Município"} / ${candidato.uf ?? "UF"}
Dados atualizados do eleitorado, histórico de votação, força do partido na região. Use dados reais pesquisados.

### 3. Análise do Eleitorado
Perfil do eleitor local (gênero, faixa etária, raça, renda). Segmentos-alvo prioritários para o candidato dado seu perfil.

### 4. Candidaturas Majoritárias e Influência nas Proporcionais
Quem são os principais candidatos ao cargo majoritário correspondente em 2026. Como cada um pode impactar positivamente ou negativamente a votação do candidato. Estratégia de alinhamento ou diferenciação.

### 5. Análise SWOT Eleitoral
Forças, Fraquezas, Oportunidades e Ameaças específicas para este candidato neste contexto.

### 6. Estratégia Eleitoral Recomendada
Estratégia de campanha detalhada: narrativa, posicionamento, territórios prioritários, canais de comunicação, agenda temática.

### 7. Ações Prioritárias (Próximos 90 dias)
Lista prática de ações concretas e mensuráveis que o candidato deve executar imediatamente.

### 8. Indicadores de Acompanhamento
KPIs eleitorais para monitorar o progresso da campanha.

---

Seja específico, use dados reais e atualizados. O relatório deve ser profissional, denso e verdadeiramente útil para uma campanha eleitoral real. Mínimo de 1500 palavras.`;
}

export const relatorios = new Hono()
  .get("/", async (c) => {
    const rows = await db.select({
      id: schema.relatoriosIa.id,
      titulo: schema.relatoriosIa.titulo,
      contextoAdicional: schema.relatoriosIa.contextoAdicional,
      createdAt: schema.relatoriosIa.createdAt,
    }).from(schema.relatoriosIa).orderBy(desc(schema.relatoriosIa.createdAt));
    return c.json({ relatorios: rows }, 200);
  })
  .get("/:id/pdf", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.relatoriosIa)
      .where(eq(schema.relatoriosIa.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    const relatorio = rows[0];

    const candRows = await db.select().from(schema.candidato).limit(1);
    const cand = candRows[0] ?? null;
    const CARGO_LABELS: Record<string, string> = {
      dep_federal: "Deputado(a) Federal", dep_estadual: "Deputado(a) Estadual",
      dep_distrital: "Deputado(a) Distrital", senador: "Senador(a)",
      governador: "Governador(a)", presidente: "Presidente da República",
      vereador: "Vereador(a)", prefeito: "Prefeito(a)",
    };
    const cargo = cand?.cargo ? (CARGO_LABELS[cand.cargo] ?? cand.cargo) : "";

    marked.setOptions({ gfm: true });
    const conteudoHtml = await marked(relatorio.conteudoMd ?? "");

    const dataFormatada = new Date(relatorio.createdAt).toLocaleDateString("pt-BR", { dateStyle: "long" });

    const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<style>
  * { box-sizing: border-box; }
  body { font-family: Georgia, 'Times New Roman', serif; font-size: 11pt; line-height: 1.75; color: #1a1a1a; margin: 0; padding: 0; }
  .page { padding: 2cm 2.5cm; }
  .header { border-bottom: 2pt solid #16A34A; padding-bottom: 12pt; margin-bottom: 24pt; }
  .header-logo { display: flex; align-items: center; gap: 12pt; margin-bottom: 6pt; }
  .header-name { font-size: 17pt; font-weight: 700; color: #111; }
  .header-sub { font-size: 10pt; color: #555; margin-top: 3pt; }
  .header-date { font-size: 8pt; color: #888; margin-top: 6pt; }
  h1 { font-size: 17pt; font-weight: 700; margin: 20pt 0 5pt; color: #111; page-break-after: avoid; }
  h2 { font-size: 13pt; font-weight: 700; margin: 18pt 0 5pt; border-bottom: 0.5pt solid #ccc; padding-bottom: 3pt; color: #111; page-break-after: avoid; }
  h3 { font-size: 11pt; font-weight: 600; margin: 12pt 0 4pt; color: #222; page-break-after: avoid; }
  p { margin: 0 0 7pt; orphans: 3; widows: 3; }
  ul, ol { margin: 0 0 8pt 16pt; padding: 0; }
  li { margin-bottom: 3pt; }
  table { width: 100%; border-collapse: collapse; margin: 12pt 0; font-size: 9.5pt; page-break-inside: avoid; }
  th { background: #E6F4EA; font-weight: 700; padding: 5pt 8pt; border: 0.5pt solid #bbb; text-align: left; color: #1a1a1a; }
  td { padding: 4pt 8pt; border: 0.5pt solid #bbb; vertical-align: top; color: #1a1a1a; }
  tr:nth-child(even) td { background: #F8FAFB; }
  strong { font-weight: 700; }
  em { font-style: italic; }
  blockquote { border-left: 3pt solid #16A34A; margin: 8pt 0; padding: 4pt 10pt; background: #F0FDF4; }
  code { font-family: 'Courier New', monospace; font-size: 9pt; background: #F1F5F9; padding: 1pt 3pt; }
  .footer { margin-top: 24pt; padding-top: 8pt; border-top: 0.5pt solid #ccc; font-size: 8pt; color: #888; }
  .contexto { margin-top: 20pt; padding: 8pt 12pt; border: 0.5pt solid #ddd; border-radius: 4pt; font-size: 9pt; color: #666; }
</style>
</head>
<body>
<div class="page">
  <div class="header">
    <div class="header-name">${cand?.nomeUrna || cand?.nomeCompleto || "Candidato"}</div>
    <div class="header-sub">${[cand?.partido, cargo, cand?.municipio && cand?.uf ? `${cand.municipio}/${cand.uf}` : ""].filter(Boolean).join(" · ")}</div>
    <div class="header-date">Relatório gerado em ${dataFormatada} — Mobiliza 2026</div>
  </div>
  ${conteudoHtml}
  ${relatorio.contextoAdicional ? `<div class="contexto"><strong>Contexto adicional:</strong> ${relatorio.contextoAdicional}</div>` : ""}
  <div class="footer">Mobiliza 2026 · Relatório de Estratégia Política · Gerado automaticamente por IA</div>
</div>
</body>
</html>`;

    let browser;
    try {
      browser = await puppeteer.launch({
        executablePath: "/usr/bin/google-chrome",
        args: ["--no-sandbox", "--disable-setuid-sandbox", "--disable-dev-shm-usage"],
        headless: true,
      });
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: "networkidle0" });
      const pdf = await page.pdf({
        format: "A4",
        printBackground: true,
        margin: { top: "0", right: "0", bottom: "0", left: "0" },
      });
      await browser.close();

      const filename = `relatorio-${id}.pdf`;
      c.header("Content-Type", "application/pdf");
      c.header("Content-Disposition", `attachment; filename="${filename}"`);
      return c.body(pdf as unknown as ReadableStream);
    } catch (err: any) {
      if (browser) await browser.close().catch(() => {});
      console.error("PDF generation error:", err);
      return c.json({ error: "Erro ao gerar PDF." }, 500);
    }
  })
  .get("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    const rows = await db.select().from(schema.relatoriosIa)
      .where(eq(schema.relatoriosIa.id, id));
    if (!rows.length) return c.json({ error: "Não encontrado" }, 404);
    return c.json({ relatorio: rows[0] }, 200);
  })
  .post("/gerar", async (c) => {
    const body = await c.req.json();
    const contextoAdicional = body.contextoAdicional ?? "";

    let cand: any;
    try {
      cand = await getCandidato();
    } catch {
      return c.json({ error: "Candidato não cadastrado. Configure os dados do candidato primeiro." }, 400);
    }

    if (!cand.cargo || !cand.uf || !cand.municipio) {
      return c.json({ error: "Preencha o cargo pretendido, UF e município do candidato antes de gerar o relatório." }, 400);
    }

    const prompt = buildPrompt(cand, contextoAdicional);

    let conteudoMd: string;
    try {
      const model = await getAiModel();
      const result = await generateText({ model, prompt, maxTokens: 4096 });
      conteudoMd = result.text;
    } catch (err: any) {
      console.error("AI error:", err);
      const raw = err?.message ?? String(err);
      let msg: string;
      if (raw.includes("quota") || raw.includes("RESOURCE_EXHAUSTED") || raw.includes("429")) {
        msg = "Quota da API esgotada. Vá em Configurações → IA e troque o modelo para 'IA Interna (padrão)' ou aguarde a quota resetar.";
      } else if (raw.includes("Unauthenticated") || raw.includes("401") || raw.includes("invalid_api_key") || raw.includes("API key")) {
        msg = "Chave de API inválida ou não configurada. Verifique em Configurações → IA.";
      } else if (raw.includes("not found") || raw.includes("404") || raw.includes("NOT_FOUND")) {
        msg = "Modelo de IA não encontrado. Troque o modelo em Configurações → IA.";
      } else {
        msg = `Erro ao chamar o modelo de IA: ${raw.slice(0, 200)}`;
      }
      return c.json({ error: msg }, 500);
    }

    if (!conteudoMd) {
      return c.json({ error: "IA não retornou conteúdo. Tente novamente." }, 500);
    }

    const cargo = CARGOS_MAP[cand.cargo ?? ""] ?? cand.cargo;
    const titulo = `Estratégia ${cargo} — ${cand.municipio}/${cand.uf} · ${new Date().toLocaleDateString("pt-BR")}`;

    const [saved] = await db.insert(schema.relatoriosIa).values({
      candidatoId: cand.id,
      titulo,
      contextoAdicional: contextoAdicional || null,
      conteudoMd,
    }).returning();

    return c.json({ relatorio: saved }, 201);
  })
  .delete("/:id", async (c) => {
    const id = Number(c.req.param("id"));
    await db.delete(schema.relatoriosIa).where(eq(schema.relatoriosIa.id, id));
    return c.json({ success: true }, 200);
  });
