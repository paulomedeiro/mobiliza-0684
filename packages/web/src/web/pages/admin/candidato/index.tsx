import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "../../../components/AdminLayout";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import ImageUpload from "../../../components/ui/ImageUpload";
import { apiFetch } from "../../../lib/api";
import { Plus, X, Save } from "lucide-react";

type Whatsapp = { numero: string; label: string };
type Email = { email: string; label: string };
type Link = { tipo: string; url: string };
type Endereco = {
  tipo: string; logradouro: string; numero: string;
  complemento: string; bairro: string; localidade: string; uf: string; cep: string;
};

const emptyEndereco = (): Endereco => ({
  tipo: "Residência", logradouro: "", numero: "", complemento: "",
  bairro: "", localidade: "", uf: "", cep: "",
});

const TIPOS_ENDERECO = ["Residência", "Domicílio Eleitoral", "Escritório", "Gabinete", "Outro"];

const TIPOS_LINK = [
  { value: "website",   label: "Website" },
  { value: "instagram", label: "Instagram" },
  { value: "facebook",  label: "Facebook" },
  { value: "twitter",   label: "Twitter/X" },
  { value: "youtube",   label: "YouTube" },
  { value: "tiktok",    label: "TikTok" },
  { value: "kwai",      label: "Kwai" },
  { value: "linkedin",  label: "LinkedIn" },
  { value: "pinterest", label: "Pinterest" },
  { value: "flickr",    label: "Flickr" },
  { value: "outro",     label: "Outro" },
];

