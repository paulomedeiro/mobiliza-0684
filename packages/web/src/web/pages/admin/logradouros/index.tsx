import { apiFetch } from "../../../lib/api";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import AdminLayout from "../../../components/AdminLayout";
import Table from "../../../components/ui/Table";
import Button from "../../../components/ui/Button";
import { Plus, Pencil, Trash2, Search } from "lucide-react";

export default function LogradourosPage() {
  const [, navigate] = useLocation();
  const [search, setSearch] = useState("");

  const { data, isLoading } = useQuery({
    queryKey: ["logradouros"],
    queryFn: async () => (await apiFetch("/api/logradouros")).json(),
  });

  const filtered = (data?.logradouros ?? []).filter((l: any) =>
    !search ||
    l.logradouro.toLowerCase().includes(search.toLowerCase()) ||
    l.cep.includes(search) ||
    l.localidade.toLowerCase().includes(search.toLowerCase())
  );

  const columns = [
    { key: "cep", header: "CEP" },
    { key: "logradouro", header: "Logradouro" },
    { key: "bairro", header: "Bairro" },
    { key: "localidade", header: "Cidade" },
    { key: "uf", header: "UF" },
    {
      key: "coords", header: "Coordenadas",
      render: (r: any) => r.latitude
        ? <span className="text-xs font-mono">{Number(r.latitude).toFixed(4)}, {Number(r.longitude).toFixed(4)}</span>
        : <span style={{ color: "var(--text-muted)" }}>—</span>,
    },
    {
      key: "acoes", header: "Ações",
      render: (r: any) => (
        <div className="flex items-center gap-2">
          <Button size="sm" variant="outline" onClick={() => navigate(`/admin/logradouros/${r.id}/editar`)}>
            <Pencil size={13} />
          </Button>
          <Button size="sm" variant="danger" onClick={() => navigate(`/admin/logradouros/${r.id}/excluir`)}>
            <Trash2 size={13} />
          </Button>
        </div>
      ),
    },
  ];

  return (
    <AdminLayout title="Logradouros">
      <div className="flex items-center justify-between mb-4 gap-3 flex-wrap">
        <div className="relative flex-1 min-w-48">
          <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2" style={{ color: "var(--text-muted)" }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Buscar por logradouro, CEP ou cidade..."
            className="w-full pl-9 pr-3 py-2 rounded-lg text-sm border outline-none"
            style={{ borderColor: "var(--border)", background: "var(--surface)" }}
          />
        </div>
        <Button onClick={() => navigate("/admin/logradouros/novo")}>
          <Plus size={15} /> Novo Logradouro
        </Button>
      </div>

      <div className="rounded-xl shadow-sm" style={{ background: "var(--surface)" }}>
        <Table columns={columns} data={filtered} loading={isLoading} />
      </div>
    </AdminLayout>
  );
}
