import { apiFetch } from "../../../lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Button from "../../../components/ui/Button";
import TagBadge from "../../../components/ui/TagBadge";
import { AlertTriangle } from "lucide-react";

export default function TagExcluirPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["tags", id],
    queryFn: async () => (await apiFetch(`/api/tags/${id}`)).json(),
  });

  const deleteMut = useMutation({
    mutationFn: async () => apiFetch(`/api/tags/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tags"] }); navigate("/admin/tags"); },
  });

  const tag = data?.tag;

  return (
    <FormLayout title="Excluir Tag" backTo="/admin/tags">
      <div className="rounded-xl border p-6 shadow-sm text-center flex flex-col items-center gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "#FEF2F2" }}>
          <AlertTriangle size={26} style={{ color: "#EF4444" }} />
        </div>

        {isLoading ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</p>
        ) : tag ? (
          <>
            <div>
              <p className="font-semibold text-base mb-2" style={{ color: "var(--text)" }}>
                Confirmar exclusão
              </p>
              <p className="text-sm mb-3" style={{ color: "var(--text-muted)" }}>
                Você está prestes a excluir a tag:
              </p>
              <TagBadge nome={tag.nome} cor={tag.cor} />
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Esta ação não pode ser desfeita. A tag será removida de todos os apoiadores.
            </p>
          </>
        ) : (
          <p className="text-sm text-red-600">Tag não encontrada.</p>
        )}

        <div className="flex gap-3 mt-2">
          <Button variant="outline" onClick={() => navigate("/admin/tags")}>Cancelar</Button>
          <Button variant="danger" loading={deleteMut.isPending} onClick={() => deleteMut.mutate()}>
            Excluir tag
          </Button>
        </div>
      </div>
    </FormLayout>
  );
}
