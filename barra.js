/* =====================================================
   BARRA.JS · lo que comparten index.html y snacks.html:
   menú, sesión y mensajitos.
   (cárgalo después de comun.js y cuentas.js)
   ===================================================== */

/* ---------- Mensajito flotante ---------- */
let relojToast = null;
function toast(t) {
  const e = $("#toast");
  if (!e) return;
  e.textContent = t;
  e.style.display = "block";
  clearTimeout(relojToast);
  relojToast = setTimeout(() => e.style.display = "none", 3500);
}

/* ---------- Año de los derechos de autor ---------- */
const anio = $("#yr");
if (anio) anio.textContent = new Date().getFullYear();

/* ---------- Menú para celular ---------- */
const botonMenu = $("#menu");
const listaMenu = $("#links");
botonMenu.onclick = () => {
  const abierto = listaMenu.classList.toggle("open");
  botonMenu.setAttribute("aria-expanded", abierto);
};
$$("#links a").forEach(a => a.addEventListener("click", () => {
  listaMenu.classList.remove("open");
  botonMenu.setAttribute("aria-expanded", "false");
}));

// Marca la página actual en el menú
const paginaActual = location.pathname.split("/").pop() || "index.html";
$$("#links a").forEach(a => {
  if (a.getAttribute("href") === paginaActual) a.setAttribute("aria-current", "page");
});

// La barra gana sombra al bajar
const barra = $("nav");
const sombraBarra = () => barra.classList.toggle("scrolled", window.scrollY > 8);
window.addEventListener("scroll", sombraBarra, { passive: true });
sombraBarra();

/* ---------- Botón de sesión de la barra ---------- */
function ui() {
  const u = Cuentas.actual();
  const m = Cuentas.mascota();

  $("#ses").textContent = u ? "Hola, " + u.nombre + " 🐾" : "Iniciar sesión";
  $("#ses").title = u ? "Editar mi mascota" : "";
  $("#salir").hidden = !u;

  // "Crea a tu mascota" desaparece cuando ya inició sesión y ya tiene su mascota
  $$(".crear-mascota").forEach(el => el.hidden = !!(u && m));

  // Avisa a la página (por ejemplo, para cambiar el avatar de la portada)
  document.dispatchEvent(new CustomEvent("lumy:sesion"));
}

$("#salir").onclick = () => {
  if (Cuentas.actual() && confirm("¿Cerrar sesión?")) {
    Cuentas.salir();
    ui();
    toast("Sesión cerrada");
  }
};

// Si la sesión cambia en otra pestaña, esta se actualiza
window.addEventListener("storage", ui);
ui();
