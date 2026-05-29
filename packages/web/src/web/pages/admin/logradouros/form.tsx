import { apiFetch } from "../../../lib/api";
import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Input from "../../../components/ui/Input";
import { Select } from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import { Search } from "lucide-react";

const UF_LIST = ["AC","AL","AM","AP","BA","CE","DF","ES","GO","MA","MG","MS","MT","PA","PB","PE","PI","PR","RJ","RN","RO","RR","RS","SC","SE","SP","TO"];
const empty = { logradouro: "", bairro: "", localidade: "", uf: "", cep: "", latitude: "", longitude: "" };

export default function LogradouroFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const [form, setForm] = useState<any>(empty);
  const [cepSearch, setCepSearch] = useState("");
  const [cepLoading, setCepLoading] = useState(false);
  const [error, setError] = useState("");

  const { data } = useQuery({
    queryKey: ["logradouros", id],
    queryFn: async () => (await apiFetch(`/api/logradouros/${id}`)).json(),
    enabled: isEdit,
  });

  useEffect(() => {
    if (data?.logradouro) {
      const l = data.logradouro;
      setForm({ ...l, latitude: l.latitude ?? "", longitude: l.longitude ?? "" });
    }
  }, [data]);

  const createMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch("/api/logradouros", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["logradouros"] }); navigate("/admin/logradouros"); },
    onError: () => setError("Erro ao salvar."),
  });

  const updateMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch(`/api/logradouros/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["logradouros"] }); navigate("/admin/logradouros"); },
    onError: () => setError("Erro ao salvar."),
  });

  const buscarCep = async () => {
    if (!cepSearch) return;
    setCepLoading(true);
    try {
      const res = await apiFetch(`/api/logradouros/cep/${cepSearch.replace(/\D/g, "")}`);
      const data = await res.json();
      if (data.logradouro) {
        setForm((f: any) => ({
          ...f,
          ...data.logradouro,
          latitude: data.logradouro.latitude ?? "",
          longitude: data.logradouro.longitude ?? "",
        }));
      }
    } finally {
      setCepLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const body = {
      ...form,
      latitude: form.latitude !== "" ? Number(form.latitude) : null,
      longitude: form.longitude !== "" ? Number(form.longitude) : null,
    };
    if (isEdit) updateMut.mutate(body);
    else createMut.mutate(body);
  };

  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <FormLayout
      title={isEdit ? "Editar Logradouro" : "Novo Logradouro"}
      backTo="/admin/logradouros"
    >
      <div className="rounded-xl border p-5 shadow-sm space-y-4"
        style={{ background: "var(--surface)", borderColor: "var(--border)" }}>

        {/* CEP quick lookup */}
        <div>
          <label className="text-xs font-semibold block mb-1.5" style={{ color: "var(--text)" }}>
            Buscar por CEP (ViaCEP)
          </label>
          <div className="flex gap-2">
            <input
              value={cepSearch}
              onChange={e => setCepSearch(e.target.value)}
              placeholder="00000-000"
              className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
              style={{ borderColor: "var(--border)" }}
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), buscarCep())}
            />
            <Button type="button" onClick={buscarCep} loading={cepLoading} size="sm">
              <Search size={14} /> Buscar
            </Button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="CEP"
              value={form.cep}
              onChange={e => setForm({ ...form, cep: e.target.value })}
              placeholder="00000-000"
              required
            />
            <Select
              label="UF"
              value={form.uf}
              onChange={e => setForm({ ...form, uf: e.target.value })}
              required
            >
              <option value="">Selecione</option>
              {UF_LIST.map(uf => <option key={uf} value={uf}>{uf}</option>)}
            </Select>
          </div>

          <Input
            label="Logradouro"
            value={form.logradouro}
            onChange={e => setForm({ ...form, logradouro: e.target.value })}
            required
          />

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Bairro"
              value={form.bairro}
              onChange={e => setForm({ ...form, bairro: e.target.value })}
              required
            />
            <Input
              label="Cidade"
              value={form.localidade}
              onChange={e => setForm({ ...form, localidade: e.target.value })}
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={form.latitude}
              onChange={e => setForm({ ...form, latitude: e.target.value })}
              placeholder="-23.5505"
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={form.longitude}
              onChange={e => setForm({ ...form, longitude: e.target.value })}
              placeholder="-46.6333"
            />
          </div>

          {error && (
            <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
          )}

          <div className="flex justify-end gap-3 pt-2">
            <Button variant="outline" type="button" onClick={() => navigate("/admin/logradouros")}>
              Cancelar
            </Button>
            <Button type="submit" loading={isPending}>
              {isEdit ? "Salvar alterações" : "Criar logradouro"}
            </Button>
          </div>
        </form>
      </div>
    </FormLayout>
  );
}
