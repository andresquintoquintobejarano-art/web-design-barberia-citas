# 💈 web-design-barberia-citas

> Sistema web para gestionar las citas de una barbería: agenda, clientes, barberos y servicios en un solo lugar.

## 1. Elevator Pitch

Muchas barberías agendan por WhatsApp o en un cuaderno: se cruzan horarios, los clientes olvidan sus citas y no hay control de qué barbero atiende qué servicio. **BarberCitas** centraliza la agenda en una app web sencilla: el administrador registra y consulta citas, y un asistente con IA genera recordatorios y mensajes para los clientes, todo con datos en Google Sheets (sin servidor de base de datos que mantener).

## 2. Stack y herramientas TIC

| Capa | Tecnología |
|---|---|
| Frontend | React + Vite + React Router (JavaScript) |
| Backend ligero | Vercel Serverless Functions (`/api`) |

| # | Herramienta TIC | Uso en el proyecto | Justificación |
|---|---|---|---|
| 1 | **Google Sheets API** | Base de datos de las 4 entidades | Gratis, visible para el dueño de la barbería, sin montar BD |
| 2 | **Gemini API** | Genera recordatorios y mensajes para clientes | Automatiza comunicación y demuestra IA aplicada |
| 3 | **Vercel + GitHub Actions** | Despliegue continuo y CI en cada PR | Automatiza build/deploy y protege `main` |
| ➕ | **Google Stitch** | Prototipado UI/UX de las 3 vistas | Requisito de la rúbrica |

## 3. Entidades / Recursos (4)

`Clientes`, `Barberos`, `Servicios`, `Citas`.

## 4. Diagrama ER

```mermaid
erDiagram
    CLIENTE ||--o{ CITA : agenda
    BARBERO ||--o{ CITA : atiende
    SERVICIO ||--o{ CITA : incluye

    CLIENTE {
        string id PK
        string nombre
        string telefono
        string email
    }
    BARBERO {
        string id PK
        string nombre
        string especialidad
        string horario
    }
    SERVICIO {
        string id PK
        string nombre
        number precio
        number duracion_min
    }
    CITA {
        string id PK
        string cliente_id FK
        string barbero_id FK
        string servicio_id FK
        date fecha
        time hora
        string estado
    }
```

## 5. Diagrama de Arquitectura

```mermaid
flowchart LR
    U[Usuario / Administrador] --> F[Frontend React + Vite]
    F -->|fetch /api| API[Vercel Serverless Functions]
    API -->|Google Sheets API| S[(Google Sheets: Clientes, Barberos, Servicios, Citas)]
    API -->|Gemini API| G[Gemini: recordatorios y mensajes]
    GH[GitHub: ramas + Pull Requests] -->|GitHub Actions CI| V[Vercel Deploy]
    V --> F
    ST[Google Stitch] -.prototipo UI.-> F
```

## 6. Vistas y flujo de usuario

| Vista | Ruta | Endpoints que la alimentan |
|---|---|---|
| Dashboard / Lista de citas | `/` | `GET /api/citas`, `POST /api/citas` (nueva cita), `GET /api/citas?recurso=clientes\|barberos\|servicios` |
| Detalle de cita | `/citas/:id` | `GET /api/citas?id=:id`, `POST /api/gemini` (recordatorio de esa cita) |
| Configuración / Estado e IA | `/configuracion` | `GET /api/estado`, `POST /api/gemini` |

**Flujo:** el usuario crea una cita en el Dashboard (se guarda en Google Sheets) → toca **Ver** → en el detalle, Gemini escribe el recordatorio de WhatsApp con los datos de esa cita → en Configuración revisa en vivo el estado de las 3 integraciones.

## 7. Prototipo (Google Stitch)

