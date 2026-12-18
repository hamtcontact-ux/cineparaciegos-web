import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js";
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore.js";
import {
  getAuth,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithPopup,
  signOut
} from "https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js";

// Configuración oficial de Firebase (App 2 dentro de audescai-tech)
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
const auth = getAuth(app);
auth.languageCode = "es";

// Referencias del DOM
const seccionCatalogo = document.getElementById("catalogo-principal");
const listaPeliculas = document.getElementById("lista-peliculas");
const estadoCatalogo = document.getElementById("estado-catalogo");
const contenedorCarga = document.getElementById("contenedor-carga");
const contenedorVacio = document.getElementById("contenedor-vacio");
const tituloVacio = document.getElementById("titulo-vacio");
const descripcionVacio = document.getElementById("descripcion-vacio");
const contenedorError = document.getElementById("contenedor-error");
const mensajeErrorCatalogo = document.getElementById("mensaje-error-catalogo");

const formBusqueda = document.getElementById("form-busqueda");
const inputBuscador = document.getElementById("buscador-peliculas");
const btnLimpiarBusqueda = document.getElementById("btn-limpiar-busqueda");
const btnRecargar = document.getElementById("btn-recargar");
const btnReintentar = document.getElementById("btn-reintentar");

const btnContraste = document.getElementById("btn-contraste");
const iconoContraste = document.getElementById("icono-contraste");
const textoContraste = document.getElementById("texto-contraste");

const btnAuth = document.getElementById("btn-auth");
const barraSesion = document.getElementById("barra-sesion");
const textoSesion = document.getElementById("texto-sesion");
const btnLogout = document.getElementById("btn-logout");

const modalLogin = document.getElementById("modal-login");
const btnCerrarModal = document.getElementById("btn-cerrar-modal");
const btnGoogleLogin = document.getElementById("btn-google-login");
const formLogin = document.getElementById("form-login");
const inputEmail = document.getElementById("login-email");
const inputPassword = document.getElementById("login-password");
const btnSubmitLogin = document.getElementById("btn-submit-login");
const estadoAuth = document.getElementById("estado-auth");

// Estado en memoria del catálogo
let peliculasPublicadas = [];
let ultimoElementoFoco = null;

/* ==========================================================================
   1. Utilidades de formato y normalización
   ========================================================================== */