export default function CandidatoPage() {
  const qc = useQueryClient();
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    cpf: "",
    nomeCompleto: "",
    nomeUrna: "",
    partido: "",
    numeroPartido: "",
    numeroUrna: "",
    logoPartidoUrl: null as string | null,
    divulgaCandUrl: "",
    bio: "",
    observacoes: "",
    cargo: "",
    genero: "",
    corRaca: "",
    uf: "",
    municipio: "",
    links: [{ tipo: "website", url: "" }] as Link[],
    whatsapps: [{ numero: "", label: "Principal" }] as Whatsapp[],
    emails: [{ email: "", label: "Principal" }] as Email[],
    enderecos: [] as Endereco[],
  });

  const { data, isLoading } = useQuery({
    queryKey: ["candidato"],
    queryFn: async () => {
      const res = await apiFetch("/api/candidato");
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.candidato) {
      const c = data.candidato;
      setForm({
        cpf: c.cpf ?? "",
        nomeCompleto: c.nomeCompleto ?? "",
        nomeUrna: c.nomeUrna ?? "",
        partido: c.partido ?? "",
        numeroPartido: c.numeroPartido ?? "",
        numeroUrna: c.numeroUrna ?? "",
        logoPartidoUrl: c.logoPartidoUrl ?? null,
        divulgaCandUrl: c.divulgaCandUrl ?? "",
        bio: c.bio ?? "",
        observacoes: c.observacoes ?? "",
        cargo: c.cargo ?? "",
        genero: c.genero ?? "",
        corRaca: c.corRaca ?? "",
        uf: c.uf ?? "",
        municipio: c.municipio ?? "",
        links: c.links?.length ? c.links.map((l: any) => ({ tipo: l.tipo, url: l.url })) : [{ tipo: "website", url: "" }],
        whatsapps: c.whatsapps?.length ? c.whatsapps : [{ numero: "", label: "Principal" }],
        emails: c.emails?.length ? c.emails : [{ email: "", label: "Principal" }],
        enderecos: c.enderecos ?? [],
      });
    }
  }, [data]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const res = await apiFetch("/api/candidato", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          links: form.links.filter(l => l.url.trim()),
          whatsapps: form.whatsapps.filter(w => w.numero.trim()),
          emails: form.emails.filter(e => e.email.trim()),
          cargo: form.cargo || null,
          genero: form.genero || null,
          corRaca: form.corRaca || null,
          uf: form.uf || null,
          municipio: form.municipio || null,
        }),
      });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["candidato"] });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
    onError: () => setError("Erro ao salvar dados."),
  });

  const f = (field: string, val: any) => setForm(prev => ({ ...prev, [field]: val }));

  // Links
  const addLink = () => setForm(p => ({ ...p, links: [...p.links, { tipo: "website", url: "" }] }));
  const removeLink = (i: number) => setForm(p => ({ ...p, links: p.links.filter((_, idx) => idx !== i) }));
  const setLink = (i: number, field: keyof Link, val: string) =>
    setForm(p => { const arr = [...p.links]; arr[i] = { ...arr[i], [field]: val }; return { ...p, links: arr }; });

  // WhatsApps
  const addWa = () => setForm(p => ({ ...p, whatsapps: [...p.whatsapps, { numero: "", label: "Principal" }] }));
  const removeWa = (i: number) => setForm(p => ({ ...p, whatsapps: p.whatsapps.filter((_, idx) => idx !== i) }));
  const setWa = (i: number, field: keyof Whatsapp, val: string) =>
    setForm(p => { const arr = [...p.whatsapps]; arr[i] = { ...arr[i], [field]: val }; return { ...p, whatsapps: arr }; });

  // Emails
  const addEmail = () => setForm(p => ({ ...p, emails: [...p.emails, { email: "", label: "Principal" }] }));
  const removeEmail = (i: number) => setForm(p => ({ ...p, emails: p.emails.filter((_, idx) => idx !== i) }));
  const setEmailField = (i: number, field: keyof Email, val: string) =>
    setForm(p => { const arr = [...p.emails]; arr[i] = { ...arr[i], [field]: val }; return { ...p, emails: arr }; });

  // Endereços
  const addEnd = () => setForm(p => ({ ...p, enderecos: [...p.enderecos, emptyEndereco()] }));
  const removeEnd = (i: number) => setForm(p => ({ ...p, enderecos: p.enderecos.filter((_, idx) => idx !== i) }));
  const setEnd = (i: number, field: keyof Endereco, val: string) =>
    setForm(p => { const arr = [...p.enderecos]; arr[i] = { ...arr[i], [field]: val }; return { ...p, enderecos: arr }; });

  if (isLoading) return (
    <AdminLayout title="Candidato" centered>
      <div className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Candidato" centered>
      <div className="space-y-6">

        {/* Dados eleitorais */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Dados eleitorais</h2>
          </div>
          <div className="p-5 space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="CPF" value={form.cpf}
                onChange={e => f("cpf", e.target.value)} placeholder="000.000.000-00" />
              <Input label="Nome completo" value={form.nomeCompleto}
                onChange={e => f("nomeCompleto", e.target.value)} />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Nome na urna" value={form.nomeUrna}
                onChange={e => f("nomeUrna", e.target.value)} />
              <Input label="Número na urna" value={form.numeroUrna}
                onChange={e => f("numeroUrna", e.target.value)} placeholder="12345" />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Input label="Partido (sigla)" value={form.partido}
                onChange={e => f("partido", e.target.value)} placeholder="PARTIDO" />
              <Input label="Número do partido" value={form.numeroPartido}
                onChange={e => f("numeroPartido", e.target.value)} placeholder="12" />
            </div>
            <ImageUpload
              label="Logo do partido"
              hint="PNG com fundo transparente, ~200×200px"
              value={form.logoPartidoUrl}
              onChange={url => f("logoPartidoUrl", url)}
            />
            <Input label="Link DivulgaCand (TSE)" value={form.divulgaCandUrl}
              onChange={e => f("divulgaCandUrl", e.target.value)}
              placeholder="https://divulgacandcontas.tse.jus.br/..." />

            {/* Cargo, Gênero, Cor/Raça */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>
                  Cargo pretendido
                </label>
                <select value={form.cargo} onChange={e => f("cargo", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20"
                  style={{ borderColor: "var(--border)", color: form.cargo ? "var(--text)" : "var(--text-muted)", background: "#fff" }}>
                  <option value="">Selecionar...</option>
                  <option value="vereador">Vereador(a)</option>
                  <option value="prefeito">Prefeito(a)</option>
                  <option value="dep_estadual">Deputado(a) Estadual</option>
                  <option value="dep_distrital">Deputado(a) Distrital</option>
                  <option value="dep_federal">Deputado(a) Federal</option>
                  <option value="senador">Senador(a)</option>
                  <option value="governador">Governador(a)</option>
                  <option value="presidente">Presidente da República</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>
                  Gênero
                </label>
                <select value={form.genero} onChange={e => f("genero", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20"
                  style={{ borderColor: "var(--border)", color: form.genero ? "var(--text)" : "var(--text-muted)", background: "#fff" }}>
                  <option value="">Selecionar...</option>
                  <option value="Masculino">Masculino</option>
                  <option value="Feminino">Feminino</option>
                  <option value="Não-binário">Não-binário</option>
                  <option value="Prefiro não informar">Prefiro não informar</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>
                  Cor/Raça
                </label>
                <select value={form.corRaca} onChange={e => f("corRaca", e.target.value)}
                  className="w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20"
                  style={{ borderColor: "var(--border)", color: form.corRaca ? "var(--text)" : "var(--text-muted)", background: "#fff" }}>
                  <option value="">Selecionar...</option>
                  <option value="Branca">Branca</option>
                  <option value="Preta">Preta</option>
                  <option value="Parda">Parda</option>
                  <option value="Amarela">Amarela</option>
                  <option value="Indígena">Indígena</option>
                </select>
              </div>
            </div>

            {/* UF e Município */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <Input label="UF (disputa)" value={form.uf}
                onChange={e => f("uf", e.target.value.toUpperCase().slice(0, 2))}
                placeholder="SP" maxLength={2} />
              <div className="sm:col-span-2">
                <Input label="Município (disputa)" value={form.municipio}
                  onChange={e => f("municipio", e.target.value)}
                  placeholder="São Paulo" />
              </div>
            </div>
          </div>
        </section>

        {/* Sites e Redes Sociais */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Sites e redes sociais</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Adicione quantos links quiser</p>
          </div>
          <div className="p-5 space-y-3">
            {form.links.map((link, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="w-36 flex-shrink-0">
                  <label className="block text-xs font-semibold mb-1" style={{ color: "var(--text)" }}>
                    {i === 0 ? "Tipo" : ""}
                  </label>
                  <select
                    value={link.tipo}
                    onChange={e => setLink(i, "tipo", e.target.value)}
                    className="w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20"
                    style={{ borderColor: "var(--border)", color: "var(--text)", background: "#fff" }}
                  >
                    {TIPOS_LINK.map(t => (
                      <option key={t.value} value={t.value}>{t.label}</option>
                    ))}
                  </select>
                </div>
                <div className="flex-1">
                  <Input
                    label={i === 0 ? "URL" : ""}
                    value={link.url}
                    onChange={e => setLink(i, "url", e.target.value)}
                    placeholder="https://..."
                  />
                </div>
                <button
                  type="button"
                  onClick={() => removeLink(i)}
                  className="p-2 rounded-lg hover:bg-red-50 mb-0.5"
                  disabled={form.links.length === 1}
                  style={{ opacity: form.links.length === 1 ? 0.3 : 1 }}
                >
                  <X size={14} style={{ color: "var(--danger)" }} />
                </button>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addLink}>
              <Plus size={12} /> Adicionar link
            </Button>
          </div>
        </section>

        {/* WhatsApps */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>WhatsApp(s)</h2>
          </div>
          <div className="p-5 space-y-3">
            {form.whatsapps.map((wa, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="w-28 flex-shrink-0">
                  <Input label={i === 0 ? "Rótulo" : ""} value={wa.label}
                    onChange={e => setWa(i, "label", e.target.value)} placeholder="Rótulo" />
                </div>
                <div className="flex-1">
                  <Input label={i === 0 ? "Número" : ""} value={wa.numero}
                    onChange={e => setWa(i, "numero", e.target.value)} placeholder="+55 (11) 99999-9999" />
                </div>
                {form.whatsapps.length > 1 && (
                  <button type="button" onClick={() => removeWa(i)}
                    className="p-2 rounded-lg hover:bg-red-50 mb-0.5">
                    <X size={14} style={{ color: "var(--danger)" }} />
                  </button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addWa}>
              <Plus size={12} /> Adicionar WhatsApp
            </Button>
          </div>
        </section>

        {/* Emails */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Email(s)</h2>
          </div>
          <div className="p-5 space-y-3">
            {form.emails.map((em, i) => (
              <div key={i} className="flex gap-2 items-end">
                <div className="w-28 flex-shrink-0">
                  <Input label={i === 0 ? "Rótulo" : ""} value={em.label}
                    onChange={e => setEmailField(i, "label", e.target.value)} placeholder="Rótulo" />
                </div>
                <div className="flex-1">
                  <Input label={i === 0 ? "Email" : ""} type="email" value={em.email}
                    onChange={e => setEmailField(i, "email", e.target.value)} placeholder="email@exemplo.com" />
                </div>
                {form.emails.length > 1 && (
                  <button type="button" onClick={() => removeEmail(i)}
                    className="p-2 rounded-lg hover:bg-red-50 mb-0.5">
                    <X size={14} style={{ color: "var(--danger)" }} />
                  </button>
                )}
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addEmail}>
              <Plus size={12} /> Adicionar email
            </Button>
          </div>
        </section>

        {/* Endereços */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Endereço(s)</h2>
          </div>
          <div className="p-5 space-y-4">
            {form.enderecos.length === 0 && (
              <p className="text-sm" style={{ color: "var(--text-muted)" }}>Nenhum endereço cadastrado.</p>
            )}
            {form.enderecos.map((end, i) => (
              <div key={i} className="border rounded-xl p-4 space-y-3"
                style={{ borderColor: "var(--border)" }}>
                <div className="flex items-center justify-between">
                  <select value={end.tipo} onChange={e => setEnd(i, "tipo", e.target.value)}
                    className="px-3 py-1.5 rounded-lg text-sm border outline-none font-medium"
                    style={{ borderColor: "var(--border)", color: "var(--text)", background: "#fff" }}>
                    {TIPOS_ENDERECO.map(t => <option key={t} value={t}>{t}</option>)}
                  </select>
                  <button type="button" onClick={() => removeEnd(i)}
                    className="p-1.5 rounded hover:bg-red-50">
                    <X size={14} style={{ color: "var(--danger)" }} />
                  </button>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <Input value={end.logradouro} onChange={e => setEnd(i, "logradouro", e.target.value)} placeholder="Logradouro" />
                  </div>
                  <Input value={end.numero} onChange={e => setEnd(i, "numero", e.target.value)} placeholder="Número" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <Input value={end.complemento} onChange={e => setEnd(i, "complemento", e.target.value)} placeholder="Complemento" />
                  <Input value={end.bairro} onChange={e => setEnd(i, "bairro", e.target.value)} placeholder="Bairro" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="col-span-2">
                    <Input value={end.localidade} onChange={e => setEnd(i, "localidade", e.target.value)} placeholder="Cidade" />
                  </div>
                  <Input value={end.uf} onChange={e => setEnd(i, "uf", e.target.value.toUpperCase().slice(0, 2))} placeholder="UF" maxLength={2} />
                  <Input value={end.cep} onChange={e => setEnd(i, "cep", e.target.value)} placeholder="CEP" />
                </div>
              </div>
            ))}
            <Button type="button" variant="outline" size="sm" onClick={addEnd}>
              <Plus size={12} /> Adicionar endereço
            </Button>
          </div>
        </section>

        {/* Bio e Observações */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Bio e Observações</h2>
          </div>
          <div className="p-5 space-y-4">
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>Bio / Apresentação</label>
              <textarea
                value={form.bio}
                onChange={e => f("bio", e.target.value)}
                rows={4}
                placeholder="Breve apresentação do candidato..."
                className="w-full px-3 py-2 rounded-lg text-sm border outline-none resize-none transition-colors focus:ring-2 focus:ring-green-500/20"
                style={{ borderColor: "var(--border)", color: "var(--text)", background: "#fff" }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1.5" style={{ color: "var(--text)" }}>Observações internas</label>
              <textarea
                value={form.observacoes}
                onChange={e => f("observacoes", e.target.value)}
                rows={3}
                placeholder="Notas internas, não exibidas publicamente..."
                className="w-full px-3 py-2 rounded-lg text-sm border outline-none resize-none transition-colors focus:ring-2 focus:ring-green-500/20"
                style={{ borderColor: "var(--border)", color: "var(--text)", background: "#fff" }}
              />
            </div>
          </div>
        </section>

        {error && (
          <p className="text-sm text-red-600 bg-red-50 px-4 py-2 rounded-lg">{error}</p>
        )}

        <div className="flex justify-end pb-6">
          <Button onClick={() => saveMut.mutate()} loading={saveMut.isPending}>
            <Save size={14} />
            {saved ? "✓ Salvo!" : "Salvar dados do candidato"}
          </Button>
        </div>
      </div>
    </AdminLayout>
  );
}
