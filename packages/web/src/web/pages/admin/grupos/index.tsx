import { apiFetch } from "../../../lib/api";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "../../../components/AdminLayout";
import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import { Plus, Pencil, Trash2, Search, ExternalLink, QrCode } from "lucide-react";

export default function GruposPage() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["grupos"],
    queryFn: async () => (await apiFetch("/api/grupos")).json(),
  });

  const filtered = (data?.grupos ?? []).filter((g: any) =>
    !search ||
    g.nomeGrupo.toLowerCase().includes(search.toLowerCase()) ||
    g.slug.includes(search)
  );

  const publicUrl = (slug: string) => `${window.location.origin}/g/${slug}`;

  const columns = [
    { key: "nomeGrupo", header: "Grupo" },
    {
      key: "responsaveis", header: "Responsáveis",
      render: (r: any) => (
        <div className="flex flex-col gap-0.5">
          {r.responsaveis?.map((a: any) => <span key={a.id} className="text-xs">{a.nome}</span>)}
        </div>
      ),
    },
    {
      key: "logradouro", header: "Endereço",
      render: (r: any) => r.logradouro ? (
        <span className="text-xs">
          {r.logradouro.logradouro}, {r.logradouro.bairro} – {r.logradouro.localidade}/{r.logradouro.uf}
        </span>
      ) : <span style={{ color: "var(--text-muted)" }}>—</span>,
    },
    {
      key: "status", header: "Status",
      render: (r: any) => r.linkWhatsapp ? (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#DCFCE7", color: "#16A34A" }}>
          Ativo
        </span>
      ) : (
        <span className="text-xs px-2 py-0.5 rounded-full font-medium" style={{ background: "#F3F4F6", color: "#6B7280" }}>
          Sem link
        </span>
      ),
    },
    {
      key: "slug", header: "Link Público",
      render: (r: any) => (
        <a href={publicUrl(r.slug)} target="_blank" rel="noreferrer"
          className="text-xs flex items-center gap-1 hover:underline" style={{ color: "var(--primary)" }}>
          /g/{r.slug} <ExternalLink size={11} />
        </a>
      ),
    },
    {
      key: "acoes", header: "Ações",
      render: (r: any) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/grupos/${r.id}/editar`)}>
            <Pencil size={13} />
          </Button>
          <a href={publicUrl(r.slug)} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline"><QrCode size={13} /></Button>
          </a>
          <Button size="sm" variant="danger" onClick={() => navigate(`/admin/grupos/${r.id}/excluir`)}>
            <Trash2 size={13} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Grupos">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar grupos..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border outline-none"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
        <Button onClick={() => navigate("/admin/grupos/novo")}>
          <Plus size={15} /> Novo Grupo
        </Button>
      </div>

      <div className="rounded-xl shadow-sm" style={{ background: "var(--surface)" }}>
        <Table columns={columns} data={filtered} loading={isLoading} />
      </div>
    </AdminLayout>
  );
}
