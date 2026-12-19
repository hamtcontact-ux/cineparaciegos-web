import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

/* ==========================================================================
   1. CONFIGURACIÓN FIREBASE Y SERVIDOR API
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

const ADMIN_EMAIL = "editor.online.latam@gmail.com";
const API_BASE = "https://api.audescai.tech";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
auth.languageCode = "es";

/* ==========================================================================
   2. REFERENCIAS DEL DOM Y ESTADO
   ========================================================================== */

const btnNavInicio = document.getElementById("btn-nav-inicio");
const btnNavBuscar = document.getElementById("btn-nav-buscar");
const btnNavEntrar = document.getElementById("btn-nav-entrar");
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

// Reproductor Modal Accesible (Audio MP3 mezclado o Video MP4 con Pista AD activable)
const playerModal = document.getElementById("player-modal");
const modalBackdrop = document.getElementById("modal-backdrop");
const modalCardContainer = document.getElementById("modal-card-container");
const btnCerrarModal = document.getElementById("btn-cerrar-modal");
const modalVideoStage = document.getElementById("modal-video-stage");
const modalVideoPlayer = document.getElementById("modal-video-player");
const modalAdSyncPlayer = document.getElementById("modal-ad-sync-player");
const modalAdToggleBar = document.getElementById("modal-ad-toggle-bar");
const modalAdStatusText = document.getElementById("modal-ad-status-text");
const btnToggleAdVideo = document.getElementById("btn-toggle-ad-video");

const modalBodyLayout = document.getElementById("modal-body-layout");
const modalPosterCol = document.getElementById("modal-poster-col");
const modalPortada = document.getElementById("modal-portada");
const modalAnio = document.getElementById("modal-anio");
const modalGenero = document.getElementById("modal-genero");
const modalDuracion = document.getElementById("modal-duracion");
const modalTitulo = document.getElementById("modal-titulo");
const modalSinopsis = document.getElementById("modal-sinopsis");
const modalAudioBox = document.getElementById("modal-audio-box");
const modalAudioPlayer = document.getElementById("modal-audio-player");
const modalMediaError = document.getElementById("modal-media-error");

// Catálogo de Perfiles Independientes
const gridPerfiles = document.getElementById("grid-perfiles");
const perfilesEmpty = document.getElementById("perfiles-empty");
const btnAgregarPerfil = document.getElementById("btn-agregar-perfil");
const btnAdminPerfilesAuth = document.getElementById("btn-admin-perfiles-auth");
const btnAdminLogout = document.getElementById("btn-admin-logout");
const adminCatalogPanel = document.getElementById("admin-catalog-panel");
const btnAdminPanelLogout = document.getElementById("btn-admin-panel-logout");
const adminMovieForm = document.getElementById("admin-movie-form");
const adminMovieTitle = document.getElementById("admin-movie-title");
const adminMovieSynopsis = document.getElementById("admin-movie-synopsis");
const adminMovieGenre = document.getElementById("admin-movie-genre");
const adminMovieYear = document.getElementById("admin-movie-year");
const adminMovieFormat = document.getElementById("admin-movie-format");
const adminVideoField = document.getElementById("admin-video-file-field");
const adminAdTrackField = document.getElementById("admin-ad-track-field");
const adminMixedAudioField = document.getElementById("admin-mixed-audio-field");
const adminMovieVideo = document.getElementById("admin-movie-video");
const adminMovieAdTrack = document.getElementById("admin-movie-ad-track");
const adminMovieAudio = document.getElementById("admin-movie-audio");
const adminMovieCover = document.getElementById("admin-movie-cover");
const adminMovieStatus = document.getElementById("admin-movie-status");
const btnAdminMovieSubmit = document.getElementById("btn-admin-movie-submit");
const adminReviewStatus = document.getElementById("admin-review-status");
const adminReviewEmpty = document.getElementById("admin-review-empty");
const adminReviewList = document.getElementById("admin-review-list");

// Modal Nuevo Perfil
const perfilFormModal = document.getElementById("perfil-form-modal");
const perfilModalBackdrop = document.getElementById("perfil-modal-backdrop");
const btnCerrarPerfilModal = document.getElementById("btn-cerrar-perfil-modal");
const btnCancelarPerfil = document.getElementById("btn-cancelar-perfil");
const formNuevoPerfil = document.getElementById("form-nuevo-perfil");
const perfilFotoInput = document.getElementById("perfil-foto-input");
const perfilFotoUrl = document.getElementById("perfil-foto-url");
const perfilPreviewImg = document.getElementById("perfil-preview-img");
const perfilPreviewPlaceholder = document.getElementById("perfil-preview-placeholder");
const perfilNombreInput = document.getElementById("perfil-nombre-input");
const perfilTituloInput = document.getElementById("perfil-titulo-input");
const perfilDescripcionInput = document.getElementById("perfil-descripcion-input");
const perfilFormError = document.getElementById("perfil-form-error");
const btnGuardarPerfil = document.getElementById("btn-guardar-perfil");

