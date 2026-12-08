/* =====================================================
   LUMY PETS · LÓGICA DE LA PÁGINA DE INICIO
   (necesita comun.js, cuentas.js, productos.js, barra.js y pedido.js)
   ===================================================== */

/* ---------- 1. BRILLOS DE LA PORTADA ---------- */
const hero = $(".hero");
for (let i = 0; i < 20; i++) {
  const s = document.createElement("span");
  s.className = "sp";
  s.textContent = ["✦", "✧", "⋆"][i % 3];
  s.style.cssText = `left:${Math.random() * 96}%;top:${Math.random() * 92}%;` +
                    `font-size:${14 + Math.random() * 22}px;animation-delay:${Math.random() * 3}s`;
  s.setAttribute("aria-hidden", "true");
  hero.appendChild(s);
}

/* ---------- 2. AVATAR DE LA MASCOTA EN LA PORTADA ---------- */
// Se muestra la mascota de la cuenta con sesión iniciada; sin sesión vuelve el 🐶
function mostrarMascota() {
  const m = Cuentas.mascota();
  const leyenda = $("#pet-caption");
  if (!m) {
    $("#hero-avatar").innerHTML = "<span>🐶</span>";
    leyenda.hidden = true;
    return;
  }
  $("#hero-avatar").innerHTML = `<div class="avatar">${avatarHTML(m)}</div>`;
  leyenda.textContent = m.nombre || "";
  leyenda.hidden = !m.nombre;
}
mostrarMascota();
document.addEventListener("lumy:sesion", mostrarMascota);

/* ---------- 3. FAVORITOS (se desplazan solos) ---------- */
// Cambia los "id" para elegir otros productos favoritos
const FAVORITOS = ["brillo-pelaje", "huesitos", "frost"];

function iniciarBanner() {
  const lista = FAVORITOS.map(id => PRODUCTOS.find(p => p.id === id)).filter(Boolean);
  const banner = $("#banner");
  const puntos = $("#dots");
  if (!lista.length) return;

  banner.innerHTML = lista.map((p, i) => `
    <article class="slide${i === 0 ? " on" : ""}">
      <img src="${ICONOS}${p.id}.svg" alt="">
      <div>
        <span class="tag">${p.linea} · ${p.para.join(" y ")}</span>
        <h3>${p.nombre}</h3>
        <p>${p.desc}</p>
        <div class="slide-botones">
          <button type="button" class="btn sm" data-agregar="${p.nombre}">Agregar a mi pedido</button>
          <a class="btn sm az" href="snacks.html">Ver snacks</a>
        </div>
      </div>
    </article>`).join("");

  puntos.innerHTML = lista.map((p, i) =>
    `<button type="button" class="${i === 0 ? "on" : ""}" aria-label="Ver ${p.nombre}"></button>`).join("");

  const slides = $$("#banner .slide");
  const botones = $$("#dots button");
  const sinMovimiento = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let actual = 0;
  let reloj = null;

  function mostrar(n) {
    actual = (n + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("on", i === actual));
    botones.forEach((b, i) => b.classList.toggle("on", i === actual));
  }
  const parar = () => clearInterval(reloj);
  const arrancar = () => { parar(); if (!sinMovimiento) reloj = setInterval(() => mostrar(actual + 1), 4500); };

  botones.forEach((b, i) => b.onclick = () => { mostrar(i); arrancar(); });
  banner.addEventListener("mouseenter", parar);      // se detiene al pasar el mouse
  banner.addEventListener("mouseleave", arrancar);
  banner.addEventListener("focusin", parar);         // y al navegar con teclado
  banner.addEventListener("focusout", arrancar);
  arrancar();
}
iniciarBanner();

/* ---------- 4. FORMULARIO DE CONTACTO ---------- */
// Respaldo: abre el correo del cliente con el mensaje ya escrito
function mail(subject, body) {
  location.href = "mailto:" + CORREO_DESTINO +
    "?subject=" + encodeURIComponent(subject) +
    "&body=" + encodeURIComponent(body);
}

// Si hay sesión, el formulario ya aparece con el nombre y el correo
function prellenarContacto() {
  const u = Cuentas.actual();
  if (!u) return;
  if (!$("#cn").value) $("#cn").value = u.nombre;
  if (!$("#ce").value) $("#ce").value = u.correo;
}
prellenarContacto();
document.addEventListener("lumy:sesion", prellenarContacto);

$("#cf").onsubmit = async e => {
  e.preventDefault();
  const boton = $("#cf-btn");
  boton.disabled = true;
  boton.textContent = "Enviando…";

  const nombre = $("#cn").value.trim();
  const correo = $("#ce").value.trim();
  const mensaje = $("#cm").value.trim();

  const ok = await enviarCorreo("Mensaje desde la web – Lumy Pets", {
    Nombre: nombre, Correo: correo, Mensaje: mensaje, _replyto: correo
  });
  boton.disabled = false;
  boton.textContent = "Enviar mensaje";

  if (ok) {
    $("#cm").value = "";
    toast("¡Mensaje enviado! Te responderemos pronto 🐾");
  } else {
    toast("No pudimos enviarlo automáticamente. Se abrirá tu correo.");
    setTimeout(() => mail("Mensaje desde la web – Lumy Pets",
      `Nombre: ${nombre}\nCorreo: ${correo}\n\n${mensaje}`), 1200);
  }
};