🔗 **Proyecto en Google Stitch:** [stitch.withgoogle.com/projects/11271825524715962112](https://stitch.withgoogle.com/projects/11271825524715962112)

Las 3 vistas se diseñaron en Stitch en modo **Web**, con la misma identidad de la app: tema oscuro y acento dorado `#c9a227`. Cada una corresponde a una ruta de la sección 6.

### Dashboard / Lista de citas (`/`)

Resumen del día (citas de hoy, pendientes, completadas y barberos activos), filtros por cliente, barbero y estado, y la tabla de citas con su estado y el botón **Ver**, que abre el detalle. Datos: `GET /api/citas`.

<img src="docs/stitch-dashboard.png" alt="Dashboard de citas" width="700">

### Detalle de cita (`/citas/:id`)

Tarjetas con el cliente, el barbero, el servicio y la fecha; acciones para completar, reprogramar o cancelar; historial de la cita y el acceso a **Generar recordatorio con IA**, que lleva a Configuración. Datos: `GET /api/citas?id=:id`.

<img src="docs/stitch-detalle.png" alt="Detalle de la cita" width="700">

### Configuración / Asistente IA (`/configuracion`)

A la izquierda, el asistente que arma el mensaje con **Gemini** según la cita, el objetivo y el tono, y lo deja listo para copiar o enviar por WhatsApp. A la derecha, el estado de las 3 integraciones (**Google Sheets**, **Gemini API**, **Vercel + GitHub Actions**) y el catálogo de barberos y servicios. Datos: `POST /api/gemini` y `GET /api/citas?recurso=clientes|barberos|servicios`.

<img src="docs/stitch-config.png" alt="Configuración y asistente IA" width="700">

> Algunos datos del prototipo son ilustrativos (fotos, puntos de fidelización, sedes); la app real muestra lo que hay en las 4 hojas de Google Sheets.

## 8. Proyecto funcionando

El Dashboard corriendo con `npm run dev`, mostrando las citas que llegan desde Google Sheets a través de `GET /api/citas`:

![Dashboard funcionando con datos de Google Sheets](docs/screenshot.png)

## 9. Video de presentación

🎥 **Ver video:** [https://youtu.be/6V99G4cFp-k](https://youtu.be/6V99G4cFp-k). Guion en [`docs/GUION_VIDEO.md`](docs/GUION_VIDEO.md).

> **Nota:** por un motivo de fuerza mayor, Davier no pudo participar en la grabación. El video lo presenta Manuela, que explica también la parte técnica que lideró Davier (stack, diagramas y esqueleto).

## 10. Estructura de carpetas

```
web-design-barberia-citas/
├── .github/workflows/ci.yml   # CI: build en cada PR
├── api/                       # Funciones serverless (Sheets, Gemini y estado)
│   ├── citas.js
│   ├── gemini.js
│   └── estado.js              # Estado en vivo de las 3 herramientas
├── docs/                      # Git flow, guion, capturas
├── src/
│   ├── pages/                 # Dashboard, CitaDetalle, Configuracion
│   ├── services/api.js        # Cliente HTTP del frontend
│   ├── App.jsx
│   └── main.jsx
├── .env.example
└── README.md
```

## 11. Instalación y ejecución

```bash
git clone https://github.com/andresquintoquintobejarano-art/web-design-barberia-citas.git
cd web-design-barberia-citas
npm install
cp .env.example .env     # completar claves (nunca subir .env)
npm run dev              # frontend
# Para probar /api en local: npx vercel dev
```

**Preparar Google Sheets:** crear un libro con las hojas `Clientes`, `Barberos`, `Servicios` y `Citas` (encabezados en la fila 1, igual a los campos del ER), crear una cuenta de servicio en Google Cloud y compartir el libro con su correo.

## 12. GitHub Flow

Ver [`docs/GIT_FLOW.md`](docs/GIT_FLOW.md): ramas `feature/*`, Pull Requests obligatorios y merge a `main` tras revisión.

## 13. Demostración de las 3 herramientas

| Herramienta | Qué se ve funcionando | Dónde está en el código |
|---|---|---|
| **Google Sheets API** | En el Dashboard, **Nueva cita** escribe una fila en la hoja `Citas` y la tabla se actualiza; los clientes, barberos y servicios del formulario también se leen de la hoja | `api/citas.js` (GET y POST) |
| **Gemini API** | En el detalle de una cita, **Generar recordatorio con IA** escribe el mensaje con los datos reales de la cita. Si un modelo está saturado, prueba el siguiente (`gemini-3.8-flash` → `gemini-3.5-flash-lite` → `gemini-flash-lite-latest`) y muestra cuál respondió. Con **Enviar por WhatsApp** el mensaje se abre listo para el teléfono del cliente (columna `telefono` de la hoja Clientes) | `api/gemini.js` |
| **Vercel + GitHub Actions** | Cada Pull Request pasa por el build de GitHub Actions y Vercel lo publica. En **Configuración** se ve el entorno, la rama y el commit que Vercel tiene publicado | `.github/workflows/ci.yml`, `api/estado.js` |

`GET /api/estado` revisa las 3 integraciones sin gastar el límite de generación de Gemini: lee las 4 hojas, comprueba la clave de Gemini con la información del modelo y muestra los datos del despliegue de Vercel.

## 14. Equipo

| Integrante | Rol |
|---|---|
| Davier Andrés Quinto Bejarano (líder) | Repositorio, arquitectura y API (Google Sheets + Gemini) |
| Manuela Córdoba Robledo | UI/UX en Google Stitch, documentación y video |
