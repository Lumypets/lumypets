/* =====================================================
   PEDIDO.JS · "Mi pedido": agregar productos, ajustar cantidades
   y enviar el pedido por correo a Lumy.
   (cárgalo después de barra.js)

   - Botón con data-agregar="Nombre del producto" → suma al pedido.
   - Botón con data-pedido                          → abre la ventana del pedido.
   ===================================================== */

const Pedido = (() => {
  const CLAVE = "lumyPedido";
  const MAX_CANT = 20;

  const items = () => store(CLAVE) || [];
  const total = () => items().reduce((s, x) => s + x.cant, 0);
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  /* ---------- Ventana y botón flotante (se crean solos) ---------- */
  const fab = document.createElement("button");
  fab.type = "button";
  fab.className = "fab";
  fab.hidden = true;
  fab.setAttribute("data-pedido", "");
  fab.innerHTML = `🛍️ Mi pedido <span class="fab-n" id="fab-n">0</span>`;
  document.body.appendChild(fab);

  const dlg = document.createElement("dialog");
  dlg.className = "dialogo";
  dlg.setAttribute("aria-labelledby", "pd-titulo");
  dlg.innerHTML = `
    <form class="dlg-caja" id="form-pedido" novalidate>
      <button type="button" class="x" id="pd-cerrar" aria-label="Cerrar">×</button>
      <h2 class="modal-t" id="pd-titulo">Mi pedido 🐾</h2>
      <ul class="pd-lista" id="pd-lista"></ul>
      <p class="pd-vacio" id="pd-vacio">Aún no has agregado productos. Puedes elegirlos en <a href="snacks.html">Snacks</a> o contarnos qué necesitas en el mensaje.</p>

      <label for="pd-nombre">Tu nombre</label>
      <input type="text" id="pd-nombre" autocomplete="name">
      <label for="pd-correo">Correo</label>
      <input type="email" id="pd-correo" autocomplete="email">
      <label for="pd-tel">WhatsApp o teléfono</label>
      <input type="tel" id="pd-tel" autocomplete="tel" placeholder="Ej: 300 123 4567">
      <label for="pd-msg">Mensaje (opcional)</label>
      <textarea id="pd-msg" rows="3" placeholder="Ej: es para mi perrito de 5 años"></textarea>

      <p class="pd-error" id="pd-error" role="alert"></p>
      <button type="submit" class="btn full" id="pd-enviar">Enviar pedido</button>
      <p class="note">Te escribimos para confirmar el pago y la entrega. No se cobra nada en este paso.</p>
    </form>`;
  document.body.appendChild(dlg);

  /* ---------- Pintar ---------- */
  function pintar() {
    const l = items();
    const n = total();
    fab.hidden = n === 0;
    $("#fab-n").textContent = n;

    $("#pd-vacio").hidden = l.length > 0;
    $("#pd-lista").innerHTML = l.map((x, i) => `
      <li>
        <span class="pd-nombre">${esc(x.nombre)}</span>
        <span class="pd-cant">
          <button type="button" data-cant="${i}" data-d="-1" aria-label="Quitar uno de ${esc(x.nombre)}">−</button>
          <b>${x.cant}</b>
          <button type="button" data-cant="${i}" data-d="1" aria-label="Agregar uno de ${esc(x.nombre)}">+</button>
        </span>
      </li>`).join("");
  }

  function guardar(l) { store(CLAVE, l); pintar(); }

  /* ---------- Acciones ---------- */
  function agregar(nombre) {
    const l = items();
    const it = l.find(x => x.nombre === nombre);
    if (it) it.cant = Math.min(MAX_CANT, it.cant + 1);
    else l.push({ nombre, cant: 1 });
    guardar(l);
    toast("Agregado a tu pedido: " + nombre);
  }

  function cambiarCantidad(i, d) {
    const l = items();
    if (!l[i]) return;
    l[i].cant = Math.min(MAX_CANT, l[i].cant + d);
    if (l[i].cant <= 0) l.splice(i, 1);
    guardar(l);
  }

  function abrir() {
    const u = Cuentas.actual();
    if (u) {
      if (!$("#pd-nombre").value) $("#pd-nombre").value = u.nombre;
      if (!$("#pd-correo").value) $("#pd-correo").value = u.correo;
    }
    $("#pd-error").textContent = "";
    pintar();
    if (!dlg.open) dlg.showModal();
  }

  const cerrar = () => dlg.open && dlg.close();

  /* ---------- Eventos ---------- */
  document.addEventListener("click", e => {
    const add = e.target.closest("[data-agregar]");
    if (add) { e.preventDefault(); agregar(add.dataset.agregar); return; }

    const abrirBtn = e.target.closest("[data-pedido]");
    if (abrirBtn) { e.preventDefault(); abrir(); return; }

    const cant = e.target.closest("[data-cant]");
    if (cant) cambiarCantidad(+cant.dataset.cant, +cant.dataset.d);
  });

  $("#pd-cerrar").onclick = cerrar;
  dlg.addEventListener("click", e => { if (e.target === dlg) cerrar(); }); // clic fuera = cerrar

  $("#form-pedido").onsubmit = async e => {
    e.preventDefault();
    const nombre = $("#pd-nombre").value.trim();
    const correo = $("#pd-correo").value.trim();
    const tel = $("#pd-tel").value.trim();
    const msg = $("#pd-msg").value.trim();
    const l = items();
    const error = $("#pd-error");

    if (!nombre || !correo || !tel) { error.textContent = "Completa tu nombre, correo y WhatsApp para que podamos escribirte."; return; }
    if (!/^\S+@\S+\.\S+$/.test(correo)) { error.textContent = "Escribe un correo válido, por ejemplo camila@correo.com"; return; }
    if (!l.length && !msg) { error.textContent = "Agrega al menos un producto o cuéntanos qué necesitas en el mensaje."; return; }
    error.textContent = "";

    const boton = $("#pd-enviar");
    boton.disabled = true;
    boton.textContent = "Enviando…";

    const m = Cuentas.mascota();
    const ok = await enviarCorreo("Nuevo pedido – Lumy Pets", {
      Nombre: nombre,
      Correo: correo,
      "WhatsApp": tel,
      Pedido: l.length ? l.map(x => `${x.cant} × ${x.nombre}`).join("\n") : "(sin productos elegidos)",
      Mascota: m && m.nombre ? m.nombre : "(no indicada)",
      Mensaje: msg || "(sin mensaje)",
      _replyto: correo
    });

    boton.disabled = false;
    boton.textContent = "Enviar pedido";

    if (ok) {
      guardar([]);
      $("#pd-msg").value = "";
      cerrar();
      toast("¡Pedido enviado! Te escribimos pronto 🐾");
    } else {
      error.textContent = "No pudimos enviarlo. Revisa tu conexión e inténtalo de nuevo, o escríbenos a " + CORREO_DESTINO;
    }
  };

  pintar();
  return { agregar, abrir, total };
})();
