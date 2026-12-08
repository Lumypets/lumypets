/* =====================================================
   SESION.JS · cuenta + creador de avatar
   (necesita comun.js y cuentas.js)
   ===================================================== */

/* ----- Opciones disponibles ----- */
const PELAJES = {
  blanco: "#FFFDF9", beige: "#E9D5B7", cafe: "#C8A27C", chocolate: "#8A5A3C",
  naranja: "#E39A55", gris: "#B2ADA9", negro: "#3B3633"
};
const FONDOS = { rosa: "#F8D7E0", azul: "#CFE8F5", crema: "#FFF8F2" };
const COLORES_ACCESORIO = { rosa: "#F8D7E0", azul: "#CFE8F5", cafe: "#C8A27C" };

const ESPECIES = { perro: "Perro", gato: "Gato" };
const PATRONES = {
  perro: { manchas: "Manchas", pechera: "Pechera" },
  gato: { manchas: "Manchas", esmoquin: "Esmoquin", atigrado: "Atigrado" }
};
const ACCESORIOS = { collar: "Collar", bandana: "Bandana", mono: "Moño" };

/* ----- Estado: lo que la persona ha elegido ----- */
const BASE = {
  nombre: "",
  especie: "perro",
  pelaje: "cafe",
  patron: null,          // null = sin manchas
  colorPatron: "blanco",
  fondo: "rosa",
  accesorio: null,       // null = sin accesorio
  colorAccesorio: "azul"
};
const mascota = { ...BASE };

let modo = "up";         // "up" = crear cuenta, "in" = iniciar sesión
const MIN_CLAVE = 8;

/* ----- Navegación entre pasos ----- */
function mostrarPaso(idPaso) {
  ["paso-registro", "paso-avatar", "paso-final"].forEach(id => {
    document.getElementById(id).hidden = id !== idPaso;
  });
  window.scrollTo({ top: 0 });
}

/* ----- Dibujar el avatar (usa rutasDeCapas de comun.js) ----- */
function dibujarAvatar() {
  const rutas = rutasDeCapas(mascota);
  for (const capa in rutas) {
    const img = document.querySelector(`#avatar [data-capa="${capa}"]`);
    if (rutas[capa]) {
      img.src = rutas[capa];
      img.hidden = false;
    } else {
      img.hidden = true;
      img.removeAttribute("src");
    }
  }
}

/* ----- Crear los botones de opciones ----- */
function pintarBotonesTexto(idContenedor, opciones, valorActual, alElegir, conNinguno) {
  const cont = document.getElementById(idContenedor);
  cont.innerHTML = "";
  const lista = conNinguno ? { ninguno: "Ninguno", ...opciones } : opciones;
  for (const valor in lista) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "btn-texto";
    boton.textContent = lista[valor];
    const esActual = (valor === "ninguno" && valorActual === null) || valor === valorActual;
    if (esActual) boton.classList.add("activo");
    boton.setAttribute("aria-pressed", esActual);
    boton.addEventListener("click", () => alElegir(valor === "ninguno" ? null : valor));
    cont.appendChild(boton);
  }
}

function pintarMuestras(idContenedor, colores, valorActual, alElegir) {
  const cont = document.getElementById(idContenedor);
  cont.innerHTML = "";
  for (const nombre in colores) {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "muestra";
    boton.style.background = colores[nombre];
    boton.title = nombre;
    boton.setAttribute("aria-label", nombre);
    boton.setAttribute("aria-pressed", nombre === valorActual);
    if (nombre === valorActual) boton.classList.add("activo");
    boton.addEventListener("click", () => alElegir(nombre));
    cont.appendChild(boton);
  }
}

function pintarControles() {
  pintarBotonesTexto("op-especie", ESPECIES, mascota.especie, (v) => {
    mascota.especie = v;
    if (mascota.patron && !PATRONES[v][mascota.patron]) mascota.patron = null;
    actualizar();
  });

  pintarMuestras("op-pelaje", PELAJES, mascota.pelaje, (v) => { mascota.pelaje = v; actualizar(); });

  pintarBotonesTexto("op-patron", PATRONES[mascota.especie], mascota.patron,
    (v) => { mascota.patron = v; actualizar(); }, true);

  pintarMuestras("op-color-patron", PELAJES, mascota.colorPatron, (v) => { mascota.colorPatron = v; actualizar(); });
  document.getElementById("grupo-color-patron").hidden = !mascota.patron;

  pintarMuestras("op-fondo", FONDOS, mascota.fondo, (v) => { mascota.fondo = v; actualizar(); });

  pintarBotonesTexto("op-accesorio", ACCESORIOS, mascota.accesorio,
    (v) => { mascota.accesorio = v; actualizar(); }, true);

  pintarMuestras("op-color-accesorio", COLORES_ACCESORIO, mascota.colorAccesorio, (v) => { mascota.colorAccesorio = v; actualizar(); });
  document.getElementById("grupo-color-accesorio").hidden = !mascota.accesorio;
}

