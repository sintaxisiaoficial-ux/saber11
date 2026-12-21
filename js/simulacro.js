// simulacro.js: varias preguntas con tiempo límite. Se califica solo al final.
const formulario = document.querySelector("#configurar");
const zona = document.querySelector("#zona");
const reloj = document.querySelector("#reloj");

let preguntas = [];
let marcadas = {};   // por ejemplo { "mat-1": "B" }
let horaFinal = 0;   // momento exacto en que se acaba el tiempo
let horaInicio = 0;
let intervalo = null;

// Llenamos la lista desplegable con las materias.
for (const m of MATERIAS) {
  const opcion = crear("option", m.nombre);
  opcion.value = m.id;
  formulario.materia.append(opcion);
}

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault(); // evita que la página se recargue
  const elegida = formulario.materia.value;
  const ids = elegida === "todas" ? MATERIAS.map(m => m.id) : [elegida];

  let disponibles;
  try {
    disponibles = (await Promise.all(ids.map(cargarMateria))).flat();
  } catch (error) {
    mostrarFallo(zona);
    return;
  }
  if (disponibles.length === 0) {
    zona.replaceChildren(crear("p", "Todavía no hay preguntas para este simulacro.", "aviso"));
    return;
  }

  // Elegimos al azar y luego ordenamos, para no saltar de un PDF a otro.
  preguntas = mezclar(disponibles).slice(0, Number(formulario.cantidad.value));
  preguntas.sort((a, b) => disponibles.indexOf(a) - disponibles.indexOf(b));
  marcadas = {};
  horaInicio = Date.now();
  horaFinal = horaInicio + Number(formulario.minutos.value) * 60 * 1000;

  formulario.hidden = true;
  mostrarHoja();
  actualizarReloj();
  intervalo = setInterval(actualizarReloj, 500);
});

// Comparamos con la hora real: así no se atrasa si el celular se bloquea.
function actualizarReloj() {
  const segundos = Math.max(0, Math.ceil((horaFinal - Date.now()) / 1000));
  const s = String(segundos % 60).padStart(2, "0");
  reloj.textContent = "Tiempo: " + Math.floor(segundos / 60) + ":" + s;
  reloj.hidden = false;
  reloj.classList.toggle("poco", segundos <= 60); // rojo en el último minuto
  if (segundos === 0) terminar();
}

function mostrarHoja() {
  zona.replaceChildren();
  for (const p of preguntas) {
    const tarjeta = crear("section", "", "tarjeta " + p.materia);
    const opciones = crearOpciones(p, function (letra, boton, caja) {
      marcadas[p.id] = letra; // puedes cambiarla hasta terminar
      for (const b of caja.children) {
        b.classList.toggle("elegida", b === boton);
        b.setAttribute("aria-pressed", b === boton);
      }
    });
    tarjeta.append(crear("h3", nombreMateria(p.materia) + ": pregunta " + p.numero), crear("p", p.tema), crearEnlacePDF(p));
    if (p.nota) tarjeta.append(crear("p", p.nota, "nota"));
    tarjeta.append(opciones);
    zona.append(tarjeta);
  }
  const boton = crear("button", "Terminar y calificar", "boton");
  boton.addEventListener("click", function () {
    const faltan = preguntas.length - Object.keys(marcadas).length;
    if (faltan === 0 || confirm("Te faltan " + faltan + " por responder. ¿Terminar?")) terminar();
  });
  zona.append(boton);
}

function terminar() {
  clearInterval(intervalo);
  reloj.hidden = true;

  anotarRespuestas(preguntas.map(p => ({ pregunta: p, marcada: marcadas[p.id] || null })));
  const aciertos = preguntas.filter(p => marcadas[p.id] === p.clave).length;

  const progreso = leerProgreso();
  progreso.simulacros.push({
    fecha: new Date().toISOString(),
    materia: formulario.materia.value,
    total: preguntas.length,
    aciertos: aciertos,
    segundos: Math.round((Math.min(Date.now(), horaFinal) - horaInicio) / 1000)
  });
  guardarProgreso(progreso);

  const lista = crear("ul", "", "lista");
  for (const p of preguntas) {
    const marcada = marcadas[p.id] || "en blanco";
    const bien = marcada === p.clave;
    lista.append(crear("li",
      p.titulo + ", pregunta " + p.numero + ": " + (bien ? "correcta (" + p.clave + ")" : "marcaste " + marcada + ", era " + p.clave),
      bien ? "bien" : "mal"));
  }
  const otro = crear("a", "Hacer otro simulacro", "boton");
  otro.href = "simulacro.html";
  const tarjeta = crear("section", "", "tarjeta pregunta final");
  tarjeta.append(crearAnillo(aciertos, preguntas.length), crear("h2", "Resultado: " + aciertos + " de " + preguntas.length), otro);
  zona.replaceChildren(tarjeta, crear("h2", "Pregunta por pregunta"), lista);
  window.scrollTo(0, 0);
}
