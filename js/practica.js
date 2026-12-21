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
      preguntas = await cargarMateria(materia.id);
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
    if (acerto) aciertos++;
    else boton.classList.add("incorrecta");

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

  zona.replaceChildren(
    crear("p", (posicion + 1) + " de " + preguntas.length, "estado"),
    crear("h2", "Pregunta " + pregunta.numero),
    crear("p", "Tema: " + pregunta.tema),
    crearEnlacePDF(pregunta), opciones, resultado, siguiente
  );
}

function mostrarFinal() {
  const volver = crear("a", "Volver al inicio", "boton");
  volver.href = "index.html";
  zona.replaceChildren(
    crear("h2", "Terminaste"),
    crear("p", "Acertaste " + aciertos + " de " + preguntas.length + "."),
    volver
  );
}

empezar();