function actualizar() {
  dibujarAvatar();
  pintarControles();
}

/* ----- Sorpréndeme (mascota al azar) ----- */
function elegirAlAzar(lista) {
  return lista[Math.floor(Math.random() * lista.length)];
}

function mascotaAlAzar() {
  mascota.especie = elegirAlAzar(Object.keys(ESPECIES));
  mascota.pelaje = elegirAlAzar(Object.keys(PELAJES));
  mascota.patron = Math.random() < 0.5 ? null : elegirAlAzar(Object.keys(PATRONES[mascota.especie]));
  mascota.colorPatron = elegirAlAzar(Object.keys(PELAJES));
  mascota.fondo = elegirAlAzar(Object.keys(FONDOS));
  mascota.accesorio = Math.random() < 0.5 ? null : elegirAlAzar(Object.keys(ACCESORIOS));
  mascota.colorAccesorio = elegirAlAzar(Object.keys(COLORES_ACCESORIO));
  actualizar();
}

/* =====================================================
   CUENTA: crear cuenta, iniciar sesión, cerrar sesión
   (la lógica y el cifrado están en cuentas.js)
   ===================================================== */

// Medidor de seguridad de la contraseña (0 a 4)
function medirFuerza(c) {
  let p = 0;
  if (c.length >= MIN_CLAVE) p++;
  if (c.length >= 12) p++;
  if (/[a-z]/.test(c) && /[A-Z]/.test(c)) p++;
  if (/\d/.test(c)) p++;
  if (/[^A-Za-z0-9]/.test(c)) p++;
  return c ? Math.max(1, Math.min(p, 4)) : 0;
}

function pintarFuerza() {
  const n = medirFuerza($("#usuario-clave").value);
  const caja = $("#fuerza");
  caja.dataset.nivel = n;
  caja.querySelector("span").style.width = (n * 25) + "%";
  $("#fuerza-txt").textContent = ["", "Débil", "Aceptable", "Buena", "Muy segura"][n];
}
$("#usuario-clave").addEventListener("input", pintarFuerza);

// Botones "Ver / Ocultar" de las contraseñas
$$(".ver-clave").forEach(b => b.addEventListener("click", () => {
  const input = document.getElementById(b.dataset.target);
  const oculto = input.type === "password";
  input.type = oculto ? "text" : "password";
  b.textContent = oculto ? "Ocultar" : "Ver";
  b.setAttribute("aria-label", oculto ? "Ocultar contraseña" : "Mostrar contraseña");
}));

// Cambia entre "Crear cuenta" y "Ya tengo cuenta"
function setModo(m) {
  modo = m;
  const crear = m === "up";
  $("#tab-up").classList.toggle("activo", crear);
  $("#tab-in").classList.toggle("activo", !crear);
  $("#tab-up").setAttribute("aria-selected", crear);
  $("#tab-in").setAttribute("aria-selected", !crear);
  $("#grupo-nombre").hidden = !crear;
  $("#grupo-clave2").hidden = !crear;
  $("#fuerza").hidden = !crear;
  $("#titulo-registro").textContent = crear ? "Crea tu cuenta" : "Inicia sesión";
  $("#intro-registro").textContent = crear
    ? "Ingresa tus datos antes de crear a tu peludito."
    : "Entra con el correo y la contraseña que creaste al registrarte.";
  $("#lb-clave").textContent = crear ? "Contraseña (mínimo 8 caracteres)" : "Contraseña";
  $("#btn-ir-avatar").textContent = crear ? "Crear cuenta" : "Entrar";
  $("#usuario-clave").autocomplete = crear ? "new-password" : "current-password";
  $("#mensaje-registro").textContent = "";
}

// Pasa al creador de avatar con la sesión ya iniciada
function entrarAlCreador() {
  const u = Cuentas.actual();
  Object.assign(mascota, BASE, u && u.mascota ? u.mascota : {});
  document.getElementById("nombre").value = mascota.nombre || "";
  $("#usuario-clave").value = "";
  $("#usuario-clave2").value = "";
  pintarFuerza();
  const tiene = u && u.mascota && u.mascota.especie;
  $("#saludo").textContent = `Hola, ${u ? u.nombre : "amigo"}. ` +
    (tiene ? "Aquí puedes editar a tu peludito." : "Elige cómo es tu peludito y guárdalo.");
  mostrarPaso("paso-avatar");
  actualizar();
}

