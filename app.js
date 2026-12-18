import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  doc,
  getDoc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

/* ==========================================================================
   1. CONFIGURACIÓN FIREBASE (Proyecto audescai-tech · App 2 CineParaCiegos Web)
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

const SUPERADMIN_EMAIL = "editor.online.latam@gmail.com";
const VPS_API_BASE = "https://api.audescai.tech";

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
auth.languageCode = "es";

/* ==========================================================================
   2. REFERENCIAS DEL DOM Y ESTADO GLOBAL
   ========================================================================== */

// Navbar & Filtros
const formBusqueda = document.getElementById("form-busqueda");
const inputBuscador = document.getElementById("buscador-peliculas");
const btnLimpiarBusqueda = document.getElementById("btn-limpiar-busqueda");
const contenedorFiltrosGenero = document.getElementById("filtros-genero");

const btnAbrirSubida = document.getElementById("btn-abrir-subida");
const btnAuth = document.getElementById("btn-auth");
const userSessionChip = document.getElementById("user-session-chip");
const userBadgeRole = document.getElementById("user-badge-role");
const userEmailLabel = document.getElementById("user-email-label");
const btnLogout = document.getElementById("btn-logout");

// Hero Banner
const heroSection = document.getElementById("hero-section");
const heroBackdrop = document.getElementById("hero-backdrop");
const heroPoster = document.getElementById("hero-poster");
const heroGenero = document.getElementById("hero-genero");
const heroDuracion = document.getElementById("hero-duracion");
const heroTitulo = document.getElementById("hero-titulo");
const heroSinopsis = document.getElementById("hero-sinopsis");
const btnHeroPlay = document.getElementById("btn-hero-play");
const btnHeroEdit = document.getElementById("btn-hero-edit");

// Catálogo
const seccionCatalogo = document.getElementById("catalogo-principal");
const estadoCatalogo = document.getElementById("estado-catalogo");
const contenedorCarga = document.getElementById("contenedor-carga");
const contenedorVacio = document.getElementById("contenedor-vacio");
const tituloVacio = document.getElementById("titulo-vacio");
const descripcionVacio = document.getElementById("descripcion-vacio");
const btnResetFiltros = document.getElementById("btn-reset-filtros");
const btnVacioSubir = document.getElementById("btn-vacio-subir");
const contenedorError = document.getElementById("contenedor-error");
const mensajeErrorCatalogo = document.getElementById("mensaje-error-catalogo");
const btnReintentar = document.getElementById("btn-reintentar");
const contenedorFilas = document.getElementById("contenedor-filas");

// Sala de Streaming Multimedia (Video MP4 o Audio MP3 + Info debajo)
const salaStreaming = document.getElementById("sala-streaming");
const cinemaVideoEl = document.getElementById("cinema-video-element");
const cinemaAudioStage = document.getElementById("cinema-audio-stage");
const cinemaAudioPoster = document.getElementById("cinema-audio-poster");
const cinemaFormatPill = document.getElementById("cinema-format-pill");
const btnCerrarSala = document.getElementById("btn-cerrar-sala");
const cinemaInfoTitulo = document.getElementById("cinema-info-titulo");
const cinemaInfoGenero = document.getElementById("cinema-info-genero");
const cinemaInfoDuracion = document.getElementById("cinema-info-duracion");
const cinemaInfoTipo = document.getElementById("cinema-info-tipo");
const cinemaInfoSinopsis = document.getElementById("cinema-info-sinopsis");
const cinemaInfoCreador = document.getElementById("cinema-info-creador");

// Reproductor Fijo Inferior (Plyr / PelisMaster)
const skipToPlayerLink = document.getElementById("skip-to-player");
const reproductorFijo = document.getElementById("reproductor-fijo");
const audioEl = document.getElementById("audio-element");
const playerCover = document.getElementById("player-cover");
const playerTitle = document.getElementById("player-title");
const playerSubtitle = document.getElementById("player-subtitle");
const btnPlayerRew = document.getElementById("btn-player-rew");
const btnPlayerToggle = document.getElementById("btn-player-toggle");
const iconPlayerToggle = document.getElementById("icon-player-toggle");
const btnPlayerFwd = document.getElementById("btn-player-fwd");
const playerCurrentTime = document.getElementById("player-current-time");
const playerDuration = document.getElementById("player-duration");
const playerProgress = document.getElementById("player-progress");
const btnPlayerMute = document.getElementById("btn-player-mute");
const iconPlayerVolume = document.getElementById("icon-player-volume");
const playerVolume = document.getElementById("player-volume");
const btnPlayerClose = document.getElementById("btn-player-close");

// Modal Auth (Idéntico a audescai.tech)
const authModal = document.getElementById("auth-modal");
const authModalBackdrop = document.getElementById("auth-modal-backdrop");
const authTitle = document.getElementById("auth-title");
const closeAuthBtn = document.getElementById("close-auth-btn");
const authForm = document.getElementById("auth-form");
const authEmail = document.getElementById("auth-email");
const authPassword = document.getElementById("auth-password");
const authError = document.getElementById("auth-error");
const authSubmitBtn = document.getElementById("auth-submit-btn");
const googleAuthBtn = document.getElementById("google-auth-btn");
const authToggleBtn = document.getElementById("auth-toggle-btn");

// Modal Verificación de Correo (audescai.tech)
const verifyModal = document.getElementById("verify-email-modal");
const verifyModalBackdrop = document.getElementById("verify-modal-backdrop");
const verifyUserEmail = document.getElementById("verify-user-email");
const verifyModalMsg = document.getElementById("verify-modal-msg");
const checkVerifiedBtn = document.getElementById("check-verified-btn");
const resendVerifyBtn = document.getElementById("resend-verify-btn");
const resendBtnText = document.getElementById("resend-btn-text");
const closeVerifyModalBtn = document.getElementById("close-verify-modal-btn");

// Modal Administrador (Subir / Editar Película)
const adminUploadModal = document.getElementById("admin-upload-modal");
const adminModalBackdrop = document.getElementById("admin-modal-backdrop");
const adminModalTitle = document.getElementById("admin-modal-title");
const closeAdminModalBtn = document.getElementById("close-admin-modal-btn");
const cancelAdminModalBtn = document.getElementById("cancel-admin-modal-btn");
const adminMovieForm = document.getElementById("admin-movie-form");
const inputDocId = document.getElementById("movie-doc-id");
const inputTitulo = document.getElementById("movie-titulo");
const inputGenero = document.getElementById("movie-genero");
const inputDuracion = document.getElementById("movie-duracion");
const inputPublicada = document.getElementById("movie-publicada");
const inputSinopsis = document.getElementById("movie-sinopsis");
const inputPortadaFile = document.getElementById("movie-portada-file");
const inputPortadaUrl = document.getElementById("movie-portada-url");
const inputAudioFile = document.getElementById("movie-audio-file");
const inputAudioUrl = document.getElementById("movie-audio-url");
const uploadProgressWrap = document.getElementById("admin-upload-progress-wrap");
const uploadStatusText = document.getElementById("admin-upload-status");
const uploadPercentText = document.getElementById("admin-upload-percent");
const uploadFillBar = document.getElementById("admin-upload-fill");
const adminFormFeedback = document.getElementById("admin-form-feedback");
const submitAdminMovieBtn = document.getElementById("submit-admin-movie-btn");
const adminDetectedDurationPill = document.getElementById("admin-detected-duration-pill");

// Estado en memoria
let peliculasPublicadas = [];
let peliculaDestacada = null;
let peliculaReproduciendo = null;
let generoSeleccionado = "TODOS";
let esAdminActual = false;
let isSignUp = false;
let ultimoFocoAntesModal = null;
let volumenPrevioMute = 100;
let buscandoConSlider = false;
let resendCooldownTimer = null;
let cooldownSeconds = 0;

/* ==========================================================================
   3. UTILIDADES DE FORMATO Y NORMALIZACIÓN
   ========================================================================== */

