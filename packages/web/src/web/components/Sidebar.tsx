import { Link, useLocation } from "wouter";
import {
  MapPin, Users, UsersRound, LayoutDashboard, BookOpen, Menu, X, Tag,
  Settings, UserCheck, ScrollText, BrainCircuit
} from "lucide-react";
import { useState } from "react";
import { useSettings } from "../context/SettingsContext";

const navItems = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/candidato", label: "Candidato", icon: UserCheck },
  { href: "/admin/logradouros", label: "Logradouros", icon: MapPin },
  { href: "/admin/apoiadores", label: "Apoiadores", icon: Users },
  { href: "/admin/grupos", label: "Grupos", icon: UsersRound },
  { href: "/admin/tags", label: "Tags", icon: Tag },
  { href: "/admin/logs", label: "Logs", icon: ScrollText },
  { href: "/admin/inteligencia/relatorio", label: "Inteligência Eleitoral", icon: BrainCircuit },
  { href: "/admin/configuracoes", label: "Configurações", icon: Settings },
  { href: "/api/docs", label: "API Docs", icon: BookOpen, external: true },
];

export default function Sidebar() {
  const [location] = useLocation();
  const [open, setOpen] = useState(false);
  const { settings } = useSettings();

  const sideContent = (
    <div className="flex flex-col h-full" style={{ background: "var(--sidebar-bg)" }}>
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-gray-800">
        {settings.logoUrl ? (
          <img src={settings.logoUrl} alt="Logo" className="w-8 h-8 rounded-full object-cover" />
        ) : (
          <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm"
            style={{ background: "var(--primary)", color: "#fff" }}>
            {settings.titulo.charAt(0).toUpperCase()}
          </div>
        )}
        <div>
          <div className="font-bold text-white text-sm leading-tight">{settings.titulo}</div>
          <div className="text-xs font-semibold" style={{ color: "#FACC15" }}>2026</div>
        </div>
      </div>

      <nav className="flex-1 px-3 py-4 space-y-1">
        {navItems.map(({ href, label, icon: Icon, external }) => {
          const active = !external && (
            href === "/admin"
              ? location === "/admin" || location === "/"
              : location.startsWith(href)
          );
          if (external) {
            return (
              <a key={href} href={href} target="_blank" rel="noreferrer"
                className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors"
                style={{ color: "var(--sidebar-text)" }}
              >
                <Icon size={16} />
                {label}
              </a>
            );
          }
          return (
            <Link key={href} to={href}
              className="flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors"
              style={{
                color: active ? "#fff" : "var(--sidebar-text)",
                background: active ? "var(--primary)" : "transparent",
                fontWeight: active ? 600 : 400,
              }}
              onClick={() => setOpen(false)}
            >
              <Icon size={16} />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="px-6 py-4 border-t border-gray-800">
        <p className="text-xs" style={{ color: "var(--sidebar-text)", opacity: 0.5 }}>
          Eleições Brasil 2026
        </p>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        onClick={() => setOpen(!open)}
        className="fixed top-4 left-4 z-50 p-2 rounded-lg md:hidden"
        style={{ background: "var(--sidebar-bg)", color: "#fff" }}
      >
        {open ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-40 md:hidden" onClick={() => setOpen(false)}
          style={{ background: "rgba(0,0,0,0.5)" }} />
      )}

      {/* Mobile drawer */}
      <div className={`fixed inset-y-0 left-0 z-40 w-60 transition-transform md:hidden ${open ? "translate-x-0" : "-translate-x-full"}`}>
        {sideContent}
      </div>

      {/* Desktop sidebar */}
      <div className="hidden md:block w-60 h-screen sticky top-0 flex-shrink-0">
        {sideContent}
      </div>
    </>
  );
}
