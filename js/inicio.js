// inicio.js: muestra cuántas preguntas hay en cada materia.
for (const materia of MATERIAS) {
  const estado = document.querySelector("#estado-" + materia.id);
  cargarMateria(materia.id)
    .then(function (preguntas) {
      const n = preguntas.length;
      estado.textContent = n === 0 ? "Sin preguntas todavía" : n === 1 ? "1 pregunta" : n + " preguntas";
    })
    .catch(() => { estado.textContent = "No se pudo cargar"; });
}
