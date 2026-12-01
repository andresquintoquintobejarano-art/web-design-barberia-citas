import { useEffect, useState } from "react";
import { getEstado, preguntarIA } from "../services/api.js";

function Tarjeta({ titulo, ok, children }) {
  return (
    <div className={`card estado ${ok ? "bien" : ok === false ? "mal" : ""}`}>
      <h3>{ok === undefined ? "⏳" : ok ? "✅" : "❌"} {titulo}</h3>
      {children}
    </div>
  );
}

export default function Configuracion() {
  const [estado, setEstado] = useState(null);
  const [revisando, setRevisando] = useState(false);
  const [prompt, setPrompt] = useState("Sugiere un recordatorio amable para un cliente con cita mañana a las 3 pm.");
  const [respuesta, setRespuesta] = useState("");
  const [enviando, setEnviando] = useState(false);

  const revisar = () => {
    setRevisando(true);
    getEstado()
      .then(setEstado)
      .catch((e) => setEstado({ error: e.message }))
      .finally(() => setRevisando(false));
  };

  useEffect(revisar, []);

  const enviar = async () => {
    setEnviando(true);
    setRespuesta("");
    try {
      const r = await preguntarIA(prompt);
      setRespuesta(`${r.text}\n\n(Respondió el modelo ${r.modelo})`);
    } catch (e) {
      setRespuesta(`⚠️ ${e.message}`);
    } finally {
      setEnviando(false);
    }
  };

  const s = estado?.sheets, g = estado?.gemini, v = estado?.vercel;

  return (
    <>
      <h1>Configuración / Estado de las integraciones</h1>
      <button onClick={revisar} disabled={revisando}>{revisando ? "Revisando..." : "Revisar de nuevo"}</button>
      {estado?.error && <p className="card">⚠️ {estado.error}</p>}

      <div className="estados">
        <Tarjeta titulo="Google Sheets API" ok={s?.ok}>
          <p>{s ? s.detalle : "Revisando..."}</p>
          {s?.ms && <p className="nota">Respondió en {s.ms} ms</p>}
        </Tarjeta>
        <Tarjeta titulo="Gemini API" ok={g?.ok}>
          <p>{g ? g.detalle : "Revisando..."}</p>
          {g?.modelos && <p className="nota">Orden de modelos: {g.modelos.join(" → ")}</p>}
        </Tarjeta>
        <Tarjeta titulo="Vercel + GitHub Actions" ok={v?.ok}>
          {v ? (
            <>
              <p>Publicado en {v.entorno} · región {v.region}</p>
              <p className="nota">Rama {v.rama} · commit {v.commit}</p>
              <p className="nota">{v.mensaje}</p>
            </>
          ) : <p>Revisando...</p>}
        </Tarjeta>
      </div>

      <div className="card">
        <h2>Asistente IA <span className="etiqueta">Gemini API</span></h2>
        <textarea value={prompt} onChange={(e) => setPrompt(e.target.value)} />
        <button onClick={enviar} disabled={enviando}>{enviando ? "Gemini está escribiendo..." : "Generar mensaje"}</button>
        {respuesta && <p className="mensaje">{respuesta}</p>}
      </div>
    </>
  );
}
