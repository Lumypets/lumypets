/* =====================================================
   CUENTAS.JS · registro, inicio de sesión y mascota de cada cuenta
   (cárgalo DESPUÉS de comun.js y ANTES de barra.js / sesion.js)

   Cómo funciona:
   - Cada correo tiene UNA cuenta. La contraseña que se escribe al crear
     la cuenta es la que se exige siempre después.
   - La contraseña nunca se guarda tal cual: se guarda un código (hash
     PBKDF2 con "sal") y NUNCA se envía por correo.
   - Cada vez que alguien crea cuenta o inicia sesión, te llega un aviso
     a lumypets4@gmail.com.
   - Tras 5 contraseñas incorrectas seguidas, se bloquea 5 minutos.

   LIMITACIÓN: sin servidor, las cuentas viven en el navegador de cada
   persona (no viajan entre dispositivos). Para eso se necesita una base
   de datos (Firebase, Supabase, etc.).
   ===================================================== */

const Cuentas = (() => {
  const K = { cuentas: "lumyCuentas", sesion: "lumySesion", intentos: "lumyIntentos" };
  const MAX_INTENTOS = 5;
  const BLOQUEO_MS = 5 * 60 * 1000;
  const ITERACIONES = 150000;

  const norm = c => String(c || "").trim().toLowerCase();
  const ahora = () => new Date().toLocaleString("es-CO");
  const todas = () => store(K.cuentas) || {};

  /* ---------- Cifrado de la contraseña ---------- */
  const hex = u8 => [...u8].map(b => b.toString(16).padStart(2, "0")).join("");
  const deHex = h => new Uint8Array(h.match(/../g).map(x => parseInt(x, 16)));
  const hayCrypto = !!(window.crypto && crypto.subtle);
  const nuevaSal = () => hex(crypto.getRandomValues(new Uint8Array(16)));

  async function derivar(clave, sal) {
    if (!hayCrypto) return "b64:" + btoa(unescape(encodeURIComponent(sal + clave)));
    const base = await crypto.subtle.importKey("raw", new TextEncoder().encode(clave), "PBKDF2", false, ["deriveBits"]);
    const bits = await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt: deHex(sal), iterations: ITERACIONES, hash: "SHA-256" }, base, 256);
    return hex(new Uint8Array(bits));
  }

  // Formato de la versión anterior de la página (para no perder cuentas ya creadas)
  async function hashViejo(clave, correo) {
    const texto = norm(correo) + ":" + clave;
    if (hayCrypto) {
      const buf = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(texto));
      return hex(new Uint8Array(buf));
    }
    return btoa(unescape(encodeURIComponent(texto)));
  }

  /* ---------- Migración de la versión anterior ---------- */
  (function migrar() {
    const viejo = store("lumyUsuario");
    if (!viejo || !viejo.correo || !viejo.clave) return;
    const t = todas();
    const id = norm(viejo.correo);
    if (!t[id]) {
      t[id] = {
        nombre: viejo.nombre || "amigo", correo: id, clave: viejo.clave, alg: "viejo",
        creado: viejo.creado || new Date().toISOString(), mascota: store("lumyMascota") || null
      };
      store(K.cuentas, t);
    }
    if (viejo.on) store(K.sesion, { correo: id });
    try { localStorage.removeItem("lumyUsuario"); localStorage.removeItem("lumyMascota"); } catch (e) {}
  })();

  /* ---------- Intentos fallidos ---------- */
  function minutosBloqueado(correo) {
    const i = (store(K.intentos) || {})[correo];
    return i && i.hasta && i.hasta > Date.now() ? Math.ceil((i.hasta - Date.now()) / 60000) : 0;
  }
  function anotarFallo(correo) {
    const t = store(K.intentos) || {};
    const i = t[correo] || { n: 0 };
    i.n++;
    if (i.n >= MAX_INTENTOS) { i.hasta = Date.now() + BLOQUEO_MS; i.n = 0; }
    t[correo] = i;
    store(K.intentos, t);
  }
  function limpiarFallos(correo) {
    const t = store(K.intentos) || {};
    delete t[correo];
    store(K.intentos, t);
  }

  /* ---------- Acciones públicas ---------- */
  async function registrar({ nombre, correo, clave }) {
    const id = norm(correo);
    const t = todas();
    if (t[id]) {
      return { ok: false, error: "Ese correo ya tiene una cuenta. Entra con la contraseña que creaste la primera vez." };
    }
    const sal = nuevaSal();
    t[id] = {
      nombre: nombre.trim(), correo: id, sal, clave: await derivar(clave, sal), alg: "pbkdf2",
      creado: new Date().toISOString(), mascota: null
    };
    store(K.cuentas, t);
    if (!todas()[id]) {
      return { ok: false, error: "No se pudo guardar la cuenta. Revisa que el navegador no esté en modo privado." };
    }
    store(K.sesion, { correo: id });
    enviarCorreo("Nuevo registro – Lumy Pets", { Nombre: t[id].nombre, Correo: id, Fecha: ahora() });
    return { ok: true, cuenta: t[id] };
  }

  async function entrar({ correo, clave }) {
    const id = norm(correo);
    const espera = minutosBloqueado(id);
    if (espera) {
      return { ok: false, error: `Demasiados intentos. Vuelve a intentarlo en ${espera} min.` };
    }
    const t = todas();
    const c = t[id];
    if (!c) {
      return { ok: false, error: "No encontramos una cuenta con ese correo en este dispositivo. Crea una nueva." };
    }

    let correcta;
    if (c.alg === "viejo") correcta = c.clave === await hashViejo(clave, id);
    else correcta = c.clave === await derivar(clave, c.sal);

    if (!correcta) {
      anotarFallo(id);
      return { ok: false, error: "La contraseña no es correcta." };
    }

    // Cuenta de la versión anterior: se actualiza al cifrado nuevo
    if (c.alg === "viejo") {
      c.sal = nuevaSal();
      c.clave = await derivar(clave, c.sal);
      c.alg = "pbkdf2";
      store(K.cuentas, t);
    }
    limpiarFallos(id);
    store(K.sesion, { correo: id });
    enviarCorreo("Inicio de sesión – Lumy Pets", {
      Nombre: c.nombre, Correo: id, Fecha: ahora(), Navegador: navigator.userAgent.slice(0, 90)
    });
    return { ok: true, cuenta: c };
  }

  function salir() { store(K.sesion, null); }

  function actual() {
    const s = store(K.sesion);
    return (s && todas()[s.correo]) || null;
  }

  function mascota() {
    const c = actual();
    return c && c.mascota && c.mascota.especie ? c.mascota : null;
  }

  function guardarMascota(m) {
    const c = actual();
    if (!c) return false;
    const t = todas();
    t[c.correo].mascota = { ...m };
    store(K.cuentas, t);
    return true;
  }

  const hayCuentas = () => Object.keys(todas()).length > 0;

  return { registrar, entrar, salir, actual, mascota, guardarMascota, hayCuentas };
})();