const PLACEHOLDER_SVG =
  "data:image/svg+xml;utf8," +
  encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360" viewBox="0 0 640 360">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2c2c2c"/>
          <stop offset="100%" stop-color="#141414"/>
        </linearGradient>
      </defs>
      <rect width="640" height="360" fill="url(#g)"/>
      <circle cx="320" cy="180" r="44" fill="#e50914"/>
      <polygon points="310,158 310,202 346,180" fill="#ffffff"/>
    </svg>`
  );

function normalizarBusqueda(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatearSegundosReloj(segundos) {
  if (!Number.isFinite(segundos) || segundos < 0) return "00:00";
  const total = Math.floor(segundos);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const mm = String(m).padStart(2, "0");
  const ss = String(s).padStart(2, "0");
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

function formatearSegundosLegible(segundos) {
  if (!Number.isFinite(segundos) || segundos <= 0) return "0 segundos";
  const total = Math.floor(segundos);
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  const s = total % 60;
  const partes = [];
  if (h > 0) partes.push(`${h} ${h === 1 ? "hora" : "horas"}`);
  if (m > 0) partes.push(`${m} ${m === 1 ? "minuto" : "minutos"}`);
  if (s > 0 || partes.length === 0) partes.push(`${s} ${s === 1 ? "segundo" : "segundos"}`);
  return partes.join(" ");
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

function formatearDuracionCampo(valor) {
  if (valor === undefined || valor === null || valor === "") {
    return "Duración automática";
  }
  if (typeof valor === "number" && Number.isFinite(valor)) {
    return formatearDuracionHumana(valor) || `${Math.round(valor)} s`;
  }
  const str = String(valor).trim();
  if (/^\d+$/.test(str)) {
    return `${str} min`;
  }
  return str;
}

function obtenerMillisFecha(valor) {
  if (!valor) return 0;
  if (typeof valor.toMillis === "function") return valor.toMillis();
  if (typeof valor.seconds === "number") return valor.seconds * 1000;
  const parsed = Date.parse(String(valor));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function mapearDocumentoPelicula(docSnap) {
  const d = docSnap.data() || {};

  const titulo = String(d.titulo || d.title || "Sin título").trim();
  const sinopsis = String(
    d.sinopsis || d.descripcion || "Sin sinopsis registrada."
  ).trim();
  const genero = String(d.genero || d.categoria || "General").trim();
  const durSeg = Number(d.duracion_segundos || 0);
  const duracion = formatearDuracionCampo(
    d.duracion || (durSeg > 0 ? formatearDuracionHumana(durSeg) : "")
  );
  const portada_url = String(
    d.portada_url || d.portada_webp || d.portada || d.portada_preview_url || ""
  ).trim();
  const rawVideoUrl = String(d.video_url || d.video_mp4 || "").trim();
  const rawAudioUrl = String(
    d.audio_url || d.audio_mp3 || d.mp3_url || ""
  ).trim();

  const audioIsMp4 = rawAudioUrl.split("?")[0].toLowerCase().endsWith(".mp4");
  const esVideo =
    Boolean(rawVideoUrl) || audioIsMp4 || String(d.tipo_medio || "").toLowerCase() === "video";
  const video_url = esVideo ? (rawVideoUrl || rawAudioUrl) : "";
  const audio_url = audioIsMp4 ? "" : rawAudioUrl;
  const media_url = esVideo ? video_url : audio_url;

  const fechaMillis = obtenerMillisFecha(
    d.fecha_publicacion || d.createdAt || d.updatedAt
  );

  return {
    id: docSnap.id,
    titulo,
    sinopsis,
    genero,
    duracion,
    duracion_segundos: durSeg,
    portada_url,
    audio_url,
    video_url,
    media_url,
    esVideo,
    tipo_medio: esVideo ? "video" : "audio",
    uid_creador: String(d.uid_creador || "").trim(),
    email_creador: String(d.email_creador || "").trim(),
    publicada: Boolean(d.publicada),
    fechaMillis,
    busquedaIndex: normalizarBusqueda(`${titulo} ${genero}`)
  };
}

/* ==========================================================================
   4. CONSULTA ESTRICTA A FIRESTORE: catalogo_peliculas (publicada == true)
   ========================================================================== */

async function cargarCatalogo() {
  seccionCatalogo.setAttribute("aria-busy", "true");
  contenedorCarga.hidden = false;
  contenedorError.hidden = true;
  contenedorVacio.hidden = true;
  contenedorFilas.hidden = true;

  try {
    // IMPORTANTE PARA REGLAS FIRESTORE: filtrar estrictamente publicada == true
    const consultaPublica = query(
      collection(db, "catalogo_peliculas"),
      where("publicada", "==", true)
    );

    const snapshot = await getDocs(consultaPublica);
    const lista = [];
    snapshot.forEach((docSnap) => {
      lista.push(mapearDocumentoPelicula(docSnap));
    });

    // Ordenar de más reciente a más antigua por fecha_publicacion
    lista.sort((a, b) => {
      if (b.fechaMillis !== a.fechaMillis) {
        return b.fechaMillis - a.fechaMillis;
      }
      return a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" });
    });

    peliculasPublicadas = lista;
    peliculaDestacada = lista.length > 0 ? lista[0] : null;

    construirPildorasGenero(lista);
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    renderizarVista();
  } catch (err) {
    console.error("Error cargando catalogo_peliculas:", err);
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    heroSection.hidden = true;
    contenedorError.hidden = false;

    if (err && err.code === "permission-denied") {
      mensajeErrorCatalogo.textContent =
        "Falta habilitar la regla de lectura pública en Firestore para catalogo_peliculas (allow read: if resource.data.publicada == true;).";
    } else {
      mensajeErrorCatalogo.textContent =
        "No se pudo conectar con el catálogo de CineParaCiegos. Verifica tu conexión e inténtalo de nuevo.";
    }
    estadoCatalogo.textContent = "Error al cargar el catálogo de películas.";
  }
}

/* ==========================================================================
   5. HERO BANNER, FILTROS DE GÉNERO Y TARJETAS ESTILO NETFLIX / PELISMASTER
   ========================================================================== */

function construirPildorasGenero(lista) {
  const mapaGeneros = new Map();
  lista.forEach((p) => {
    const clave = normalizarBusqueda(p.genero);
    if (clave && !mapaGeneros.has(clave)) {
      mapaGeneros.set(clave, p.genero);
    }
  });

  const generosOrdenados = Array.from(mapaGeneros.values()).sort((a, b) =>
    a.localeCompare(b, "es", { sensitivity: "base" })
  );

  // Si el género activo ya no existe, volver a TODOS
  if (
    generoSeleccionado !== "TODOS" &&
    !generosOrdenados.some(
      (g) => normalizarBusqueda(g) === normalizarBusqueda(generoSeleccionado)
    )
  ) {
    generoSeleccionado = "TODOS";
  }

  contenedorFiltrosGenero.textContent = "";

  const crearBotonPildora = (etiqueta, valor) => {
    const activo =
      normalizarBusqueda(valor) === normalizarBusqueda(generoSeleccionado);
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = `genre-pill${activo ? " is-active" : ""}`;
    btn.dataset.genero = valor;
    btn.setAttribute("aria-pressed", String(activo));
    btn.textContent = etiqueta;

    btn.addEventListener("click", () => {
      generoSeleccionado = valor;
      actualizarEstadoVisualPildoras();
      renderizarVista();
    });
    return btn;
  };

  contenedorFiltrosGenero.appendChild(crearBotonPildora("Todos", "TODOS"));
  generosOrdenados.forEach((gen) => {
    contenedorFiltrosGenero.appendChild(crearBotonPildora(gen, gen));
  });
}

function actualizarEstadoVisualPildoras() {
  const botones = contenedorFiltrosGenero.querySelectorAll(".genre-pill");
  botones.forEach((btn) => {
    const activo =
      normalizarBusqueda(btn.dataset.genero) ===
      normalizarBusqueda(generoSeleccionado);
    btn.classList.toggle("is-active", activo);
    btn.setAttribute("aria-pressed", String(activo));
  });
}

function renderizarHero(pelicula) {
  if (!pelicula) {
    heroSection.hidden = true;
    return;
  }

  const urlPortada = pelicula.portada_url || PLACEHOLDER_SVG;
  heroBackdrop.style.backgroundImage = `url("${urlPortada.replace(/"/g, '\\"')}")`;
  heroPoster.src = urlPortada;
  heroPoster.alt = `Portada destacada de ${pelicula.titulo}`;
  heroPoster.onerror = () => {
    heroPoster.onerror = null;
    heroPoster.src = PLACEHOLDER_SVG;
  };

  heroGenero.textContent = pelicula.genero;
  heroDuracion.textContent = pelicula.duracion;
  heroTitulo.textContent = pelicula.titulo;
  heroSinopsis.textContent = pelicula.sinopsis;

  const ctaHeroTxt = pelicula.esVideo ? "Ver ahora" : "Escuchar ahora";
  const heroSpan = btnHeroPlay.querySelector("span:last-child");
  if (heroSpan) heroSpan.textContent = ctaHeroTxt;

  btnHeroPlay.setAttribute(
    "aria-label",
    `${ctaHeroTxt} ${pelicula.titulo}, género ${pelicula.genero}, duración ${pelicula.duracion}`
  );
  btnHeroEdit.hidden = !esAdminActual;
  heroSection.hidden = false;
}

