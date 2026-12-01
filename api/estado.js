// Vercel Serverless Function - Estado en vivo de las 3 herramientas TIC.
// Revisa Google Sheets, Gemini y Vercel sin gastar el límite de generación de Gemini.
import { leerHoja } from "./citas.js";
import { modelosGemini } from "./gemini.js";

async function estadoSheets() {
  const inicio = Date.now();
  try {
    const hojas = ["Clientes", "Barberos", "Servicios", "Citas"];
    const filas = await Promise.all(hojas.map((h) => leerHoja(h)));
    return {
      ok: true,
      detalle: hojas.map((h, i) => `${h}: ${filas[i].length}`).join(" · "),
      ms: Date.now() - inicio,
    };
  } catch (e) {
    return { ok: false, detalle: e?.response?.data?.error?.message || e.message };
  }
}

async function estadoGemini() {
  if (!process.env.GEMINI_API_KEY) return { ok: false, detalle: "Falta GEMINI_API_KEY" };
  const inicio = Date.now();
  const [modelo] = modelosGemini();
  try {
    // Pide solo la información del modelo: comprueba la clave sin generar texto
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${modelo}`, {
      headers: { "x-goog-api-key": process.env.GEMINI_API_KEY },
      signal: AbortSignal.timeout(8000),
    });
    const data = await r.json();
    if (!r.ok) return { ok: false, detalle: data.error?.message || `Gemini respondió ${r.status}` };
    return { ok: true, detalle: `Clave válida · modelo ${data.displayName || modelo}`, modelos: modelosGemini(), ms: Date.now() - inicio };
  } catch (e) {
    return { ok: false, detalle: e.name === "TimeoutError" ? "Gemini no respondió en 8 s" : e.message };
  }
}

function estadoVercel() {
  const commit = process.env.VERCEL_GIT_COMMIT_SHA;
  return {
    ok: true,
    entorno: process.env.VERCEL_ENV || "local",
    region: process.env.VERCEL_REGION || "local",
    rama: process.env.VERCEL_GIT_COMMIT_REF || "—",
    commit: commit ? commit.slice(0, 7) : "—",
    mensaje: process.env.VERCEL_GIT_COMMIT_MESSAGE || "—",
  };
}

export default async function handler(req, res) {
  const [sheets, gemini] = await Promise.all([estadoSheets(), estadoGemini()]);
  res.setHeader("Cache-Control", "no-store");
  res.json({ sheets, gemini, vercel: estadoVercel(), revisado: new Date().toISOString() });
}
