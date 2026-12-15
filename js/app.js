const dias = {};
const CLAVE = "adviento-" + CONFIG.anio + "-abiertos";

// Cada dias/NN/contenido.js llama a esta función.
function registrarDia(numero, datos) {
  dias[numero] = datos;
}

const dos = (n) => String(n).padStart(2, "0");

// ?prueba abre todas las puertas, solo al probar en tu propia computadora.
const esLocal = location.protocol === "file:" || ["localhost", "127.0.0.1"].includes(location.hostname);
const modoPrueba = esLocal && new URLSearchParams(location.search).has("prueba");

const disponible = (n) => modoPrueba || new Date() >= new Date(CONFIG.anio, CONFIG.mes - 1, n);

function leerAbiertos() {
  try {
    return new Set(JSON.parse(localStorage.getItem(CLAVE)) || []);
  } catch {
    return new Set();
  }
}

const abiertos = leerAbiertos();

function guardarAbiertos() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify([...abiertos]));
  } catch {
    // Sin almacenamiento el calendario funciona igual, solo no recuerda.
  }
}

function crear(etiqueta, clase, texto) {
  const el = document.createElement(etiqueta);
  if (clase) el.className = clase;
  if (texto !== undefined) el.textContent = texto;
  return el;
}

function crearBloque(n, bloque) {
  const ruta = "dias/" + dos(n) + "/" + bloque.archivo;
  const caja = crear("figure", "bloque " + bloque.tipo);
  const fallo = () => caja.replaceChildren(crear("p", "error", "No encontré el archivo " + ruta));

  if (bloque.tipo === "frase") {
    caja.append(crear("blockquote", "", bloque.texto));
  } else if (bloque.tipo === "carta") {
    caja.append(crear("p", "texto-carta", bloque.texto));
    if (bloque.firma) caja.append(crear("p", "firma", bloque.firma));
  } else if (bloque.tipo === "imagen") {
    const img = crear("img");
    img.src = ruta;
    img.alt = bloque.pie || "Sorpresa del día " + n;
    img.onerror = fallo;
    caja.append(img);
  } else if (bloque.tipo === "video" || bloque.tipo === "audio") {
    const medio = crear(bloque.tipo);
    medio.src = ruta;
    medio.controls = true;
    medio.playsInline = true;
    medio.onerror = fallo;
    caja.append(medio);
  }
  if (bloque.pie) caja.append(crear("figcaption", "", bloque.pie));
  return caja;
}

const ventana = document.getElementById("ventana");
const aviso = document.getElementById("aviso");

let espera;

function abrir(n, puerta) {
  if (!disponible(n)) {
    aviso.textContent = "Todavía no 🤫 Esta puerta se abre el " + n + " de diciembre.";
    puerta.classList.remove("temblar");
    void puerta.offsetWidth; // reinicia la animación
    puerta.classList.add("temblar");
    return;
  }
  aviso.textContent = "";
  const datos = dias[n] || { contenido: [{ tipo: "frase", texto: "Esta sorpresa aún se está preparando ✨" }] };
  document.getElementById("ventana-titulo").textContent = datos.titulo || "Día " + n;
  const contenido = document.getElementById("ventana-contenido");
  contenido.replaceChildren(...datos.contenido.map((b) => crearBloque(n, b)));
  // Se reproduce dentro del mismo clic; si el navegador lo bloquea quedan los controles.
  const medio = contenido.querySelector("video, audio");
  if (medio) medio.play().catch(() => {});

  // Primero se abren las persianas y luego aparece la carta.
  clearTimeout(espera);
  espera = setTimeout(() => {
    ventana.showModal();
    contenido.parentElement.scrollTop = 0;
  }, puerta.classList.contains("abierta") ? 0 : 650);

  abiertos.add(n);
  guardarAbiertos();
  puerta.classList.add("abierta");
  actualizarProgreso();
}

function actualizarProgreso() {
  document.getElementById("progreso").textContent =
    "Sorpresas abiertas: " + abiertos.size + " de " + CONFIG.totalDias;
}

ventana.addEventListener("close", () => {
  ventana.querySelectorAll("video, audio").forEach((m) => m.pause());
});
document.getElementById("cerrar").addEventListener("click", () => ventana.close());
ventana.addEventListener("click", (e) => {
  if (e.target === ventana) ventana.close();
});

function pintar() {
  document.getElementById("titulo").textContent = CONFIG.titulo;
  document.getElementById("subtitulo").textContent = CONFIG.subtitulo;
  const calendario = document.getElementById("calendario");
  for (let n = 1; n <= CONFIG.totalDias; n++) {
    const puerta = crear("button", "puerta");
    puerta.type = "button";
    if (abiertos.has(n)) puerta.classList.add("abierta");
    if (!disponible(n)) puerta.classList.add("cerrada");
    puerta.setAttribute("aria-label", "Día " + n + (disponible(n) ? "" : ", todavía cerrado"));
    puerta.append(crear("span", "postigo izq"), crear("span", "postigo der"), crear("span", "numero", n));
    puerta.addEventListener("click", () => abrir(n, puerta));
    calendario.append(puerta);
  }
  actualizarProgreso();
}

function nevar() {
  const nieve = document.getElementById("nieve");
  for (let i = 0; i < 40; i++) {
    const copo = crear("span", "", "❄");
    copo.style.left = Math.random() * 100 + "%";
    copo.style.fontSize = 8 + Math.random() * 12 + "px";
    copo.style.animationDuration = 8 + Math.random() * 12 + "s";
    copo.style.animationDelay = -Math.random() * 20 + "s";
    nieve.append(copo);
  }
}

// Carga los 31 archivos de contenido y después dibuja el calendario.
// Se usan <script> en lugar de fetch para que funcione también con doble clic en index.html.
const cargas = [];
for (let n = 1; n <= CONFIG.totalDias; n++) {
  cargas.push(new Promise((listo) => {
    const s = document.createElement("script");
    s.src = "dias/" + dos(n) + "/contenido.js";
    s.onload = s.onerror = listo;
    document.head.append(s);
  }));
}
Promise.all(cargas).then(pintar);
nevar();