btnHeroPlay.addEventListener("click", () => {
  if (peliculaDestacada) {
    seleccionarYReproducirPelicula(peliculaDestacada);
  }
});

btnHeroEdit.addEventListener("click", () => {
  if (peliculaDestacada && esAdminActual) {
    abrirModalAdmin(peliculaDestacada);
  }
});

function crearTarjetaPelicula(pelicula, sufijoSeccion = "grid") {
  const li = document.createElement("li");
  li.className = "movie-item";

  const estaSonando =
    peliculaReproduciendo && peliculaReproduciendo.id === pelicula.id;

  const article = document.createElement("article");
  article.className = `movie-card${estaSonando ? " is-playing" : ""}`;
  article.dataset.movieId = pelicula.id;

  const idTitulo = `titulo-${sufijoSeccion}-${pelicula.id}`;
  article.setAttribute("aria-labelledby", idTitulo);

  // Portada WebP + insignias de género y duración
  const posterWrap = document.createElement("div");
  posterWrap.className = "card-poster-wrap";

  if (pelicula.portada_url) {
    const img = document.createElement("img");
    img.className = "card-poster";
    img.src = pelicula.portada_url;
    img.alt = `Portada de ${pelicula.titulo}`;
    img.loading = "lazy";
    img.decoding = "async";
    img.addEventListener("error", () => {
      posterWrap.textContent = "";
      const fb = document.createElement("div");
      fb.className = "card-poster-fallback";
      fb.setAttribute("aria-hidden", "true");
      fb.textContent = pelicula.titulo;
      posterWrap.appendChild(fb);
      posterWrap.appendChild(badgeGenero);
      posterWrap.appendChild(badgeDuracion);
    });
    posterWrap.appendChild(img);
  } else {
    const fb = document.createElement("div");
    fb.className = "card-poster-fallback";
    fb.setAttribute("aria-hidden", "true");
    fb.textContent = pelicula.titulo;
    posterWrap.appendChild(fb);
  }

  const badgeGenero = document.createElement("span");
  badgeGenero.className = "card-badge-genre";
  badgeGenero.innerHTML = `<span class="sr-only">Género: </span>`;
  badgeGenero.appendChild(document.createTextNode(pelicula.genero));

  const badgeDuracion = document.createElement("span");
  badgeDuracion.className = "card-badge-duration";
  badgeDuracion.dataset.durBadgeId = pelicula.id;
  badgeDuracion.innerHTML = `<span class="sr-only">Duración: </span>`;
  badgeDuracion.appendChild(
    document.createTextNode(
      `${pelicula.esVideo ? "🎬 " : "🎧 "}${pelicula.duracion}`
    )
  );

  posterWrap.appendChild(badgeGenero);
  posterWrap.appendChild(badgeDuracion);

  // Cuerpo de tarjeta
  const body = document.createElement("div");
  body.className = "card-body";

  const h3 = document.createElement("h3");
  h3.className = "card-title";
  h3.id = idTitulo;
  h3.textContent = pelicula.titulo;

  const pSinopsis = document.createElement("p");
  pSinopsis.className = "card-synopsis";
  pSinopsis.textContent = pelicula.sinopsis;

  const actions = document.createElement("div");
  actions.className = "card-actions";

  const btnPlay = document.createElement("button");
  btnPlay.type = "button";
  btnPlay.className = "btn-card-play";
  const activeMedia = obtenerElementoMultimediaActivo();
  const enPausa = activeMedia ? activeMedia.paused : true;
  const playActionWord = pelicula.esVideo ? "Ver" : "Escuchar";
  btnPlay.textContent =
    estaSonando && !enPausa ? "❚❚ Pausar" : `▶ ${playActionWord}`;
  btnPlay.setAttribute(
    "aria-label",
    `${estaSonando && !enPausa ? "Pausar" : playActionWord} ${pelicula.titulo} (${pelicula.genero}, ${pelicula.duracion})`
  );

  btnPlay.addEventListener("click", () => {
    seleccionarYReproducirPelicula(pelicula);
  });

  actions.appendChild(btnPlay);

  // Controles exclusivos de Admin (Editar / Eliminar)
  if (esAdminActual) {
    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn-card-admin";
    btnEdit.textContent = "✎";
    btnEdit.title = `Editar ${pelicula.titulo}`;
    btnEdit.setAttribute("aria-label", `Editar película ${pelicula.titulo}`);
    btnEdit.addEventListener("click", () => abrirModalAdmin(pelicula));

    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.className = "btn-card-admin btn-card-delete";
    btnDel.textContent = "🗑";
    btnDel.title = `Eliminar ${pelicula.titulo}`;
    btnDel.setAttribute("aria-label", `Eliminar película ${pelicula.titulo}`);
    btnDel.addEventListener("click", () => confirmarEliminarPelicula(pelicula));

    actions.appendChild(btnEdit);
    actions.appendChild(btnDel);
  }

  body.appendChild(h3);
  body.appendChild(pSinopsis);
  body.appendChild(actions);

  article.appendChild(posterWrap);
  article.appendChild(body);
  li.appendChild(article);
  return li;
}

function crearFilaSeccion(tituloSeccion, peliculasFila, slugSeccion) {
  const section = document.createElement("section");
  section.className = "genre-row-section";
  const idEncabezado = `heading-fila-${slugSeccion}`;
  section.setAttribute("aria-labelledby", idEncabezado);

  const header = document.createElement("div");
  header.className = "genre-section-header";

  const h2 = document.createElement("h2");
  h2.className = "genre-section-title";
  h2.id = idEncabezado;
  h2.textContent = tituloSeccion;

  const count = document.createElement("span");
  count.className = "genre-count";
  count.textContent =
    peliculasFila.length === 1
      ? "1 título"
      : `${peliculasFila.length} títulos`;

  header.appendChild(h2);
  header.appendChild(count);

  const ul = document.createElement("ul");
  ul.className = "movies-grid";
  peliculasFila.forEach((peli) => {
    ul.appendChild(crearTarjetaPelicula(peli, slugSeccion));
  });

  section.appendChild(header);
  section.appendChild(ul);
  return section;
}

