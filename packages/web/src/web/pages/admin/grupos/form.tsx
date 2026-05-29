import { apiFetch } from "../../../lib/api";
import { useState, useEffect, lazy, Suspense } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import { Search, X } from "lucide-react";

const MapPicker = lazy(() => import("../../../components/MapPicker"));

const empty = {
  nomeGrupo: "",
  linkWhatsapp: "",
  logradouroId: "",
  complemento: "",
  latitude: null as number | null,
  longitude: null as number | null,
  responsavelIds: [] as number[],
};

export default function GrupoFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const [form, setForm] = useState<any>(empty);
  const [cepSearch, setCepSearch] = useState("");
  const [cepLoading, setCepLoading] = useState(false);
  const [error, setError] = useState("");

  const { data: grupoData } = useQuery({
    queryKey: ["grupos", id],
    queryFn: async () => (await apiFetch(`/api/grupos/${id}`)).json(),
    enabled: isEdit,
  });

  const { data: apoiadoresData } = useQuery({
    queryKey: ["apoiadores"],
    queryFn: async () => (await apiFetch("/api/apoiadores")).json(),
  });

  const { data: logradourosData } = useQuery({
    queryKey: ["logradouros"],
    queryFn: async () => (await apiFetch("/api/logradouros")).json(),
  });

  useEffect(() => {
    if (grupoData?.grupo) {
      const g = grupoData.grupo;
      setForm({
        nomeGrupo: g.nomeGrupo,
        linkWhatsapp: g.linkWhatsapp ?? "",
        logradouroId: g.logradouroId ?? "",
        complemento: g.complemento ?? "",
        latitude: g.latitude,
        longitude: g.longitude,
        responsavelIds: g.responsaveis?.map((a: any) => a.id) ?? [],
      });
    }
  }, [grupoData]);

  const createMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch("/api/grupos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["grupos"] }); navigate("/admin/grupos"); },
    onError: () => setError("Erro ao salvar grupo."),
  });

  const updateMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch(`/api/grupos/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["grupos"] }); navigate("/admin/grupos"); },
    onError: () => setError("Erro ao salvar grupo."),
  });

  const buscarCep = async () => {
    if (!cepSearch) return;
    setCepLoading(true);
    try {
      const res = await apiFetch(`/api/logradouros/cep/${cepSearch.replace(/\D/g, "")}`);
      const data = await res.json();
      if (data.logradouro) {
        const existing = logradourosData?.logradouros?.find((l: any) => l.cep === data.logradouro.cep);
        if (existing) {
          setForm((f: any) => ({ ...f, logradouroId: existing.id, latitude: existing.latitude, longitude: existing.longitude }));
        } else {
          const createRes = await apiFetch("/api/logradouros", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...data.logradouro, latitude: data.logradouro.latitude ?? null, longitude: data.logradouro.longitude ?? null }),
          });
          const created = await createRes.json();
          qc.invalidateQueries({ queryKey: ["logradouros"] });
          if (created.logradouro) {
            setForm((f: any) => ({ ...f, logradouroId: created.logradouro.id, latitude: created.logradouro.latitude, longitude: created.logradouro.longitude }));
          }
        }
      }
    } finally {
      setCepLoading(false);
    }
  };

  const toggleResponsavel = (id: number) => {
    setForm((f: any) => ({
      ...f,
      responsavelIds: f.responsavelIds.includes(id)
        ? f.responsavelIds.filter((r: number) => r !== id)
        : [...f.responsavelIds, id],
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const body = {
      ...form,
      logradouroId: form.logradouroId ? Number(form.logradouroId) : null,
    };
    if (isEdit) updateMut.mutate(body);
    else createMut.mutate(body);
  };

  const apoiadores = apoiadoresData?.apoiadores ?? [];
  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <FormLayout
      title={isEdit ? "Editar Grupo" : "Novo Grupo"}
      backTo="/admin/grupos"
    >
      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Dados básicos */}
        <div className="rounded-xl border p-5 shadow-sm space-y-4"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Informações do grupo</h2>
          <Input
            label="Nome do Grupo"
            value={form.nomeGrupo}
            onChange={e => setForm({ ...form, nomeGrupo: e.target.value })}
            required
          />
          <Input
            label="Link do WhatsApp (grupo)"
            value={form.linkWhatsapp}
            onChange={e => setForm({ ...form, linkWhatsapp: e.target.value })}
            placeholder="https://chat.whatsapp.com/..."
          />
        </div>

        {/* Responsáveis */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Responsáveis</h2>
          <div className="border rounded-lg p-3 max-h-40 overflow-y-auto space-y-1"
            style={{ borderColor: "var(--border)" }}>
            {apoiadores.length === 0 ? (
              <p className="text-xs" style={{ color: "var(--text-muted)" }}>Nenhum apoiador cadastrado.</p>
            ) : apoiadores.map((a: any) => (
              <label key={a.id} className="flex items-center gap-2 cursor-pointer text-sm hover:bg-gray-50 px-2 py-1 rounded">
                <input
                  type="checkbox"
                  checked={form.responsavelIds.includes(a.id)}
                  onChange={() => toggleResponsavel(a.id)}
                />
                {a.nome}
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{a.cpf}</span>
              </label>
            ))}
          </div>
          {form.responsavelIds.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {form.responsavelIds.map((rid: number) => {
                const a = apoiadores.find((ap: any) => ap.id === rid);
                return a ? (
                  <span key={rid} className="flex items-center gap-1 text-xs px-2 py-0.5 rounded-full"
                    style={{ background: "#DCFCE7", color: "#16A34A" }}>
                    {a.nome}
                    <button type="button" onClick={() => toggleResponsavel(rid)}>
                      <X size={10} />
                    </button>
                  </span>
                ) : null;
              })}
            </div>
          )}
        </div>

        {/* Endereço */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Endereço</h2>
          <div className="flex gap-2">
            <input
              value={cepSearch}
              onChange={e => setCepSearch(e.target.value)}
              placeholder="Buscar por CEP..."
              className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
              style={{ borderColor: "var(--border)" }}
              onKeyDown={e => e.key === "Enter" && (e.preventDefault(), buscarCep())}
            />
            <Button type="button" onClick={buscarCep} loading={cepLoading} size="sm">
              <Search size={14} /> Buscar CEP
            </Button>
          </div>
          <select
            value={form.logradouroId}
            onChange={e => {
              const lid = e.target.value;
              const l = logradourosData?.logradouros?.find((l: any) => l.id === Number(lid));
              setForm((f: any) => ({
                ...f,
                logradouroId: lid,
                latitude: l?.latitude ?? f.latitude,
                longitude: l?.longitude ?? f.longitude,
              }));
            }}
            className="w-full px-3 py-2 rounded-lg text-sm border outline-none"
            style={{ borderColor: "var(--border)", background: "#fff" }}
          >
            <option value="">Selecionar logradouro...</option>
            {(logradourosData?.logradouros ?? []).map((l: any) => (
              <option key={l.id} value={l.id}>
                {l.cep} – {l.logradouro}, {l.bairro}, {l.localidade}/{l.uf}
              </option>
            ))}
          </select>
          <Input
            label="Complemento"
            value={form.complemento}
            onChange={e => setForm({ ...form, complemento: e.target.value })}
            placeholder="Apto 101, Bloco B..."
          />
        </div>

        {/* Mapa */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Geolocalização</h2>
          <div className="grid grid-cols-2 gap-3">
            <Input
              label="Latitude"
              type="number"
              step="any"
              value={form.latitude ?? ""}
              onChange={e => setForm({ ...form, latitude: e.target.value ? Number(e.target.value) : null })}
            />
            <Input
              label="Longitude"
              type="number"
              step="any"
              value={form.longitude ?? ""}
              onChange={e => setForm({ ...form, longitude: e.target.value ? Number(e.target.value) : null })}
            />
          </div>
          <Suspense fallback={
            <div className="h-64 rounded-lg border flex items-center justify-center text-sm"
              style={{ borderColor: "var(--border)", color: "var(--text-muted)" }}>
              Carregando mapa...
            </div>
          }>
            <MapPicker
              lat={form.latitude}
              lng={form.longitude}
              onChange={(lat, lng) => setForm((f: any) => ({ ...f, latitude: lat, longitude: lng }))}
            />
          </Suspense>
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={() => navigate("/admin/grupos")}>
            Cancelar
          </Button>
          <Button type="submit" loading={isPending}>
            {isEdit ? "Salvar alterações" : "Criar grupo"}
          </Button>
        </div>
      </form>
    </FormLayout>
  );
}
