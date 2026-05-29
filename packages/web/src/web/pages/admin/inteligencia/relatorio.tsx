import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import AdminLayout from "../../../components/AdminLayout";
import Button from "../../../components/ui/Button";
import { apiFetch } from "../../../lib/api";
import { BrainCircuit, FileText, Trash2, Download, AlertTriangle, ChevronLeft, Clock } from "lucide-react";

const CARGOS_MAP: Record<string, string> = {
  dep_federal: "Deputado(a) Federal",
  dep_estadual: "Deputado(a) Estadual",
  dep_distrital: "Deputado(a) Distrital",
  senador: "Senador(a)",
  governador: "Governador(a)",
  presidente: "Presidente da República",
  vereador: "Vereador(a)",
  prefeito: "Prefeito(a)",
};

export default function RelatorioPage() {
  const qc = useQueryClient();
  const [contexto, setContexto] = useState("");
  const [activeRelatorio, setActiveRelatorio] = useState<any>(null);
  const [view, setView] = useState<"gerar" | "ver">("gerar");
  const [exportando, setExportando] = useState(false);

  const { data: candData } = useQuery({
    queryKey: ["candidato"],
    queryFn: async () => (await apiFetch("/api/candidato")).json(),
  });

  const { data: histData, isLoading: histLoading } = useQuery({
    queryKey: ["relatorios"],
    queryFn: async () => (await apiFetch("/api/relatorios")).json(),
  });

  const gerarMut = useMutation({
    mutationFn: async () => {
      const res = await apiFetch("/api/relatorios/gerar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ contextoAdicional: contexto }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error ?? "Erro desconhecido");
      return data;
    },
    onSuccess: (data) => {
      setActiveRelatorio(data.relatorio);
      setView("ver");
      qc.invalidateQueries({ queryKey: ["relatorios"] });
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      await apiFetch(`/api/relatorios/${id}`, { method: "DELETE" });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["relatorios"] });
      if (activeRelatorio && activeRelatorio.id === deleteMut.variables) {
        setActiveRelatorio(null);
        setView("gerar");
      }
    },
  });

  const loadRelatorio = async (id: number) => {
    const res = await apiFetch(`/api/relatorios/${id}`);
    const data = await res.json();
    setActiveRelatorio(data.relatorio);
    setView("ver");
  };

  const handleExportPdf = async () => {
    if (!activeRelatorio) return;
    setExportando(true);
    try {
      const res = await apiFetch(`/api/relatorios/${activeRelatorio.id}/pdf`);
      if (!res.ok) throw new Error("Erro ao gerar PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `relatorio-${activeRelatorio.id}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
    } catch {
      alert("Erro ao exportar PDF. Tente novamente.");
    } finally {
      setExportando(false);
    }
  };

  const cand = candData?.candidato;
  const cargo = cand?.cargo ? CARGOS_MAP[cand.cargo] ?? cand.cargo : null;
  const missingFields = cand && (!cand.cargo || !cand.uf || !cand.municipio);

  const relatorios: any[] = histData?.relatorios ?? [];

  return (
    <AdminLayout title="Inteligência Eleitoral">
      {/* Screen prose styles */}
      <style>{`
        .prose h1 { font-size: 1.5rem; font-weight: 700; margin: 1.5rem 0 0.5rem; color: var(--text); }
        .prose h2 { font-size: 1.2rem; font-weight: 700; margin: 1.5rem 0 0.5rem; color: var(--text); border-bottom: 1px solid var(--border); padding-bottom: 0.25rem; }
        .prose h3 { font-size: 1rem; font-weight: 600; margin: 1rem 0 0.25rem; color: var(--text); }
        .prose p { margin: 0.5rem 0; line-height: 1.7; color: var(--text); font-size: 0.875rem; }
        .prose ul { margin-left: 1.25rem; margin-top: 0.5rem; margin-bottom: 0.5rem; list-style: disc; }
        .prose ol { margin-left: 1.25rem; margin-top: 0.5rem; margin-bottom: 0.5rem; list-style: decimal; }
        .prose li { margin-bottom: 0.25rem; font-size: 0.875rem; color: var(--text); }
        .prose strong { font-weight: 600; }
        .prose table { width: 100%; border-collapse: collapse; margin: 1rem 0; font-size: 0.8rem; }
        .prose th { background: #F0FDF4; font-weight: 600; padding: 0.5rem 0.75rem; border: 1px solid var(--border); color: var(--text); text-align: left; }
        .prose td { padding: 0.4rem 0.75rem; border: 1px solid var(--border); color: var(--text); vertical-align: top; }
        .prose tr:nth-child(even) td { background: #F9FAFB; }
        .prose blockquote { border-left: 3px solid var(--primary, #16A34A); margin: 0.75rem 0; padding: 0.25rem 0.75rem; background: #F0FDF4; border-radius: 0 4px 4px 0; }
        .prose code { font-family: monospace; font-size: 0.8rem; background: #F1F5F9; padding: 0.1rem 0.3rem; border-radius: 3px; }
      `}</style>

      <div className="flex gap-6 no-print">
        {/* Left panel */}
        <div className="w-72 flex-shrink-0 space-y-4">

          {/* Candidato card */}
          <div className="rounded-xl border shadow-sm overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "var(--border)" }}>
              <BrainCircuit size={14} style={{ color: "var(--primary)" }} />
              <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>Candidato</span>
            </div>
            <div className="p-4">
              {!cand ? (
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>Carregando...</p>
              ) : (
                <div className="space-y-2">
                  <div className="flex items-center gap-3">
                    {cand.logoPartidoUrl && (
                      <img src={cand.logoPartidoUrl} alt="Logo partido" className="w-10 h-10 object-contain flex-shrink-0" />
                    )}
                    <div>
                      <p className="font-semibold text-sm" style={{ color: "var(--text)" }}>{cand.nomeUrna || cand.nomeCompleto || "—"}</p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>{cand.partido || "Sem partido"} {cand.numeroUrna ? `· Nº ${cand.numeroUrna}` : ""}</p>
                    </div>
                  </div>
                  <div className="space-y-1 pt-1">
                    {cargo && <p className="text-xs"><span className="font-medium">Cargo:</span> {cargo}</p>}
                    {cand.municipio && cand.uf && <p className="text-xs"><span className="font-medium">Local:</span> {cand.municipio}/{cand.uf}</p>}
                    {cand.genero && <p className="text-xs"><span className="font-medium">Gênero:</span> {cand.genero}</p>}
                    {cand.corRaca && <p className="text-xs"><span className="font-medium">Raça:</span> {cand.corRaca}</p>}
                  </div>
                  {missingFields && (
                    <div className="flex items-start gap-1.5 p-2 rounded-lg mt-2" style={{ background: "#FEF3C7" }}>
                      <AlertTriangle size={12} className="mt-0.5 flex-shrink-0" style={{ color: "#D97706" }} />
                      <p className="text-xs" style={{ color: "#92400E" }}>
                        Preencha <strong>cargo</strong>, <strong>UF</strong> e <strong>município</strong> no cadastro do candidato antes de gerar.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Generate panel */}
          <div className="rounded-xl border shadow-sm overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="px-4 py-3 border-b" style={{ borderColor: "var(--border)" }}>
              <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>Gerar novo relatório</span>
            </div>
            <div className="p-4 space-y-3">
              <div>
                <label className="block text-xs font-medium mb-1" style={{ color: "var(--text)" }}>Contexto adicional</label>
                <textarea
                  value={contexto}
                  onChange={e => setContexto(e.target.value)}
                  rows={4}
                  placeholder="Ex: foco em pauta ambiental, base eleitoral no interior, alinhamento com governador X..."
                  className="w-full px-3 py-2 rounded-lg text-xs border outline-none resize-none transition-colors focus:ring-2 focus:ring-green-500/20"
                  style={{ borderColor: "var(--border)", color: "var(--text)", background: "#fff" }}
                />
              </div>
              <Button
                onClick={() => gerarMut.mutate()}
                loading={gerarMut.isPending}
                disabled={!!missingFields || !cand}
                className="w-full"
              >
                <BrainCircuit size={14} />
                {gerarMut.isPending ? "Gerando... (pode levar ~1 min)" : "Gerar Relatório com IA"}
              </Button>
              {gerarMut.isError && (
                <p className="text-xs text-red-600 bg-red-50 px-2 py-1.5 rounded">{(gerarMut.error as Error).message}</p>
              )}
            </div>
          </div>

          {/* History */}
          <div className="rounded-xl border shadow-sm overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="px-4 py-3 border-b flex items-center gap-2" style={{ borderColor: "var(--border)" }}>
              <Clock size={13} style={{ color: "var(--text-muted)" }} />
              <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>Histórico</span>
            </div>
            <div className="p-2">
              {histLoading ? (
                <p className="text-xs px-2 py-2" style={{ color: "var(--text-muted)" }}>Carregando...</p>
              ) : relatorios.length === 0 ? (
                <p className="text-xs px-2 py-2" style={{ color: "var(--text-muted)" }}>Nenhum relatório gerado ainda.</p>
              ) : (
                <div className="space-y-1">
                  {relatorios.map((r: any) => (
                    <div key={r.id}
                      className="flex items-start justify-between gap-1 p-2 rounded-lg cursor-pointer hover:bg-gray-50 transition-colors group"
                      onClick={() => loadRelatorio(r.id)}
                      style={{ background: activeRelatorio?.id === r.id ? "#F0FDF4" : undefined }}>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium truncate" style={{ color: "var(--text)" }}>{r.titulo}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {new Date(r.createdAt).toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" })}
                        </p>
                        {r.contextoAdicional && (
                          <p className="text-xs truncate mt-0.5" style={{ color: "var(--text-muted)" }}>"{r.contextoAdicional}"</p>
                        )}
                      </div>
                      <button
                        onClick={e => { e.stopPropagation(); deleteMut.mutate(r.id); }}
                        className="p-1 rounded hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0"
                      >
                        <Trash2 size={11} style={{ color: "var(--danger, #DC2626)" }} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Main area */}
        <div className="flex-1 min-w-0">
          {view === "gerar" && !gerarMut.isPending && (
            <div className="rounded-xl border shadow-sm flex flex-col items-center justify-center py-20"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <BrainCircuit size={40} style={{ color: "var(--text-muted)", opacity: 0.3 }} />
              <p className="mt-4 text-sm font-medium" style={{ color: "var(--text-muted)" }}>Nenhum relatório selecionado</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Gere um novo relatório ou selecione um do histórico
              </p>
            </div>
          )}

          {gerarMut.isPending && (
            <div className="rounded-xl border shadow-sm flex flex-col items-center justify-center py-20"
              style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin mb-4" />
              <p className="text-sm font-medium" style={{ color: "var(--text)" }}>Gerando relatório com IA...</p>
              <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                Pesquisando dados eleitorais e elaborando estratégia. Pode levar até 1 minuto.
              </p>
            </div>
          )}

          {view === "ver" && activeRelatorio && (
            <div className="rounded-xl border shadow-sm overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
              {/* Toolbar */}
              <div className="px-5 py-3 border-b flex items-center justify-between gap-3"
                style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center gap-2 min-w-0">
                  <FileText size={14} style={{ color: "var(--primary)" }} />
                  <span className="text-sm font-semibold truncate" style={{ color: "var(--text)" }}>
                    {activeRelatorio.titulo}
                  </span>
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button variant="outline" size="sm" onClick={() => { setView("gerar"); }}>
                    <ChevronLeft size={13} /> Voltar
                  </Button>
                  <Button size="sm" onClick={handleExportPdf} loading={exportando}>
                    <Download size={13} /> {exportando ? "Gerando PDF..." : "Exportar PDF"}
                  </Button>
                </div>
              </div>

              {/* Report content */}
              <div className="p-6 overflow-y-auto" style={{ maxHeight: "calc(100vh - 200px)" }}>
                <div className="prose">
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      table: ({ node, ...props }) => (
                        <div className="overflow-x-auto my-4">
                          <table className="w-full" style={{ borderCollapse: "collapse" }} {...props} />
                        </div>
                      ),
                      thead: ({ node, ...props }) => (
                        <thead style={{ background: "#F0FDF4" }} {...props} />
                      ),
                      th: ({ node, ...props }) => (
                        <th style={{ padding: "0.5rem 0.75rem", border: "1px solid var(--border)", fontWeight: 600, fontSize: "0.8rem", color: "var(--text)", textAlign: "left" }} {...props} />
                      ),
                      td: ({ node, ...props }) => (
                        <td style={{ padding: "0.4rem 0.75rem", border: "1px solid var(--border)", fontSize: "0.8rem", color: "var(--text)", verticalAlign: "top" }} {...props} />
                      ),
                    }}
                  >
                    {activeRelatorio.conteudoMd}
                  </ReactMarkdown>
                </div>

                {activeRelatorio.contextoAdicional && (
                  <div className="mt-6 p-3 rounded-lg border text-xs" style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
                    <strong>Contexto adicional informado:</strong> {activeRelatorio.contextoAdicional}
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
