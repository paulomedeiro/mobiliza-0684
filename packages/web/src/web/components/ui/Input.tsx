interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export default function Input({ label, error, className = "", ...props }: InputProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-semibold" style={{ color: "var(--text)" }}>{label}</label>}
      <input
        className={`w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20 ${className}`}
        style={{
          borderColor: error ? "var(--danger)" : "var(--border)",
          color: "var(--text)",
          background: "#fff",
        }}
        {...props}
      />
      {error && <p className="text-xs" style={{ color: "var(--danger)" }}>{error}</p>}
    </div>
  );
}

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  error?: string;
  children: React.ReactNode;
}

export function Select({ label, error, children, className = "", ...props }: SelectProps) {
  return (
    <div className="flex flex-col gap-1">
      {label && <label className="text-xs font-semibold" style={{ color: "var(--text)" }}>{label}</label>}
      <select
        className={`w-full px-3 py-2 rounded-lg text-sm border outline-none transition-colors focus:ring-2 focus:ring-green-500/20 ${className}`}
        style={{ borderColor: error ? "var(--danger)" : "var(--border)", color: "var(--text)", background: "#fff" }}
        {...props}
      >
        {children}
      </select>
      {error && <p className="text-xs" style={{ color: "var(--danger)" }}>{error}</p>}
    </div>
  );
}
