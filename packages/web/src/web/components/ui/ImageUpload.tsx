import { useRef, useState } from "react";
import { Upload, X, Loader2 } from "lucide-react";
import { apiFetch } from "../../lib/api";

interface ImageUploadProps {
  label?: string;
  value?: string | null;
  onChange: (url: string | null) => void;
  hint?: string;
}

export default function ImageUpload({ label, value, onChange, hint }: ImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleFile = async (file: File) => {
    setError("");
    setLoading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await apiFetch("/api/upload", { method: "POST", body: formData });
      const data = await res.json();
      if (data.url) {
        onChange(data.url);
      } else {
        setError(data.error ?? "Erro ao fazer upload");
      }
    } catch {
      setError("Erro ao fazer upload");
    } finally {
      setLoading(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files[0];
    if (file) handleFile(file);
  };

  return (
    <div className="space-y-2">
      {label && (
        <label className="block text-xs font-semibold" style={{ color: "var(--text)" }}>{label}</label>
      )}
      <div
        onDrop={handleDrop}
        onDragOver={e => e.preventDefault()}
        className="border-2 border-dashed rounded-xl p-4 transition-colors cursor-pointer"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}
        onClick={() => inputRef.current?.click()}
      >
        {value ? (
          <div className="flex items-center gap-3">
            <img src={value} alt="Preview" className="w-14 h-14 rounded-lg object-contain border"
              style={{ borderColor: "var(--border)" }} />
            <div className="flex-1 min-w-0">
              <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>{value}</p>
              <button
                type="button"
                onClick={e => { e.stopPropagation(); onChange(null); }}
                className="mt-1 flex items-center gap-1 text-xs text-red-500 hover:text-red-700"
              >
                <X size={12} /> Remover
              </button>
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center gap-2 py-3">
            {loading ? (
              <Loader2 size={24} className="animate-spin" style={{ color: "var(--primary)" }} />
            ) : (
              <Upload size={24} style={{ color: "var(--text-muted)" }} />
            )}
            <p className="text-sm" style={{ color: "var(--text-muted)" }}>
              {loading ? "Enviando..." : "Clique ou arraste uma imagem"}
            </p>
            {hint && <p className="text-xs" style={{ color: "var(--text-muted)" }}>{hint}</p>}
          </div>
        )}
      </div>
      {error && <p className="text-xs text-red-500">{error}</p>}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
