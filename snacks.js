/* =====================================================
   SNACKS.JS · página de snacks
   (necesita comun.js, cuentas.js, productos.js, barra.js y pedido.js)
   ===================================================== */

// Filtros activos
let filtroEspecie = "todos";   // "todos", "Perros", "Gatos"
let filtroLinea = "todos";     // "todos", "Gomita", "Snack"
let texto = "";

const sinTildes = t => t.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

function render() {
  const q = sinTildes(texto.trim());
  const lista = PRODUCTOS.filter(p =>
    (filtroEspecie === "todos" || p.para.includes(filtroEspecie)) &&
    (filtroLinea === "todos" || p.linea === filtroLinea) &&
    (!q || sinTildes(p.nombre + " " + p.desc + " " + p.linea).includes(q)));

  $("#contador").textContent = lista.length === 1 ? "1 producto" : lista.length + " productos";

  $("#grid").innerHTML = lista.map(p => `
    <article class="card">
      <div class="pic c3" aria-hidden="true"><img src="${ICONOS}${p.id}.svg" alt=""></div>
      <span class="tag">${p.linea} · ${p.para.join(" y ")}</span>
      <h3>${p.nombre}</h3>
      <p>${p.desc}</p>
      <div class="card-foot">
        <span class="price">${p.precio}</span>
        <button type="button" class="btn sm" data-agregar="${p.nombre}">Agregar</button>
      </div>
    </article>`).join("") ||
    "<p class='center vacio'>No encontramos productos con ese filtro. Prueba con otra búsqueda o quita un filtro.</p>";
}

// Conecta un grupo de botones con un filtro
function conectarFiltro(idGrupo, alElegir) {
  $$(`#${idGrupo} .chip`).forEach(c => c.onclick = () => {
    $$(`#${idGrupo} .chip`).forEach(x => { x.classList.remove("on"); x.setAttribute("aria-pressed", "false"); });
    c.classList.add("on");
    c.setAttribute("aria-pressed", "true");
    alElegir(c.dataset.f);
    render();
  });
}
conectarFiltro("chips-especie", v => filtroEspecie = v);
conectarFiltro("chips-linea", v => filtroLinea = v);

$("#buscar").addEventListener("input", e => { texto = e.target.value; render(); });

render();