function renderizarVista() {
  const textoBusqueda = inputBuscador.value.trim();
  const filtroNorm = normalizarBusqueda(textoBusqueda);
  btnLimpiarBusqueda.hidden = filtroNorm.length === 0;

  const filtrandoPorGenero = generoSeleccionado !== "TODOS";
  const hayFiltroActivo = filtroNorm.length > 0 || filtrandoPorGenero;

  // Catálogo totalmente vacío
  if (peliculasPublicadas.length === 0) {
    heroSection.hidden = true;
    contenedorFilas.hidden = true;
    contenedorVacio.hidden = false;
    tituloVacio.textContent = "Catálogo en preparación";
    descripcionVacio.textContent =
      "Todavía no hay películas publicadas en CineParaCiegos.";
    btnResetFiltros.hidden = true;
    btnVacioSubir.hidden = !esAdminActual;
    estadoCatalogo.textContent =
      "El catálogo público aún no cuenta con películas publicadas.";
    return;
  }

  // Filtrar películas por búsqueda (título o género) + píldora de género
  const coincidencias = peliculasPublicadas.filter((p) => {
    const coincideGenero =
      !filtrandoPorGenero ||
      normalizarBusqueda(p.genero) === normalizarBusqueda(generoSeleccionado);
    const coincideTexto = !filtroNorm || p.busquedaIndex.includes(filtroNorm);
    return coincideGenero && coincideTexto;
  });

  if (coincidencias.length === 0) {
    heroSection.hidden = true;
    contenedorFilas.hidden = true;
    contenedorVacio.hidden = false;
    tituloVacio.textContent = "Sin resultados para tu filtro";
    descripcionVacio.textContent =
      "No encontramos películas que coincidan con tu búsqueda o género seleccionado.";
    btnResetFiltros.hidden = false;
    btnVacioSubir.hidden = true;
    estadoCatalogo.textContent = "0 películas encontradas con el filtro actual.";
    return;
  }

  contenedorVacio.hidden = true;
  contenedorFilas.textContent = "";

  if (!hayFiltroActivo) {
    // Vista completa estilo Netflix / PelisMaster: Hero Banner + Filas agrupadas por género
    renderizarHero(peliculaDestacada);

    const gruposPorGenero = new Map();
    peliculasPublicadas.forEach((p) => {
      const clave = normalizarBusqueda(p.genero) || "general";
      if (!gruposPorGenero.has(clave)) {
        gruposPorGenero.set(clave, {
          nombre: p.genero || "General",
          items: []
        });
      }
      gruposPorGenero.get(clave).items.push(p);
    });

    // Si hay varios géneros, mostrar primero una fila de "Recién agregadas" (hasta 4) y luego cada género
    if (gruposPorGenero.size > 1) {
      const recientes = peliculasPublicadas.slice(0, 4);
      contenedorFilas.appendChild(
        crearFilaSeccion("Recién agregadas", recientes, "recientes")
      );
    }

    let idx = 0;
    gruposPorGenero.forEach((grupo) => {
      idx += 1;
      contenedorFilas.appendChild(
        crearFilaSeccion(grupo.nombre, grupo.items, `gen-${idx}`)
      );
    });

    contenedorFilas.hidden = false;
    estadoCatalogo.textContent = `Catálogo listo: ${peliculasPublicadas.length} ${
      peliculasPublicadas.length === 1
        ? "película disponible"
        : "películas disponibles"
    }.`;
  } else {
    // Vista filtrada (búsqueda o género específico)
    heroSection.hidden = true;
    const etiquetaFiltro = textoBusqueda
      ? `Resultados para "${textoBusqueda}"`
      : `Género: ${generoSeleccionado}`;

    contenedorFilas.appendChild(
      crearFilaSeccion(etiquetaFiltro, coincidencias, "resultados")
    );
    contenedorFilas.hidden = false;
    estadoCatalogo.textContent = `Mostrando ${coincidencias.length} ${
      coincidencias.length === 1 ? "resultado" : "resultados"
    } en ${etiquetaFiltro}.`;
  }
}

function sincronizarTarjetasEnReproduccion() {
  const activeMedia = obtenerElementoMultimediaActivo();
  const tarjetas = contenedorFilas.querySelectorAll(".movie-card");
  tarjetas.forEach((card) => {
    const id = card.dataset.movieId;
    const activa = peliculaReproduciendo && peliculaReproduciendo.id === id;
    card.classList.toggle("is-playing", Boolean(activa));

    const btn = card.querySelector(".btn-card-play");
    const peli = peliculasPublicadas.find((p) => p.id === id);
    if (btn && peli) {
      const reproduciendoAhora = activa && activeMedia && !activeMedia.paused;
      const word = peli.esVideo ? "Ver" : "Escuchar";
      btn.textContent = reproduciendoAhora ? "❚❚ Pausar" : `▶ ${word}`;
      btn.setAttribute(
        "aria-label",
        `${reproduciendoAhora ? "Pausar" : word} ${peli.titulo} (${peli.genero}, ${peli.duracion})`
      );
    }
  });
}

// Eventos de búsqueda y reinicio de filtros
formBusqueda.addEventListener("submit", (e) => {
  e.preventDefault();
  renderizarVista();
});

inputBuscador.addEventListener("input", () => {
  renderizarVista();
});

btnLimpiarBusqueda.addEventListener("click", () => {
  inputBuscador.value = "";
  renderizarVista();
  inputBuscador.focus();
});

btnResetFiltros.addEventListener("click", () => {
  inputBuscador.value = "";
  generoSeleccionado = "TODOS";
  actualizarEstadoVisualPildoras();
  renderizarVista();
});

btnReintentar.addEventListener("click", cargarCatalogo);

/* ==========================================================================
   6. REPRODUCTOR MULTIMEDIA (VIDEO MP4 O AUDIO MP3) + FICHA INFERIOR COMPLETA
   ========================================================================== */

function obtenerElementoMultimediaActivo() {
  if (peliculaReproduciendo && peliculaReproduciendo.esVideo && cinemaVideoEl) {
    return cinemaVideoEl;
  }
  return audioEl;
}

function aplicarVolumenUI(porcentaje, silenciado = false) {
  const valor = silenciado ? 0 : Math.max(0, Math.min(100, Math.round(porcentaje)));
  playerVolume.value = String(valor);
  playerVolume.style.setProperty("--value", `${valor}%`);
  playerVolume.setAttribute("aria-valuenow", String(valor));
  playerVolume.setAttribute(
    "aria-valuetext",
    valor === 0 ? "Silenciado (0 por ciento)" : `${valor} por ciento`
  );

  btnPlayerMute.setAttribute("aria-pressed", String(valor === 0));
  btnPlayerMute.setAttribute(
    "aria-label",
    valor === 0 ? "Activar sonido" : "Silenciar audio"
  );

  if (valor === 0) {
    iconPlayerVolume.textContent = "🔇";
  } else if (valor < 50) {
    iconPlayerVolume.textContent = "🔉";
  } else {
    iconPlayerVolume.textContent = "🔊";
  }
}

function actualizarBotonPlayUI() {
  const media = obtenerElementoMultimediaActivo();
  const pausado = media ? media.paused : true;
  iconPlayerToggle.textContent = pausado ? "▶" : "❚❚";
  btnPlayerToggle.setAttribute(
    "aria-label",
    pausado
      ? `Reproducir ${peliculaReproduciendo ? peliculaReproduciendo.titulo : "obra"}`
      : `Pausar ${peliculaReproduciendo ? peliculaReproduciendo.titulo : "obra"}`
  );
  sincronizarTarjetasEnReproduccion();
}

function detenerTodoMultimedia() {
  try {
    audioEl.pause();
    audioEl.removeAttribute("src");
    audioEl.load();
  } catch (_) {}
  if (cinemaVideoEl) {
    try {
      cinemaVideoEl.pause();
      cinemaVideoEl.removeAttribute("src");
      cinemaVideoEl.load();
    } catch (_) {}
  }
}

function poblarFichaInferiorSala(pelicula) {
  if (!salaStreaming || !pelicula) return;
  if (cinemaInfoTitulo) cinemaInfoTitulo.textContent = pelicula.titulo;
  if (cinemaInfoGenero) cinemaInfoGenero.textContent = `Género: ${pelicula.genero}`;
  if (cinemaInfoDuracion) cinemaInfoDuracion.textContent = `⏱ Duración: ${pelicula.duracion}`;
  if (cinemaInfoTipo) {
    cinemaInfoTipo.textContent = pelicula.esVideo
      ? "🎬 Video Audiodescrito (.MP4)"
      : "🎧 Audio Audiodescrito (.MP3)";
  }
  if (cinemaFormatPill) {
    cinemaFormatPill.textContent = pelicula.esVideo
      ? "🎬 Reproduciendo Película en Video Audiodescrito"
      : "🎧 Reproduciendo Película en Audio Audiodescrito";
  }
  if (cinemaInfoSinopsis) cinemaInfoSinopsis.textContent = pelicula.sinopsis;
  if (cinemaInfoCreador) {
    if (
      pelicula.email_creador &&
      pelicula.email_creador.toLowerCase() !== SUPERADMIN_EMAIL.toLowerCase()
    ) {
      cinemaInfoCreador.textContent = `Aporte de Colaborador: ${pelicula.email_creador}`;
      cinemaInfoCreador.hidden = false;
    } else {
      cinemaInfoCreador.hidden = true;
    }
  }
}

