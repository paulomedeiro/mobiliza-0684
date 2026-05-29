import { apiFetch } from "../../../lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Button from "../../../components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function GrupoExcluirPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["grupos", id],
    queryFn: async () => (await apiFetch(`/api/grupos/${id}`)).json(),
  });

  const deleteMut = useMutation({
    mutationFn: async () => apiFetch(`/api/grupos/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["grupos"] }); navigate("/admin/grupos"); },
  });

  const g = data?.grupo;

  return (
    <FormLayout title="Excluir Grupo" backTo="/admin/grupos">
      <div className="rounded-xl border p-6 shadow-sm text-center flex flex-col items-center gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "#FEF2F2" }}>
          <AlertTriangle size={26} style={{ color: "#EF4444" }} />
        </div>

        {isLoading ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</p>
        ) : g ? (
          <>
            <div>
              <p className="font-semibold text-base mb-1" style={{ color: "var(--text)" }}>Confirmar exclusão</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Você está prestes a excluir:</p>
            </div>
            <div className="rounded-lg px-4 py-3 text-sm w-full text-left"
              style={{ background: "var(--bg)" }}>
              <p className="font-medium" style={{ color: "var(--text)" }}>{g.nomeGrupo}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                /g/{g.slug} · {g.responsaveis?.length ?? 0} responsável(is)
              </p>
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Esta ação não pode ser desfeita. O link público deixará de funcionar.
            </p>
          </>
        ) : (
          <p className="text-sm text-red-600">Grupo não encontrado.</p>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/admin/grupos")}>Cancelar</Button>
          <Button variant="danger" loading={deleteMut.isPending} onClick={() => deleteMut.mutate()}>
            Excluir grupo
          </Button>
        </div>
      </div>
    </FormLayout>
  );
}