// Modal Acceso Admin
const adminAuthModal = document.getElementById("admin-auth-modal");
const adminAuthBackdrop = document.getElementById("admin-auth-backdrop");
const btnCerrarAdminAuth = document.getElementById("btn-cerrar-admin-auth");
const formAdminAuth = document.getElementById("form-admin-auth");
const adminEmailInput = document.getElementById("admin-email-input");
const adminPassInput = document.getElementById("admin-pass-input");
const adminAuthError = document.getElementById("admin-auth-error");
const btnGoogleAdmin = document.getElementById("btn-google-admin");
const btnSubmitAdminAuth = document.getElementById("btn-submit-admin-auth");

let peliculasPublicadas = [];
let perfilesLista = [];
let peliculaActivaModal = null;
let ultimoElementoEnfocado = null;
let adVideoActiva = true;
let esAdminSesion = false;
let adminReviewItems = [];

/* ==========================================================================
   3. UTILIDADES DE NORMALIZACIÓN, DURACIÓN Y AÑO
   ========================================================================== */

const POSTER_PLACEHOLDER_SVG = (titulo) => {
  const safeText = String(titulo || "Película")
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

  const rawVideoUrl = String(d.video_url || d.video_mp4 || "").trim();
  const rawAudioUrl = String(d.audio_url || d.audio_mp3 || d.mp3_url || "").trim();
  const adTrackUrl = String(d.ad_track_url || "").trim();

  const audioIsMp4 = rawAudioUrl.split("?")[0].toLowerCase().endsWith(".mp4");
  const esVideo =
    (String(d.tipo_medio || "").toLowerCase() === "video" && Boolean(rawVideoUrl || audioIsMp4)) ||
    Boolean(rawVideoUrl) ||
    audioIsMp4;

  const videoUrl = esVideo ? (rawVideoUrl || rawAudioUrl) : "";
  const audioUrl = audioIsMp4 ? "" : rawAudioUrl;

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
    videoUrl,
    adTrackUrl,
    tieneAdSeparada: Boolean(esVideo && adTrackUrl),
    esVideo,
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
   6. NAVEGACIÓN EN PÍLDORA (SOLO INICIO, BUSCAR Y ENTRAR)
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

btnNavEntrar.addEventListener("click", () => {
  if (esAdminSesion) {
    abrirPanelAdmin();
  } else {
    abrirModalAdminAuth();
  }
});

btnNavInicio.addEventListener("click", () => {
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
   7. REPRODUCTOR MODAL ACCESIBLE:
      - MODO AUDIO: Póster + <audio> con mezcla (audio original + audiodescripción)
      - MODO VIDEO: <video> original + pista AD sincronizada activada por defecto
        y botón para activar o desactivar la audiodescripción en cualquier momento
   ========================================================================== */

function detenerMediosModal() {
  for (const media of [modalAudioPlayer, modalVideoPlayer, modalAdSyncPlayer]) {
    if (!media) continue;
    try {
      media.pause();
      media.removeAttribute("src");
      media.load();
    } catch (_) { }
  }
}

function actualizarUIEstadoAdVideo() {
  btnToggleAdVideo.classList.toggle("is-active", adVideoActiva);
  btnToggleAdVideo.setAttribute("aria-pressed", String(adVideoActiva));
  if (adVideoActiva) {
    btnToggleAdVideo.textContent = "Audiodescripción: Activada";
    btnToggleAdVideo.setAttribute(
      "aria-label",
      "Audiodescripción activada. Pulsa para desactivar la audiodescripción y escuchar solo el audio original del video."
    );
    modalAdStatusText.textContent =
      "Audiodescripción activada; el audio original del video se conserva";
  } else {
    btnToggleAdVideo.textContent = "Audiodescripción: Desactivada";
    btnToggleAdVideo.setAttribute(
      "aria-label",
      "Audiodescripción desactivada. Pulsa para activar la pista de audiodescripción."
    );
    modalAdStatusText.textContent =
      "Audiodescripción desactivada; reproduciendo solo el audio original del video";
  }
}

function sincronizarPistaAdConVideo(forzarSeek = false) {
  if (
    !peliculaActivaModal ||
    !peliculaActivaModal.tieneAdSeparada ||
    !modalAdSyncPlayer.getAttribute("src")
  ) {
    return;
  }

  modalAdSyncPlayer.playbackRate = modalVideoPlayer.playbackRate || 1;
  modalAdSyncPlayer.muted = modalVideoPlayer.muted || !adVideoActiva;
  modalAdSyncPlayer.volume = modalVideoPlayer.muted ? 0 : modalVideoPlayer.volume;

  if (!adVideoActiva) {
    if (!modalAdSyncPlayer.paused) {
      modalAdSyncPlayer.pause();
    }
    return;
  }

  const diff = Math.abs(modalAdSyncPlayer.currentTime - modalVideoPlayer.currentTime);
  if (forzarSeek || diff > 0.28) {
    try {
      modalAdSyncPlayer.currentTime = modalVideoPlayer.currentTime;
    } catch (_) { }
  }

  if (!modalVideoPlayer.paused && !modalVideoPlayer.ended) {
    if (modalAdSyncPlayer.paused) {
      modalAdSyncPlayer.play().catch(() => { });
    }
  } else if (!modalAdSyncPlayer.paused) {
    modalAdSyncPlayer.pause();
  }
}

btnToggleAdVideo.addEventListener("click", () => {
  adVideoActiva = !adVideoActiva;
  actualizarUIEstadoAdVideo();
  sincronizarPistaAdConVideo(true);
  estadoCatalogo.textContent = adVideoActiva
    ? "Pista de audiodescripción activada."
    : "Pista de audiodescripción desactivada.";
});

// Eventos de sincronización precisa entre <video> y la pista separada de audiodescripción
modalVideoPlayer.addEventListener("play", () => sincronizarPistaAdConVideo(true));
modalVideoPlayer.addEventListener("playing", () => sincronizarPistaAdConVideo(true));
modalVideoPlayer.addEventListener("pause", () => {
  if (!modalAdSyncPlayer.paused) modalAdSyncPlayer.pause();
});
modalVideoPlayer.addEventListener("waiting", () => {
  if (!modalAdSyncPlayer.paused) modalAdSyncPlayer.pause();
});
modalVideoPlayer.addEventListener("ended", () => {
  if (!modalAdSyncPlayer.paused) modalAdSyncPlayer.pause();
});
modalVideoPlayer.addEventListener("seeked", () => sincronizarPistaAdConVideo(true));
modalVideoPlayer.addEventListener("ratechange", () => sincronizarPistaAdConVideo(false));
modalVideoPlayer.addEventListener("volumechange", () => sincronizarPistaAdConVideo(false));
modalVideoPlayer.addEventListener("timeupdate", () => sincronizarPistaAdConVideo(false));

function abrirModalReproductor(pelicula, triggerEl = null) {
  if (!pelicula) return;
  ultimoElementoEnfocado = triggerEl || document.activeElement;
  detenerMediosModal();
  peliculaActivaModal = pelicula;

  modalMediaError.hidden = true;
  modalMediaError.textContent = "";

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

  if (pelicula.esVideo && pelicula.videoUrl) {
    // MODO VIDEO: reproduce el audio original y ofrece la pista AD por separado
    modalCardContainer.classList.add("modal-card-video");
    modalBodyLayout.classList.add("is-video-mode");
    modalPosterCol.hidden = true;
    modalAudioBox.hidden = true;
    modalVideoStage.hidden = false;

    adVideoActiva = true;
    actualizarUIEstadoAdVideo();

    modalVideoPlayer.poster = srcPortada;
    modalVideoPlayer.src = pelicula.videoUrl;
    modalVideoPlayer.load();

    if (pelicula.tieneAdSeparada && pelicula.adTrackUrl) {
      modalAdToggleBar.hidden = false;
      modalAdSyncPlayer.src = pelicula.adTrackUrl;
      modalAdSyncPlayer.load();
    } else {
      modalAdToggleBar.hidden = true;
    }

    playerModal.hidden = false;
    document.body.classList.add("modal-open");

    modalVideoPlayer
      .play()
      .then(() => {
        sincronizarPistaAdConVideo(true);
      })
      .catch(() => { });

    setTimeout(() => {
      if (!modalAdToggleBar.hidden) {
        btnToggleAdVideo.focus();
      } else {
        modalVideoPlayer.focus();
      }
    }, 30);
  } else {
    // MODO SOLO AUDIO: Póster + <audio controls autoplay preload="metadata"> (audio original + AD mezclados)
    modalCardContainer.classList.remove("modal-card-video");
    modalBodyLayout.classList.remove("is-video-mode");
    modalVideoStage.hidden = true;
    modalAdToggleBar.hidden = true;
    modalPosterCol.hidden = false;
    modalAudioBox.hidden = false;

    if (pelicula.audioUrl) {
      modalAudioPlayer.src = pelicula.audioUrl;
      modalAudioPlayer.load();
    } else {
      modalMediaError.textContent =
        "El archivo de audio de esta película no está disponible temporalmente.";
      modalMediaError.hidden = false;
    }

    playerModal.hidden = false;
    document.body.classList.add("modal-open");

    if (pelicula.audioUrl) {
      modalAudioPlayer.play().catch(() => { });
      setTimeout(() => modalAudioPlayer.focus(), 30);
    } else {
      setTimeout(() => btnCerrarModal.focus(), 30);
    }
  }
}

function cerrarModalReproductor() {
  if (playerModal.hidden) return;

  peliculaActivaModal = null;
  playerModal.hidden = true;
  document.body.classList.remove("modal-open");
  detenerMediosModal();

  if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === "function") {
    ultimoElementoEnfocado.focus();
  }
}

function actualizarDuracionDetectada(durSeconds) {
  if (!peliculaActivaModal || !Number.isFinite(durSeconds) || durSeconds <= 0) {
    return;
  }
  const durReal = formatearDuracionHumana(durSeconds);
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
}

modalAudioPlayer.addEventListener("loadedmetadata", () => {
  actualizarDuracionDetectada(modalAudioPlayer.duration);
});

modalVideoPlayer.addEventListener("loadedmetadata", () => {
  actualizarDuracionDetectada(modalVideoPlayer.duration);
});

modalAudioPlayer.addEventListener("error", () => {
  if (!peliculaActivaModal || playerModal.hidden || !modalAudioPlayer.getAttribute("src")) return;
  modalMediaError.textContent =
    "No se pudo reproducir el audio de esta película. Inténtalo de nuevo más tarde.";
  modalMediaError.hidden = false;
});

modalVideoPlayer.addEventListener("error", () => {
  if (!peliculaActivaModal || playerModal.hidden || !modalVideoPlayer.getAttribute("src")) return;
  modalMediaError.textContent =
    "No se pudo reproducir el video de esta película. Inténtalo de nuevo más tarde.";
  modalMediaError.hidden = false;
});

btnCerrarModal.addEventListener("click", cerrarModalReproductor);
modalBackdrop.addEventListener("click", cerrarModalReproductor);

/* ==========================================================================
   8. PANEL DEL SUPERADMINISTRADOR: CARGA DIRECTA Y REVISIÓN DE OBRAS
   ========================================================================== */

function mostrarEstadoAdmin(element, message, isError = false) {
  element.textContent = message;
  element.classList.toggle("is-error", isError);
  element.hidden = !message;
}

function abrirPanelAdmin() {
  if (!esAdminSesion) return;
  adminCatalogPanel.hidden = false;
  adminCatalogPanel.scrollIntoView({ behavior: "smooth", block: "start" });
  cargarSolicitudesAdmin();
}

async function llamadaAdmin(url, options = {}) {
  if (!auth.currentUser || !esAdminSesion) {
    throw new Error("Inicia sesión con la cuenta superadmin para continuar.");
  }
  const headers = new Headers(options.headers || {});
  headers.set("Authorization", `Bearer ${await auth.currentUser.getIdToken()}`);
  if (options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  const response = await fetch(url, { ...options, headers });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.message || `Error del servidor (${response.status}).`);
  }
  return data;
}

async function subirArchivoEnPartes(file, uploadId, kind, onProgress) {
  const chunkSize = 5 * 1024 * 1024;
  const totalChunks = Math.max(1, Math.ceil(file.size / chunkSize));
  let result = null;
  for (let chunkIndex = 0; chunkIndex < totalChunks; chunkIndex += 1) {
    const start = chunkIndex * chunkSize;
    const chunk = file.slice(start, Math.min(file.size, start + chunkSize));
    const formData = new FormData();
    formData.append("file", chunk, file.name);
    formData.append("upload_id", uploadId);
    formData.append("chunk_index", String(chunkIndex));
    formData.append("total_chunks", String(totalChunks));
    formData.append("filename", file.name);
    formData.append("kind", kind);
    result = await llamadaAdmin(`${API_BASE}/api/admin/catalogo/upload-directo-chunk`, {
      method: "POST",
      body: formData
    });
    onProgress((chunkIndex + 1) / totalChunks);
  }
  if (!result || !result.completed) {
    throw new Error(`El servidor no terminó de procesar ${file.name}.`);
  }
  return result;
}

function actualizarCamposFormatoAdmin() {
  const esAudio = adminMovieFormat.value === "audio";
  adminVideoField.hidden = esAudio;
  adminAdTrackField.hidden = esAudio;
  adminMixedAudioField.hidden = !esAudio;
  adminMovieVideo.required = !esAudio;
  adminMovieAudio.required = esAudio;
}

adminMovieFormat.addEventListener("change", actualizarCamposFormatoAdmin);
adminMovieYear.value = String(new Date().getFullYear());
actualizarCamposFormatoAdmin();

adminMovieForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (!esAdminSesion || !auth.currentUser) return;
  mostrarEstadoAdmin(adminMovieStatus, "");

  const esVideo = adminMovieFormat.value === "video";
  const videoFile = adminMovieVideo.files[0];
  const audioFile = adminMovieAudio.files[0];
  const adTrackFile = adminMovieAdTrack.files[0];
  const coverFile = adminMovieCover.files[0];
  const titulo = adminMovieTitle.value.trim();
  const sinopsis = adminMovieSynopsis.value.trim();
  const genero = adminMovieGenre.value.trim() || "Cortometraje";
  const anio = Number(adminMovieYear.value) || new Date().getFullYear();

  if (!titulo || !sinopsis || (esVideo && !videoFile) || (!esVideo && !audioFile)) {
    mostrarEstadoAdmin(adminMovieStatus, "Completa título, sinopsis y el archivo requerido para el formato.", true);
    return;
  }
  if (esVideo && !videoFile.name.toLowerCase().endsWith(".mp4")) {
    mostrarEstadoAdmin(adminMovieStatus, "El archivo de video debe ser .MP4.", true);
    return;
  }
  if (esVideo && adTrackFile && !adTrackFile.name.toLowerCase().endsWith(".mp3")) {
    mostrarEstadoAdmin(adminMovieStatus, "La pista separada de audiodescripción debe ser .MP3.", true);
    return;
  }
  if (!esVideo && !audioFile.name.toLowerCase().endsWith(".mp3")) {
    mostrarEstadoAdmin(adminMovieStatus, "El audio mezclado debe ser .MP3.", true);
    return;
  }

  const uploadId = `cpc_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
  btnAdminMovieSubmit.disabled = true;
  try {
    let mediaResult;
    let videoResult = null;
    let adTrackResult = null;
    if (esVideo) {
      mostrarEstadoAdmin(adminMovieStatus, "Subiendo y optimizando el video...");
      videoResult = await subirArchivoEnPartes(videoFile, uploadId, "media", (progress) => {
        mostrarEstadoAdmin(adminMovieStatus, `Subiendo video: ${Math.round(progress * 100)}%`);
      });
      mediaResult = videoResult;
      if (adTrackFile) {
        mostrarEstadoAdmin(adminMovieStatus, "Subiendo pista de audiodescripción...");
        adTrackResult = await subirArchivoEnPartes(adTrackFile, uploadId, "media", (progress) => {
          mostrarEstadoAdmin(adminMovieStatus, `Subiendo audiodescripción: ${Math.round(progress * 100)}%`);
        });
      }
    } else {
      mostrarEstadoAdmin(adminMovieStatus, "Subiendo el audio mezclado...");
      mediaResult = await subirArchivoEnPartes(audioFile, uploadId, "media", (progress) => {
        mostrarEstadoAdmin(adminMovieStatus, `Subiendo audio: ${Math.round(progress * 100)}%`);
      });
    }

    let portadaUrl = mediaResult.auto_cover_url || "";
    if (coverFile) {
      mostrarEstadoAdmin(adminMovieStatus, "Subiendo y optimizando la portada...");
      const coverResult = await subirArchivoEnPartes(coverFile, uploadId, "portada", (progress) => {
        mostrarEstadoAdmin(adminMovieStatus, `Subiendo portada: ${Math.round(progress * 100)}%`);
      });
      portadaUrl = coverResult.portada_url;
    }

    mostrarEstadoAdmin(adminMovieStatus, "Publicando la película...");
    const documentData = {
      proyecto_id: uploadId,
      publicada: true,
      estado: "publicada",
      tipo_medio: esVideo ? "video" : "audio",
      titulo,
      sinopsis,
      genero,
      anio,
      duracion: (esVideo ? videoResult.duracion : mediaResult.duracion) || "",
      duracion_segundos: Number((esVideo ? videoResult.duracion_segundos : mediaResult.duracion_segundos) || 0),
      video_url: esVideo ? videoResult.video_url : "",
      audio_url: esVideo ? "" : mediaResult.audio_url,
      ad_track_url: esVideo && adTrackFile ? adTrackResult.audio_url : "",
      tiene_ad_separada: Boolean(esVideo && adTrackFile),
      portada_url: portadaUrl,
      fecha_publicacion: serverTimestamp(),
      updatedAt: serverTimestamp()
    };
    await setDoc(doc(db, "catalogo_peliculas", uploadId), documentData);
    adminMovieForm.reset();
    adminMovieGenre.value = "Cortometraje";
    adminMovieYear.value = String(new Date().getFullYear());
    adminMovieFormat.value = "video";
    actualizarCamposFormatoAdmin();
    mostrarEstadoAdmin(adminMovieStatus, `“${titulo}” se publicó correctamente.`);
    await cargarCatalogo();
  } catch (error) {
    console.error("Error al agregar película:", error);
    mostrarEstadoAdmin(adminMovieStatus, error.message || "No se pudo agregar la película.", true);
  } finally {
    btnAdminMovieSubmit.disabled = false;
  }
});

function renderizarSolicitudesAdmin(items) {
  adminReviewList.textContent = "";
  const pendientes = items.filter((item) => item.estado === "en_revision" && !item.publicada);
  adminReviewEmpty.hidden = pendientes.length > 0;
  if (!pendientes.length) return;

  const fragment = document.createDocumentFragment();
  pendientes.forEach((item) => {
    const card = document.createElement("article");
    card.className = "admin-review-card";
    const title = document.createElement("h4");
    title.textContent = item.titulo || "Sin título";
    const detail = document.createElement("p");
    detail.textContent = `${item.genero || "Cortometraje"} · ${item.email_creador || "Colaborador"}`;
    const synopsis = document.createElement("p");
    synopsis.textContent = item.sinopsis || "Sin sinopsis.";
    const controls = document.createElement("div");
    controls.className = "admin-review-actions";
    const format = document.createElement("select");
    format.className = "form-text-input";
    format.setAttribute("aria-label", `Formato de publicación para ${title.textContent}`);
    format.innerHTML = '<option value="video">Video + AD opcional</option><option value="audio">Solo audio mezclado</option>';
    const publishButton = document.createElement("button");
    publishButton.type = "button";
    publishButton.className = "btn-gold-solid";
    publishButton.textContent = "Publicar";
    publishButton.addEventListener("click", () => revisarSolicitudAdmin(item, "aprobar", format.value, card));
    const rejectButton = document.createElement("button");
    rejectButton.type = "button";
    rejectButton.className = "btn-secondary-pill";
    rejectButton.textContent = "Rechazar";
    rejectButton.addEventListener("click", () => revisarSolicitudAdmin(item, "rechazar", "", card));
    controls.append(format, publishButton, rejectButton);
    card.append(title, detail, synopsis, controls);
    fragment.appendChild(card);
  });
  adminReviewList.appendChild(fragment);
}

async function cargarSolicitudesAdmin() {
  if (!esAdminSesion) return;
  mostrarEstadoAdmin(adminReviewStatus, "Cargando obras pendientes...");
  try {
    const data = await llamadaAdmin(`${API_BASE}/api/admin/catalogo/cola`);
    adminReviewItems = Array.isArray(data.items) ? data.items : [];
    renderizarSolicitudesAdmin(adminReviewItems);
    mostrarEstadoAdmin(adminReviewStatus, "");
  } catch (error) {
    mostrarEstadoAdmin(adminReviewStatus, error.message || "No se pudo cargar la cola de revisión.", true);
  }
}

async function revisarSolicitudAdmin(item, accion, formato, card) {
  if (!esAdminSesion || !auth.currentUser) return;
  if (accion === "aprobar" && !window.confirm(`¿Publicar “${item.titulo || "Sin título"}” en el catálogo?`)) return;
  if (accion === "rechazar" && !window.confirm(`¿Rechazar “${item.titulo || "Sin título"}”?`)) return;
  const buttons = card.querySelectorAll("button");
  buttons.forEach((button) => { button.disabled = true; });
  mostrarEstadoAdmin(adminReviewStatus, accion === "aprobar" ? "Procesando publicación..." : "Rechazando obra...");
  try {
    const path = accion === "aprobar"
      ? `${API_BASE}/api/admin/catalogo/${encodeURIComponent(item.proyecto_id || item.id)}/aprobar`
      : `${API_BASE}/api/admin/catalogo/${encodeURIComponent(item.proyecto_id || item.id)}/rechazar`;
    const body = accion === "aprobar"
      ? { formato_publicacion: formato }
      : { motivo: "Rechazada por el administrador." };
    const data = await llamadaAdmin(path, { method: "POST", body: JSON.stringify(body) });
    mostrarEstadoAdmin(adminReviewStatus, data.message || "La solicitud se procesó correctamente.");
    await cargarSolicitudesAdmin();
    if (accion === "aprobar") await cargarCatalogo();
  } catch (error) {
    mostrarEstadoAdmin(adminReviewStatus, error.message || "No se pudo procesar la solicitud.", true);
    buttons.forEach((button) => { button.disabled = false; });
  }
}

/* ==========================================================================
   9. CATÁLOGO DE PERFILES INDEPENDIENTES (MÁSCARA DE CÍRCULO + AGREGAR/ELIMINAR)
   ========================================================================== */

function obtenerIniciales(nombre) {
  const partes = String(nombre || "C")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (partes.length >= 2) {
    return (partes[0][0] + partes[1][0]).toUpperCase();
  }
  return String(partes[0] || "C").slice(0, 2).toUpperCase();
}

async function cargarPerfiles() {
  try {
    const res = await fetch(`${API_BASE}/api/catalogo/perfiles`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    perfilesLista = Array.isArray(data.perfiles) ? data.perfiles : [];
  } catch (err) {
    console.warn("Aviso al consultar perfiles:", err);
    perfilesLista = [];
  }
  renderizarPerfiles();
}

function renderizarPerfiles() {
  gridPerfiles.textContent = "";
  if (perfilesLista.length === 0) {
    perfilesEmpty.hidden = false;
    gridPerfiles.hidden = true;
    return;
  }

  perfilesEmpty.hidden = true;
  gridPerfiles.hidden = false;

  const frag = document.createDocumentFragment();
  perfilesLista.forEach((pf) => {
    const card = document.createElement("article");
    card.className = "profile-card";
    card.setAttribute("role", "listitem");

    const avatarWrap = document.createElement("div");
    avatarWrap.className = "profile-avatar-circle";

    if (pf.foto_url) {
      const img = document.createElement("img");
      img.className = "profile-avatar-img";
      img.src = pf.foto_url;
      img.alt = `Foto de ${pf.nombre}`;
      img.loading = "lazy";
      img.addEventListener("error", () => {
        img.remove();
        const ini = document.createElement("span");
        ini.className = "profile-avatar-initials";
        ini.setAttribute("aria-hidden", "true");
        ini.textContent = obtenerIniciales(pf.nombre);
        avatarWrap.appendChild(ini);
      });
      avatarWrap.appendChild(img);
    } else {
      const ini = document.createElement("span");
      ini.className = "profile-avatar-initials";
      ini.setAttribute("aria-hidden", "true");
      ini.textContent = obtenerIniciales(pf.nombre);
      avatarWrap.appendChild(ini);
    }

    const h3 = document.createElement("h3");
    h3.className = "profile-name";
    h3.textContent = pf.nombre || "";

    const pRole = document.createElement("p");
    pRole.className = "profile-role";
    pRole.textContent = pf.titulo || "";

    const pBio = document.createElement("p");
    pBio.className = "profile-bio";
    pBio.textContent = pf.descripcion || "";

    card.appendChild(avatarWrap);
    card.appendChild(h3);
    card.appendChild(pRole);
    card.appendChild(pBio);

    if (esAdminSesion) {
      const btnDel = document.createElement("button");
      btnDel.type = "button";
      btnDel.className = "profile-delete-btn";
      btnDel.textContent = "Eliminar perfil";
      btnDel.setAttribute("aria-label", `Eliminar perfil de ${pf.nombre}`);
      btnDel.addEventListener("click", () => eliminarPerfil(pf, btnDel));
      card.appendChild(btnDel);
    }

    frag.appendChild(card);
  });

  gridPerfiles.appendChild(frag);
}

async function eliminarPerfil(pf, btnEl) {
  if (!esAdminSesion || !auth.currentUser) return;
  if (!window.confirm(`¿Eliminar el perfil de "${pf.nombre}"?`)) return;

  btnEl.disabled = true;
  btnEl.textContent = "Eliminando...";
  try {
    const idToken = await auth.currentUser.getIdToken(true);
    const res = await fetch(
      `${API_BASE}/api/admin/catalogo/perfiles/${encodeURIComponent(pf.id)}`,
      {
        method: "DELETE",
        headers: { Authorization: `Bearer ${idToken}` }
      }
    );
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "No se pudo eliminar el perfil.");
    await cargarPerfiles();
  } catch (err) {
    window.alert(err.message || "Error al eliminar perfil.");
    btnEl.disabled = false;
    btnEl.textContent = "Eliminar perfil";
  }
}

// Gestión de sesión del Administrador para agregar / eliminar perfiles
onAuthStateChanged(auth, (user) => {
  esAdminSesion = Boolean(
    user && (user.email || "").toLowerCase().trim() === ADMIN_EMAIL.toLowerCase()
  );
  btnNavEntrar.textContent = esAdminSesion ? "Panel Admin" : "Entrar";
  btnNavEntrar.setAttribute(
    "aria-label",
    esAdminSesion ? "Abrir el panel de administración" : "Iniciar sesión como administrador"
  );
  adminCatalogPanel.hidden = !esAdminSesion;
  btnAgregarPerfil.hidden = !esAdminSesion;
  btnAdminLogout.hidden = !esAdminSesion;
  btnAdminPerfilesAuth.hidden = esAdminSesion;
  renderizarPerfiles();
  if (esAdminSesion) cargarSolicitudesAdmin();
});

function abrirModalPerfil() {
  if (!esAdminSesion) return;
  ultimoElementoEnfocado = document.activeElement;
  formNuevoPerfil.reset();
  perfilFormError.hidden = true;
  perfilPreviewImg.hidden = true;
  perfilPreviewImg.removeAttribute("src");
  perfilPreviewPlaceholder.hidden = false;
  perfilFormModal.hidden = false;
  document.body.classList.add("modal-open");
  setTimeout(() => perfilNombreInput.focus(), 30);
}

function cerrarModalPerfil() {
  if (perfilFormModal.hidden) return;
  perfilFormModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === "function") {
    ultimoElementoEnfocado.focus();
  }
}

btnAgregarPerfil.addEventListener("click", abrirModalPerfil);
btnCerrarPerfilModal.addEventListener("click", cerrarModalPerfil);
btnCancelarPerfil.addEventListener("click", cerrarModalPerfil);
perfilModalBackdrop.addEventListener("click", cerrarModalPerfil);

perfilFotoInput.addEventListener("change", () => {
  const f = perfilFotoInput.files && perfilFotoInput.files[0];
  if (!f) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    perfilPreviewImg.src = String(ev.target.result || "");
    perfilPreviewImg.hidden = false;
    perfilPreviewPlaceholder.hidden = true;
  };
  reader.readAsDataURL(f);
});

perfilFotoUrl.addEventListener("input", () => {
  const val = perfilFotoUrl.value.trim();
  if (perfilFotoInput.files && perfilFotoInput.files.length > 0) return;
  if (val) {
    perfilPreviewImg.src = val;
    perfilPreviewImg.hidden = false;
    perfilPreviewPlaceholder.hidden = true;
  } else {
    perfilPreviewImg.hidden = true;
    perfilPreviewPlaceholder.hidden = false;
  }
});

formNuevoPerfil.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!esAdminSesion || !auth.currentUser) return;
  perfilFormError.hidden = true;

  const nombre = perfilNombreInput.value.trim();
  const titulo = perfilTituloInput.value.trim();
  const descripcion = perfilDescripcionInput.value.trim();
  const fotoFile = perfilFotoInput.files && perfilFotoInput.files[0];
  const fotoUrl = perfilFotoUrl.value.trim();

  if (!nombre || !titulo || !descripcion) {
    perfilFormError.textContent = "Completa Nombre, Título y Descripción breve.";
    perfilFormError.hidden = false;
    return;
  }

  btnGuardarPerfil.disabled = true;
  btnGuardarPerfil.textContent = "Guardando...";
  try {
    const idToken = await auth.currentUser.getIdToken(true);
    const fd = new FormData();
    fd.append("nombre", nombre);
    fd.append("titulo", titulo);
    fd.append("descripcion", descripcion);
    if (fotoFile) fd.append("foto", fotoFile);
    if (fotoUrl) fd.append("foto_url", fotoUrl);

    const res = await fetch(`${API_BASE}/api/admin/catalogo/perfiles`, {
      method: "POST",
      headers: { Authorization: `Bearer ${idToken}` },
      body: fd
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.message || "No se pudo guardar el perfil.");

    cerrarModalPerfil();
    await cargarPerfiles();
  } catch (err) {
    perfilFormError.textContent = err.message || "No se pudo guardar el perfil.";
    perfilFormError.hidden = false;
  } finally {
    btnGuardarPerfil.disabled = false;
    btnGuardarPerfil.textContent = "Guardar perfil";
  }
});

// Acceso discreto de Administrador para gestionar perfiles directamente en esta página
function abrirModalAdminAuth() {
  ultimoElementoEnfocado = document.activeElement;
  formAdminAuth.reset();
  adminAuthError.hidden = true;
  adminAuthModal.hidden = false;
  document.body.classList.add("modal-open");
  setTimeout(() => adminEmailInput.focus(), 30);
}

function cerrarModalAdminAuth() {
  if (adminAuthModal.hidden) return;
  adminAuthModal.hidden = true;
  document.body.classList.remove("modal-open");
  if (ultimoElementoEnfocado && typeof ultimoElementoEnfocado.focus === "function") {
    ultimoElementoEnfocado.focus();
  }
}

btnAdminPerfilesAuth.addEventListener("click", abrirModalAdminAuth);
btnCerrarAdminAuth.addEventListener("click", cerrarModalAdminAuth);
adminAuthBackdrop.addEventListener("click", cerrarModalAdminAuth);
btnAdminLogout.addEventListener("click", () => signOut(auth));
btnAdminPanelLogout.addEventListener("click", () => signOut(auth));

formAdminAuth.addEventListener("submit", async (e) => {
  e.preventDefault();
  adminAuthError.hidden = true;
  const email = adminEmailInput.value.trim();
  const pass = adminPassInput.value;
  if (!email || !pass) {
    adminAuthError.textContent = "Ingresa correo y contraseña.";
    adminAuthError.hidden = false;
    return;
  }
  btnSubmitAdminAuth.disabled = true;
  try {
    const cred = await signInWithEmailAndPassword(auth, email, pass);
    if ((cred.user.email || "").toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase()) {
      await signOut(auth);
      throw new Error("Esta cuenta no tiene permisos de administración.");
    }
    cerrarModalAdminAuth();
    abrirPanelAdmin();
  } catch (err) {
    adminAuthError.textContent =
      err && err.code
        ? "Credenciales incorrectas."
        : (err && err.message) || "No fue posible iniciar sesión.";
    adminAuthError.hidden = false;
  } finally {
    btnSubmitAdminAuth.disabled = false;
  }
});

btnGoogleAdmin.addEventListener("click", async () => {
  adminAuthError.hidden = true;
  btnGoogleAdmin.disabled = true;
  try {
    const cred = await signInWithPopup(auth, new GoogleAuthProvider());
    if ((cred.user.email || "").toLowerCase().trim() !== ADMIN_EMAIL.toLowerCase()) {
      await signOut(auth);
      throw new Error("Esta cuenta no tiene permisos de administración.");
    }
    cerrarModalAdminAuth();
    abrirPanelAdmin();
  } catch (err) {
    adminAuthError.textContent =
      (err && err.message) || "No se completó el acceso con Google.";
    adminAuthError.hidden = false;
  } finally {
    btnGoogleAdmin.disabled = false;
  }
});

// Cierre global con tecla Escape
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!playerModal.hidden) {
      e.preventDefault();
      cerrarModalReproductor();
      return;
    }
    if (!perfilFormModal.hidden) {
      e.preventDefault();
      cerrarModalPerfil();
      return;
    }
    if (!adminAuthModal.hidden) {
      e.preventDefault();
      cerrarModalAdminAuth();
      return;
    }
    if (!panelBusqueda.hidden) {
      alternarPanelBusqueda(false);
      btnNavBuscar.focus();
    }
  }
});

/* ==========================================================================
   9. INICIO
   ========================================================================== */

cargarCatalogo();
cargarPerfiles();
