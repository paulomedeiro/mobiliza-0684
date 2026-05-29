const LS_KEY = "mobiliza_api_key";

function getApiKey(): string {
  // Chave interna (definida no .env) tem prioridade — não pode ser revogada via UI
  return import.meta.env.VITE_INTERNAL_API_KEY || localStorage.getItem(LS_KEY) || "";
}

export function apiFetch(input: string, init?: RequestInit): Promise<Response> {
  const key = getApiKey();
  const headers: Record<string, string> = {
    ...(init?.headers as Record<string, string> ?? {}),
  };
  if (key) headers["x-api-key"] = key;

  return fetch(input, { ...init, headers });
}

export async function apiJson<T = any>(input: string, init?: RequestInit): Promise<T> {
  const res = await apiFetch(input, init);
  return res.json();
}
