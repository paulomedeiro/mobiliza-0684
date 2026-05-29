import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import { useEffect, useRef, useState } from "react";
import { MapPin, Users, MessageCircle } from "lucide-react";

export default function GrupoPublicPage() {
  const { slug } = useParams<{ slug: string }>();
  const qrRef = useRef<HTMLCanvasElement>(null);
  const [qrGenerated, setQrGenerated] = useState(false);

  const { data, isLoading, error } = useQuery({
    queryKey: ["public-grupo", slug],
    queryFn: async () => {
      const res = await fetch(`/api/public/grupos/${slug}`);
      if (!res.ok) throw new Error("Grupo não encontrado");
      return res.json();
    },
  });

  const grupo = data?.grupo;

  useEffect(() => {
    if (!grupo?.linkWhatsapp || !qrRef.current) return;
    import("qrcode").then((QRCode) => {
      QRCode.toCanvas(qrRef.current!, grupo.linkWhatsapp, {
        width: 280,
        margin: 2,
        color: { dark: "#0D1117", light: "#FFFFFF" },
      }, (err: any) => {
        if (!err) setQrGenerated(true);
      });
    });
  }, [grupo]);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#F4F6F8" }}>
        <div className="flex flex-col items-center gap-3">
          <div className="w-10 h-10 border-4 border-green-600 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm" style={{ color: "#6B7280" }}>Carregando grupo...</p>
        </div>
      </div>
    );
  }

  if (error || !grupo) {
    return (
      <div className="min-h-screen flex items-center justify-center p-6" style={{ background: "#F4F6F8" }}>
        <div className="text-center max-w-sm">
          <div className="w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4" style={{ background: "#FEE2E2" }}>
            <span className="text-2xl">🔍</span>
          </div>
          <h1 className="text-xl font-bold mb-2" style={{ color: "#111827" }}>Grupo não encontrado</h1>
          <p className="text-sm" style={{ color: "#6B7280" }}>O link que você acessou pode estar incorreto ou o grupo foi removido.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "linear-gradient(135deg, #0D1117 0%, #1a2332 50%, #0D1117 100%)" }}>
      {/* Header bar */}
      <div className="py-4 px-6 flex items-center gap-3 border-b border-white/10">
        <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
          style={{ background: "#16A34A", color: "#fff" }}>M</div>
        <span className="font-bold text-white text-sm">Mobiliza</span>
        <span className="font-semibold text-sm" style={{ color: "#FACC15" }}>2026</span>
      </div>

      {/* Main content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">
          {/* Card */}
          <div className="rounded-2xl shadow-2xl overflow-hidden" style={{ background: "#fff" }}>
            {/* Green banner */}
            <div className="h-3" style={{ background: "linear-gradient(90deg, #16A34A, #22C55E)" }} />

            <div className="p-8 flex flex-col items-center text-center">
              {/* Icon */}
              <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4 shadow-lg"
                style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}>
                <Users size={28} color="#fff" />
              </div>

              <p className="text-xs font-semibold uppercase tracking-widest mb-1" style={{ color: "#6B7280" }}>
                Grupo de Apoio
              </p>
              <h1 className="text-2xl font-bold mb-2" style={{ color: "#111827", lineHeight: 1.2 }}>
                {grupo.nomeGrupo}
              </h1>

              {/* Endereço */}
              {grupo.logradouro && (
                <div className="flex items-start gap-2 text-sm mb-4 text-left"
                  style={{ color: "#6B7280" }}>
                  <MapPin size={14} className="mt-0.5 flex-shrink-0" style={{ color: "#16A34A" }} />
                  <span>
                    {grupo.logradouro.logradouro}
                    {grupo.complemento ? `, ${grupo.complemento}` : ""}
                    {" — "}{grupo.logradouro.bairro}, {grupo.logradouro.localidade}/{grupo.logradouro.uf}
                  </span>
                </div>
              )}

              {/* Responsáveis */}
              {grupo.responsaveis?.length > 0 && (
                <div className="mb-5 w-full">
                  <p className="text-xs font-semibold uppercase tracking-wide mb-2" style={{ color: "#6B7280" }}>
                    Responsáveis
                  </p>
                  <div className="flex flex-wrap justify-center gap-2">
                    {grupo.responsaveis.map((r: any) => (
                      <span key={r.id} className="text-xs px-3 py-1 rounded-full font-medium"
                        style={{ background: "#DCFCE7", color: "#15803D" }}>
                        {r.nome}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              {/* QR Code */}
              {grupo.linkWhatsapp ? (
                <div className="flex flex-col items-center">
                  <div className="p-3 rounded-xl border mb-3" style={{ borderColor: "#E5E7EB" }}>
                    <canvas ref={qrRef} style={{ display: qrGenerated ? "block" : "none" }} />
                    {!qrGenerated && (
                      <div className="w-64 h-64 flex items-center justify-center" style={{ color: "#6B7280" }}>
                        <div className="w-6 h-6 border-2 border-green-600 border-t-transparent rounded-full animate-spin" />
                      </div>
                    )}
                  </div>
                  <p className="text-xs mb-4" style={{ color: "#6B7280" }}>
                    Escaneie o QR Code para entrar no grupo do WhatsApp
                  </p>
                  <a href={grupo.linkWhatsapp} target="_blank" rel="noreferrer"
                    className="flex items-center gap-2 px-6 py-3 rounded-xl font-semibold text-sm text-white transition-transform hover:scale-105 shadow-lg"
                    style={{ background: "linear-gradient(135deg, #16A34A, #22C55E)" }}>
                    <MessageCircle size={18} />
                    Entrar no Grupo do WhatsApp
                  </a>
                </div>
              ) : (
                <div className="rounded-xl p-4 w-full" style={{ background: "#F9FAFB", border: "1px dashed #E5E7EB" }}>
                  <p className="text-sm" style={{ color: "#6B7280" }}>Link do WhatsApp ainda não configurado para este grupo.</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-8 py-4 border-t flex items-center justify-center gap-2" style={{ borderColor: "#F3F4F6", background: "#F9FAFB" }}>
              <span className="text-xs" style={{ color: "#9CA3AF" }}>Mobiliza 2026 • Eleições Brasil</span>
              <span className="text-xs font-bold" style={{ color: "#FACC15" }}>🇧🇷</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
