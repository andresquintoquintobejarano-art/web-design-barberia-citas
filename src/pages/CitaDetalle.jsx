import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getCita, preguntarIA } from "../services/api.js";

export default function CitaDetalle() {
  const { id } = useParams();
  const [cita, setCita] = useState(null);
  const [error, setError] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [modelo, setModelo] = useState("");
  const [generando, setGenerando] = useState(false);

  useEffect(() => {
    getCita(id).then(setCita).catch((e) => setError(e.message));
  }, [id]);

  // Gemini escribe el recordatorio con los datos reales de esta cita
  const generarRecordatorio = async () => {
    setGenerando(true);
    setMensaje("");
    setModelo("");
    const prompt =
      `Escribe un mensaje corto y amable de WhatsApp, en español de Colombia, para recordarle a ${cita.cliente} ` +
      `su cita de ${cita.servicio} con el barbero ${cita.barbero} el ${cita.fecha} a las ${cita.hora} en la barbería BarberCitas. ` +
      `Máximo 3 líneas, con un emoji. Solo el mensaje, sin explicaciones.`;
    try {
      const r = await preguntarIA(prompt);
      setMensaje(r.text);
      setModelo(r.modelo);
    } catch (e) {
      setMensaje(`⚠️ ${e.message}`);
    } finally {
      setGenerando(false);
    }
  };

  // Enlace de WhatsApp con el mensaje de Gemini listo para el teléfono del cliente (Colombia +57)
  const digitos = (cita?.telefono || "").replace(/\D/g, "");
  const numero = digitos.length === 10 ? `57${digitos}` : digitos;
  const enlaceWhatsApp = numero ? `https://wa.me/${numero}?text=${encodeURIComponent(mensaje)}` : "";

  return (
    <>
      <Link to="/">← Volver</Link>
      <h1>Detalle de la cita #{id}</h1>
      {error && <p className="card">⚠️ {error}</p>}
      {!error && !cita && <p>Cargando...</p>}
      {cita && (
        <>
          <div className="card">
            <p><b>Cliente:</b> {cita.cliente}{cita.telefono && ` · ${cita.telefono}`}</p>
            <p><b>Barbero:</b> {cita.barbero}</p>
            <p><b>Servicio:</b> {cita.servicio}</p>
            <p><b>Fecha:</b> {cita.fecha} {cita.hora}</p>
            <p><b>Estado:</b> {cita.estado}</p>
          </div>
          <div className="card">
            <h2>Recordatorio para el cliente <span className="etiqueta">Gemini API</span></h2>
            <button onClick={generarRecordatorio} disabled={generando}>
              {generando ? "Gemini está escribiendo..." : "Generar recordatorio con IA"}
            </button>
            {mensaje && <p className="mensaje">{mensaje}</p>}
            {modelo && <p className="nota">Respondió el modelo {modelo}</p>}
            {modelo && enlaceWhatsApp && (
              <a className="boton whatsapp" href={enlaceWhatsApp} target="_blank" rel="noreferrer">
                Enviar por WhatsApp a {cita.cliente.trim()}
              </a>
            )}
            {modelo && !enlaceWhatsApp && <p className="nota">Este cliente no tiene teléfono en la hoja Clientes.</p>}
          </div>
        </>
      )}
    </>
  );
}
