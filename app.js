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
import {
  getStorage,
  ref as storageRef,
  uploadBytesResumable,
  getDownloadURL
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js";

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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);
const auth = getAuth(app);
const storage = getStorage(app);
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
  const totalMin = Math.max(1, Math.round(segundos / 60));
  const h = Math.floor(totalMin / 60);
  const m = totalMin % 60;
  if (h > 0) {
    return m > 0 ? `${h} h ${m} min` : `${h} h`;
  }
  return `${totalMin} min`;
}

function formatearDuracionCampo(valor) {
  if (valor === undefined || valor === null || valor === "") {
    return "Audio AD";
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
  const duracion = formatearDuracionCampo(d.duracion);
  const portada_url = String(
    d.portada_url || d.portada_webp || d.portada || ""
  ).trim();
  const audio_url = String(
    d.audio_url || d.audio_mp3 || d.mp3_url || ""
  ).trim();
  const fechaMillis = obtenerMillisFecha(
    d.fecha_publicacion || d.createdAt || d.updatedAt
  );

  return {
    id: docSnap.id,
    titulo,
    sinopsis,
    genero,
    duracion,
    portada_url,
    audio_url,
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

  btnHeroPlay.setAttribute(
    "aria-label",
    `Escuchar ahora ${pelicula.titulo}, género ${pelicula.genero}, duración ${pelicula.duracion}`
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
  badgeDuracion.innerHTML = `<span class="sr-only">Duración: </span>`;
  badgeDuracion.appendChild(document.createTextNode(pelicula.duracion));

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
  const enPausa = audioEl.paused;
  btnPlay.textContent =
    estaSonando && !enPausa ? "❚❚ Pausar" : "▶ Escuchar";
  btnPlay.setAttribute(
    "aria-label",
    `${estaSonando && !enPausa ? "Pausar" : "Escuchar"} ${pelicula.titulo} (${pelicula.genero}, ${pelicula.duracion})`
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
  const tarjetas = contenedorFilas.querySelectorAll(".movie-card");
  tarjetas.forEach((card) => {
    const id = card.dataset.movieId;
    const activa = peliculaReproduciendo && peliculaReproduciendo.id === id;
    card.classList.toggle("is-playing", Boolean(activa));

    const btn = card.querySelector(".btn-card-play");
    const peli = peliculasPublicadas.find((p) => p.id === id);
    if (btn && peli) {
      const reproduciendoAhora = activa && !audioEl.paused;
      btn.textContent = reproduciendoAhora ? "❚❚ Pausar" : "▶ Escuchar";
      btn.setAttribute(
        "aria-label",
        `${reproduciendoAhora ? "Pausar" : "Escuchar"} ${peli.titulo} (${peli.genero}, ${peli.duracion})`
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
   6. REPRODUCTOR DE AUDIO FIJO INFERIOR ESTILO PLYR / PELISMASTER
   ========================================================================== */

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
  const pausado = audioEl.paused;
  iconPlayerToggle.textContent = pausado ? "▶" : "❚❚";
  btnPlayerToggle.setAttribute(
    "aria-label",
    pausado
      ? `Reproducir ${peliculaReproduciendo ? peliculaReproduciendo.titulo : "audio"}`
      : `Pausar ${peliculaReproduciendo ? peliculaReproduciendo.titulo : "audio"}`
  );
  sincronizarTarjetasEnReproduccion();
}

function seleccionarYReproducirPelicula(pelicula) {
  if (!pelicula || !pelicula.audio_url) {
    estadoCatalogo.textContent = `El archivo de audio MP3 de "${
      pelicula ? pelicula.titulo : "esta obra"
    }" no está disponible.`;
    return;
  }

  // Si ya es la película activa, alternar Play / Pausa
  if (peliculaReproduciendo && peliculaReproduciendo.id === pelicula.id) {
    alternarPlayPausa();
    return;
  }

  peliculaReproduciendo = pelicula;
  reproductorFijo.hidden = false;
  skipToPlayerLink.hidden = false;
  document.body.classList.add("has-active-player");

  playerCover.src = pelicula.portada_url || PLACEHOLDER_SVG;
  playerCover.alt = `Miniatura de ${pelicula.titulo}`;
  playerCover.onerror = () => {
    playerCover.onerror = null;
    playerCover.src = PLACEHOLDER_SVG;
  };

  playerTitle.textContent = pelicula.titulo;
  playerSubtitle.textContent = `${pelicula.genero} · ${pelicula.duracion}`;

  playerCurrentTime.textContent = "00:00";
  playerDuration.textContent = "00:00";
  playerProgress.value = "0";
  playerProgress.style.setProperty("--progress", "0%");
  playerProgress.setAttribute("aria-valuenow", "0");

  audioEl.src = pelicula.audio_url;
  audioEl.load();
  audioEl
    .play()
    .then(() => {
      actualizarBotonPlayUI();
      estadoCatalogo.textContent = `Reproduciendo ahora: ${pelicula.titulo}. Usa la barra espaciadora para pausar o las flechas para retroceder y adelantar 15 segundos.`;
    })
    .catch((err) => {
      console.error("Error al iniciar reproducción MP3:", err);
      actualizarBotonPlayUI();
      estadoCatalogo.textContent = `Película cargada en el reproductor inferior: ${pelicula.titulo}. Pulsa Reproducir para escuchar.`;
    });
}

function alternarPlayPausa() {
  if (!peliculaReproduciendo) return;
  if (audioEl.paused) {
    audioEl.play().catch((err) => console.error("Error al reproducir:", err));
  } else {
    audioEl.pause();
  }
}

function saltarSegundos(delta) {
  if (!peliculaReproduciendo || !Number.isFinite(audioEl.duration)) return;
  const nuevoTiempo = Math.max(
    0,
    Math.min(audioEl.duration, audioEl.currentTime + delta)
  );
  audioEl.currentTime = nuevoTiempo;
}

btnPlayerToggle.addEventListener("click", alternarPlayPausa);
btnPlayerRew.addEventListener("click", () => saltarSegundos(-15));
btnPlayerFwd.addEventListener("click", () => saltarSegundos(15));

audioEl.addEventListener("play", actualizarBotonPlayUI);
audioEl.addEventListener("pause", actualizarBotonPlayUI);
audioEl.addEventListener("ended", actualizarBotonPlayUI);

audioEl.addEventListener("loadedmetadata", () => {
  playerDuration.textContent = formatearSegundosReloj(audioEl.duration);
});

audioEl.addEventListener("timeupdate", () => {
  if (buscandoConSlider || !Number.isFinite(audioEl.duration) || audioEl.duration <= 0) {
    return;
  }
  const pct = Math.min(100, Math.max(0, (audioEl.currentTime / audioEl.duration) * 100));
  playerCurrentTime.textContent = formatearSegundosReloj(audioEl.currentTime);
  playerDuration.textContent = formatearSegundosReloj(audioEl.duration);
  playerProgress.value = pct.toFixed(1);
  playerProgress.style.setProperty("--progress", `${pct.toFixed(1)}%`);
  playerProgress.setAttribute("aria-valuenow", String(Math.round(pct)));
  playerProgress.setAttribute(
    "aria-valuetext",
    `${formatearSegundosLegible(audioEl.currentTime)} de ${formatearSegundosLegible(audioEl.duration)}`
  );
});

playerProgress.addEventListener("input", () => {
  buscandoConSlider = true;
  const pct = parseFloat(playerProgress.value) || 0;
  playerProgress.style.setProperty("--progress", `${pct}%`);
  if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
    const previewTime = (pct / 100) * audioEl.duration;
    playerCurrentTime.textContent = formatearSegundosReloj(previewTime);
  }
});

playerProgress.addEventListener("change", () => {
  const pct = parseFloat(playerProgress.value) || 0;
  if (Number.isFinite(audioEl.duration) && audioEl.duration > 0) {
    audioEl.currentTime = (pct / 100) * audioEl.duration;
  }
  buscandoConSlider = false;
});

// Control de volumen deslizable rojo con --value dinámico
playerVolume.addEventListener("input", () => {
  const vol = parseInt(playerVolume.value, 10) || 0;
  audioEl.muted = vol === 0;
  audioEl.volume = vol / 100;
  if (vol > 0) {
    volumenPrevioMute = vol;
  }
  aplicarVolumenUI(vol, vol === 0);
});

btnPlayerMute.addEventListener("click", () => {
  if (audioEl.muted || audioEl.volume === 0) {
    const restaurar = volumenPrevioMute > 0 ? volumenPrevioMute : 100;
    audioEl.muted = false;
    audioEl.volume = restaurar / 100;
    aplicarVolumenUI(restaurar, false);
  } else {
    volumenPrevioMute = Math.round(audioEl.volume * 100) || 100;
    audioEl.muted = true;
    aplicarVolumenUI(0, true);
  }
});

btnPlayerClose.addEventListener("click", () => {
  audioEl.pause();
  audioEl.removeAttribute("src");
  audioEl.load();
  peliculaReproduciendo = null;
  reproductorFijo.hidden = true;
  skipToPlayerLink.hidden = true;
  document.body.classList.remove("has-active-player");
  sincronizarTarjetasEnReproduccion();
  estadoCatalogo.textContent = "Reproductor detenido y cerrado.";
});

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
    return esSuperAdminEmail || data.role === "admin";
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
   8. PANEL DE ADMINISTRADOR: SUBIR / EDITAR / ELIMINAR PELÍCULAS
   ========================================================================== */

function abrirModalAdmin(peliculaEditar = null) {
  if (!esAdminActual) return;
  ultimoFocoAntesModal = document.activeElement;
  adminFormFeedback.hidden = true;
  uploadProgressWrap.hidden = true;
  adminMovieForm.reset();

  if (peliculaEditar) {
    adminModalTitle.textContent = "Editar película publicada";
    submitAdminMovieBtn.textContent = "Guardar cambios";
    inputDocId.value = peliculaEditar.id;
    inputTitulo.value = peliculaEditar.titulo;
    inputGenero.value = peliculaEditar.genero;
    inputDuracion.value = peliculaEditar.duracion;
    inputSinopsis.value = peliculaEditar.sinopsis;
    inputPortadaUrl.value = peliculaEditar.portada_url;
    inputAudioUrl.value = peliculaEditar.audio_url;
    inputPublicada.checked = true;
  } else {
    adminModalTitle.textContent = "Subir película al catálogo";
    submitAdminMovieBtn.textContent = "Publicar en CineParaCiegos";
    inputDocId.value = "";
    inputPublicada.checked = true;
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

// Autodetección de duración al seleccionar un archivo MP3 local
inputAudioFile.addEventListener("change", () => {
  const archivo = inputAudioFile.files && inputAudioFile.files[0];
  if (!archivo) return;

  const tempUrl = URL.createObjectURL(archivo);
  const tempAudio = new Audio();
  tempAudio.preload = "metadata";
  tempAudio.src = tempUrl;
  tempAudio.addEventListener("loadedmetadata", () => {
    const durTexto = formatearDuracionHumana(tempAudio.duration);
    if (durTexto && !inputDuracion.value.trim()) {
      inputDuracion.value = durTexto;
    }
    URL.revokeObjectURL(tempUrl);
  });
  tempAudio.addEventListener("error", () => {
    URL.revokeObjectURL(tempUrl);
  });
});

// Conversión automática de cualquier portada (JPG/PNG) a WebP ligero en el navegador
function convertirImagenAWebP(file) {
  return new Promise((resolve, reject) => {
    if (file.type === "image/webp") {
      resolve(file);
      return;
    }
    const img = new Image();
    const objUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objUrl);
      const maxWidth = 1280;
      const escala = img.width > maxWidth ? maxWidth / img.width : 1;
      const canvas = document.createElement("canvas");
      canvas.width = Math.round(img.width * escala);
      canvas.height = Math.round(img.height * escala);
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      canvas.toBlob(
        (blob) => {
          if (!blob) {
            reject(new Error("No se pudo convertir la portada a WebP."));
            return;
          }
          const nombreBase = file.name.replace(/\.[^.]+$/, "");
          resolve(
            new File([blob], `${nombreBase}.webp`, { type: "image/webp" })
          );
        },
        "image/webp",
        0.86
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objUrl);
      reject(new Error("El archivo de imagen seleccionado no es válido."));
    };
    img.src = objUrl;
  });
}

function subirArchivoStorage(rutaDestino, archivo, metadata, onProgreso) {
  return new Promise((resolve, reject) => {
    const refDestino = storageRef(storage, rutaDestino);
    const tarea = uploadBytesResumable(refDestino, archivo, metadata);

    tarea.on(
      "state_changed",
      (snap) => {
        if (snap.totalBytes > 0 && typeof onProgreso === "function") {
          onProgreso((snap.bytesTransferred / snap.totalBytes) * 100);
        }
      },
      (err) => reject(err),
      async () => {
        const downloadUrl = await getDownloadURL(tarea.snapshot.ref);
        resolve(downloadUrl);
      }
    );
  });
}

adminMovieForm.addEventListener("submit", async (e) => {
  e.preventDefault();
  if (!esAdminActual) return;

  adminFormFeedback.hidden = true;
  const docId = inputDocId.value.trim();
  const titulo = inputTitulo.value.trim();
  const genero = inputGenero.value.trim();
  const duracion = inputDuracion.value.trim();
  const sinopsis = inputSinopsis.value.trim();
  const publicada = inputPublicada.checked;

  const archivoPortada = inputPortadaFile.files && inputPortadaFile.files[0];
  const archivoAudio = inputAudioFile.files && inputAudioFile.files[0];
  let portada_url = inputPortadaUrl.value.trim();
  let audio_url = inputAudioUrl.value.trim();

  if (!titulo || !genero || !duracion || !sinopsis) {
    adminFormFeedback.textContent =
      "Completa todos los campos obligatorios: título, género, duración y sinopsis.";
    adminFormFeedback.hidden = false;
    return;
  }

  if (!archivoPortada && !portada_url) {
    adminFormFeedback.textContent =
      "Selecciona una imagen de portada o pega una URL directa (.webp).";
    adminFormFeedback.hidden = false;
    return;
  }

  if (!archivoAudio && !audio_url) {
    adminFormFeedback.textContent =
      "Selecciona el archivo de audio MP3 o pega su URL de api.audescai.tech.";
    adminFormFeedback.hidden = false;
    return;
  }

  submitAdminMovieBtn.disabled = true;
  const slugLimpio =
    normalizarBusqueda(titulo).replace(/[^a-z0-9]+/g, "-").slice(0, 48) ||
    "pelicula";
  const selloTiempo = Date.now();

  try {
    if (archivoPortada) {
      uploadProgressWrap.hidden = false;
      uploadStatusText.textContent = "Optimizando y subiendo portada WebP...";
      uploadPercentText.textContent = "0%";
      uploadFillBar.style.width = "0%";

      const webpFile = await convertirImagenAWebP(archivoPortada);
      portada_url = await subirArchivoStorage(
        `catalogo_peliculas/portadas/${selloTiempo}_${slugLimpio}.webp`,
        webpFile,
        { contentType: "image/webp" },
        (pct) => {
          const r = Math.round(pct);
          uploadPercentText.textContent = `${r}%`;
          uploadFillBar.style.width = `${r}%`;
        }
      );
    }

    if (archivoAudio) {
      uploadProgressWrap.hidden = false;
      uploadStatusText.textContent = "Subiendo pista de audiodescripción MP3...";
      uploadPercentText.textContent = "0%";
      uploadFillBar.style.width = "0%";

      audio_url = await subirArchivoStorage(
        `catalogo_peliculas/audios/${selloTiempo}_${slugLimpio}.mp3`,
        archivoAudio,
        { contentType: "audio/mpeg" },
        (pct) => {
          const r = Math.round(pct);
          uploadPercentText.textContent = `${r}%`;
          uploadFillBar.style.width = `${r}%`;
        }
      );
    }

    uploadProgressWrap.hidden = false;
    uploadStatusText.textContent = "Guardando ficha en Cloud Firestore...";
    uploadPercentText.textContent = "100%";
    uploadFillBar.style.width = "100%";

    const payload = {
      titulo,
      sinopsis,
      genero,
      duracion,
      audio_url,
      portada_url,
      publicada,
      updatedAt: serverTimestamp()
    };

    if (docId) {
      await updateDoc(doc(db, "catalogo_peliculas", docId), payload);
    } else {
      payload.fecha_publicacion = serverTimestamp();
      await addDoc(collection(db, "catalogo_peliculas"), payload);
    }

    cerrarModalAdmin();
    await cargarCatalogo();
    estadoCatalogo.textContent = docId
      ? `Película "${titulo}" actualizada correctamente.`
      : `Película "${titulo}" publicada en CineParaCiegos.`;
  } catch (err) {
    console.error("Error guardando película en catalogo_peliculas:", err);
    if (err && err.code === "permission-denied") {
      adminFormFeedback.textContent =
        "Permiso denegado en Firestore: asegúrate de añadir en firestore.rules de audescai-tech la regla match /catalogo_peliculas/{docId} { allow read: if resource.data.publicada == true; allow write: if isSuperAdmin(); }.";
    } else {
      adminFormFeedback.textContent =
        (err && err.message) || "Ocurrió un error al subir la película.";
    }
    adminFormFeedback.hidden = false;
  } finally {
    submitAdminMovieBtn.disabled = false;
  }
});

async function confirmarEliminarPelicula(pelicula) {
  if (!esAdminActual || !pelicula) return;
  const ok = window.confirm(
    `¿Seguro que deseas eliminar "${pelicula.titulo}" del catálogo público de CineParaCiegos?`
  );
  if (!ok) return;

  try {
    await deleteDoc(doc(db, "catalogo_peliculas", pelicula.id));
    if (peliculaReproduciendo && peliculaReproduciendo.id === pelicula.id) {
      btnPlayerClose.click();
    }
    await cargarCatalogo();
    estadoCatalogo.textContent = `Película "${pelicula.titulo}" eliminada del catálogo.`;
  } catch (err) {
    console.error("Error eliminando película:", err);
    window.alert(
      "No se pudo eliminar la película. Verifica los permisos de escritura de Admin en firestore.rules."
    );
  }
}

/* ==========================================================================
   9. ARRANQUE INICIAL
   ========================================================================== */

cargarCatalogo();
