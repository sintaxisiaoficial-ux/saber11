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
  const enlace = crear("a", "Abrir PDF: " + pregunta.titulo + " (Icfes)");
  enlace.href = pregunta.url;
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

// Mensaje claro cuando algo falla al cargar los datos.
function mostrarFallo(zona) {
  zona.replaceChildren(crear("p",
    "No se pudieron cargar las preguntas. En el PC, abre la app con un servidor local: mira el archivo README.md.", "aviso"));
}
