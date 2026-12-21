// inicio.js: cuenta regresiva, resumen y avance de cada materia.

// ---------- Cuenta regresiva ----------
const examen = new Date(2027, 7, 22); // en JavaScript los meses empiezan en 0: 7 es agosto
const hoy = new Date();
hoy.setHours(0, 0, 0, 0);
const dias = Math.round((examen - hoy) / (1000 * 60 * 60 * 24));
const cuenta = document.querySelector("#cuenta");

if (dias > 0) {
  cuenta.replaceChildren(dias === 1 ? "Falta " : "Faltan ", crear("span", String(dias), "dias"), dias === 1 ? " día" : " días");
} else if (dias === 0) {
  cuenta.textContent = "¡Es hoy! Mucha suerte";
}

// ---------- Resumen ----------
const respuestas = leerProgreso().respuestas;
const buenas = respuestas.filter(r => r.acerto).length;
document.querySelector("#respondidas").textContent = respuestas.length;
document.querySelector("#repasar").textContent = idsConError().length;
if (respuestas.length > 0) {
  document.querySelector("#aciertos").textContent = Math.round(100 * buenas / respuestas.length) + " %";
}

// ---------- Avance por materia ----------
// Una pregunta está dominada si tu última respuesta fue correcta.
const ultima = {};
for (const r of respuestas) ultima[r.id] = r.acerto;

for (const materia of MATERIAS) {
  const estado = document.querySelector("#estado-" + materia.id);
  cargarMateria(materia.id)
    .then(function (preguntas) {
      const dominadas = preguntas.filter(p => ultima[p.id] === true).length;
      estado.textContent = dominadas + " de " + preguntas.length + " dominadas";
      document.querySelector("#barra-" + materia.id).style.setProperty("--avance", dominadas / (preguntas.length || 1));
    })
    .catch(() => { estado.textContent = "No se pudo cargar"; });
}
