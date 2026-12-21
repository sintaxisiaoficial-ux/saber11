// errores.js: lista las preguntas cuya última respuesta fue incorrecta.
const zona = document.querySelector("#zona");

async function mostrarErrores() {
  let todas;
  try {
    todas = (await Promise.all(MATERIAS.map(m => cargarMateria(m.id)))).flat();
  } catch (error) {
    mostrarFallo(zona);
    return;
  }
  const pendientes = idsConError();
  const errores = todas.filter(p => pendientes.includes(p.id));

  if (errores.length === 0) {
    zona.replaceChildren(crear("p", "No tienes errores pendientes. Aparecerán aquí cuando falles una pregunta.", "aviso"));
    return;
  }

  const repasar = crear("a", "Repasar ahora (" + errores.length + ")", "boton");
  repasar.href = "practica.html?repaso=si";
  zona.replaceChildren(repasar);

  for (const m of MATERIAS) {
    const deMateria = errores.filter(p => p.materia === m.id);
    if (deMateria.length === 0) continue;
    const lista = crear("ul", "", "lista");
    for (const p of deMateria) {
      const fila = crear("li");
      fila.append(crear("p", p.titulo + ", pregunta " + p.numero + ": " + p.tema), crearEnlacePDF(p));
      lista.append(fila);
    }
    zona.append(crear("h2", m.nombre), lista);
  }
}

mostrarErrores();
