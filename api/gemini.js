// Vercel Serverless Function - Integración con Gemini API (REST).
// Si un modelo está saturado o con límite, prueba el siguiente de la lista.
const RESPALDO = ["gemini-3.5-flash-lite", "gemini-flash-lite-latest"];

export function modelosGemini() {
  const principal = process.env.GEMINI_MODEL || "gemini-3.8-flash";
  return [principal, ...RESPALDO.filter((m) => m !== principal)];
}

async function pedirModelo(modelo, prompt) {
  // Cada modelo espera máximo 12 segundos: si no responde, se pasa al siguiente
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": process.env.GEMINI_API_KEY },
    body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    signal: AbortSignal.timeout(12000),
  });
  const data = await r.json();
  if (!r.ok || data.error) {
    const error = new Error(data.error?.message || `Gemini respondió ${r.status}`);
    error.status = r.status;
    throw error;
  }
  return data.candidates?.[0]?.content?.parts?.[0]?.text ?? "";
}

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();
  if (!process.env.GEMINI_API_KEY) {
    return res.status(500).json({ error: "Falta la variable de entorno GEMINI_API_KEY" });
  }
  const { prompt } = req.body || {};
  if (!prompt) return res.status(400).json({ error: "Falta el texto (prompt)" });

  const intentos = [];
  for (const modelo of modelosGemini()) {
    try {
      const text = await pedirModelo(modelo, prompt);
      return res.json({ text, modelo, intentos });
    } catch (e) {
      const motivo = e.name === "TimeoutError" ? "no respondió en 12 s" : e.status === 503 ? "saturado" : e.status === 429 ? "límite de uso" : e.message;
      intentos.push({ modelo, motivo });
      // Una clave inválida o un pedido mal hecho no se arregla cambiando de modelo
      if (e.status === 400 || e.status === 401 || e.status === 403) break;
    }
  }
  res.status(503).json({
    error: `Gemini no respondió: ${intentos.map((i) => `${i.modelo} (${i.motivo})`).join(", ")}. Intenta de nuevo en un momento.`,
    intentos,
  });
}
