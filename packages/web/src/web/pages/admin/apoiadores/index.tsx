import { apiFetch } from "../../../lib/api";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "../../../components/AdminLayout";
import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import TagBadge from "../../../components/ui/TagBadge";
import { Plus, Pencil, Trash2, Search, Mail, Phone, ExternalLink, QrCode } from "lucide-react";

export default function ApoiadoresPage() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");

  const publicUrl = (slug: string) => `${window.location.origin}/a/${slug}`;

  const { data, isLoading } = useQuery({
    queryKey: ["apoiadores"],
    queryFn: async () => (await apiFetch("/api/apoiadores")).json(),
  });

  const filtered = (data?.apoiadores ?? []).filter((a: any) =>
    !search ||
    a.nome.toLowerCase().includes(search.toLowerCase()) ||
    a.cpf.includes(search) ||
    a.emails?.some((e: string) => e.toLowerCase().includes(search.toLowerCase()))
  );

  const columns = [
    { key: "cpf", header: "CPF" },
    { key: "nome", header: "Nome" },
    {
      key: "emails", header: "Emails",
      render: (r: any) => (
        <div className="flex flex-col gap-0.5">
          {r.emails?.map((e: string, i: number) => (
            <span key={i} className="text-xs flex items-center gap-1">
              <Mail size={11} style={{ color: "var(--text-muted)" }} />{e}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "whatsapps", header: "WhatsApp",
      render: (r: any) => (
        <div className="flex flex-col gap-0.5">
          {r.whatsapps?.map((w: string, i: number) => (
            <span key={i} className="text-xs flex items-center gap-1">
              <Phone size={11} style={{ color: "var(--text-muted)" }} />{w}
            </span>
          ))}
        </div>
      ),
    },
    {
      key: "tags", header: "Tags",
      render: (r: any) => (
        <div className="flex flex-wrap gap-1">
          {r.tags?.map((t: any) => (
            <TagBadge key={t.id} nome={t.nome} cor={t.cor} size="sm" />
          ))}
        </div>
      ),
    },
    {
      key: "lider", header: "Indicado por",
      render: (r: any) => r.lider?.nome
        ? <span className="text-xs">{r.lider.nome}</span>
        : <span style={{ color: "var(--text-muted)" }}>—</span>,
    },
    {
      key: "link", header: "Link Público",
      render: (r: any) => r.slug ? (
        <a href={publicUrl(r.slug)} target="_blank" rel="noreferrer"
          className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--primary)" }}>
          /a/{r.slug} <ExternalLink size={11} />
        </a>
      ) : <span style={{ color: "var(--text-muted)" }}>—</span>,
    },
    {
      key: "acoes", header: "Ações",
      render: (r: any) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/apoiadores/${r.id}/editar`)}>
            <Pencil size={13} />
          </Button>
          {r.slug && (
            <a href={publicUrl(r.slug)} target="_blank" rel="noreferrer">
              <Button size="sm" variant="outline"><QrCode size={13} /></Button>
            </a>
          )}
          <Button size="sm" variant="danger" onClick={() => navigate(`/admin/apoiadores/${r.id}/excluir`)}>
            <Trash2 size={13} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Apoiadores">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por nome, CPF ou email..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border outline-none"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
        <Button onClick={() => navigate("/admin/apoiadores/novo")}>
          <Plus size={15} /> Novo Apoiador
        </Button>
      </div>

      <div className="rounded-xl shadow-sm" style={{ background: "var(--surface)" }}>
        <Table columns={columns} data={filtered} loading={isLoading} />
      </div>
    </AdminLayout>
  );
}
