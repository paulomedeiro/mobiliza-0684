// Test the /api/relatorios/gerar endpoint directly via HTTP
// First create a setup key, then use it

const BASE = "http://localhost:4200";

// Step 1: create a setup key (no auth needed for first setup)
console.log("Creating test API key...");
const setupRes = await fetch(`${BASE}/api/api-keys/setup`, {
  method: "POST",
  headers: { "Content-Type": "application/json" },
  body: JSON.stringify({ nome: "test-e2e" }),
});
const setupData = await setupRes.json();
console.log("Setup response:", setupRes.status, JSON.stringify(setupData).slice(0, 200));

const apiKey = setupData?.apiKey?.plaintext;
if (!apiKey) {
  // Try using the existing key prefix to find one - but we don't have plaintext
  // Use the generate endpoint with existing key if setup didn't work
  console.log("Setup failed or key already exists. Trying gerar without key first...");
}

const keyToUse = apiKey ?? "no-key";

// Step 2: call the gerar endpoint
console.log("\nCalling /api/relatorios/gerar...");
const start = Date.now();
const res = await fetch(`${BASE}/api/relatorios/gerar`, {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "x-api-key": keyToUse,
  },
  body: JSON.stringify({ contextoAdicional: "Teste de integração" }),
});
const elapsed = ((Date.now() - start) / 1000).toFixed(1);
console.log(`Response: ${res.status} (${elapsed}s)`);

const text = await res.text();
console.log("Body (first 500 chars):", text.slice(0, 500));
