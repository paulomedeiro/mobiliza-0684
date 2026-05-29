import { createContext, useContext, useEffect, useState, useCallback } from "react";

interface Settings {
  titulo: string;
  faviconUrl: string | null;
  logoUrl: string | null;
  logoDarkUrl: string | null;
}

interface SettingsContextValue {
  settings: Settings;
  reload: () => void;
  update: (partial: Partial<Settings>) => void;
  apiKey: string;
  setApiKey: (k: string) => void;
  hasKey: boolean;
}

const defaultSettings: Settings = {
  titulo: "Mobiliza 2026",
  faviconUrl: null,
  logoUrl: null,
  logoDarkUrl: null,
};

const SettingsContext = createContext<SettingsContextValue>({
  settings: defaultSettings,
  reload: () => {},
  update: () => {},
  apiKey: "",
  setApiKey: () => {},
  hasKey: false,
});

const LS_KEY = "mobiliza_api_key";

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [settings, setSettings] = useState<Settings>(defaultSettings);
  const [apiKey, setApiKeyState] = useState<string>(() => localStorage.getItem(LS_KEY) ?? "");

  const setApiKey = useCallback((k: string) => {
    setApiKeyState(k);
    localStorage.setItem(LS_KEY, k);
  }, []);

  const update = useCallback((partial: Partial<Settings>) => {
    setSettings(prev => ({ ...prev, ...partial }));
  }, []);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/configuracoes");
      if (res.ok) {
        const data = await res.json();
        const cfg = data.configuracoes;
        setSettings({
          titulo: cfg.titulo ?? "Mobiliza 2026",
          faviconUrl: cfg.faviconUrl ?? null,
          logoUrl: cfg.logoUrl ?? null,
          logoDarkUrl: cfg.logoDarkUrl ?? null,
        });
      }
    } catch { /* silent */ }
  }, []);

  useEffect(() => { load(); }, [load]);

  // Apply document.title
  useEffect(() => {
    document.title = settings.titulo;
  }, [settings.titulo]);

  // Apply favicon
  useEffect(() => {
    if (settings.faviconUrl) {
      let link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
      if (!link) {
        link = document.createElement("link");
        link.rel = "icon";
        document.head.appendChild(link);
      }
      link.href = settings.faviconUrl;
    }
  }, [settings.faviconUrl]);

  return (
    <SettingsContext.Provider value={{ settings, reload: load, update, apiKey, setApiKey, hasKey: !!apiKey }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  return useContext(SettingsContext);
}
