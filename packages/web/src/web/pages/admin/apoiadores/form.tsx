import { apiFetch } from "../../../lib/api";
import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation, useParams } from "wouter";
import FormLayout from "../../../components/FormLayout";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import TagBadge from "../../../components/ui/TagBadge";
import { Plus, X, Search, UserCheck } from "lucide-react";

function formatCPF(v: string) {
  return v.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14);
}

const empty = {
  cpf: "",
  nome: "",
  emails: [""],
  whatsapps: [""],
  tagIds: [] as number[],
  liderancaId: null as number | null,
  liderNome: "",   // apenas para exibição — não vai no body
};

export default function ApoiadorFormPage() {
  const { id } = useParams<{ id?: string }>();
  const isEdit = !!id;
  const [, navigate] = useLocation();
  const qc = useQueryClient();

  const [form, setForm] = useState<any>(empty);
  const [error, setError] = useState("");

  // Busca para o autocomplete de líder
  const [liderSearch, setLiderSearch] = useState("");
  const [liderDropdownOpen, setLiderDropdownOpen] = useState(false);
  const liderRef = useRef<HTMLDivElement>(null);

  const { data: apoiadorData } = useQuery({
    queryKey: ["apoiadores", id],
    queryFn: async () => (await apiFetch(`/api/apoiadores/${id}`)).json(),
    enabled: isEdit,
  });

  const { data: tagsData } = useQuery({
    queryKey: ["tags"],
    queryFn: async () => (await apiFetch("/api/tags")).json(),
  });

  // Lista completa de apoiadores para o autocomplete
  const { data: todosData } = useQuery({
    queryKey: ["apoiadores"],
    queryFn: async () => (await apiFetch("/api/apoiadores")).json(),
  });

  useEffect(() => {
    if (apoiadorData?.apoiador) {
      const a = apoiadorData.apoiador;
      setForm({
        cpf: a.cpf,
        nome: a.nome,
        emails: a.emails?.length ? a.emails : [""],
        whatsapps: a.whatsapps?.length ? a.whatsapps : [""],
        tagIds: a.tags?.map((t: any) => t.id) ?? [],
        liderancaId: a.liderancaId ?? null,
        liderNome: a.lider?.nome ?? "",
      });
    }
  }, [apoiadorData]);

  // Fechar dropdown ao clicar fora
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (liderRef.current && !liderRef.current.contains(e.target as Node)) {
        setLiderDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const createMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch("/api/apoiadores", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["apoiadores"] }); navigate("/admin/apoiadores"); },
    onError: () => setError("Erro ao salvar apoiador."),
  });

  const updateMut = useMutation({
    mutationFn: async (body: any) => {
      const res = await apiFetch(`/api/apoiadores/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      return res.json();
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["apoiadores"] }); navigate("/admin/apoiadores"); },
    onError: () => setError("Erro ao salvar apoiador."),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const body = {
      cpf: form.cpf,
      nome: form.nome,
      emails: form.emails.filter((e: string) => e.trim()),
      whatsapps: form.whatsapps.filter((w: string) => w.trim()),
      tagIds: form.tagIds,
      liderancaId: form.liderancaId ?? null,
    };
    if (isEdit) updateMut.mutate(body);
    else createMut.mutate(body);
  };

  // Email helpers
  const addEmail = () => setForm((f: any) => ({ ...f, emails: [...f.emails, ""] }));
  const removeEmail = (i: number) => setForm((f: any) => ({ ...f, emails: f.emails.filter((_: any, idx: number) => idx !== i) }));
  const setEmail = (i: number, v: string) => setForm((f: any) => { const emails = [...f.emails]; emails[i] = v; return { ...f, emails }; });

  // WhatsApp helpers
  const addWA = () => setForm((f: any) => ({ ...f, whatsapps: [...f.whatsapps, ""] }));
  const removeWA = (i: number) => setForm((f: any) => ({ ...f, whatsapps: f.whatsapps.filter((_: any, idx: number) => idx !== i) }));
  const setWA = (i: number, v: string) => setForm((f: any) => { const whatsapps = [...f.whatsapps]; whatsapps[i] = v; return { ...f, whatsapps }; });

  // Tag toggle
  const toggleTag = (tagId: number) => setForm((f: any) => ({
    ...f,
    tagIds: f.tagIds.includes(tagId)
      ? f.tagIds.filter((t: number) => t !== tagId)
      : [...f.tagIds, tagId],
  }));

  // Autocomplete de líder
  const todosApoiadores: any[] = (todosData?.apoiadores ?? []).filter(
    (a: any) => !isEdit || a.id !== Number(id)  // excluir o próprio apoiador em edição
  );

  const liderFiltrados = liderSearch.trim()
    ? todosApoiadores.filter((a: any) =>
        a.nome.toLowerCase().includes(liderSearch.toLowerCase()) ||
        a.cpf.includes(liderSearch)
      ).slice(0, 8)
    : todosApoiadores.slice(0, 8);

  const selecionarLider = (a: any) => {
    setForm((f: any) => ({ ...f, liderancaId: a.id, liderNome: a.nome }));
    setLiderSearch("");
    setLiderDropdownOpen(false);
  };

  const limparLider = () => {
    setForm((f: any) => ({ ...f, liderancaId: null, liderNome: "" }));
    setLiderSearch("");
  };

  const allTags = tagsData?.tags ?? [];
  const isPending = createMut.isPending || updateMut.isPending;

  return (
    <FormLayout
      title={isEdit ? "Editar Apoiador" : "Novo Apoiador"}
      backTo="/admin/apoiadores"
    >
      <form onSubmit={handleSubmit} className="space-y-4">

        {/* Dados básicos */}
        <div className="rounded-xl border p-5 shadow-sm space-y-4"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Dados pessoais</h2>
          <Input
            label="CPF"
            value={form.cpf}
            onChange={e => setForm({ ...form, cpf: formatCPF(e.target.value) })}
            placeholder="000.000.000-00"
            maxLength={14}
            required
          />
          <Input
            label="Nome completo"
            value={form.nome}
            onChange={e => setForm({ ...form, nome: e.target.value })}
            required
          />
        </div>

        {/* Indicado por */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div>
            <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Indicado por</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Apoiador responsável por este cadastro
            </p>
          </div>

          {form.liderancaId ? (
            /* Líder selecionado — exibir badge */
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-2 px-3 py-2 rounded-lg flex-1"
                style={{ background: "#DCFCE7", border: "1px solid #86EFAC" }}>
                <UserCheck size={14} style={{ color: "#16A34A" }} />
                <span className="text-sm font-medium" style={{ color: "#15803D" }}>
                  {form.liderNome}
                </span>
              </div>
              <button
                type="button"
                onClick={limparLider}
                className="p-2 rounded-lg hover:bg-red-50 transition-colors"
                title="Remover indicação"
              >
                <X size={14} style={{ color: "var(--danger)" }} />
              </button>
            </div>
          ) : (
            /* Autocomplete */
            <div className="relative" ref={liderRef}>
              <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2"
                  style={{ color: "var(--text-muted)" }} />
                <input
                  value={liderSearch}
                  onChange={e => { setLiderSearch(e.target.value); setLiderDropdownOpen(true); }}
                  onFocus={() => setLiderDropdownOpen(true)}
                  placeholder="Buscar por nome ou CPF..."
                  className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border outline-none"
                  style={{ borderColor: "var(--border)", background: "var(--surface)" }}
                />
              </div>

              {liderDropdownOpen && liderFiltrados.length > 0 && (
                <div className="absolute z-20 w-full mt-1 rounded-xl border shadow-lg overflow-hidden"
                  style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  {liderFiltrados.map((a: any) => (
                    <button
                      key={a.id}
                      type="button"
                      onClick={() => selecionarLider(a)}
                      className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-gray-50 transition-colors"
                    >
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
                        style={{ background: "#DCFCE7", color: "#15803D" }}>
                        {a.nome.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>{a.nome}</p>
                        <p className="text-xs" style={{ color: "var(--text-muted)" }}>{a.cpf}</p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {liderDropdownOpen && liderSearch.trim() && liderFiltrados.length === 0 && (
                <div className="absolute z-20 w-full mt-1 rounded-xl border shadow-lg px-4 py-3"
                  style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>Nenhum apoiador encontrado.</p>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Emails */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Emails</h2>
          {form.emails.map((email: string, i: number) => (
            <div key={i} className="flex gap-2">
              <input
                value={email}
                onChange={e => setEmail(i, e.target.value)}
                type="email"
                placeholder="email@exemplo.com"
                className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
                style={{ borderColor: "var(--border)" }}
              />
              {form.emails.length > 1 && (
                <button type="button" onClick={() => removeEmail(i)} className="p-2 rounded-lg hover:bg-red-50">
                  <X size={14} style={{ color: "var(--danger)" }} />
                </button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addEmail}>
            <Plus size={12} /> Adicionar email
          </Button>
        </div>

        {/* WhatsApps */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>WhatsApp</h2>
          {form.whatsapps.map((wa: string, i: number) => (
            <div key={i} className="flex gap-2">
              <input
                value={wa}
                onChange={e => setWA(i, e.target.value)}
                placeholder="+55 (11) 99999-9999"
                className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
                style={{ borderColor: "var(--border)" }}
              />
              {form.whatsapps.length > 1 && (
                <button type="button" onClick={() => removeWA(i)} className="p-2 rounded-lg hover:bg-red-50">
                  <X size={14} style={{ color: "var(--danger)" }} />
                </button>
              )}
            </div>
          ))}
          <Button type="button" variant="outline" size="sm" onClick={addWA}>
            <Plus size={12} /> Adicionar WhatsApp
          </Button>
        </div>

        {/* Tags */}
        <div className="rounded-xl border p-5 shadow-sm space-y-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <h2 className="text-sm font-semibold" style={{ color: "var(--text)" }}>Tags de apoio</h2>
          {allTags.length === 0 ? (
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              Nenhuma tag cadastrada.{" "}
              <a href="/admin/tags" className="underline" style={{ color: "var(--primary)" }}>Criar tags</a>
            </p>
          ) : (
            <>
              <div className="flex flex-wrap gap-2">
                {allTags.map((tag: any) => {
                  const selected = form.tagIds.includes(tag.id);
                  return (
                    <button
                      key={tag.id}
                      type="button"
                      onClick={() => toggleTag(tag.id)}
                      className="rounded-full transition-all"
                      style={{
                        outline: selected ? `2px solid ${tag.cor}` : "2px solid transparent",
                        outlineOffset: "2px",
                        opacity: selected ? 1 : 0.5,
                      }}
                    >
                      <TagBadge nome={tag.nome} cor={tag.cor} />
                    </button>
                  );
                })}
              </div>
              {form.tagIds.length > 0 && (
                <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {form.tagIds.length} tag(s) selecionada(s)
                </p>
              )}
            </>
          )}
        </div>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex justify-end gap-3">
          <Button variant="outline" type="button" onClick={() => navigate("/admin/apoiadores")}>
            Cancelar
          </Button>
          <Button type="submit" loading={isPending}>
            {isEdit ? "Salvar alterações" : "Criar apoiador"}
          </Button>
        </div>
      </form>
    </FormLayout>
  );
}
