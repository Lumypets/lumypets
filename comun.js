/* =====================================================
   COMUN.JS · cosas que usan index.html Y sesion.html
   (cárgalo ANTES de index.js y sesion.js)
   ===================================================== */

/* ---------- Correo de destino ---------- */
const CORREO_DESTINO = "lumypets4@gmail.com";
// FormSubmit: servicio gratis que reenvía lo que mandemos a tu correo
const ENDPOINT_CORREO = "https://formsubmit.co/ajax/" + CORREO_DESTINO;

/* ---------- Atajos ---------- */
const $  = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// Guarda o lee datos en el navegador: store("clave") lee, store("clave", valor) guarda
function store(k, v) {
  try {
    if (v === undefined) return JSON.parse(localStorage.getItem(k));
    localStorage.setItem(k, JSON.stringify(v));
  } catch (e) { return null; }
}

/* ---------- Enviar un correo a Lumy ----------
   Devuelve true si salió bien y false si falló.
   NUNCA se envía la contraseña por correo. */
async function enviarCorreo(asunto, datos) {
  // Si el servicio no responde en 15 segundos, se cancela para que el botón no se quede pegado
  const control = new AbortController();
  const reloj = setTimeout(() => control.abort(), 15000);
  try {
    const r = await fetch(ENDPOINT_CORREO, {
      method: "POST",
      headers: { "Content-Type": "application/json", "Accept": "application/json" },
      body: JSON.stringify({ _subject: asunto, _template: "table", _captcha: "false", ...datos }),
      signal: control.signal
    });
    const j = await r.json().catch(() => ({}));
    const ok = r.ok && j.success !== "false" && j.success !== false;
    console.log(ok ? "✉️ Correo enviado:" : "⚠️ El correo NO se envió:", asunto, j);
    return ok;
  } catch (e) {
    console.warn("⚠️ No se pudo enviar el correo:", e);
    return false;
  } finally {
    clearTimeout(reloj);
  }
}

/* ---------- Avatar por capas ---------- */
const CARPETA = "img/";
// Con estos pelajes se usan los ojos y la nariz "claro"
const PELAJES_OSCUROS = ["negro"];

// Ruta de cada capa (de atrás hacia adelante)
function rutasDeCapas(m) {
  const e = m.especie;
  const tono = PELAJES_OSCUROS.includes(m.pelaje) ? "claro" : "oscuro";
  return {
    fondo:     `${CARPETA}fondos/fondo-${m.fondo}.svg`,
    cuerpo:    `${CARPETA}${e}/cuerpo-${m.pelaje}.svg`,
    orejas:    `${CARPETA}${e}/orejas-${m.pelaje}.svg`,
    cabeza:    `${CARPETA}${e}/cabeza-${m.pelaje}.svg`,
    manchas:   m.patron ? `${CARPETA}${e}/${m.patron}-${m.colorPatron}.svg` : null,
    hocico:    e === "perro" ? `${CARPETA}perro/hocico.svg` : null,
    nariz:     e === "perro" ? `${CARPETA}perro/nariz.svg` : `${CARPETA}gato/nariz-${tono}.svg`,
    ojos:      `${CARPETA}${e}/ojos-${tono}.svg`,
    bigotes:   e === "gato" ? `${CARPETA}gato/bigotes.svg` : null,
    accesorio: m.accesorio ? `${CARPETA}accesorios/${m.accesorio}-${m.colorAccesorio}.svg` : null
  };
}

// Devuelve el HTML (las <img> apiladas) de una mascota guardada
function avatarHTML(m) {
  const rutas = rutasDeCapas(m);
  return Object.keys(rutas)
    .filter(capa => rutas[capa])
    .map(capa => `<img data-capa="${capa}" src="${rutas[capa]}" alt="">`)
    .join("");
}
