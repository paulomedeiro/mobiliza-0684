import { useParams } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { Heart, UserPlus, CheckCircle } from "lucide-react";

function formatCPF(v: string) {
  return v.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14);
}

export default function ApoiadorPublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const qrRef = useRef<HTMLCanvasElement>(null);
  const [qrGenerated, setQrGenerated] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [novoSlug, setNovoSlug] = useState("");
  const [form, setForm] = useState({ cpf: "", nome: "", email: "", whatsapp: "" });
  const [erro, setErro] = useState("");

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-apoiador", slug],
    queryFn: async () => {
      const res = await fetch(`/api/public/apoiadores/${slug}`);
      if (!res.ok) throw new Error("Não encontrado");
      return res.json();
    },
  });

  const apoiador = data?.apoiador;

  // Gerar QR do link próprio após sucesso
  useEffect(() => {
    if (!submitted || !novoSlug || !qrRef.current) return;
    const url = `${window.location.origin}/a/${novoSlug}`;
    import("qrcode").then((QRCode) => {
      QRCode.toCanvas(qrRef.current!, url, {
        width: 240,
        margin: 2,
        color: { dark: "#0D1117", light: "#FFFFFF" },
      }, (err: any) => {
        if (!err) setQrGenerated(true);
      });
    });
  }, [submitted, novoSlug]);

  const indicarMut = useMutation({
    mutationFn: async () => {
      const body: any = {
        cpf: form.cpf,
        nome: form.nome,
        emails: form.email.trim() ? [form.email.trim()] : [],
        whatsapps: form.whatsapp.trim() ? [form.whatsapp.trim()] : [],
      };
      const res = await fetch(`/api/public/apoiadores/${slug}/indicar`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        const data = await res.json();
        throw new Error(data.error ?? "Erro ao cadastrar");
      }
      return res.json();
    },
    onSuccess: (data) => {
      setNovoSlug(data.apoiador.slug);
      setSubmitted(true);
      setErro("");
    },
    onError: (e: any) => {
      setErro(e.message ?? "Erro ao cadastrar. Tente novamente.");
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErro("");
    indicarMut.mutate();
  };

  // ── Loading ──────────────────────────────────────────────────────────────
  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F4F6F8" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm" style={{ color: "#6B7280" }}>Carregando...</p>
        </div>
      </div>
    );
  }

  // ── Não encontrado ────────────────────────────────────────────────────────
  if (error || !apoiador) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#F4F6F8" }}>
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#FEE2E2" }}>
            <span className="text-2xl">🔍</span>
          </div>
          <h1 className="text-xl font-bold mb-2" style={{ color: "#111827" }}>Link inválido</h1>
          <p className="text-sm" style={{ color: "#6B7280" }}>O link que você acessou pode estar incorreto ou foi removido.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #0D1117 0%, #1a2332 50%, #0D1117 100%)" }}>
      {/* Header */}
      <div className="py-4 px-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
          style={{ background: "#16A34A", color: "#fff" }}>M</div>
        <span className="font-bold text-white text-sm">Mobiliza</span>
        <span className="font-semibold text-sm" style={{ color: "#FACC15" }}>2026</span>
      </div>

      {/* Main */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ background: "#fff" }}>
            {/* Banner verde */}
            <div className="h-3" style={{ background: "linear-gradient(90deg, #16A34A, #22C55E)" }} />

            <div className="p-8 flex flex-col items-center text-center">
              {!submitted ? (
                <>
                  {/* Ícone */}
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                    style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}>
                    <UserPlus size={28} color="#fff" />
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#6B7280" }}>
                    Rede de Apoio
                  </p>
                  <h1 className="text-2xl font-bold mb-1" style={{ color: "#111827", lineHeight: 1.2 }}>
                    Apoie junto com
                  </h1>
                  <p className="text-lg font-semibold mb-5" style={{ color: "#16A34A" }}>
                    {apoiador.nome}
                  </p>
                  <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                    Preencha seus dados abaixo para fazer parte da rede de apoio e compartilhar com seus contatos.
                  </p>

                  {/* Formulário */}
                  <form onSubmit={handleSubmit} className="w-full space-y-3 text-left">
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: "#374151" }}>
                        Nome completo <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <input
                        value={form.nome}
                        onChange={e => setForm(f => ({ ...f, nome: e.target.value }))}
                        placeholder="Seu nome"
                        required
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none focus:ring-2"
                        style={{ borderColor: "#E5E7EB", background: "#F9FAFB", focusRingColor: "#16A34A" } as any}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: "#374151" }}>
                        CPF <span style={{ color: "#EF4444" }}>*</span>
                      </label>
                      <input
                        value={form.cpf}
                        onChange={e => setForm(f => ({ ...f, cpf: formatCPF(e.target.value) }))}
                        placeholder="000.000.000-00"
                        required
                        maxLength={14}
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none"
                        style={{ borderColor: "#E5E7EB", background: "#F9FAFB" }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: "#374151" }}>
                        Email <span className="font-normal" style={{ color: "#9CA3AF" }}>(opcional)</span>
                      </label>
                      <input
                        value={form.email}
                        onChange={e => setForm(f => ({ ...f, email: e.target.value }))}
                        type="email"
                        placeholder="seu@email.com"
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none"
                        style={{ borderColor: "#E5E7EB", background: "#F9FAFB" }}
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold mb-1" style={{ color: "#374151" }}>
                        WhatsApp <span className="font-normal" style={{ color: "#9CA3AF" }}>(opcional)</span>
                      </label>
                      <input
                        value={form.whatsapp}
                        onChange={e => setForm(f => ({ ...f, whatsapp: e.target.value }))}
                        placeholder="+55 (11) 99999-9999"
                        className="w-full px-3 py-2.5 rounded-xl text-sm border outline-none"
                        style={{ borderColor: "#E5E7EB", background: "#F9FAFB" }}
                      />
                    </div>

                    {erro && (
                      <div className="rounded-xl px-4 py-3 text-sm" style={{ background: "#FEE2E2", color: "#DC2626" }}>
                        {erro}
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={indicarMut.isPending}
                      className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:scale-[1.02] shadow-lg disabled:opacity-60 disabled:cursor-not-allowed"
                      style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}
                    >
                      {indicarMut.isPending ? (
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      ) : (
                        <>
                          <Heart size={16} fill="white" />
                          Quero apoiar!
                        </>
                      )}
                    </button>
                  </form>
                </>
              ) : (
                <>
                  {/* Sucesso */}
                  <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                    style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}>
                    <CheckCircle size={32} color="#fff" />
                  </div>

                  <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#6B7280" }}>
                    Cadastro realizado!
                  </p>
                  <h2 className="text-xl font-bold mb-2" style={{ color: "#111827" }}>
                    Bem-vindo(a) à rede!
                  </h2>
                  <p className="text-sm mb-6" style={{ color: "#6B7280" }}>
                    Você agora faz parte da rede de apoio de <strong>{apoiador.nome}</strong>.
                    Compartilhe o seu link abaixo para expandir a rede!
                  </p>

                  {/* QR do próprio link */}
                  <div className="flex flex-col items-center mb-4">
                    <div className="p-3 rounded-xl border mb-3" style={{ borderColor: "#E5E7EB" }}>
                      <canvas ref={qrRef} style={{ display: qrGenerated ? "block" : "none" }} />
                      {!qrGenerated && (
                        <div className="w-56 h-56 flex items-center justify-center" style={{ color: "#6B7280" }}>
                          <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                        </div>
                      )}
                    </div>
                    <p className="text-xs mb-3" style={{ color: "#6B7280" }}>
                      Escaneie ou compartilhe o link abaixo
                    </p>
                    <div className="w-full px-4 py-2.5 rounded-xl text-xs font-mono text-center break-all"
                      style={{ background: "#F3F4F6", color: "#374151" }}>
                      {`${window.location.origin}/a/${novoSlug}`}
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      const url = `${window.location.origin}/a/${novoSlug}`;
                      if (navigator.share) {
                        navigator.share({ title: "Mobiliza 2026", text: "Faça parte da nossa rede de apoio!", url });
                      } else {
                        navigator.clipboard.writeText(url);
                        alert("Link copiado!");
                      }
                    }}
                    className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-all hover:scale-[1.02] shadow-lg"
                    style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}
                  >
                    Compartilhar meu link
                  </button>
                </>
              )}
            </div>

            {/* Footer */}
            <div className="px-8 py-4 border-t flex items-center justify-center gap-2"
              style={{ borderColor: "#F3F4F6", background: "#F9FAFB" }}>
              <span className="text-xs" style={{ color: "#9CA3AF" }}>Mobiliza 2026 • Eleições Brasil</span>
              <span className="text-xs font-bold" style={{ color: "#FACC15" }}>🇧🇷</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