function seleccionarYReproducirPelicula(pelicula) {
  if (!pelicula || !pelicula.media_url) {
    estadoCatalogo.textContent = `El archivo multimedia de "${
      pelicula ? pelicula.titulo : "esta obra"
    }" no está disponible.`;
    return;
  }

  // Si ya es la obra activa, alternar Play / Pausa y enfocar sala
  if (peliculaReproduciendo && peliculaReproduciendo.id === pelicula.id) {
    if (salaStreaming && salaStreaming.hidden) {
      salaStreaming.hidden = false;
      salaStreaming.scrollIntoView({ behavior: "smooth", block: "start" });
    }
    alternarPlayPausa();
    return;
  }

  detenerTodoMultimedia();
  peliculaReproduciendo = pelicula;

  // Mostrar Sala de Streaming principal + Ficha completa debajo + Barra inferior accesible
  poblarFichaInferiorSala(pelicula);
  if (salaStreaming) {
    salaStreaming.hidden = false;
  }

  const urlPortada = pelicula.portada_url || PLACEHOLDER_SVG;
  if (pelicula.esVideo && cinemaVideoEl) {
    if (cinemaAudioStage) cinemaAudioStage.hidden = true;
    cinemaVideoEl.hidden = false;
    cinemaVideoEl.poster = urlPortada;
    cinemaVideoEl.src = pelicula.media_url;
    cinemaVideoEl.volume = (parseInt(playerVolume.value, 10) || 100) / 100;
    cinemaVideoEl.muted = audioEl.muted;
    cinemaVideoEl.load();
  } else {
    if (cinemaVideoEl) cinemaVideoEl.hidden = true;
    if (cinemaAudioStage) {
      cinemaAudioStage.hidden = false;
      if (cinemaAudioPoster) {
        cinemaAudioPoster.src = urlPortada;
        cinemaAudioPoster.alt = `Portada de ${pelicula.titulo}`;
        cinemaAudioPoster.onerror = () => {
          cinemaAudioPoster.onerror = null;
          cinemaAudioPoster.src = PLACEHOLDER_SVG;
        };
      }
    }
    audioEl.src = pelicula.media_url;
    audioEl.load();
  }

  reproductorFijo.hidden = false;
  skipToPlayerLink.hidden = false;
  document.body.classList.add("has-active-player");

  playerCover.src = urlPortada;
  playerCover.alt = `Miniatura de ${pelicula.titulo}`;
  playerCover.onerror = () => {
    playerCover.onerror = null;
    playerCover.src = PLACEHOLDER_SVG;
  };

  playerTitle.textContent = pelicula.titulo;
  playerSubtitle.textContent = `${pelicula.esVideo ? "Video MP4" : "Audio MP3"} · ${pelicula.genero} · ${pelicula.duracion}`;

  playerCurrentTime.textContent = "00:00";
  playerDuration.textContent = "00:00";
  playerProgress.value = "0";
  playerProgress.style.setProperty("--progress", "0%");
  playerProgress.setAttribute("aria-valuenow", "0");

  if (salaStreaming) {
    salaStreaming.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  const activeMedia = obtenerElementoMultimediaActivo();
  activeMedia
    .play()
    .then(() => {
      actualizarBotonPlayUI();
      estadoCatalogo.textContent = `Reproduciendo ahora: ${pelicula.titulo} (${pelicula.genero}, ${pelicula.duracion}). Debajo del reproductor tienes toda la información y sinopsis accesible.`;
    })
    .catch((err) => {
      console.error("Error al iniciar reproducción:", err);
      actualizarBotonPlayUI();
      estadoCatalogo.textContent = `Obra cargada en la sala de reproducción: ${pelicula.titulo}. Pulsa Reproducir.`;
    });
}

function alternarPlayPausa() {
  if (!peliculaReproduciendo) return;
  const media = obtenerElementoMultimediaActivo();
  if (!media) return;
  if (media.paused) {
    media.play().catch((err) => console.error("Error al reproducir:", err));
  } else {
    media.pause();
  }
}

function saltarSegundos(delta) {
  const media = obtenerElementoMultimediaActivo();
  if (!peliculaReproduciendo || !media || !Number.isFinite(media.duration)) return;
  const nuevoTiempo = Math.max(
    0,
    Math.min(media.duration, media.currentTime + delta)
  );
  media.currentTime = nuevoTiempo;
}

btnPlayerToggle.addEventListener("click", alternarPlayPausa);
btnPlayerRew.addEventListener("click", () => saltarSegundos(-15));
btnPlayerFwd.addEventListener("click", () => saltarSegundos(15));

function vincularEventosMultimedia(el) {
  if (!el) return;

  el.addEventListener("play", () => {
    if (el === obtenerElementoMultimediaActivo()) actualizarBotonPlayUI();
  });
  el.addEventListener("pause", () => {
    if (el === obtenerElementoMultimediaActivo()) actualizarBotonPlayUI();
  });
  el.addEventListener("ended", () => {
    if (el === obtenerElementoMultimediaActivo()) actualizarBotonPlayUI();
  });

  el.addEventListener("loadedmetadata", () => {
    if (el !== obtenerElementoMultimediaActivo()) return;
    playerDuration.textContent = formatearSegundosReloj(el.duration);
    if (Number.isFinite(el.duration) && el.duration > 0 && peliculaReproduciendo) {
      const durRealHumana = formatearDuracionHumana(el.duration);
      if (durRealHumana) {
        peliculaReproduciendo.duracion = durRealHumana;
        if (cinemaInfoDuracion) {
          cinemaInfoDuracion.textContent = `⏱ Duración: ${durRealHumana}`;
        }
        playerSubtitle.textContent = `${peliculaReproduciendo.esVideo ? "Video MP4" : "Audio MP3"} · ${peliculaReproduciendo.genero} · ${durRealHumana}`;
        document
          .querySelectorAll(`[data-dur-badge-id="${peliculaReproduciendo.id}"]`)
          .forEach((b) => {
            b.innerHTML = `<span class="sr-only">Duración: </span>`;
            b.appendChild(
              document.createTextNode(
                `${peliculaReproduciendo.esVideo ? "🎬 " : "🎧 "}${durRealHumana}`
              )
            );
          });
      }
    }
  });

  el.addEventListener("timeupdate", () => {
    if (
      el !== obtenerElementoMultimediaActivo() ||
      buscandoConSlider ||
      !Number.isFinite(el.duration) ||
      el.duration <= 0
    ) {
      return;
    }
    const pct = Math.min(100, Math.max(0, (el.currentTime / el.duration) * 100));
    playerCurrentTime.textContent = formatearSegundosReloj(el.currentTime);
    playerDuration.textContent = formatearSegundosReloj(el.duration);
    playerProgress.value = pct.toFixed(1);
    playerProgress.style.setProperty("--progress", `${pct.toFixed(1)}%`);
    playerProgress.setAttribute("aria-valuenow", String(Math.round(pct)));
    playerProgress.setAttribute(
      "aria-valuetext",
      `${formatearSegundosLegible(el.currentTime)} de ${formatearSegundosLegible(el.duration)}`
    );
  });
}

vincularEventosMultimedia(audioEl);
vincularEventosMultimedia(cinemaVideoEl);

playerProgress.addEventListener("input", () => {
  buscandoConSlider = true;
  const media = obtenerElementoMultimediaActivo();
  const pct = parseFloat(playerProgress.value) || 0;
  playerProgress.style.setProperty("--progress", `${pct}%`);
  if (media && Number.isFinite(media.duration) && media.duration > 0) {
    const previewTime = (pct / 100) * media.duration;
    playerCurrentTime.textContent = formatearSegundosReloj(previewTime);
  }
});

playerProgress.addEventListener("change", () => {
  const media = obtenerElementoMultimediaActivo();
  const pct = parseFloat(playerProgress.value) || 0;
  if (media && Number.isFinite(media.duration) && media.duration > 0) {
    media.currentTime = (pct / 100) * media.duration;
  }
  buscandoConSlider = false;
});

// Control de volumen deslizable rojo sincronizado para Audio y Video
playerVolume.addEventListener("input", () => {
  const vol = parseInt(playerVolume.value, 10) || 0;
  audioEl.muted = vol === 0;
  audioEl.volume = vol / 100;
  if (cinemaVideoEl) {
    cinemaVideoEl.muted = vol === 0;
    cinemaVideoEl.volume = vol / 100;
  }
  if (vol > 0) {
    volumenPrevioMute = vol;
  }
  aplicarVolumenUI(vol, vol === 0);
});

btnPlayerMute.addEventListener("click", () => {
  const media = obtenerElementoMultimediaActivo();
  if (!media || media.muted || media.volume === 0) {
    const restaurar = volumenPrevioMute > 0 ? volumenPrevioMute : 100;
    audioEl.muted = false;
    audioEl.volume = restaurar / 100;
    if (cinemaVideoEl) {
      cinemaVideoEl.muted = false;
      cinemaVideoEl.volume = restaurar / 100;
    }
    aplicarVolumenUI(restaurar, false);
  } else {
    volumenPrevioMute = Math.round(media.volume * 100) || 100;
    audioEl.muted = true;
    if (cinemaVideoEl) cinemaVideoEl.muted = true;
    aplicarVolumenUI(0, true);
  }
});

function cerrarSalaYReproductor() {
  detenerTodoMultimedia();
  peliculaReproduciendo = null;
  if (salaStreaming) salaStreaming.hidden = true;
  reproductorFijo.hidden = true;
  skipToPlayerLink.hidden = true;
  document.body.classList.remove("has-active-player");
  sincronizarTarjetasEnReproduccion();
  estadoCatalogo.textContent = "Reproductor detenido y cerrado.";
}

btnPlayerClose.addEventListener("click", cerrarSalaYReproductor);
if (btnCerrarSala) {
  btnCerrarSala.addEventListener("click", cerrarSalaYReproductor);
}

// Atajos globales de teclado accesibles (Espacio: Play/Pausa, Flechas: -15s/+15s, Escape: cierra modales)
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape") {
    if (!authModal.hidden) {
      closeAuthModal();
      return;
    }
    if (!verifyModal.hidden) {
      closeVerifyModal();
      return;
    }
    if (!adminUploadModal.hidden) {
      cerrarModalAdmin();
      return;
    }
  }

  // No interceptar atajos multimedia si hay un modal abierto o si el usuario escribe en un campo
  if (!authModal.hidden || !verifyModal.hidden || !adminUploadModal.hidden) {
    return;
  }
  if (!peliculaReproduciendo || reproductorFijo.hidden) {
    return;
  }

  const activo = document.activeElement;
  const tag = activo ? activo.tagName.toLowerCase() : "";
  const esInputTexto =
    tag === "textarea" ||
    tag === "select" ||
    (tag === "input" && activo.type !== "range") ||
    (activo && activo.isContentEditable);

  if (esInputTexto) return;

  // Espacio para Play/Pausa (si el foco no está en un botón o enlace que ya usa Espacio nativamente)
  if (e.code === "Space" && tag !== "button" && tag !== "a") {
    e.preventDefault();
    alternarPlayPausa();
    return;
  }

  // Flechas Izquierda / Derecha para retroceder / adelantar 15 s (excepto cuando el foco está en el slider de volumen)
  if (activo !== playerVolume) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      saltarSegundos(-15);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      saltarSegundos(15);
    }
  }
});

