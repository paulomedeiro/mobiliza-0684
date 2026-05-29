import { apiFetch } from "../../../lib/api";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import ColorPicker from "../../../components/ui/ColorPicker";
import TagBadge from "../../../components/ui/TagBadge";

const DEFAULT_COLOR = "#16A34A";

export default function TagFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const [nome, setNome] = useState("");
  const [cor, setCor] = useState(DEFAULT_COLOR);
  const [error, setError] = useState("");

  const { data: tagData } = useQuery({
    queryKey: ["tags", id],
    queryFn: async () => (await apiFetch(`/api/tags/${id}`)).json(),
    enabled: isEdit,
  });

  useEffect(() => {
    if (tagData?.tag) {
      setNome(tagData.tag.nome);
      setCor(tagData.tag.cor);
    }
  }, [tagData]);

  const createMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch("/api/tags", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tags"] }); navigate("/admin/tags"); },
    onError: () => setError("Erro ao salvar tag."),
  });

  const updateMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch(`/api/tags/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["tags"] }); navigate("/admin/tags"); },
    onError: () => setError("Erro ao salvar tag."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!nome.trim()) { setError("Nome obrigatório."); return; }
    const body = { nome: nome.trim(), cor };
    if (isEdit) updateMut.mutate(body);
    else createMut.mutate(body);
  };

  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <FormLayout
      title={isEdit ? "Editar Tag" : "Nova Tag"}
      backTo="/admin/tags"
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="rounded-xl border p-5 shadow-sm space-y-5"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>

          <Input
            label="Nome da tag"
            value={nome}
            onChange={e => setNome(e.target.value)}
            placeholder="Ex: Liderança, Voluntário..."
            required
          />

          <div>
            <label className="text-xs font-semibold block mb-3" style={{ color: "var(--text)" }}>
              Cor
            </label>
            <ColorPicker value={cor} onChange={setCor} />
          </div>

          {nome && (
            <div>
              <label className="text-xs font-semibold block mb-2" style={{ color: "var(--text)" }}>
                Pré-visualização
              </label>
              <TagBadge nome={nome || "Tag"} cor={cor} />
            </div>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={() => navigate("/admin/tags")}>
            Cancelar
          </Button>
          <Button type="submit" loading={isPending}>
            {isEdit ? "Salvar alterações" : "Criar tag"}
          </Button>
        </div>
      </form>
    </FormLayout>
  );
}
