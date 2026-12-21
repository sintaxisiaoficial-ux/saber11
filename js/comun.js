// comun.js: herramientas que usan todas las páginas.

// Las 5 materias. "id" es también el nombre de su archivo en la carpeta datos.
const MATERIAS = [
  { id: "lectura", nombre: "Lectura Crítica" },
  { id: "matematicas", nombre: "Matemáticas" },
  { id: "sociales", nombre: "Sociales y Ciudadanas" },
  { id: "naturales", nombre: "Ciencias Naturales" },
  { id: "ingles", nombre: "Inglés" }
];

// Nombre del "cajón" de localStorage donde se guarda el progreso.
const CLAVE_GUARDADO = "saber11-progreso";

// ---------- Leer las preguntas ----------

// Descarga el JSON de una materia. "async/await" significa: espera a que llegue.
async function cargarMateria(id) {
  const respuesta = await fetch("datos/" + id + ".json");
  if (!respuesta.ok) throw new Error("No se pudo leer datos/" + id + ".json");
  const datos = await respuesta.json();

  // A cada pregunta le añadimos su materia y los datos de su cuadernillo.
  return datos.preguntas.map(function (pregunta) {
    const cuadernillo = datos.cuadernillos.find(c => c.id === pregunta.cuadernillo);
    return { ...pregunta, materia: id, titulo: cuadernillo.titulo, url: cuadernillo.url };
  });
}

// ---------- Guardar y leer el progreso ----------

// El progreso es una lista de respuestas y una lista de simulacros.
function leerProgreso() {
  const texto = localStorage.getItem(CLAVE_GUARDADO);
  if (texto === null) return { respuestas: [], simulacros: [] };
  return JSON.parse(texto);
}

function guardarProgreso(progreso) {
  // localStorage solo guarda texto: JSON.stringify convierte los datos en texto.
  localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(progreso));
}

// Anota una o varias respuestas con la fecha y si fueron correctas.
function anotarRespuestas(lista) {
  const progreso = leerProgreso();
  for (const { pregunta, marcada } of lista) {
    progreso.respuestas.push({
      id: pregunta.id,
      materia: pregunta.materia,
      tema: pregunta.tema,
      marcada: marcada, // null = en blanco
      acerto: marcada === pregunta.clave,
      fecha: new Date().toISOString()
    });
  }
  guardarProgreso(progreso);
}

// Una pregunta está pendiente si tu ÚLTIMA respuesta fue incorrecta.
function idsConError() {
  const ultima = {};
  for (const r of leerProgreso().respuestas) ultima[r.id] = r.acerto;
  return Object.keys(ultima).filter(id => ultima[id] === false);
}

// ---------- Ayudas para la pantalla ----------

function nombreMateria(id) {
  return MATERIAS.find(m => m.id === id).nombre;
}

// Crea un elemento HTML con su texto y su clase.
function crear(etiqueta, texto = "", clase = "") {
  const elemento = document.createElement(etiqueta);
  elemento.textContent = texto;
  elemento.className = clase;
  return elemento;
}

// Enlace al PDF oficial, citando al Icfes.
function crearEnlacePDF(pregunta) {
  const enlace = crear("a", "Abrir PDF, página " + pregunta.pagina + ": " + pregunta.titulo + " (Icfes)", "enlace-pdf");
  // "#page=" abre el PDF en esa página (en el PC; algunos celulares lo ignoran).
  enlace.href = pregunta.url + "#page=" + pregunta.pagina;
  enlace.target = "_blank";
  enlace.rel = "noopener";
  return enlace;
}

// Crea los botones de opciones. Al tocar uno, avisa con la letra elegida.
function crearOpciones(pregunta, alElegir) {
  const caja = crear("div", "", "opciones");
  for (const letra of pregunta.opciones || ["A", "B", "C", "D"]) {
    const boton = crear("button", letra, "opcion");
    boton.type = "button";
    boton.addEventListener("click", () => alElegir(letra, boton, caja));
    caja.append(boton);
  }
  return caja;
}

// Cambia el orden al azar (método Fisher-Yates).
function mezclar(lista) {
  const copia = [...lista];
  for (let i = copia.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copia[i], copia[j]] = [copia[j], copia[i]];
  }
  return copia;
}

// Anillo que se llena según el porcentaje de aciertos.
function crearAnillo(aciertos, total) {
  const porcentaje = Math.round(100 * aciertos / total);
  const caja = crear("div");
  // pathLength="100" hace que el borde del círculo mida 100: así 60 % = 60.
  caja.innerHTML = `
    <svg class="anillo" viewBox="0 0 120 120" role="img" aria-label="${porcentaje} por ciento de aciertos">
      <circle cx="60" cy="60" r="50"/>
      ${porcentaje > 0 ? `<circle class="avance" cx="60" cy="60" r="50" pathLength="100" stroke-dasharray="${porcentaje} 200"/>` : ""}
      <text x="60" y="60">${porcentaje} %</text>
    </svg>`;
  return caja;
}

// Confeti: papelitos que salen del botón y luego se borran.
function lanzarConfeti(boton) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const lugar = boton.getBoundingClientRect();
  const colores = ["#ffc53d", "#1d4ed8", "#15803d", "#c2321f", "#7a3fb5"];
  for (let i = 0; i < 18; i++) {
    const papel = crear("span", "", "papelito");
    const angulo = Math.random() * Math.PI * 2;
    const distancia = 50 + Math.random() * 80;
    papel.style.left = lugar.left + lugar.width / 2 + "px";
    papel.style.top = lugar.top + lugar.height / 2 + "px";
    papel.style.background = colores[i % colores.length];
    papel.style.setProperty("--x", Math.cos(angulo) * distancia + "px");
    papel.style.setProperty("--y", Math.sin(angulo) * distancia + "px");
    papel.style.setProperty("--giro", Math.random() * 500 + "deg");
    papel.addEventListener("animationend", () => papel.remove());
    document.body.append(papel);
  }
}

// Mensaje claro cuando algo falla al cargar los datos.
function mostrarFallo(zona) {
  zona.replaceChildren(crear("p",
    "No se pudieron cargar las preguntas. En el PC, abre la app con un servidor local: mira el archivo README.md.", "aviso"));
}
