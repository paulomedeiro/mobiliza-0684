import { apiFetch } from "../../../lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "../../../components/AdminLayout";
import TagBadge from "../../../components/ui/TagBadge";
import Button from "../../../components/ui/Button";
import { Plus, Pencil, Trash2, Tag } from "lucide-react";

const DEFAULT_TAGS = [
  { nome: "Liderança", cor: "#16A34A" },
  { nome: "Voluntário", cor: "#3B82F6" },
  { nome: "Doador", cor: "#EAB308" },
  { nome: "Militante", cor: "#EF4444" },
  { nome: "Influenciador", cor: "#8B5CF6" },
  { nome: "Organizador", cor: "#F97316" },
  { nome: "Simpatizante", cor: "#6B7280" },
];

export default function TagsPage() {
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => (await apiFetch("/api/tags")).json(),
  });

  const seedMut = useMutation({
    mutationFn: async () => {
      for (const t of DEFAULT_TAGS) {
        await apiFetch("/api/tags", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(t),
        });
      }
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tags"] }),
  });

  const tags = data?.tags ?? [];

  return (
    <AdminLayout title="Tags de Apoio">
      <div className="flex items-center justify-between mb-6">
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>
          Classifique apoiadores com etiquetas coloridas.
        </p>
        <Button onClick={() => navigate("/admin/tags/novo")}>
          <Plus size={15} /> Nova Tag
        </Button>
      </div>

      {isLoading ? (
        <div className="flex items-center gap-2 text-sm py-8" style={{ color: "var(--text-muted)" }}>
          <span className="w-4 h-4 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
          Carregando...
        </div>
      ) : tags.length === 0 ? (
        <div className="rounded-xl border-2 border-dashed p-10 text-center flex flex-col items-center gap-4"
          style={{ borderColor: "var(--border)" }}>
          <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "#F0FDF4" }}>
            <Tag size={24} style={{ color: "#16A34A" }} />
          </div>
          <div>
            <p className="font-semibold text-sm mb-1" style={{ color: "var(--text)" }}>Nenhuma tag cadastrada</p>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>Crie tags para categorizar seus apoiadores.</p>
          </div>
          <div className="flex gap-3">
            <Button onClick={() => navigate("/admin/tags/novo")}>
              <Plus size={14} /> Criar primeira tag
            </Button>
            <Button variant="outline" loading={seedMut.isPending} onClick={() => seedMut.mutate()}>
              Adicionar tags padrão
            </Button>
          </div>
        </div>
      ) : (
        <div className="rounded-xl border shadow-sm overflow-hidden" style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="divide-y" style={{ borderColor: "var(--border)" }}>
            {tags.map((tag: any) => (
              <div key={tag.id} className="flex items-center justify-between px-5 py-3.5 hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <span className="w-4 h-4 rounded-full flex-shrink-0" style={{ background: tag.cor }} />
                  <TagBadge nome={tag.nome} cor={tag.cor} />
                </div>
                <div className="flex items-center gap-2">
                  <Button size="sm" variant="outline" onClick={() => navigate(`/admin/tags/${tag.id}/editar`)}>
                    <Pencil size={13} />
                  </Button>
                  <Button size="sm" variant="danger" onClick={() => navigate(`/admin/tags/${tag.id}/excluir`)}>
                    <Trash2 size={13} />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </AdminLayout>
  );
}
