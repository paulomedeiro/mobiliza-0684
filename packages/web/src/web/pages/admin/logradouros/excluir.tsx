import { apiFetch } from "../../../lib/api";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Button from "../../../components/ui/Button";
import { AlertTriangle } from "lucide-react";

export default function LogradouroExcluirPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const { data, isLoading } = useQuery({
    queryKey: ["logradouros", id],
    queryFn: async () => (await apiFetch(`/api/logradouros/${id}`)).json(),
  });

  const deleteMut = useMutation({
    mutationFn: async () => apiFetch(`/api/logradouros/${id}`, { method: "DELETE" }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["logradouros"] }); navigate("/admin/logradouros"); },
  });

  const l = data?.logradouro;

  return (
    <FormLayout title="Excluir Logradouro" backTo="/admin/logradouros">
      <div className="rounded-xl border p-6 shadow-sm text-center flex flex-col items-center gap-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
        <div className="w-14 h-14 rounded-full flex items-center justify-center" style={{ background: "#FEF2F2" }}>
          <AlertTriangle size={26} style={{ color: "#EF4444" }} />
        </div>

        {isLoading ? (
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</p>
        ) : l ? (
          <>
            <div>
              <p className="font-semibold text-base mb-1" style={{ color: "var(--text)" }}>Confirmar exclusão</p>
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Você está prestes a excluir:</p>
            </div>
            <div className="rounded-lg px-4 py-3 text-sm w-full text-left"
              style={{ background: "var(--bg)", borderColor: "var(--border)" }}>
              <p className="font-medium" style={{ color: "var(--text)" }}>{l.logradouro}</p>
              <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
                {l.bairro} · {l.localidade}/{l.uf} · CEP {l.cep}
              </p>
            </div>
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Esta ação não pode ser desfeita. Grupos vinculados perderão o endereço.
            </p>
          </>
        ) : (
          <p className="text-sm text-red-600">Logradouro não encontrado.</p>
        )}

        <div className="flex gap-3">
          <Button variant="outline" onClick={() => navigate("/admin/logradouros")}>Cancelar</Button>
          <Button variant="danger" loading={deleteMut.isPending} onClick={() => deleteMut.mutate()}>
            Excluir logradouro
          </Button>
        </div>
      </div>
    </FormLayout>
  );
}
