/* =====================================================
   PRODUCTOS · la lista que usan index.html y snacks.html
   Para agregar un producto, añade otro bloque. El "id" debe
   coincidir con el nombre del ícono (Iconos/<id>.svg).
   Si "precio" está vacío, no se muestra.
   ===================================================== */

// Carpeta donde están los 9 íconos de los productos
const ICONOS = "Iconos/";

const PRODUCTOS = [
  { id: "brillo-pelaje",  nombre: "Lumy Brillo & Pelaje",              linea: "Gomita", para: ["Perros", "Gatos"], desc: "Omega-3 de sardina para un pelaje brillante y una piel sana.",     precio: "" },
  { id: "berries",        nombre: "Lumy Berries",                      linea: "Gomita", para: ["Perros"],          desc: "Gomita de frutos rojos, rica en antioxidantes.",                   precio: "" },
  { id: "pancita",        nombre: "Lumy Pancita",                      linea: "Gomita", para: ["Perros"],          desc: "Ahuyama y yogur natural para acompañar su digestión.",             precio: "" },
  { id: "huesitos",       nombre: "Lumy Huesitos",                     linea: "Gomita", para: ["Perros", "Gatos"], desc: "Colágeno natural de pollo para cuidar sus articulaciones.",        precio: "" },
  { id: "aliento-fresco", nombre: "Lumy Aliento Fresco",               linea: "Gomita", para: ["Perros"],          desc: "Pepino refrescante que ayuda a hidratar y refrescar el aliento.",  precio: "" },
  { id: "galletitas",     nombre: "Lumy Galletitas Maní & Avena",      linea: "Snack",  para: ["Perros"],          desc: "Galletas crocantes para premiar con energía.",                     precio: "" },
  { id: "bocaditos",      nombre: "Lumy Bocaditos Atún & Chía",        linea: "Snack",  para: ["Perros", "Gatos"], desc: "Premio con proteína y Omega-3. Para darlo de vez en cuando.",      precio: "" },
  { id: "barritas",       nombre: "Lumy Barritas Manzana & Zanahoria", linea: "Snack",  para: ["Perros"],          desc: "Barritas con fibra y vitamina A para premiar.",                    precio: "" },
  { id: "frost",          nombre: "Lumy Frost Heladitos de Yogur",     linea: "Snack",  para: ["Perros"],          desc: "Heladito de yogur, banano y fresa para los días de calor.",        precio: "" }
];
