# Chess Opponent Stats — Quick Overlay ♟️

Extensión minimalista para navegadores basados en Chromium (**Manifest V3**) que muestra un resumen instantáneo de las estadísticas de tu rival en **Chess.com** sin salir de la partida.

100% gratuita, sin anuncios, sin cuentas y respetando las normas de Fair Play.

---

## ✨ Características

- **Overlay no intrusivo y responsivo:** Tarjeta flotante arrastrable, minimizable, cerrable y con diseño oscuro propio (`#18191c`), adaptable a escritorio, portátil y móvil, que recuerda su posición y se oculta fuera de partida.
- **Datos clave de un vistazo:**
  - **Mejor Elo histórico** (con fecha) en el ritmo de juego de la partida (*Bullet*, *Blitz* o *Rapid*).
  - **Total de partidas** disputadas y **estabilidad del Elo (RD)** en esa modalidad.
  - **Barra de ratio visual:** Porcentaje y total de victorias, tablas y derrotas.
  - **Contexto secundario:** Elo de las otras modalidades principales de forma discreta.
- **Caché local inteligente:** Almacena temporalmente las consultas en `chrome.storage.local` (TTL de 10 minutos) para evitar peticiones repetidas a la API en caso de revanchas.
- **Soporte multiidioma (`chrome.i18n`):** Interfaz disponible en español e inglés según el idioma del navegador.
- **Privacidad total:** No recopila historial ni envía datos a servidores externos.
- **Aislamiento visual:** Estilos prefijados (`.cos-`) para no interferir con la interfaz de Chess.com.

---

## 🛡️ Fair Play y Permisos

Esta extensión está diseñada estrictamente como una herramienta de **contexto informativo**, no de asistencia táctica:

- **No muestra aperturas ni tendencias en vivo** durante la partida.
- Solo consume datos públicos de la [Published-Data API de Chess.com](https://www.chess.com/news/view/published-data-api).
- **Permisos mínimos en `manifest.json`:**
  - `storage`: Para guardar preferencias del usuario y la caché temporal en local.
  - `https://api.chess.com/*`: Exclusivamente para consultar estadísticas públicas del rival.

---

## 🛠️ Stack Técnico

- **Manifest V3**
- **Vanilla JavaScript (ES6+)**
- **HTML5 & CSS3**
- **Chrome Storage API**

Sin frameworks, sin *bundlers* y sin dependencias externas.

---

## 📁 Estructura del Proyecto

```text
ChessOpponentStats/
├── manifest.json              # Configuración Manifest V3, permisos mínimos y locales
├── _locales/
│   ├── en/
│   │   └── messages.json      # Traducciones en inglés (idioma por defecto)
│   └── es/
│       └── messages.json      # Traducciones en español
├── icons/
│   ├── icon16.png
│   ├── icon48.png
│   └── icon128.png
├── content/
│   ├── content.js             # Orquestador: detecta rival, ritmo y renderiza UI
│   ├── api.js                 # Fetch a api.chess.com + lógica de caché local
│   └── overlay.css            # Estilos aislados del overlay
├── popup/
│   ├── popup.html             # Panel de control al pulsar el icono
│   ├── popup.css              # Estilo oscuro minimalista
│   └── popup.js               # Toggle Activar/Desactivar, limpiar caché y enlace café
└── utils/
    └── storage.js             # Helpers para chrome.storage.local
```

---

## ⚖️ Aviso Legal

Este es un proyecto independiente y de código abierto. **No está afiliado, asociado, autorizado, respaldado ni conectado de ninguna manera oficial con Chess.com** ni con ninguna de sus filiales.

El nombre **Chess.com**, así como sus marcas comerciales, logotipos y datos públicos, pertenecen a sus respectivos propietarios. Esta extensión únicamente consulta información pública a través de su [Published-Data API](https://www.chess.com/news/view/published-data-api).
