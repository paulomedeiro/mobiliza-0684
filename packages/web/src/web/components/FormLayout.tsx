import { useLocation } from "wouter";
import { ArrowLeft } from "lucide-react";
import Sidebar from "./Sidebar";

interface FormLayoutProps {
  children: React.ReactNode;
  title: string;
  backTo: string;
  backLabel?: string;
}

export default function FormLayout({ children, title, backTo, backLabel = "Voltar" }: FormLayoutProps) {
  const [, navigate] = useLocation();

  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {/* Header */}
        <header className="sticky top-0 z-30 px-4 md:px-6 py-4 border-b flex items-center gap-3"
          style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
          <button
            onClick={() => navigate(backTo)}
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors hover:bg-gray-100"
            style={{ color: "var(--text-muted)" }}
          >
            <ArrowLeft size={16} />
            <span className="hidden sm:inline">{backLabel}</span>
          </button>
          <div className="w-px h-5 bg-gray-200" />
          <h1 className="text-base font-semibold" style={{ color: "var(--text)" }}>{title}</h1>
        </header>

        {/* Content */}
        <main className="flex-1 p-4 md:p-6">
          <div className="max-w-2xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
