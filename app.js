import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";

/* ==========================================================================
   1. CONFIGURACIÓN FIREBASE (Lectura pública de catalogo_peliculas)
   ========================================================================== */

const firebaseConfig = {
  apiKey: "AIzaSyBncxlPbl9Yld9N4FA63J9rVhs0HMLtMPk",
  authDomain: "audescai-tech.firebaseapp.com",
  databaseURL: "https://audescai-tech-default-rtdb.firebaseio.com",
  projectId: "audescai-tech",
  storageBucket: "audescai-tech.firebasestorage.app",
  messagingSenderId: "574327135003",
  appId: "1:574327135003:web:c7a76eabc97e63884651be",
  measurementId: "G-VBZ2JMBTQW"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

/* ==========================================================================
   2. REFERENCIAS DEL DOM Y ESTADO
   ========================================================================== */

const brandHomeLink = document.getElementById("brand-home-link");
const btnNavInicio = document.getElementById("btn-nav-inicio");
const btnNavBuscar = document.getElementById("btn-nav-buscar");
const panelBusqueda = document.getElementById("barra-busqueda-flotante");
const formBusqueda = document.getElementById("form-busqueda");
const inputBuscador = document.getElementById("buscador-peliculas");
const btnLimpiarBusqueda = document.getElementById("btn-limpiar-busqueda");

const estadoCatalogo = document.getElementById("estado-catalogo");
const seccionCatalogo = document.getElementById("catalogo-grid-section");
const tituloSeccion = document.getElementById("titulo-seccion-catalogo");
const contadorPeliculas = document.getElementById("contador-peliculas");
const btnVerTodo = document.getElementById("btn-ver-todo");

const contenedorCarga = document.getElementById("contenedor-carga");
const contenedorVacio = document.getElementById("contenedor-vacio");
const tituloVacio = document.getElementById("titulo-vacio");
const descripcionVacio = document.getElementById("descripcion-vacio");
const btnResetVacio = document.getElementById("btn-reset-vacio");
const contenedorError = document.getElementById("contenedor-error");
const mensajeErrorCatalogo = document.getElementById("mensaje-error-catalogo");
const btnReintentar = document.getElementById("btn-reintentar");
const gridPeliculas = document.getElementById("grid-peliculas");

// Reproductor Modal Accesible
const playerModal = document.getElementById("player-modal");
const modalBackdrop = document.getElementById("modal-backdrop");
const btnCerrarModal = document.getElementById("btn-cerrar-modal");
const modalPortada = document.getElementById("modal-portada");
const modalAnio = document.getElementById("modal-anio");
const modalGenero = document.getElementById("modal-genero");
const modalDuracion = document.getElementById("modal-duracion");
const modalTitulo = document.getElementById("modal-titulo");
const modalSinopsis = document.getElementById("modal-sinopsis");
const modalAudioPlayer = document.getElementById("modal-audio-player");
const modalAudioError = document.getElementById("modal-audio-error");

let peliculasPublicadas = [];
let peliculaActivaModal = null;
let ultimoElementoEnfocado = null;

/* ==========================================================================
   3. UTILIDADES DE NORMALIZACIÓN, DURACIÓN Y AÑO
   ========================================================================== */

const POSTER_PLACEHOLDER_SVG = (titulo) => {
  const safeText = String(titulo || "CineParaCiegos")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .slice(0, 32);
  return (
    "data:image/svg+xml;utf8," +
    encodeURIComponent(
      `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="600" viewBox="0 0 400 600">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#1e1e24"/>
            <stop offset="100%" stop-color="#0b0b0e"/>
          </linearGradient>
        </defs>
        <rect width="400" height="600" fill="url(#bg)"/>
        <circle cx="200" cy="260" r="42" fill="#F5C518"/>
        <polygon points="191,241 191,279 223,260" fill="#000000"/>
        <text x="200" y="348" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="700" text-anchor="middle">${safeText}</text>
      </svg>`
    )
  );
};

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obtenerMillisFecha(valor) {
  if (!valor) return 0;
  if (typeof valor.toMillis === "function") return valor.toMillis();
  if (typeof valor.seconds === "number") return valor.seconds * 1000;
  const parsed = Date.parse(String(valor));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function formatearDuracionHumana(segundos) {
  if (!Number.isFinite(segundos) || segundos <= 0) return "";
  const total = Math.round(segundos);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  if (h > 0) {
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  if (m > 0) {
    return m < 10 && s > 0 ? `${m} min ${String(s).padStart(2, "0")} s` : `${m} min`;
  }
  return `${Math.max(1, s)} s`;
}

function limpiarDuracionTexto(valor, durSegundos) {
  if (durSegundos > 0) {
    const auto = formatearDuracionHumana(durSegundos);
    if (auto) return auto;
  }
  if (valor === undefined || valor === null) return "";
  const str = String(valor).trim();
  if (!str || normalizarTexto(str).includes("automatica")) return "";
  if (/^\d+$/.test(str)) return `${str} min`;
  return str;
}

function resolverAnioPelicula(d, fechaMillis) {
  const candidatos = [d.anio, d.year, d.fecha_estreno, d.fecha];
  for (const c of candidatos) {
    if (c === undefined || c === null || c === "") continue;
    if (typeof c === "number" && c >= 1900 && c <= 2100) {
      return String(c);
    }
    const matchYear = String(c).match(/\b(19\d{2}|20\d{2})\b/);
    if (matchYear) {
      return matchYear[1];
    }
  }
  if (fechaMillis > 0) {
    const yr = new Date(fechaMillis).getFullYear();
    if (yr >= 1900 && yr <= 2100) {
      return String(yr);
    }
  }
  return String(new Date().getFullYear());
}

function mapearPelicula(docSnap) {
  const d = docSnap.data() || {};
  const titulo = String(d.titulo || d.title || "Sin título").trim();
  const sinopsis = String(
    d.sinopsis || d.descripcion || "Película disponible con audiodescripción en español."
  ).trim();
  const genero = String(d.genero || d.categoria || "Cine").trim();
  const durSeg = Number(d.duracion_segundos || 0);
  const duracion = limpiarDuracionTexto(d.duracion, durSeg);

  const fechaMillis = obtenerMillisFecha(
    d.fecha_publicacion || d.fecha || d.createdAt || d.updatedAt
  );
  const anio = resolverAnioPelicula(d, fechaMillis);

  const portadaUrl = String(
    d.portada_url || d.portada_webp || d.portada || d.portada_preview_url || ""
  ).trim();

  const audioUrl = String(
    d.audio_url || d.audio_mp3 || d.mp3_url || d.video_url || ""
  ).trim();

  const pastillaHover = anio || duracion || String(new Date().getFullYear());
  const etiquetaEsquina = duracion || genero;

  return {
    id: docSnap.id,
    titulo,
    sinopsis,
    genero,
    duracion,
    duracionSegundos: durSeg,
    anio,
    pastillaHover,
    etiquetaEsquina,
    portadaUrl,
    audioUrl,
    fechaMillis,
    busquedaIndex: normalizarTexto(`${titulo} ${genero} ${anio}`)
  };
}

/* ==========================================================================
   4. CONSULTA A CLOUD FIRESTORE (catalogo_peliculas · publicada == true)
   ========================================================================== */

async function cargarCatalogo() {
  seccionCatalogo.setAttribute("aria-busy", "true");
  contenedorCarga.hidden = false;
  contenedorError.hidden = true;
  contenedorVacio.hidden = true;
  gridPeliculas.hidden = true;

  try {
    const consulta = query(
      collection(db, "catalogo_peliculas"),
      where("publicada", "==", true)
    );
    const snapshot = await getDocs(consulta);
    const lista = [];
    snapshot.forEach((docSnap) => {
      lista.push(mapearPelicula(docSnap));
    });

    lista.sort((a, b) => {
      if (b.fechaMillis !== a.fechaMillis) {
        return b.fechaMillis - a.fechaMillis;
      }
      return a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" });
    });

    peliculasPublicadas = lista;
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    renderizarCatalogo();
  } catch (err) {
    console.error("Error al obtener el catálogo:", err);
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    contenedorError.hidden = false;
    mensajeErrorCatalogo.textContent =
      "No fue posible cargar las películas en este momento. Verifica tu conexión e inténtalo de nuevo.";
    estadoCatalogo.textContent = "Error al cargar el catálogo de películas.";
  }
}

/* ==========================================================================
   5. RENDERIZADO DE CUADRÍCULA DE PÓSTERS ESTILO FLIXCORN
   ========================================================================== */

function crearTarjetaPoster(pelicula) {
  const wrapper = document.createElement("div");
  wrapper.setAttribute("role", "listitem");

  const cardBtn = document.createElement("button");
  cardBtn.type = "button";
  cardBtn.className = "poster-card";
  cardBtn.dataset.movieId = pelicula.id;
  cardBtn.setAttribute(
    "aria-label",
    `Reproducir audiodescripción de ${pelicula.titulo} (${pelicula.pastillaHover})`
  );

  // Portada .webp ocupando todo el póster 2:3
  if (pelicula.portadaUrl) {
    const img = document.createElement("img");
    img.className = "poster-img";
    img.src = pelicula.portadaUrl;
    img.alt = "";
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => {
      img.remove();
      const fb = document.createElement("div");
      fb.className = "poster-fallback";
      fb.setAttribute("aria-hidden", "true");
      fb.textContent = pelicula.titulo;
      cardBtn.prepend(fb);
    });
    cardBtn.appendChild(img);
  } else {
    const fb = document.createElement("div");
    fb.className = "poster-fallback";
    fb.setAttribute("aria-hidden", "true");
    fb.textContent = pelicula.titulo;
    cardBtn.appendChild(fb);
  }

  // Barra inferior discreta en reposo: duración/género a la izquierda + badge AD amarillo a la derecha
  const restingBar = document.createElement("div");
  restingBar.className = "poster-resting-bar";
  restingBar.setAttribute("aria-hidden", "true");

  const cornerTag = document.createElement("span");
  cornerTag.className = "poster-corner-tag";
  cornerTag.dataset.cornerDurationId = pelicula.id;
  cornerTag.textContent = pelicula.etiquetaEsquina;

  const adBadge = document.createElement("span");
  adBadge.className = "poster-ad-badge";
  adBadge.textContent = "AD";

  restingBar.appendChild(cornerTag);
  restingBar.appendChild(adBadge);

  // Overlay oscuro centrado al hacer hover o focus-visible (Play circular blanco + Título + Año en dorado)
  const overlay = document.createElement("div");
  overlay.className = "poster-hover-overlay";
  overlay.setAttribute("aria-hidden", "true");

  const playCircle = document.createElement("span");
  playCircle.className = "poster-play-circle";
  playCircle.innerHTML = `
    <svg class="poster-play-triangle" viewBox="0 0 24 24" fill="currentColor">
      <polygon points="6,4 20,12 6,20"></polygon>
    </svg>
  `;

  const overlayTitle = document.createElement("span");
  overlayTitle.className = "poster-overlay-title";
  overlayTitle.textContent = pelicula.titulo;

  const overlayYear = document.createElement("span");
  overlayYear.className = "poster-overlay-year";
  overlayYear.textContent = pelicula.pastillaHover;

  overlay.appendChild(playCircle);
  overlay.appendChild(overlayTitle);
  overlay.appendChild(overlayYear);

  cardBtn.appendChild(restingBar);
  cardBtn.appendChild(overlay);

  cardBtn.addEventListener("click", () => {
    abrirModalReproductor(pelicula, cardBtn);
  });

  wrapper.appendChild(cardBtn);
  return wrapper;
}

function renderizarCatalogo() {
  const termino = inputBuscador.value.trim();
  const filtro = normalizarTexto(termino);
  btnLimpiarBusqueda.hidden = filtro.length === 0;

  if (peliculasPublicadas.length === 0) {
    gridPeliculas.hidden = true;
    contenedorVacio.hidden = false;
    contadorPeliculas.hidden = true;
    tituloSeccion.textContent = "Catálogo con Audiodescripción";
    tituloVacio.textContent = "Catálogo en preparación";
    descripcionVacio.textContent =
      "Pronto encontrarás nuevas películas y cortometrajes con audiodescripción aquí.";
    btnResetVacio.hidden = true;
    estadoCatalogo.textContent = "El catálogo aún no tiene películas publicadas.";
    return;
  }

  const filtradas = filtro
    ? peliculasPublicadas.filter((p) => p.busquedaIndex.includes(filtro))
    : peliculasPublicadas;

  tituloSeccion.textContent = termino
    ? `Resultados para "${termino}"`
    : "Catálogo con Audiodescripción";

  contadorPeliculas.textContent = `${filtradas.length}`;
  contadorPeliculas.hidden = false;

  if (filtradas.length === 0) {
    gridPeliculas.hidden = true;
    contenedorVacio.hidden = false;
    tituloVacio.textContent = "Sin coincidencias";
    descripcionVacio.textContent = `No encontramos películas para "${termino}". Prueba con otro título o género.`;
    btnResetVacio.hidden = false;
    estadoCatalogo.textContent = `Sin resultados para ${termino}.`;
    return;
  }

  contenedorVacio.hidden = true;
  gridPeliculas.textContent = "";
  const fragment = document.createDocumentFragment();
  filtradas.forEach((peli) => {
    fragment.appendChild(crearTarjetaPoster(peli));
  });
  gridPeliculas.appendChild(fragment);
  gridPeliculas.hidden = false;

  estadoCatalogo.textContent = filtro
    ? `${filtradas.length} ${filtradas.length === 1 ? "película encontrada" : "películas encontradas"} para ${termino}.`
    : `Catálogo cargado con ${filtradas.length} ${filtradas.length === 1 ? "película disponible" : "películas disponibles"}.`;
}

/* ==========================================================================
   6. NAVEGACIÓN EN PÍLDORA (INICIO, BUSCAR, VER TODO)
   ========================================================================== */

function alternarPanelBusqueda(forzarEstado) {
  const abrir =
    typeof forzarEstado === "boolean" ? forzarEstado : panelBusqueda.hidden;

  panelBusqueda.hidden = !abrir;
  btnNavBuscar.setAttribute("aria-expanded", String(abrir));
  btnNavBuscar.classList.toggle("is-active", abrir);
  btnNavInicio.classList.toggle("is-active", !abrir);

  if (abrir) {
    setTimeout(() => inputBuscador.focus(), 20);
  }
}

function restablecerFiltrosYVolverInicio() {
  inputBuscador.value = "";
  btnLimpiarBusqueda.hidden = true;
  alternarPanelBusqueda(false);
  renderizarCatalogo();
}

btnNavBuscar.addEventListener("click", () => {
  if (panelBusqueda.hidden) {
    alternarPanelBusqueda(true);
  } else if (document.activeElement !== inputBuscador) {
    inputBuscador.focus();
  } else {
    alternarPanelBusqueda(false);
  }
});

btnNavInicio.addEventListener("click", () => {
  restablecerFiltrosYVolverInicio();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

brandHomeLink.addEventListener("click", (e) => {
  e.preventDefault();
  restablecerFiltrosYVolverInicio();
  window.scrollTo({ top: 0, behavior: "smooth" });
});

btnVerTodo.addEventListener("click", () => {
  restablecerFiltrosYVolverInicio();
});

btnResetVacio.addEventListener("click", () => {
  restablecerFiltrosYVolverInicio();
});

formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();
  renderizarCatalogo();
});

inputBuscador.addEventListener("input", () => {
  renderizarCatalogo();
});

btnLimpiarBusqueda.addEventListener("click", () => {
  inputBuscador.value = "";
  renderizarCatalogo();
  inputBuscador.focus();
});

btnReintentar.addEventListener("click", cargarCatalogo);

/* ==========================================================================
   7. REPRODUCTOR MODAL ACCESIBLE (<audio controls autoplay preload="metadata">)
   ========================================================================== */

function abrirModalReproductor(pelicula, triggerEl = null) {
  if (!pelicula) return;
  ultimoElementoEnfocado = triggerEl || document.activeElement;
  peliculaActivaModal = pelicula;

  modalAudioError.hidden = true;
  modalAudioError.textContent = "";

  const srcPortada = pelicula.portadaUrl || POSTER_PLACEHOLDER_SVG(pelicula.titulo);
  modalPortada.src = srcPortada;
  modalPortada.alt = `Portada de ${pelicula.titulo}`;
  modalPortada.onerror = () => {
    modalPortada.onerror = null;
    modalPortada.src = POSTER_PLACEHOLDER_SVG(pelicula.titulo);
  };

  modalTitulo.textContent = pelicula.titulo;
  modalAnio.textContent = pelicula.anio;
  modalGenero.textContent = pelicula.genero;

  if (pelicula.duracion) {
    modalDuracion.textContent = pelicula.duracion;
    modalDuracion.hidden = false;
  } else {
    modalDuracion.textContent = "";
    modalDuracion.hidden = true;
  }

  modalSinopsis.textContent = pelicula.sinopsis;

  // Pausar cualquier pista previa y conectar la URL del .mp3 de la película
  try {
    modalAudioPlayer.pause();
    modalAudioPlayer.removeAttribute("src");
    modalAudioPlayer.load();
  } catch (_) {}

  if (pelicula.audioUrl) {
    modalAudioPlayer.src = pelicula.audioUrl;
    modalAudioPlayer.load();
  } else {
    modalAudioError.textContent =
      "El audio audiodescrito de esta película no está disponible temporalmente.";
    modalAudioError.hidden = false;
  }

  playerModal.hidden = false;
  document.body.classList.add("modal-open");

  if (pelicula.audioUrl) {
    modalAudioPlayer.play().catch(() => {
      // Si el navegador solicita interacción explícita, el control nativo queda enfocado listo para reproducir
    });
    setTimeout(() => modalAudioPlayer.focus(), 30);
  } else {
    setTimeout(() => btnCerrarModal.focus(), 30);
  }
}

function cerrarModalReproductor() {
  if (playerModal.hidden) return;

  peliculaActivaModal = null;
  playerModal.hidden = true;
  document.body.classList.remove("modal-open");

  try {
    modalAudioPlayer.pause();
    modalAudioPlayer.removeAttribute("src");
    modalAudioPlayer.load();
  } catch (_) {}

  if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === "function") {
    ultimoElementoEnfocado.focus();
  }
}

// Actualizar duración exacta automáticamente cuando carga los metadatos del MP3
modalAudioPlayer.addEventListener("loadedmetadata", () => {
  if (
    !peliculaActivaModal ||
    !Number.isFinite(modalAudioPlayer.duration) ||
    modalAudioPlayer.duration <= 0
  ) {
    return;
  }
  const durReal = formatearDuracionHumana(modalAudioPlayer.duration);
  if (durReal) {
    peliculaActivaModal.duracion = durReal;
    modalDuracion.textContent = durReal;
    modalDuracion.hidden = false;

    const badgeEsquina = gridPeliculas.querySelector(
      `[data-corner-duration-id="${CSS.escape(peliculaActivaModal.id)}"]`
    );
    if (badgeEsquina) {
      badgeEsquina.textContent = durReal;
    }
  }
});

modalAudioPlayer.addEventListener("error", () => {
  if (!peliculaActivaModal || playerModal.hidden || !modalAudioPlayer.getAttribute("src")) return;
  modalAudioError.textContent =
    "No se pudo reproducir el archivo de audio de esta película. Inténtalo de nuevo más tarde.";
  modalAudioError.hidden = false;
});

btnCerrarModal.addEventListener("click", cerrarModalReproductor);
modalBackdrop.addEventListener("click", cerrarModalReproductor);

// Cierre con Escape y trampa de foco accesible dentro del modal
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!playerModal.hidden) {
      e.preventDefault();
      cerrarModalReproductor();
      return;
    }
    if (!panelBusqueda.hidden) {
      alternarPanelBusqueda(false);
      btnNavBuscar.focus();
      return;
    }
  }

  if (e.key === "Tab" && !playerModal.hidden) {
    const focusables = playerModal.querySelectorAll(
      'button:not([hidden]):not([disabled]), audio[controls], [href], [tabindex]:not([tabindex="-1"])'
    );
    if (focusables.length === 0) return;
    const first = focusables[0];
    const last = focusables[focusables.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }
});

/* ==========================================================================
   8. INICIO
   ========================================================================== */

cargarCatalogo();