// Inicializar volumen al 100%
aplicarVolumenUI(100, false);

/* ==========================================================================
   7. AUTENTICACIÓN FIREBASE IDÉNTICA A AUDESCAI.TECH + DETECCIÓN DE ADMIN
   ========================================================================== */

async function ensureUserDoc(user) {
  if (!user) return false;
  const esSuperAdminEmail =
    (user.email || "").toLowerCase().trim() === SUPERADMIN_EMAIL.toLowerCase();

  try {
    const userRef = doc(db, "usuarios", user.uid);
    const docSnap = await getDoc(userRef);

    if (!docSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email,
        displayName:
          user.displayName || (user.email ? user.email.split("@")[0] : "Usuario"),
        role: esSuperAdminEmail ? "admin" : "free",
        minutes_total: esSuperAdminEmail ? 999999 : 15.0,
        minutes_used: 0.0,
        tokens_total: esSuperAdminEmail ? 999999999 : 450000,
        tokens_used: 0,
        has_api_key: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      });
      return esSuperAdminEmail;
    }

    const data = docSnap.data() || {};
    return esSuperAdminEmail;
  } catch (e) {
    console.warn("Aviso al verificar perfil de usuario:", e);
    return esSuperAdminEmail;
  }
}

function openAuthModal() {
  ultimoFocoAntesModal = document.activeElement;
  authError.hidden = true;
  authError.textContent = "";
  authModal.hidden = false;
  setTimeout(() => authEmail.focus(), 30);
}

function closeAuthModal() {
  authModal.hidden = true;
  if (ultimoFocoAntesModal && typeof ultimoFocoAntesModal.focus === "function") {
    ultimoFocoAntesModal.focus();
  }
}

btnAuth.addEventListener("click", openAuthModal);
closeAuthBtn.addEventListener("click", closeAuthModal);
authModalBackdrop.addEventListener("click", closeAuthModal);

authToggleBtn.addEventListener("click", () => {
  isSignUp = !isSignUp;
  authError.hidden = true;
  if (isSignUp) {
    authTitle.textContent = "Registrarse";
    authSubmitBtn.textContent = "Crear Cuenta";
    authToggleBtn.textContent = "¿Ya tienes cuenta? Inicia sesión aquí";
  } else {
    authTitle.textContent = "Iniciar Sesión";
    authSubmitBtn.textContent = "Ingresar";
    authToggleBtn.textContent = "¿No tienes cuenta? Regístrate aquí";
  }
});

// Verificación de correo (idéntica a audescai.tech)
function openVerifyModal(email) {
  verifyUserEmail.textContent =
    email || (auth.currentUser ? auth.currentUser.email : "");
  verifyModalMsg.hidden = true;
  verifyModalMsg.textContent = "";
  verifyModal.hidden = false;
  checkVerifiedBtn.focus();
}

function closeVerifyModal() {
  verifyModal.hidden = true;
}

verifyModalBackdrop.addEventListener("click", closeVerifyModal);

function startResendCooldown(seconds = 60) {
  if (resendCooldownTimer) clearInterval(resendCooldownTimer);
  cooldownSeconds = seconds;
  resendVerifyBtn.disabled = true;
  resendBtnText.textContent = `Reenviar en ${cooldownSeconds}s`;

  resendCooldownTimer = setInterval(() => {
    cooldownSeconds -= 1;
    if (cooldownSeconds <= 0) {
      clearInterval(resendCooldownTimer);
      resendCooldownTimer = null;
      resendVerifyBtn.disabled = false;
      resendBtnText.textContent = "Reenviar correo de verificación";
    } else {
      resendBtnText.textContent = `Reenviar en ${cooldownSeconds}s`;
    }
  }, 1000);
}

checkVerifiedBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user) {
    closeVerifyModal();
    openAuthModal();
    return;
  }
  try {
    await user.reload();
    const isSuper =
      (user.email || "").toLowerCase().trim() === SUPERADMIN_EMAIL;
    if (user.emailVerified || isSuper) {
      verifyModalMsg.textContent = "¡Cuenta verificada exitosamente!";
      verifyModalMsg.hidden = false;
      setTimeout(() => closeVerifyModal(), 700);
    } else {
      verifyModalMsg.textContent =
        "Tu correo aún no figura como verificado. Revisa tu bandeja de entrada o Spam.";
      verifyModalMsg.hidden = false;
    }
  } catch (err) {
    console.error("Error verificando correo:", err);
  }
});

resendVerifyBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  if (!user || cooldownSeconds > 0) return;
  try {
    await sendEmailVerification(user);
    verifyModalMsg.textContent = "Nuevo correo de verificación enviado.";
    verifyModalMsg.hidden = false;
    startResendCooldown(60);
  } catch (_) {
    verifyModalMsg.textContent =
      "Por seguridad espera unos instantes antes de volver a solicitar un envío.";
    verifyModalMsg.hidden = false;
  }
});

closeVerifyModalBtn.addEventListener("click", async () => {
  await signOut(auth);
  closeVerifyModal();
  openAuthModal();
});

function traducirErrorAuth(err) {
  const code = err && err.code ? err.code : "";
  switch (code) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos.";
    case "auth/email-already-in-use":
      return "Este correo electrónico ya está registrado. Inicia sesión.";
    case "auth/weak-password":
      return "La contraseña debe tener al menos 6 caracteres.";
    case "auth/invalid-email":
      return "El formato del correo electrónico no es válido.";
    case "auth/popup-closed-by-user":
      return "Se cerró la ventana de Google antes de completar el acceso.";
    default:
      return (err && err.message) || "No fue posible autenticar tu cuenta.";
  }
}

authForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  authError.hidden = true;
  const email = authEmail.value.trim();
  const password = authPassword.value;

  if (!email || !password) {
    authError.textContent = "Introduce tu correo electrónico y contraseña.";
    authError.hidden = false;
    return;
  }

  authSubmitBtn.disabled = true;

  try {
    if (isSignUp) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (cred && cred.user) {
        await ensureUserDoc(cred.user);
        await sendEmailVerification(cred.user);
      }
      closeAuthModal();
      openVerifyModal(email);
      startResendCooldown(60);
      return;
    }

    const cred = await signInWithEmailAndPassword(auth, email, password);
    if (cred && cred.user) {
      await ensureUserDoc(cred.user);
      await cred.user.reload();
      const isSuper =
        (cred.user.email || "").toLowerCase().trim() === SUPERADMIN_EMAIL;
      if (!cred.user.emailVerified && !isSuper) {
        closeAuthModal();
        openVerifyModal(cred.user.email);
        return;
      }
    }
    closeAuthModal();
  } catch (err) {
    authError.textContent = traducirErrorAuth(err);
    authError.hidden = false;
  } finally {
    authSubmitBtn.disabled = false;
  }
});

