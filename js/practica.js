// practica.js: responder una por una. Sirve para practicar y para repasar errores.
// practica.html?materia=matematicas  -> todas las preguntas de esa materia
// practica.html?repaso=si            -> solo las que tienes pendientes por error

const zona = document.querySelector("#zona");
const parametros = new URLSearchParams(location.search);
const esRepaso = parametros.get("repaso") === "si";
const materia = MATERIAS.find(m => m.id === parametros.get("materia"));

let preguntas = [];
let posicion = 0;
let aciertos = 0;

async function empezar() {
  if (!esRepaso && !materia) {
    location.href = "index.html";
    return;
  }
  document.querySelector("#titulo").textContent = esRepaso ? "Repaso de errores" : materia.nombre;

  try {
    if (esRepaso) {
      const todas = (await Promise.all(MATERIAS.map(m => cargarMateria(m.id)))).flat();
      const pendientes = idsConError();
      preguntas = mezclar(todas.filter(p => pendientes.includes(p.id)));
    } else {
      const todas = await cargarMateria(materia.id);
      // Primero las que nunca has respondido; después, las demás.
      const vistas = new Set(leerProgreso().respuestas.map(r => r.id));
      preguntas = [...todas.filter(p => !vistas.has(p.id)), ...todas.filter(p => vistas.has(p.id))];
    }
  } catch (error) {
    mostrarFallo(zona);
    return;
  }

  if (preguntas.length === 0) {
    zona.replaceChildren(crear("p", esRepaso ? "No tienes errores pendientes." : "Esta materia todavía no tiene preguntas.", "aviso"));
    return;
  }
  mostrarPregunta();
}

function mostrarPregunta() {
  const pregunta = preguntas[posicion];
  const resultado = crear("p", "", "resultado");
  resultado.setAttribute("role", "status"); // los lectores de pantalla lo leen
  const siguiente = crear("button", "Siguiente", "boton");
  siguiente.hidden = true;

  const opciones = crearOpciones(pregunta, function (letra, boton, caja) {
    // Ya respondiste: bloqueamos los botones.
    for (const b of caja.children) {
      b.disabled = true;
      if (b.textContent === pregunta.clave) b.classList.add("correcta");
    }
    const acerto = letra === pregunta.clave;
    if (acerto) {
      aciertos++;
      lanzarConfeti(boton);
    } else boton.classList.add("incorrecta");

    resultado.textContent = acerto
      ? "¡Correcto!"
      : "Marcaste " + letra + ". La respuesta correcta es " + pregunta.clave + ".";
    anotarRespuestas([{ pregunta: pregunta, marcada: letra }]);
    siguiente.hidden = false;
    siguiente.focus();
  });

  siguiente.addEventListener("click", function () {
    posicion++;
    if (posicion < preguntas.length) mostrarPregunta();
    else mostrarFinal();
  });

  const guia = crear("div", "", "guia " + pregunta.materia);
  const barra = crear("div", "", "barra");
  barra.style.setProperty("--avance", (posicion + 1) / preguntas.length);
  guia.append(crear("span", (posicion + 1) + " de " + preguntas.length, "estado"), barra);

  const tarjeta = crear("section", "", "tarjeta pregunta " + pregunta.materia);
  tarjeta.append(crear("h2", "Pregunta " + pregunta.numero), crear("p", nombreMateria(pregunta.materia) + ". " + pregunta.tema), crearEnlacePDF(pregunta));
  if (pregunta.nota) tarjeta.append(crear("p", pregunta.nota, "nota"));
  tarjeta.append(opciones, resultado, siguiente);

  zona.replaceChildren(guia, tarjeta);
}

function mostrarFinal() {
  const volver = crear("a", "Volver al inicio", "boton");
  volver.href = "index.html";
  const tarjeta = crear("section", "", "tarjeta pregunta final");
  tarjeta.append(crearAnillo(aciertos, preguntas.length), crear("h2", "Terminaste"),
    crear("p", "Acertaste " + aciertos + " de " + preguntas.length + "."), volver);
  zona.replaceChildren(tarjeta);
}

empezar();
