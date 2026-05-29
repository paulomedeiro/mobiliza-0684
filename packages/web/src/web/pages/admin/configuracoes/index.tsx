import { useState, useEffect } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import AdminLayout from "../../../components/AdminLayout";
import Input from "../../../components/ui/Input";
import Button from "../../../components/ui/Button";
import ImageUpload from "../../../components/ui/ImageUpload";
import { useSettings } from "../../../context/SettingsContext";
import { apiFetch } from "../../../lib/api";
import {
  Key, Plus, Trash2, ToggleLeft, ToggleRight, Eye, EyeOff, Copy, CheckCheck, AlertTriangle, BrainCircuit, ChevronDown
} from "lucide-react";

// ─── API Key section ──────────────────────────────────────────────────────────
function ApiKeysSection() {
  const qc = useQueryClient();
  const { apiKey, setApiKey, hasKey } = useSettings();
  const [newKeyName, setNewKeyName] = useState("");
  const [generatedKey, setGeneratedKey] = useState<string | null>(null);
  const [showKey, setShowKey] = useState(false);
  const [copied, setCopied] = useState(false);
  const [setupMode, setSetupMode] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["api-keys"],
    queryFn: async () => {
      const res = await apiFetch("/api/api-keys");
      if (!res.ok) {
        // No key configured yet
        setSetupMode(true);
        return { apiKeys: [] };
      }
      setSetupMode(false);
      return res.json();
    },
  });

  const createMut = useMutation({
    mutationFn: async (nome: string) => {
      const endpoint = setupMode ? "/api/api-keys/setup" : "/api/api-keys";
      const res = await apiFetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nome }),
      });
      return res.json();
    },
    onSuccess: (data) => {
      if (data.apiKey?.plaintext) {
        setGeneratedKey(data.apiKey.plaintext);
        setApiKey(data.apiKey.plaintext);
      }
      qc.invalidateQueries({ queryKey: ["api-keys"] });
      setNewKeyName("");
    },
  });

  const deleteMut = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiFetch(`/api/api-keys/${id}`, { method: "DELETE" });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  const toggleMut = useMutation({
    mutationFn: async (id: number) => {
      const res = await apiFetch(`/api/api-keys/${id}/toggle`, { method: "PATCH" });
      return res.json();
    },
    onSuccess: () => qc.invalidateQueries({ queryKey: ["api-keys"] }),
  });

  const copyKey = async () => {
    if (generatedKey) {
      await navigator.clipboard.writeText(generatedKey);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const keys = data?.apiKeys ?? [];

  return (
    <div className="space-y-4">
      {/* Setup banner */}
      {setupMode && (
        <div className="flex items-start gap-3 p-4 rounded-xl border"
          style={{ background: "#FFFBEB", borderColor: "#FCD34D" }}>
          <AlertTriangle size={18} style={{ color: "#D97706", flexShrink: 0, marginTop: 2 }} />
          <div>
            <p className="text-sm font-semibold" style={{ color: "#92400E" }}>Nenhuma API Key configurada</p>
            <p className="text-xs mt-0.5" style={{ color: "#92400E" }}>
              Crie uma chave abaixo para começar. O setup inicial não requer autenticação.
            </p>
          </div>
        </div>
      )}

      {/* Current key in localStorage */}
      {hasKey && (
        <div className="flex items-center gap-2 p-3 rounded-xl border text-xs"
          style={{ background: "#F0FDF4", borderColor: "#BBF7D0", color: "#166534" }}>
          <Key size={14} />
          <span>Chave ativa neste browser: <code className="font-mono">{apiKey.slice(0, 8)}••••••••</code></span>
        </div>
      )}

      {/* Generated key display */}
      {generatedKey && (
        <div className="p-4 rounded-xl border space-y-2"
          style={{ background: "#F0FDF4", borderColor: "#86EFAC" }}>
          <p className="text-sm font-semibold" style={{ color: "#166534" }}>
            ✓ Chave gerada — copie agora! Não será exibida novamente.
          </p>
          <div className="flex items-center gap-2">
            <code className="flex-1 text-xs font-mono p-2 rounded-lg break-all"
              style={{ background: "#DCFCE7", color: "#166534" }}>
              {showKey ? generatedKey : generatedKey.replace(/./g, "•")}
            </code>
            <button type="button" onClick={() => setShowKey(v => !v)}
              className="p-2 rounded-lg hover:bg-green-100" title={showKey ? "Ocultar" : "Mostrar"}>
              {showKey ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
            <button type="button" onClick={copyKey}
              className="p-2 rounded-lg hover:bg-green-100" title="Copiar">
              {copied ? <CheckCheck size={16} style={{ color: "#16A34A" }} /> : <Copy size={16} />}
            </button>
          </div>
          <p className="text-xs" style={{ color: "#166534" }}>
            Esta chave já foi salva automaticamente neste browser.
          </p>
        </div>
      )}

      {/* Create new key */}
      <div className="flex gap-2">
        <input
          value={newKeyName}
          onChange={e => setNewKeyName(e.target.value)}
          placeholder="Nome da chave (ex: Produção, Mobile)"
          className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none"
          style={{ borderColor: "var(--border)" }}
          onKeyDown={e => e.key === "Enter" && newKeyName.trim() && createMut.mutate(newKeyName.trim())}
        />
        <Button
          onClick={() => newKeyName.trim() && createMut.mutate(newKeyName.trim())}
          loading={createMut.isPending}
          size="sm"
        >
          <Plus size={14} /> Gerar chave
        </Button>
      </div>

      {/* Keys list */}
      {isLoading ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</p>
      ) : keys.length === 0 ? (
        <p className="text-sm" style={{ color: "var(--text-muted)" }}>Nenhuma chave cadastrada.</p>
      ) : (
        <div className="border rounded-xl overflow-hidden" style={{ borderColor: "var(--border)" }}>
          {keys.map((k: any, i: number) => (
            <div key={k.id}
              className={`flex items-center gap-3 p-3 ${i > 0 ? "border-t" : ""}`}
              style={{ borderColor: "var(--border)" }}>
              <Key size={14} style={{ color: k.ativo ? "var(--primary)" : "var(--text-muted)", flexShrink: 0 }} />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate" style={{ color: "var(--text)" }}>{k.nome}</p>
                <p className="text-xs font-mono" style={{ color: "var(--text-muted)" }}>
                  {k.keyPrefix}••••••••
                  {k.lastUsedAt && ` · último uso: ${new Date(k.lastUsedAt).toLocaleDateString("pt-BR")}`}
                </p>
              </div>
              <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${k.ativo ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-500"}`}>
                {k.ativo ? "Ativa" : "Revogada"}
              </span>
              <button type="button" onClick={() => toggleMut.mutate(k.id)}
                className="p-1.5 rounded hover:bg-gray-100" title={k.ativo ? "Revogar" : "Ativar"}>
                {k.ativo
                  ? <ToggleRight size={18} style={{ color: "var(--primary)" }} />
                  : <ToggleLeft size={18} style={{ color: "var(--text-muted)" }} />}
              </button>
              <button type="button" onClick={() => confirm("Excluir esta chave?") && deleteMut.mutate(k.id)}
                className="p-1.5 rounded hover:bg-red-50" title="Excluir">
                <Trash2 size={16} style={{ color: "var(--danger)" }} />
              </button>
            </div>
          ))}
        </div>
      )}

      {/* Manual key input */}
      <div className="pt-2 border-t" style={{ borderColor: "var(--border)" }}>
        <p className="text-xs font-medium mb-2" style={{ color: "var(--text-muted)" }}>
          Já tem uma chave? Informe aqui para usar neste browser:
        </p>
        <div className="flex gap-2">
          <input
            type="password"
            value={apiKey}
            onChange={e => setApiKey(e.target.value)}
            placeholder="Cole sua API key aqui"
            className="flex-1 px-3 py-2 rounded-lg text-sm border outline-none font-mono"
            style={{ borderColor: "var(--border)" }}
          />
          {hasKey && (
            <span className="flex items-center gap-1 text-xs px-3 py-1 rounded-lg"
              style={{ background: "#DCFCE7", color: "#16A34A" }}>
              <CheckCheck size={12} /> Salva
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

// ─── AI models list ───────────────────────────────────────────────────────────
const AI_MODELS = [
  {
    group: "IA Interna (padrão)",
    models: [
      { value: "internal/claude-sonnet-4.6", label: "Claude Sonnet 4.6 — Runable Gateway", provider: "internal" },
    ],
  },
  {
    group: "Anthropic",
    models: [
      { value: "anthropic/claude-opus-4-5", label: "claude-opus-4-5 (mais poderoso)", provider: "anthropic" },
      { value: "anthropic/claude-sonnet-4-5", label: "claude-sonnet-4-5", provider: "anthropic" },
      { value: "anthropic/claude-haiku-4-5", label: "claude-haiku-4-5 (mais rápido)", provider: "anthropic" },
    ],
  },
  {
    group: "OpenAI",
    models: [
      { value: "openai/gpt-4.1", label: "gpt-4.1", provider: "openai" },
      { value: "openai/gpt-4.1-mini", label: "gpt-4.1-mini", provider: "openai" },
      { value: "openai/gpt-4o", label: "gpt-4o", provider: "openai" },
      { value: "openai/o3-mini", label: "o3-mini", provider: "openai" },
    ],
  },
  {
    group: "Google Gemini",
    models: [
      { value: "gemini/gemini-2.5-pro", label: "gemini-2.5-pro", provider: "gemini" },
      { value: "gemini/gemini-2.5-flash", label: "gemini-2.5-flash", provider: "gemini" },
      { value: "gemini/gemini-2.0-flash", label: "gemini-2.0-flash", provider: "gemini" },
    ],
  },
  {
    group: "OpenRouter",
    models: [
      { value: "openrouter/anthropic/claude-opus-4-5", label: "anthropic/claude-opus-4-5", provider: "openrouter" },
      { value: "openrouter/anthropic/claude-sonnet-4-5", label: "anthropic/claude-sonnet-4-5", provider: "openrouter" },
      { value: "openrouter/google/gemini-2.5-pro-preview", label: "google/gemini-2.5-pro", provider: "openrouter" },
      { value: "openrouter/openai/gpt-4.1", label: "openai/gpt-4.1", provider: "openrouter" },
      { value: "openrouter/meta-llama/llama-3.3-70b-instruct", label: "meta-llama/llama-3.3-70b", provider: "openrouter" },
    ],
  },
];

const PROVIDER_KEY_MAP: Record<string, string> = {
  anthropic: "hasAnthropicKey",
  openai: "hasOpenaiKey",
  gemini: "hasGeminiKey",
  openrouter: "hasOpenrouterKey",
  internal: "__always__",
};

// ─── AI section ───────────────────────────────────────────────────────────────
function IaSection() {
  const qc = useQueryClient();
  const [keys, setKeys] = useState({
    aiAnthropicKey: "",
    aiOpenaiKey: "",
    aiGeminiKey: "",
    aiOpenrouterKey: "",
    aiHiggsFieldKey: "",
  });
  const [modelo, setModelo] = useState("internal/claude-sonnet-4.6");
  const [showKeys, setShowKeys] = useState<Record<string, boolean>>({});
  const [saved, setSaved] = useState(false);

  const { data } = useQuery({
    queryKey: ["configuracoes"],
    queryFn: async () => (await apiFetch("/api/configuracoes")).json(),
  });

  useEffect(() => {
    if (data?.configuracoes) {
      setModelo(data.configuracoes.aiModeloRelatorio ?? "internal/claude-sonnet-4.6");
    }
  }, [data]);

  const cfg = data?.configuracoes;

  const saveMut = useMutation({
    mutationFn: async () => {
      const payload: any = { aiModeloRelatorio: modelo };
      // Só envia chave se o usuário digitou algo (preserva existente se vazio)
      if (keys.aiAnthropicKey !== "") payload.aiAnthropicKey = keys.aiAnthropicKey;
      if (keys.aiOpenaiKey !== "") payload.aiOpenaiKey = keys.aiOpenaiKey;
      if (keys.aiGeminiKey !== "") payload.aiGeminiKey = keys.aiGeminiKey;
      if (keys.aiOpenrouterKey !== "") payload.aiOpenrouterKey = keys.aiOpenrouterKey;
      if (keys.aiHiggsFieldKey !== "") payload.aiHiggsFieldKey = keys.aiHiggsFieldKey;
      const res = await apiFetch("/api/configuracoes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["configuracoes"] });
      setKeys({ aiAnthropicKey: "", aiOpenaiKey: "", aiGeminiKey: "", aiOpenrouterKey: "", aiHiggsFieldKey: "" });
      setSaved(true);
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const clearKey = async (field: string) => {
    const res = await apiFetch("/api/configuracoes", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: "" }),
    });
    if (res.ok) qc.invalidateQueries({ queryKey: ["configuracoes"] });
  };

  const toggleShow = (k: string) => setShowKeys(v => ({ ...v, [k]: !v[k] }));

  const KEY_FIELDS = [
    { field: "aiAnthropicKey", label: "Anthropic API Key", placeholder: "sk-ant-api03-...", hasKey: cfg?.hasAnthropicKey },
    { field: "aiOpenaiKey", label: "OpenAI API Key", placeholder: "sk-proj-...", hasKey: cfg?.hasOpenaiKey },
    { field: "aiGeminiKey", label: "Google Gemini API Key", placeholder: "AIza...", hasKey: cfg?.hasGeminiKey },
    { field: "aiOpenrouterKey", label: "OpenRouter API Key", placeholder: "sk-or-v1-...", hasKey: cfg?.hasOpenrouterKey },
    { field: "aiHiggsFieldKey", label: "Higgsfield API Key", placeholder: "...", hasKey: cfg?.hasHiggsFieldKey },
  ] as const;

  return (
    <div className="space-y-6">
      {/* Chaves */}
      <div className="space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Chaves de API</p>
        {KEY_FIELDS.map(({ field, label, placeholder, hasKey }) => (
          <div key={field}>
            <label className="block text-xs font-medium mb-1" style={{ color: "var(--text)" }}>{label}</label>
            <div className="flex gap-2 items-center">
              <div className="flex-1 flex items-center border rounded-lg overflow-hidden" style={{ borderColor: "var(--border)" }}>
                <input
                  type={showKeys[field] ? "text" : "password"}
                  value={(keys as any)[field]}
                  onChange={e => setKeys(k => ({ ...k, [field]: e.target.value }))}
                  placeholder={hasKey ? "••••••••••• (configurada)" : placeholder}
                  className="flex-1 px-3 py-2 text-xs font-mono outline-none bg-transparent"
                  style={{ color: "var(--text)" }}
                />
                <button type="button" onClick={() => toggleShow(field)}
                  className="px-2 py-2 hover:bg-gray-100 transition-colors" title={showKeys[field] ? "Ocultar" : "Mostrar"}>
                  {showKeys[field] ? <EyeOff size={13} style={{ color: "var(--text-muted)" }} /> : <Eye size={13} style={{ color: "var(--text-muted)" }} />}
                </button>
              </div>
              {hasKey && (
                <>
                  <span className="text-xs px-2 py-1 rounded-full font-medium whitespace-nowrap"
                    style={{ background: "#DCFCE7", color: "#16A34A" }}>✓ Ativa</span>
                  <button type="button" onClick={() => clearKey(field)}
                    className="p-1.5 rounded hover:bg-red-50" title="Remover chave">
                    <Trash2 size={13} style={{ color: "var(--danger)" }} />
                  </button>
                </>
              )}
            </div>
          </div>
        ))}
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Deixe o campo vazio para manter a chave atual. Digite uma nova chave para substituí-la.
        </p>
      </div>

      {/* Modelo */}
      <div className="space-y-2">
        <p className="text-xs font-semibold uppercase tracking-wide" style={{ color: "var(--text-muted)" }}>Modelo para geração de relatórios</p>
        <div className="relative">
          <select
            value={modelo}
            onChange={e => setModelo(e.target.value)}
            className="w-full px-3 py-2 pr-8 rounded-lg text-sm border outline-none appearance-none"
            style={{ borderColor: "var(--border)", color: "var(--text)", background: "var(--surface)" }}
          >
            {AI_MODELS.map(group => (
              <optgroup key={group.group} label={group.group}>
                {group.models.map(m => {
                  const keyFlag = PROVIDER_KEY_MAP[m.provider];
                  const enabled = keyFlag === "__always__" || !!(cfg as any)?.[keyFlag];
                  return (
                    <option key={m.value} value={m.value} disabled={!enabled}>
                      {m.label}{!enabled ? " — configure a chave primeiro" : ""}
                    </option>
                  );
                })}
              </optgroup>
            ))}
          </select>
          <ChevronDown size={14} className="absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" style={{ color: "var(--text-muted)" }} />
        </div>
        <p className="text-xs" style={{ color: "var(--text-muted)" }}>
          Quando uma chave do provedor correspondente estiver ativa, ela será usada. Caso contrário, o modelo interno da Runable é utilizado como fallback.
        </p>
      </div>

      <div className="flex justify-end">
        <Button onClick={() => saveMut.mutate()} loading={saveMut.isPending}>
          <BrainCircuit size={14} />
          {saved ? "✓ Salvo!" : "Salvar configurações de IA"}
        </Button>
      </div>
    </div>
  );
}

// ─── Main page ────────────────────────────────────────────────────────────────
export default function ConfiguracoesPage() {
  const qc = useQueryClient();
  const { reload, update } = useSettings();

  const [form, setForm] = useState({
    titulo: "",
    faviconUrl: null as string | null,
    logoUrl: null as string | null,
    logoDarkUrl: null as string | null,
  });
  const [saved, setSaved] = useState(false);

  const { data, isLoading } = useQuery({
    queryKey: ["configuracoes"],
    queryFn: async () => {
      const res = await apiFetch("/api/configuracoes");
      return res.json();
    },
  });

  useEffect(() => {
    if (data?.configuracoes) {
      const cfg = data.configuracoes;
      setForm({
        titulo: cfg.titulo ?? "",
        faviconUrl: cfg.faviconUrl ?? null,
        logoUrl: cfg.logoUrl ?? null,
        logoDarkUrl: cfg.logoDarkUrl ?? null,
      });
    }
  }, [data]);

  const saveMut = useMutation({
    mutationFn: async () => {
      const res = await apiFetch("/api/configuracoes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      return res.json();
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["configuracoes"] });
      // Atualiza imediatamente sem esperar fetch
      update({
        titulo: form.titulo || "Mobiliza 2026",
        faviconUrl: form.faviconUrl,
        logoUrl: form.logoUrl,
        logoDarkUrl: form.logoDarkUrl,
      });
      reload();
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    },
  });

  if (isLoading) return (
    <AdminLayout title="Configurações" centered>
      <div className="py-8 text-center text-sm" style={{ color: "var(--text-muted)" }}>Carregando...</div>
    </AdminLayout>
  );

  return (
    <AdminLayout title="Configurações" centered>
      <div className="space-y-6">
        {/* Aparência */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Aparência</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>Título, favicon e logos da plataforma</p>
          </div>
          <div className="p-5 space-y-5">
            <Input
              label="Título da aplicação"
              value={form.titulo}
              onChange={e => setForm(f => ({ ...f, titulo: e.target.value }))}
              placeholder="Mobiliza 2026"
            />
            <ImageUpload
              label="Favicon"
              hint="Recomendado: 32×32px, PNG ou ICO"
              value={form.faviconUrl}
              onChange={url => setForm(f => ({ ...f, faviconUrl: url }))}
            />
            <ImageUpload
              label="Logo (tema claro)"
              hint="Recomendado: 200×60px, PNG ou SVG com fundo transparente"
              value={form.logoUrl}
              onChange={url => setForm(f => ({ ...f, logoUrl: url }))}
            />
            <ImageUpload
              label="Logo (tema escuro / sidebar)"
              hint="Versão do logo para fundo escuro"
              value={form.logoDarkUrl}
              onChange={url => setForm(f => ({ ...f, logoDarkUrl: url }))}
            />
            <div className="flex justify-end">
              <Button onClick={() => saveMut.mutate()} loading={saveMut.isPending}>
                {saved ? "✓ Salvo!" : "Salvar aparência"}
              </Button>
            </div>
          </div>
        </section>

        {/* API Keys */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>API Keys</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Toda chamada à API requer uma chave válida no header <code className="font-mono">x-api-key</code>
            </p>
          </div>
          <div className="p-5">
            <ApiKeysSection />
          </div>
        </section>

        {/* Inteligência Artificial */}
        <section className="rounded-xl border shadow-sm overflow-hidden"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h2 className="font-semibold text-sm" style={{ color: "var(--text)" }}>Inteligência Artificial</h2>
            <p className="text-xs mt-0.5" style={{ color: "var(--text-muted)" }}>
              Chaves de provedores externos e modelo para geração de relatórios
            </p>
          </div>
          <div className="p-5">
            <IaSection />
          </div>
        </section>
      </div>
    </AdminLayout>
  );
}