googleAuthBtn.addEventListener("click", async () => {
  authError.hidden = true;
  googleAuthBtn.disabled = true;
  try {
    const provider = new GoogleAuthProvider();
    const cred = await signInWithPopup(auth, provider);
    if (cred && cred.user) {
      await ensureUserDoc(cred.user);
    }
    closeAuthModal();
  } catch (err) {
    authError.textContent = traducirErrorAuth(err);
    authError.hidden = false;
  } finally {
    googleAuthBtn.disabled = false;
  }
});

btnLogout.addEventListener("click", async () => {
  await signOut(auth);
});

onAuthStateChanged(auth, async (user) => {
  if (user) {
    const esAdmin = await ensureUserDoc(user);
    esAdminActual = esAdmin;

    btnAuth.hidden = true;
    userSessionChip.hidden = false;
    userEmailLabel.textContent = user.displayName || user.email || "Usuario";
    userBadgeRole.hidden = !esAdmin;
    btnAbrirSubida.hidden = !esAdmin;
    btnHeroEdit.hidden = !esAdmin || !peliculaDestacada;

    renderizarVista();
  } else {
    esAdminActual = false;
    btnAuth.hidden = false;
    userSessionChip.hidden = true;
    userBadgeRole.hidden = true;
    btnAbrirSubida.hidden = true;
    btnHeroEdit.hidden = true;

    renderizarVista();
  }
});

/* ==========================================================================
   8. PANEL DE SUPERADMINISTRADOR: SUBIDA DIRECTA AL VPS (/app/catalogo)
   ========================================================================== */

let duracionDetectadaSegAdmin = 0;

function abrirModalAdmin(peliculaEditar = null) {
  if (!esAdminActual) return;
  ultimoFocoAntesModal = document.activeElement;
  adminFormFeedback.hidden = true;
  uploadProgressWrap.hidden = true;
  adminMovieForm.reset();
  duracionDetectadaSegAdmin = 0;

  if (peliculaEditar) {
    adminModalTitle.textContent = "Editar película del catálogo";
    submitAdminMovieBtn.textContent = "Publicar en CineParaCiegos.com";
    inputDocId.value = peliculaEditar.id;
    inputTitulo.value = peliculaEditar.titulo;
    inputGenero.value = peliculaEditar.genero;
    inputDuracion.value = peliculaEditar.duracion || "";
    duracionDetectadaSegAdmin = Number(peliculaEditar.duracion_segundos || 0);
    inputSinopsis.value = peliculaEditar.sinopsis;
    inputPortadaUrl.value = peliculaEditar.portada_url;
    inputAudioUrl.value = peliculaEditar.media_url || peliculaEditar.audio_url || peliculaEditar.video_url || "";
    inputPublicada.checked = true;
    if (adminDetectedDurationPill) {
      adminDetectedDurationPill.textContent = peliculaEditar.duracion
        ? `Duración: ${peliculaEditar.duracion}`
        : "Autodetección de duración · VPS /app/catalogo";
    }
  } else {
    adminModalTitle.textContent = "Subir película al catálogo";
    submitAdminMovieBtn.textContent = "Publicar en CineParaCiegos.com";
    inputDocId.value = "";
    inputDuracion.value = "";
    inputPublicada.checked = true;
    if (adminDetectedDurationPill) {
      adminDetectedDurationPill.textContent = "Autodetección de duración · VPS /app/catalogo";
    }
  }

  adminUploadModal.hidden = false;
  setTimeout(() => inputTitulo.focus(), 30);
}

function cerrarModalAdmin() {
  adminUploadModal.hidden = true;
  if (ultimoFocoAntesModal && typeof ultimoFocoAntesModal.focus === "function") {
    ultimoFocoAntesModal.focus();
  }
}

btnAbrirSubida.addEventListener("click", () => abrirModalAdmin(null));
btnVacioSubir.addEventListener("click", () => abrirModalAdmin(null));
closeAdminModalBtn.addEventListener("click", cerrarModalAdmin);
cancelAdminModalBtn.addEventListener("click", cerrarModalAdmin);
adminModalBackdrop.addEventListener("click", cerrarModalAdmin);

// Autodetección precisa de duración al seleccionar un archivo .MP3, .WAV o .MP4 local
inputAudioFile.addEventListener("change", () => {
  const archivo = inputAudioFile.files && inputAudioFile.files[0];
  if (!archivo) return;

  const esVid = archivo.name.toLowerCase().endsWith(".mp4");
  const tempUrl = URL.createObjectURL(archivo);
  const probeEl = document.createElement(esVid ? "video" : "audio");
  probeEl.preload = "metadata";
  probeEl.src = tempUrl;
  probeEl.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(probeEl.duration) && probeEl.duration > 0) {
      duracionDetectadaSegAdmin = Math.round(probeEl.duration * 100) / 100;
      const durTexto = formatearDuracionHumana(probeEl.duration);
      if (durTexto) {
        inputDuracion.value = durTexto;
        if (adminDetectedDurationPill) {
          adminDetectedDurationPill.textContent = `Duración detectada: ${durTexto}`;
        }
      }
    }
    URL.revokeObjectURL(tempUrl);
  });
  probeEl.addEventListener("error", () => {
    URL.revokeObjectURL(tempUrl);
  });
});

// Autodetección de duración cuando el Admin pega una URL directa .MP3 / .WAV / .MP4
inputAudioUrl.addEventListener("change", () => {
  const urlVal = inputAudioUrl.value.trim();
  if (!urlVal || (inputAudioFile.files && inputAudioFile.files.length > 0)) return;
  const esVid = urlVal.split("?")[0].toLowerCase().endsWith(".mp4");
  const probeEl = document.createElement(esVid ? "video" : "audio");
  probeEl.preload = "metadata";
  probeEl.src = urlVal;
  probeEl.addEventListener("loadedmetadata", () => {
    if (Number.isFinite(probeEl.duration) && probeEl.duration > 0) {
      duracionDetectadaSegAdmin = Math.round(probeEl.duration * 100) / 100;
      const durTexto = formatearDuracionHumana(probeEl.duration);
      if (durTexto) {
        inputDuracion.value = durTexto;
        if (adminDetectedDurationPill) {
          adminDetectedDurationPill.textContent = `Duración detectada: ${durTexto}`;
        }
      }
    }
  });
});

// Subida por fragmentos (8 MB) directo a /app/catalogo en el VPS (CERO Firebase Storage)
async function subirArchivoAlCatalogoVPS(archivo, kind, uploadId, idToken, onProgreso) {
  const CHUNK_SIZE = 8 * 1024 * 1024;
  const totalChunks = Math.max(1, Math.ceil(archivo.size / CHUNK_SIZE));
  let respuestaFinal = null;

  for (let idx = 0; idx < totalChunks; idx += 1) {
    const inicio = idx * CHUNK_SIZE;
    const fin = Math.min(archivo.size, inicio + CHUNK_SIZE);
    const fragmento = archivo.slice(inicio, fin);

    respuestaFinal = await new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open("POST", `${VPS_API_BASE}/api/admin/catalogo/upload-directo-chunk`, true);
      xhr.setRequestHeader("Authorization", `Bearer ${idToken}`);

      xhr.upload.onprogress = (ev) => {
        if (ev.lengthComputable && typeof onProgreso === "function") {
          const globalBytes = inicio + ev.loaded;
          onProgreso((globalBytes / Math.max(1, archivo.size)) * 100);
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            resolve(JSON.parse(xhr.responseText));
          } catch (_) {
            reject(new Error("Respuesta inválida del servidor VPS."));
          }
        } else {
          try {
            const errJson = JSON.parse(xhr.responseText);
            reject(new Error(errJson.message || `Error del servidor (${xhr.status})`));
          } catch (_) {
            reject(new Error(`Fallo al subir fragmento (${xhr.status})`));
          }
        }
      };

      xhr.onerror = () => reject(new Error("Error de red conectando con api.audescai.tech."));

      const fd = new FormData();
      fd.append("file", fragmento, archivo.name);
      fd.append("upload_id", uploadId);
      fd.append("chunk_index", String(idx));
      fd.append("total_chunks", String(totalChunks));
      fd.append("filename", archivo.name);
      fd.append("kind", kind);
      xhr.send(fd);
    });
  }

  return respuestaFinal;
}

adminMovieForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!esAdminActual || !auth.currentUser) return;

  adminFormFeedback.hidden = true;
  const docId = inputDocId.value.trim();
  const titulo = inputTitulo.value.trim();
  const genero = inputGenero.value.trim();
  let duracion = inputDuracion.value.trim();
  const sinopsis = inputSinopsis.value.trim();

  const archivoPortada = inputPortadaFile.files && inputPortadaFile.files[0];
  const archivoMedia = inputAudioFile.files && inputAudioFile.files[0];
  let portada_url = inputPortadaUrl.value.trim();
  let media_url_raw = inputAudioUrl.value.trim();

  if (!titulo || !genero || !sinopsis) {
    adminFormFeedback.textContent =
      "Completa todos los campos obligatorios: Título de la obra, Género y Sinopsis accesible.";
    adminFormFeedback.hidden = false;
    return;
  }

  const esArchivoMp4 = archivoMedia && archivoMedia.name.toLowerCase().endsWith(".mp4");
  if (!archivoPortada && !portada_url && !esArchivoMp4) {
    adminFormFeedback.textContent =
      "Selecciona una imagen de portada (JPG/PNG/WebP) o pega una URL directa de portada WebP.";
    adminFormFeedback.hidden = false;
    return;
  }

  if (!archivoMedia && !media_url_raw) {
    adminFormFeedback.textContent =
      "Selecciona el archivo audiodescrito (.MP3, .WAV o .MP4) o pega su URL directa.";
    adminFormFeedback.hidden = false;
    return;
  }

  submitAdminMovieBtn.disabled = true;
  const slugLimpio =
    normalizarBusqueda(titulo).replace(/[^a-z0-9]+/g, "_").slice(0, 36) ||
    "pelicula";
  const uploadBaseId = docId
    ? docId.replace(/[^a-zA-Z0-9_-]/g, "")
    : `cpc_${Date.now()}_${slugLimpio}`;

  let audio_url = "";
  let video_url = "";
  let tipo_medio = "audio";
  let duracion_segundos = duracionDetectadaSegAdmin || 0;

  try {
    const idToken = await auth.currentUser.getIdToken(true);

    if (archivoPortada) {
      uploadProgressWrap.hidden = false;
      uploadStatusText.textContent = "Convirtiendo y guardando portada WebP en /app/catalogo...";
      uploadPercentText.textContent = "0%";
      uploadFillBar.style.width = "0%";

      const covRes = await subirArchivoAlCatalogoVPS(
        archivoPortada,
        "portada",
        uploadBaseId,
        idToken,
        (pct) => {
          const r = Math.round(pct);
          uploadPercentText.textContent = `${r}%`;
          uploadFillBar.style.width = `${r}%`;
        }
      );
      if (covRes && covRes.portada_url) {
        portada_url = covRes.portada_url;
      }
    }

    if (archivoMedia) {
      uploadProgressWrap.hidden = false;
      uploadStatusText.textContent = esArchivoMp4
        ? "Subiendo y optimizando película .MP4 en /app/catalogo del VPS..."
        : "Subiendo y procesando audio audiodescrito en /app/catalogo del VPS...";
      uploadPercentText.textContent = "0%";
      uploadFillBar.style.width = "0%";

      const medRes = await subirArchivoAlCatalogoVPS(
        archivoMedia,
        "media",
        uploadBaseId,
        idToken,
        (pct) => {
          const r = Math.round(pct);
          uploadPercentText.textContent = `${r}%`;
          uploadFillBar.style.width = `${r}%`;
        }
      );

      if (medRes) {
        tipo_medio = medRes.tipo_medio || (esArchivoMp4 ? "video" : "audio");
        audio_url = medRes.audio_url || "";
        video_url = medRes.video_url || "";
        if (!portada_url && medRes.auto_cover_url) {
          portada_url = medRes.auto_cover_url;
        }
        if (medRes.duracion_segundos > 0) {
          duracion_segundos = medRes.duracion_segundos;
        }
        if (medRes.duracion) {
          duracion = medRes.duracion;
        }
      }
    } else if (media_url_raw) {
      const esUrlMp4 = media_url_raw.split("?")[0].toLowerCase().endsWith(".mp4");
      const peliExistente = docId
        ? peliculasPublicadas.find((x) => x.id === docId)
        : null;
      if (esUrlMp4) {
        tipo_medio = "video";
        video_url = media_url_raw;
        audio_url = (peliExistente && peliExistente.audio_url) || "";
      } else {
        tipo_medio = "audio";
        audio_url = media_url_raw;
        video_url = "";
      }
    }

    if (!duracion && duracion_segundos > 0) {
      duracion = formatearDuracionHumana(duracion_segundos);
    }

    uploadProgressWrap.hidden = false;
    uploadStatusText.textContent = "Publicando ficha en CineParaCiegos.com...";
    uploadPercentText.textContent = "100%";
    uploadFillBar.style.width = "100%";

    const targetDocId = docId || uploadBaseId;
    const payload = {
      proyecto_id: targetDocId,
      titulo,
      sinopsis,
      genero,
      duracion: duracion || "Duración automática",
      duracion_segundos,
      tipo_medio,
      audio_url,
      video_url,
      portada_url,
      publicada: true,
      estado: "publicada",
      email_creador: auth.currentUser.email || SUPERADMIN_EMAIL,
      uid_creador: auth.currentUser.uid,
      updatedAt: serverTimestamp()
    };

    if (!docId) {
      payload.fecha_publicacion = serverTimestamp();
    }

    await setDoc(doc(db, "catalogo_peliculas", targetDocId), payload, { merge: true });

    cerrarModalAdmin();
    await cargarCatalogo();
    estadoCatalogo.textContent = docId
      ? `Película "${titulo}" actualizada correctamente en CineParaCiegos.com.`
      : `Película "${titulo}" publicada en CineParaCiegos.com.`;
  } catch (err) {
    console.error("Error guardando película en /app/catalogo:", err);
    adminFormFeedback.textContent =
      (err && err.message) || "Ocurrió un error al subir la película al VPS.";
    adminFormFeedback.hidden = false;
  } finally {
    submitAdminMovieBtn.disabled = false;
  }
});

async function confirmarEliminarPelicula(pelicula) {
  if (!esAdminActual || !pelicula || !auth.currentUser) return;
  const tieneProyectoColaborador =
    pelicula.uid_creador &&
    pelicula.email_creador &&
    pelicula.email_creador.toLowerCase() !== SUPERADMIN_EMAIL.toLowerCase();

  const mensajeConfirm = tieneProyectoColaborador
    ? `¿Quitar "${pelicula.titulo}" del catálogo público de CineParaCiegos.com? (Se retirará del portal público pero conservarás el proyecto del colaborador en tu panel Admin).`
    : `¿Eliminar "${pelicula.titulo}" del catálogo público de CineParaCiegos.com y borrar sus archivos de /app/catalogo?`;

  if (!window.confirm(mensajeConfirm)) return;

  try {
    const idToken = await auth.currentUser.getIdToken(true);
    const res = await fetch(
      `${VPS_API_BASE}/api/admin/catalogo/${encodeURIComponent(pelicula.id)}/quitar`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${idToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          eliminar_definitivo: !tieneProyectoColaborador
        })
      }
    );

    if (!res.ok) {
      // Respaldo directo en Firestore si fuese un documento antiguo con ID libre
      if (tieneProyectoColaborador) {
        await updateDoc(doc(db, "catalogo_peliculas", pelicula.id), {
          publicada: false,
          estado: "retirada",
          updatedAt: serverTimestamp()
        });
      } else {
        await deleteDoc(doc(db, "catalogo_peliculas", pelicula.id));
      }
    }

    if (peliculaReproduciendo && peliculaReproduciendo.id === pelicula.id) {
      cerrarSalaYReproductor();
    }
    await cargarCatalogo();
    estadoCatalogo.textContent = `Película "${pelicula.titulo}" retirada del catálogo.`;
  } catch (err) {
    console.error("Error quitando película:", err);
    window.alert("No se pudo retirar la película: " + (err.message || err));
  }
}

/* ==========================================================================
   9. ARRANQUE INICIAL
   ========================================================================== */

cargarCatalogo();