function normalizarTexto(texto) {
  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function formatearDuracion(valor) {
  if (valor === undefined || valor === null || valor === "") {
    return "Duración no especificada";
  }

  if (typeof valor === "number" && Number.isFinite(valor)) {
    const totalSegundos = Math.max(0, Math.round(valor));
    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segundos = totalSegundos % 60;

    if (horas > 0) {
      return `${horas} h ${minutos} min`;
    }
    if (minutos > 0) {
      return segundos > 0 ? `${minutos} min ${segundos} s` : `${minutos} min`;
    }
    return `${segundos} s`;
  }

  const texto = String(valor).trim();
  if (/^\d+$/.test(texto)) {
    return `${texto} min`;
  }
  return texto;
}

function obtenerTimestampMillis(valor) {
  if (!valor) return 0;
  if (typeof valor.toMillis === "function") return valor.toMillis();
  if (typeof valor.seconds === "number") return valor.seconds * 1000;
  const parsed = Date.parse(String(valor));
  return Number.isNaN(parsed) ? 0 : parsed;
}

function normalizarDocumentoPelicula(docSnap) {
  const d = docSnap.data() || {};

  const titulo =
    d.titulo ||
    d.title ||
    d.nombre ||
    "Obra sin título";

  const sinopsis =
    d.sinopsis ||
    d.descripcion ||
    d.resumen ||
    d.synopsis ||
    "Sin sinopsis disponible.";

  const duracionRaw =
    d.duracion ??
    d.duracion_texto ??
    d.duracion_segundos ??
    d.duracion_minutos ??
    d.duration ??
    "";

  const portadaUrl =
    d.portada_webp ||
    d.portada ||
    d.portada_url ||
    d.portadaUrl ||
    d.imagen_url ||
    d.imagen ||
    d.coverUrl ||
    "";

  const audioUrl =
    d.audio_mp3 ||
    d.audio_url ||
    d.audioUrl ||
    d.mp3_url ||
    d.mp3Url ||
    d.url_audio ||
    d.audio ||
    "";

  const genero = d.genero || d.categoria || d.tipo || "";
  const portadaAlt = d.portada_alt || d.alt_portada || `Portada de ${titulo}`;
  const fechaOrden = obtenerTimestampMillis(
    d.fecha_publicacion || d.createdAt || d.fecha_creacion || d.updatedAt
  );

  return {
    id: docSnap.id,
    titulo: String(titulo).trim(),
    tituloNormalizado: normalizarTexto(titulo),
    sinopsis: String(sinopsis).trim(),
    duracion: formatearDuracion(duracionRaw),
    portadaUrl: String(portadaUrl).trim(),
    portadaAlt: String(portadaAlt).trim(),
    audioUrl: String(audioUrl).trim(),
    genero: String(genero).trim(),
    fechaOrden
  };
}

/* ==========================================================================
   2. Tema Visual: Diseño Integrado AudescAI ("cinema") <-> Ultra Alto Contraste
   ========================================================================== */

function aplicarTema(tema) {
  const esUltraContraste = tema === "high-contrast";
  document.documentElement.setAttribute(
    "data-theme",
    esUltraContraste ? "high-contrast" : "cinema"
  );
  btnContraste.setAttribute("aria-pressed", String(esUltraContraste));

  if (esUltraContraste) {
    iconoContraste.textContent = "✦";
    textoContraste.textContent = "Tema AudescAI";
    btnContraste.setAttribute(
      "aria-label",
      "Volver al diseño cinematográfico de AudescAI"
    );
  } else {
    iconoContraste.textContent = "◐";
    textoContraste.textContent = "Alto contraste";
    btnContraste.setAttribute(
      "aria-label",
      "Activar modo de ultra alto contraste amarillo sobre negro"
    );
  }

  try {
    localStorage.setItem("cpc_tema", esUltraContraste ? "high-contrast" : "cinema");
  } catch (_) {
    // Ignorar si el navegador bloquea localStorage
  }
}

function inicializarTema() {
  let temaGuardado = null;
  try {
    temaGuardado = localStorage.getItem("cpc_tema");
  } catch (_) {
    temaGuardado = null;
  }
  aplicarTema(temaGuardado === "high-contrast" ? "high-contrast" : "cinema");
}

btnContraste.addEventListener("click", () => {
  const actual = document.documentElement.getAttribute("data-theme");
  aplicarTema(actual === "high-contrast" ? "cinema" : "high-contrast");
});

/* ==========================================================================
   3. Renderizado Accesible de Películas y Control Único de Audio
   ========================================================================== */

function pausarOtrosAudios(audioActual) {
  const todosLosAudios = listaPeliculas.querySelectorAll("audio");
  todosLosAudios.forEach((reproductor) => {
    if (reproductor !== audioActual && !reproductor.paused) {
      reproductor.pause();
    }
  });
}

function crearTarjetaPelicula(pelicula) {
  const li = document.createElement("li");
  li.className = "catalog-item";

  const idTitulo = `pelicula-titulo-${pelicula.id}`;
  const idAudio = `pelicula-audio-${pelicula.id}`;

  const article = document.createElement("article");
  article.className = "movie-card";
  article.setAttribute("aria-labelledby", idTitulo);

  // Portada WebP con respaldo accesible si falla la carga o no existe URL
  const coverWrapper = document.createElement("div");
  coverWrapper.className = "movie-cover-wrapper";

  if (pelicula.portadaUrl) {
    const img = document.createElement("img");
    img.className = "movie-cover";
    img.src = pelicula.portadaUrl;
    img.alt = pelicula.portadaAlt;
    img.loading = "lazy";
    img.decoding = "async";

    img.addEventListener("error", () => {
      coverWrapper.textContent = "";
      const fallback = document.createElement("div");
      fallback.className = "movie-cover-placeholder";
      fallback.setAttribute("aria-hidden", "true");
      fallback.textContent = `Portada no disponible — ${pelicula.titulo}`;
      coverWrapper.appendChild(fallback);
    });

    coverWrapper.appendChild(img);
  } else {
    const placeholder = document.createElement("div");
    placeholder.className = "movie-cover-placeholder";
    placeholder.setAttribute("aria-hidden", "true");
    placeholder.textContent = `Cine Audiodescrito — ${pelicula.titulo}`;
    coverWrapper.appendChild(placeholder);
  }

  // Cuerpo de la tarjeta
  const body = document.createElement("div");
  body.className = "movie-body";

  // Encabezado H3 (permite saltar con la tecla '3' o 'H' en NVDA/JAWS)
  const h3 = document.createElement("h3");
  h3.className = "movie-title";
  h3.id = idTitulo;
  h3.textContent = pelicula.titulo;

  // Metadatos: Duración (+ categoría opcional)
  const metaRow = document.createElement("div");
  metaRow.className = "movie-meta-row";

  const pDuracion = document.createElement("p");
  pDuracion.className = "movie-duration";
  const srDuracion = document.createElement("span");
  srDuracion.className = "sr-only";
  srDuracion.textContent = "Duración: ";
  pDuracion.appendChild(srDuracion);
  pDuracion.appendChild(document.createTextNode(pelicula.duracion));
  metaRow.appendChild(pDuracion);

  if (pelicula.genero) {
    const pGenero = document.createElement("p");
    pGenero.className = "movie-genre";
    const srGenero = document.createElement("span");
    srGenero.className = "sr-only";
    srGenero.textContent = "Categoría: ";
    pGenero.appendChild(srGenero);
    pGenero.appendChild(document.createTextNode(pelicula.genero));
    metaRow.appendChild(pGenero);
  }

  // Sinopsis
  const pSinopsis = document.createElement("p");
  pSinopsis.className = "movie-synopsis";
  pSinopsis.textContent = pelicula.sinopsis;

  // Reproductor de audio accesible (<audio controls preload="metadata">)
  const playerBox = document.createElement("div");
  playerBox.className = "movie-player-box";

  if (pelicula.audioUrl) {
    const labelAudio = document.createElement("label");
    labelAudio.className = "audio-label";
    labelAudio.setAttribute("for", idAudio);

    const dot = document.createElement("span");
    dot.className = "audio-dot";
    dot.setAttribute("aria-hidden", "true");
    labelAudio.appendChild(dot);
    labelAudio.appendChild(
      document.createTextNode("Escuchar audiodescripción (MP3)")
    );

    const audio = document.createElement("audio");
    audio.id = idAudio;
    audio.className = "movie-audio";
    audio.controls = true;
    audio.preload = "metadata";
    audio.src = pelicula.audioUrl;
    audio.setAttribute(
      "aria-label",
      `Reproductor de audio de ${pelicula.titulo}. Duración: ${pelicula.duracion}`
    );

    audio.addEventListener("play", () => pausarOtrosAudios(audio));

    playerBox.appendChild(labelAudio);
    playerBox.appendChild(audio);
  } else {
    const avisoSinAudio = document.createElement("p");
    avisoSinAudio.className = "audio-unavailable";
    avisoSinAudio.textContent = "Archivo de audio MP3 aún no disponible para esta obra.";
    playerBox.appendChild(avisoSinAudio);
  }

  body.appendChild(h3);
  body.appendChild(metaRow);
  body.appendChild(pSinopsis);
  body.appendChild(playerBox);

  article.appendChild(coverWrapper);
  article.appendChild(body);
  li.appendChild(article);

  return li;
}

function renderizarCatalogo(terminoBusqueda = "") {
  const filtro = normalizarTexto(terminoBusqueda);
  btnLimpiarBusqueda.hidden = filtro.length === 0;

  const resultados = filtro
    ? peliculasPublicadas.filter((p) => p.tituloNormalizado.includes(filtro))
    : peliculasPublicadas;

  listaPeliculas.textContent = "";

  if (peliculasPublicadas.length === 0) {
    listaPeliculas.hidden = true;
    contenedorVacio.hidden = false;
    tituloVacio.textContent = "Catálogo en preparación";
    descripcionVacio.textContent =
      "Todavía no hay películas marcadas como publicadas en este momento. Vuelve pronto.";
    estadoCatalogo.textContent = "El catálogo público aún no tiene películas publicadas.";
    return;
  }

  if (resultados.length === 0) {
    listaPeliculas.hidden = true;
    contenedorVacio.hidden = false;
    tituloVacio.textContent = "Sin coincidencias para tu búsqueda";
    descripcionVacio.textContent = `No encontramos ninguna película cuyo título contenga "${terminoBusqueda.trim()}". Prueba con otras palabras o limpia la búsqueda.`;
    estadoCatalogo.textContent = `0 resultados encontrados para "${terminoBusqueda.trim()}".`;
    return;
  }

  contenedorVacio.hidden = true;
  const fragmento = document.createDocumentFragment();
  resultados.forEach((pelicula) => {
    fragmento.appendChild(crearTarjetaPelicula(pelicula));
  });
  listaPeliculas.appendChild(fragmento);
  listaPeliculas.hidden = false;

  const conteoTexto =
    resultados.length === 1
      ? "1 película disponible"
      : `${resultados.length} películas disponibles`;

  estadoCatalogo.textContent = filtro
    ? `Mostrando ${conteoTexto} para la búsqueda "${terminoBusqueda.trim()}".`
    : `Catálogo cargado: ${conteoTexto} para escuchar sin registro.`;
}

/* ==========================================================================
   4. Consulta a Cloud Firestore: catalogo_peliculas (publicada == true)
   ========================================================================== */

async function cargarCatalogoPeliculas() {
  seccionCatalogo.setAttribute("aria-busy", "true");
  contenedorCarga.hidden = false;
  contenedorError.hidden = true;
  contenedorVacio.hidden = true;
  listaPeliculas.hidden = true;
  estadoCatalogo.textContent = "Cargando catálogo público de películas audiodescritas...";

  try {
    const consulta = query(
      collection(db, "catalogo_peliculas"),
      where("publicada", "==", true)
    );

    const instantanea = await getDocs(consulta);
    const items = [];
    instantanea.forEach((docSnap) => {
      items.push(normalizarDocumentoPelicula(docSnap));
    });

    // Ordenar por fecha de publicación descendente (y alfabéticamente como desempate)
    items.sort((a, b) => {
      if (b.fechaOrden !== a.fechaOrden) {
        return b.fechaOrden - a.fechaOrden;
      }
      return a.titulo.localeCompare(b.titulo, "es", { sensitivity: "base" });
    });

    peliculasPublicadas = items;
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    renderizarCatalogo(inputBuscador.value);
  } catch (error) {
    console.error("Error al consultar catalogo_peliculas:", error);
    contenedorCarga.hidden = true;
    seccionCatalogo.setAttribute("aria-busy", "false");
    contenedorError.hidden = false;

    if (error && error.code === "permission-denied") {
      mensajeErrorCatalogo.textContent =
        "El servidor de datos aún tiene restringida la lectura pública de la colección catalogo_peliculas. Si eres el administrador, habilita la regla de lectura pública para documentos con publicada == true en Firebase Firestore.";
    } else {
      mensajeErrorCatalogo.textContent =
        "No fue posible conectar con el catálogo en este momento. Comprueba tu conexión a Internet e inténtalo nuevamente.";
    }

    estadoCatalogo.textContent = "Error al cargar el catálogo de películas.";
  }
}

/* Eventos del buscador y recarga */
formBusqueda.addEventListener("submit", (evento) => {
  evento.preventDefault();
  renderizarCatalogo(inputBuscador.value);
});

inputBuscador.addEventListener("input", () => {
  renderizarCatalogo(inputBuscador.value);
});

btnLimpiarBusqueda.addEventListener("click", () => {
  inputBuscador.value = "";
  renderizarCatalogo("");
  inputBuscador.focus();
});

btnRecargar.addEventListener("click", () => {
  cargarCatalogoPeliculas();
});

btnReintentar.addEventListener("click", () => {
  cargarCatalogoPeliculas();
});

/* ==========================================================================
   5. Autenticación Opcional para Creadores / Editores (Firebase Auth)
   ========================================================================== */

function mostrarErrorAuth(mensaje) {
  estadoAuth.textContent = mensaje;
  estadoAuth.hidden = false;
}

function limpiarErrorAuth() {
  estadoAuth.textContent = "";
  estadoAuth.hidden = true;
}

function traducirErrorFirebaseAuth(codigo) {
  switch (codigo) {
    case "auth/invalid-credential":
    case "auth/wrong-password":
    case "auth/user-not-found":
      return "Correo o contraseña incorrectos. Verifica tus datos.";
    case "auth/invalid-email":
      return "El formato del correo electrónico no es válido.";
    case "auth/too-many-requests":
      return "Demasiados intentos fallidos. Espera unos minutos antes de volver a intentarlo.";
    case "auth/popup-closed-by-user":
      return "Se cerró la ventana de acceso con Google antes de completar el inicio de sesión.";
    case "auth/popup-blocked":
      return "El navegador bloqueó la ventana emergente de Google. Permite ventanas emergentes para este sitio.";
    default:
      return "No se pudo iniciar sesión. Inténtalo de nuevo o accede directamente en audescai.tech.";
  }
}

function abrirModalLogin() {
  ultimoElementoFoco = document.activeElement;
  limpiarErrorAuth();
  formLogin.reset();

  if (typeof modalLogin.showModal === "function") {
    modalLogin.showModal();
  } else {
    modalLogin.setAttribute("open", "");
  }
  inputEmail.focus();
}

function cerrarModalLogin() {
  if (modalLogin.open) {
    modalLogin.close();
  } else {
    modalLogin.removeAttribute("open");
  }
  if (ultimoElementoFoco && typeof ultimoElementoFoco.focus === "function") {
    ultimoElementoFoco.focus();
  }
}

btnAuth.addEventListener("click", () => {
  if (auth.currentUser) {
    window.location.href = "https://audescai.tech";
    return;
  }
  abrirModalLogin();
});

btnCerrarModal.addEventListener("click", cerrarModalLogin);

modalLogin.addEventListener("click", (evento) => {
  if (evento.target === modalLogin) {
    cerrarModalLogin();
  }
});

modalLogin.addEventListener("close", () => {
  if (ultimoElementoFoco && typeof ultimoElementoFoco.focus === "function") {
    ultimoElementoFoco.focus();
  }
});

formLogin.addEventListener("submit", async (evento) => {
  evento.preventDefault();
  limpiarErrorAuth();

  const correo = inputEmail.value.trim();
  const clave = inputPassword.value;

  if (!correo || !clave) {
    mostrarErrorAuth("Por favor, introduce tu correo electrónico y tu contraseña.");
    return;
  }

  btnSubmitLogin.disabled = true;
  btnSubmitLogin.textContent = "Verificando acceso...";

  try {
    await signInWithEmailAndPassword(auth, correo, clave);
    cerrarModalLogin();
  } catch (err) {
    mostrarErrorAuth(traducirErrorFirebaseAuth(err && err.code));
  } finally {
    btnSubmitLogin.disabled = false;
    btnSubmitLogin.textContent = "Entrar con correo";
  }
});

btnGoogleLogin.addEventListener("click", async () => {
  limpiarErrorAuth();
  btnGoogleLogin.disabled = true;

  try {
    const proveedor = new GoogleAuthProvider();
    await signInWithPopup(auth, proveedor);
    cerrarModalLogin();
  } catch (err) {
    mostrarErrorAuth(traducirErrorFirebaseAuth(err && err.code));
  } finally {
    btnGoogleLogin.disabled = false;
  }
});

btnLogout.addEventListener("click", async () => {
  try {
    await signOut(auth);
    btnAuth.focus();
  } catch (err) {
    console.error("Error al cerrar sesión:", err);
  }
});

onAuthStateChanged(auth, (usuario) => {
  if (usuario) {
    const identificador = usuario.displayName || usuario.email || "Creador autenticado";
    barraSesion.hidden = false;
    textoSesion.textContent = `Sesión iniciada como: ${identificador}`;
    btnAuth.hidden = true;
  } else {
    barraSesion.hidden = true;
    textoSesion.textContent = "";
    btnAuth.hidden = false;
  }
});

/* ==========================================================================
   6. Inicialización
   ========================================================================== */

inicializarTema();
cargarCatalogoPeliculas();
