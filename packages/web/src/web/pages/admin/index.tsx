import { apiFetch } from "../../lib/api";
import AdminLayout from "../../components/AdminLayout";
import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { MapPin, Users, UsersRound, TrendingUp, Tag, Trophy } from "lucide-react";
import TagBadge from "../../components/ui/TagBadge";

export default function AdminDashboard() {
  const logradouros = useQuery({ queryKey: ["logradouros"], queryFn: async () => (await apiFetch("/api/logradouros")).json() });
  const apoiadores = useQuery({ queryKey: ["apoiadores"], queryFn: async () => (await apiFetch("/api/apoiadores")).json() });
  const grupos = useQuery({ queryKey: ["grupos"], queryFn: async () => (await apiFetch("/api/grupos")).json() });
  const tags = useQuery({ queryKey: ["tags"], queryFn: async () => (await apiFetch("/api/tags")).json() });

  const PAGE_SIZE = 10;
  const [rankingPage, setRankingPage] = useState(0);

  const rankingData = useMemo(() => {
    const all: any[] = apoiadores.data?.apoiadores ?? [];
    const counts: Record<number, number> = {};
    for (const a of all) {
      if (a.liderancaId) counts[a.liderancaId] = (counts[a.liderancaId] ?? 0) + 1;
    }
    return all
      .filter(a => (counts[a.id] ?? 0) > 0)
      .map(a => ({ ...a, indicacoes: counts[a.id] }))
      .sort((a, b) => b.indicacoes - a.indicacoes);
  }, [apoiadores.data]);

  const totalPages = Math.ceil(rankingData.length / PAGE_SIZE);
  const rankingPage_ = Math.min(rankingPage, Math.max(0, totalPages - 1));
  const rankingSlice = rankingData.slice(rankingPage_ * PAGE_SIZE, (rankingPage_ + 1) * PAGE_SIZE);

  const cards = [
    { label: "Logradouros", value: logradouros.data?.logradouros?.length ?? 0, icon: MapPin, color: "#16A34A" },
    { label: "Apoiadores", value: apoiadores.data?.apoiadores?.length ?? 0, icon: Users, color: "#2563EB" },
    { label: "Grupos", value: grupos.data?.grupos?.length ?? 0, icon: UsersRound, color: "#7C3AED" },
    { label: "Grupos Ativos", value: grupos.data?.grupos?.filter((g: any) => g.linkWhatsapp).length ?? 0, icon: TrendingUp, color: "#D97706" },
    { label: "Tags", value: tags.data?.tags?.length ?? 0, icon: Tag, color: "#EC4899" },
  ];

  return (
    <AdminLayout title="Dashboard">
      <div className="mb-6">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Bem-vindo ao painel de controle do Mobiliza 2026.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 mb-8">
        {cards.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="rounded-xl p-5 shadow-sm border flex items-center gap-4"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className="w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0"
              style={{ background: `${color}18` }}>
              <Icon size={20} style={{ color }} />
            </div>
            <div>
              <p className="text-2xl font-bold" style={{ color: "var(--text)" }}>
                {value}
              </p>
              <p className="text-xs font-medium" style={{ color: "var(--text-muted)" }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Recent Groups */}
      <div className="rounded-xl border shadow-sm mb-6" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Grupos Recentes</h2>
        </div>
        <div className="p-4">
          {grupos.isLoading ? (
            <div className="flex items-center gap-2 text-sm py-4" style={{ color: "var(--text-muted)" }}>
              <span className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              Carregando...
            </div>
          ) : grupos.data?.grupos?.length === 0 ? (
            <p className="text-sm py-4" style={{ color: "var(--text-muted)" }}>Nenhum grupo cadastrado ainda.</p>
          ) : (
            <div className="space-y-2">
              {grupos.data?.grupos?.slice(0, 5).map((g: any) => (
                <div key={g.id} className="flex items-center justify-between p-3 rounded-lg hover:bg-gray-50 transition-colors">
                  <div>
                    <p className="font-medium text-sm" style={{ color: "var(--text)" }}>{g.nomeGrupo}</p>
                    <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {g.responsaveis?.length ?? 0} responsável(is) · /g/{g.slug}
                    </p>
                  </div>
                  {g.linkWhatsapp && (
                    <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#DCFCE7", color: "#16A34A" }}>
                      Ativo
                    </span>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      {/* Ranking de Indicações */}
      <div className="rounded-xl border shadow-sm" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="px-6 py-4 border-b flex items-center gap-2" style={{ borderColor: "var(--border)" }}>
          <Trophy size={15} style={{ color: "#D97706" }} />
          <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Ranking de Indicações</h2>
        </div>
        <div className="p-4">
          {apoiadores.isLoading ? (
            <div className="flex items-center gap-2 text-sm py-4" style={{ color: "var(--text-muted)" }}>
              <span className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
              Carregando...
            </div>
          ) : rankingData.length === 0 ? (
            <p className="text-sm py-4" style={{ color: "var(--text-muted)" }}>Nenhum apoiador com indicações ainda.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr style={{ borderBottom: "1px solid var(--border)" }}>
                    <th className="text-left pb-2 pr-4 font-medium text-xs w-8" style={{ color: "var(--text-muted)" }}>#</th>
                    <th className="text-left pb-2 pr-4 font-medium text-xs" style={{ color: "var(--text-muted)" }}>Nome</th>
                    <th className="text-left pb-2 pr-4 font-medium text-xs" style={{ color: "var(--text-muted)" }}>Tags</th>
                    <th className="text-right pb-2 font-medium text-xs" style={{ color: "var(--text-muted)" }}>Indicações</th>
                  </tr>
                </thead>
                <tbody>
                  {rankingSlice.map((a: any, i: number) => {
                    const globalIndex = rankingPage_ * PAGE_SIZE + i;
                    const pos = globalIndex === 0 ? "🥇" : globalIndex === 1 ? "🥈" : globalIndex === 2 ? "🥉" : String(globalIndex + 1);
                    return (
                      <tr key={a.id} className="border-b last:border-0 hover:bg-gray-50 transition-colors"
                        style={{ borderColor: "var(--border)" }}>
                        <td className="py-3 pr-4 text-xs font-bold w-8" style={{ color: "var(--text-muted)" }}>{pos}</td>
                        <td className="py-3 pr-4 font-medium" style={{ color: "var(--text)" }}>{a.nome}</td>
                        <td className="py-3 pr-4">
                          <div className="flex flex-wrap gap-1">
                            {a.tags?.length > 0
                              ? a.tags.map((t: any) => <TagBadge key={t.id} nome={t.nome} cor={t.cor} size="sm" />)
                              : <span style={{ color: "var(--text-muted)" }}>—</span>}
                          </div>
                        </td>
                        <td className="py-3 text-right">
                          <span className="inline-flex items-center justify-center min-w-[2rem] px-2 py-0.5 rounded-full text-xs font-bold"
                            style={{ background: "#DBEAFE", color: "#2563EB" }}>
                            {a.indicacoes}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {totalPages > 1 && (
                <div className="flex items-center justify-between pt-3 mt-1 border-t" style={{ borderColor: "var(--border)" }}>
                  <button
                    onClick={() => setRankingPage(p => Math.max(0, p - 1))}
                    disabled={rankingPage_ === 0}
                    className="text-xs px-3 py-1.5 rounded-lg border disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  >
                    ← Anterior
                  </button>
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    Página {rankingPage_ + 1} de {totalPages}
                  </span>
                  <button
                    onClick={() => setRankingPage(p => Math.min(totalPages - 1, p + 1))}
                    disabled={rankingPage_ === totalPages - 1}
                    className="text-xs px-3 py-1.5 rounded-lg border disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors"
                    style={{ borderColor: "var(--border)", color: "var(--text)" }}
                  >
                    Próxima →
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
