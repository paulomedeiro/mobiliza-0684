import Sidebar from "./Sidebar";

export default function AdminLayout({ children, title, centered }: { children: React.ReactNode; title?: string; centered?: boolean }) {
  return (
    <div className="flex min-h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0">
        {title && (
          <header className="sticky top-0 z-30 border-b"
            style={{ background: "var(--surface)", borderColor: "var(--border)" }}>
            <div className={`flex items-center gap-3 px-6 py-4${centered ? " max-w-2xl mx-auto" : ""}`}>
              <h1 className="text-lg font-semibold" style={{ color: "var(--text)" }}>{title}</h1>
            </div>
          </header>
        )}
        <main className="flex-1 p-6">
          {centered ? <div className="max-w-2xl mx-auto">{children}</div> : children}
        </main>
      </div>
    </div>
  );
}