$("#tab-up").addEventListener("click", () => setModo("up"));
$("#tab-in").addEventListener("click", () => setModo("in"));

$("#form-cuenta").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nombre = $("#usuario-nombre").value.trim();
  const correo = $("#usuario-correo").value.trim();
  const clave = $("#usuario-clave").value;
  const clave2 = $("#usuario-clave2").value;
  const msg = $("#mensaje-registro");

  if (!correo || !clave || (modo === "up" && !nombre)) {
    msg.textContent = "Por favor completa todos tus datos para continuar.";
    return;
  }
  if (!/^\S+@\S+\.\S+$/.test(correo)) {
    msg.textContent = "Escribe un correo válido, por ejemplo camila@correo.com";
    return;
  }
  if (modo === "up") {
    if (clave.length < MIN_CLAVE) {
      msg.textContent = `La contraseña debe tener mínimo ${MIN_CLAVE} caracteres.`;
      return;
    }
    if (clave !== clave2) {
      msg.textContent = "Las contraseñas no coinciden.";
      return;
    }
  }

  const boton = $("#btn-ir-avatar");
  const textoBoton = boton.textContent;
  boton.disabled = true;
  boton.textContent = "Un momento…";
  msg.textContent = "";

  try {
    const r = modo === "up"
      ? await Cuentas.registrar({ nombre, correo, clave })
      : await Cuentas.entrar({ correo, clave });
    if (!r.ok) { msg.textContent = r.error; return; }
    // Si ya tenía cuenta y ya creó su mascota, no la repite: va directo a la tienda
    if (modo === "in" && r.cuenta.mascota && r.cuenta.mascota.especie) {
      location.href = "index.html";
      return;
    }
    entrarAlCreador();
  } finally {
    boton.disabled = false;
    boton.textContent = textoBoton;
  }
});

$("#btn-salir").addEventListener("click", () => {
  Cuentas.salir();
  mostrarPaso("paso-registro");
  setModo("in");
});

/* =====================================================
   GUARDAR LA MASCOTA (Paso 2 -> Paso 3)
   ===================================================== */
function mostrarMensaje(texto) {
  const el = document.getElementById("mensaje");
  if (el) el.textContent = texto;
}

function guardarMascota() {
  const u = Cuentas.actual();
  if (!u) {                       // la sesión se cerró en otra pestaña
    mostrarPaso("paso-registro");
    setModo("in");
    return;
  }

  const inputNombre = document.getElementById("nombre");
  mascota.nombre = inputNombre.value.trim();

  if (mascota.nombre === "") {
    mostrarMensaje("Escribe el nombre de tu mascota para guardarla.");
    inputNombre.focus();
    return;
  }
  mostrarMensaje("");

  // 1. Guardar en la cuenta
  Cuentas.guardarMascota(mascota);

  // 2. Avisar a Lumy por correo
  const manchas = mascota.patron
    ? `${PATRONES[mascota.especie][mascota.patron]} (${mascota.colorPatron})`
    : "Sin manchas";
  enviarCorreo("Nueva mascota – Lumy Pets", {
    "Dueño": u.nombre,
    Correo: u.correo,
    "Nombre de la mascota": mascota.nombre,
    Especie: ESPECIES[mascota.especie],
    Pelaje: mascota.pelaje,
    Manchas: manchas,
    Fondo: mascota.fondo,
    Accesorio: mascota.accesorio ? `${ACCESORIOS[mascota.accesorio]} (${mascota.colorAccesorio})` : "Ninguno"
  });

  // 3. Mostrar el paso final
  $("#titulo-final").textContent = `¡Listo, ${u.nombre}!`;
  $("#resumen-final").textContent = `${mascota.nombre} ya hace parte de Lumy Pets.`;
  $("#avatar-final").innerHTML = avatarHTML(mascota);
  mostrarPaso("paso-final");
}

/* ----- Inicio ----- */
function iniciar() {
  if (Cuentas.actual()) {
    entrarAlCreador();                                   // ya tenía la sesión iniciada
  } else {
    setModo(Cuentas.hayCuentas() ? "in" : "up");         // si ya hay cuenta en este equipo, pide iniciar sesión
  }
}

document.getElementById("btn-volver").addEventListener("click", () => mostrarPaso("paso-avatar"));
document.getElementById("btn-azar").addEventListener("click", mascotaAlAzar);
document.getElementById("btn-guardar").addEventListener("click", guardarMascota);
document.getElementById("nombre").addEventListener("input", (e) => { mascota.nombre = e.target.value; });

actualizar();
iniciar();
