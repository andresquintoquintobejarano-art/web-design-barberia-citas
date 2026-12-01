import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { crearCita, getCitas, getRecurso } from "../services/api.js";

const VACIA = { cliente_id: "", barbero_id: "", servicio_id: "", fecha: "", hora: "" };

export default function Dashboard() {
  const [citas, setCitas] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [listas, setListas] = useState({ clientes: [], barberos: [], servicios: [] });
  const [nueva, setNueva] = useState(VACIA);
  const [guardando, setGuardando] = useState(false);
  const [aviso, setAviso] = useState("");
  const [ultimaId, setUltimaId] = useState("");

  const cargarCitas = () =>
    getCitas()
      .then(setCitas)
      .catch((e) => setError(e.message))
      .finally(() => setCargando(false));

  useEffect(() => {
    cargarCitas();
    // Las opciones del formulario también vienen de Google Sheets
    Promise.all(["clientes", "barberos", "servicios"].map(getRecurso))
      .then(([clientes, barberos, servicios]) => setListas({ clientes, barberos, servicios }))
      .catch(() => {});
  }, []);

  const cambiar = (campo) => (e) => setNueva({ ...nueva, [campo]: e.target.value });

  const guardar = async (e) => {
    e.preventDefault();
    setGuardando(true);
    setAviso("");
    try {
      const { id } = await crearCita(nueva);
      setUltimaId(id);
      setAviso(`✅ Cita ${id} guardada en Google Sheets. Ya aparece en la tabla y en la hoja Citas.`);
      setNueva(VACIA);
      await cargarCitas();
    } catch (err) {
      setAviso(`⚠️ No se pudo guardar: ${err.message}`);
    } finally {
      setGuardando(false);
    }
  };

  const opciones = (lista) =>
    lista.map((x) => (
      <option key={x.id} value={x.id}>{x.nombre}</option>
    ));

  return (
    <>
      <h1>Citas</h1>

      <form className="card formulario" onSubmit={guardar}>
        <h2>Nueva cita <span className="etiqueta">Google Sheets API</span></h2>
        <select required value={nueva.cliente_id} onChange={cambiar("cliente_id")}>
          <option value="">Cliente</option>
          {opciones(listas.clientes)}
        </select>
        <select required value={nueva.barbero_id} onChange={cambiar("barbero_id")}>
          <option value="">Barbero</option>
          {opciones(listas.barberos)}
        </select>
        <select required value={nueva.servicio_id} onChange={cambiar("servicio_id")}>
          <option value="">Servicio</option>
          {opciones(listas.servicios)}
        </select>
        <input required type="date" value={nueva.fecha} onChange={cambiar("fecha")} />
        <input required type="time" value={nueva.hora} onChange={cambiar("hora")} />
        <button disabled={guardando}>{guardando ? "Guardando en Sheets..." : "Guardar cita"}</button>
        {aviso && <p className="aviso">{aviso}</p>}
      </form>

      {cargando && <p>Cargando citas...</p>}
      {error && <p className="card">⚠️ No se pudieron cargar las citas: {error}</p>}
      {!cargando && !error && citas.length === 0 && <p>Todavía no hay citas registradas.</p>}
      {citas.length > 0 && (
        <table>
          <thead>
            <tr><th>Fecha</th><th>Cliente</th><th>Barbero</th><th>Servicio</th><th>Estado</th><th></th></tr>
          </thead>
          <tbody>
            {citas.map((c) => (
              <tr key={c.id} className={c.id === ultimaId ? "nueva" : ""}>
                <td>{c.fecha} {c.hora}</td>
                <td>{c.cliente}</td>
                <td>{c.barbero}</td>
                <td>{c.servicio}</td>
                <td>{c.estado}</td>
                <td><Link to={`/citas/${c.id}`}>Ver</Link></td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </>
  );
}
