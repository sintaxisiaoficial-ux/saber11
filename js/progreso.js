// progreso.js: resume tu avance y permite exportar e importar los datos.
const zona = document.querySelector("#zona");
const mensaje = document.querySelector("#mensaje");

// Devuelve el lunes de la semana de una fecha, como "2027-03-08".
function lunesDe(fechaTexto) {
  const f = new Date(fechaTexto);
  const diasDesdeLunes = (f.getDay() + 6) % 7; // getDay(): 0 es domingo
  f.setDate(f.getDate() - diasDesdeLunes);
  const dos = n => String(n).padStart(2, "0");
  return f.getFullYear() + "-" + dos(f.getMonth() + 1) + "-" + dos(f.getDate());
}

// Agrupa respuestas y cuenta total y aciertos de cada grupo.
function agrupar(respuestas, obtenerGrupo) {
  const grupos = {};
  for (const r of respuestas) {
    const g = obtenerGrupo(r);
    grupos[g] = grupos[g] || { total: 0, aciertos: 0 };
    grupos[g].total++;
    if (r.acerto) grupos[g].aciertos++;
  }
  return grupos;
}

function crearTabla(encabezados, filas) {
  const tabla = crear("table");
  const cabeza = crear("tr");
  for (const e of encabezados) cabeza.append(crear("th", e));
  tabla.append(cabeza);
  for (const fila of filas) {
    const tr = crear("tr");
    for (const celda of fila) tr.append(crear("td", celda));
    tabla.append(tr);
  }
  const marco = crear("div", "", "tabla"); // permite deslizar si no cabe
  marco.append(tabla);
  return marco;
}

const porcentaje = g => Math.round(100 * g.aciertos / g.total) + " %";

// Gráfica de columnas: preguntas respondidas en las últimas 8 semanas con actividad.
function crearGrafica(semanas) {
  const claves = Object.keys(semanas).sort().slice(-8);
  const mayor = Math.max(...claves.map(c => semanas[c].total));
  const caja = crear("div", "", "tarjeta");
  const grafica = crear("div", "", "grafica");
  const ejes = crear("div", "", "ejes");
  for (const c of claves) {
    const [, mes, dia] = c.split("-");
    const texto = semanas[c].total + " respondidas, " + porcentaje(semanas[c]) + " de aciertos";
    const columna = crear("div", "", "columna");
    columna.tabIndex = 0; // se puede tocar o llegar con el teclado
    columna.setAttribute("role", "img");
    columna.setAttribute("aria-label", "Semana del " + dia + "/" + mes + ": " + texto);
    columna.style.setProperty("--alto", semanas[c].total / mayor);
    columna.append(crear("span"), crear("div", texto, "globo"));
    grafica.append(columna);
    ejes.append(crear("span", dia + "/" + mes));
  }
  caja.append(crear("p", "Preguntas respondidas por semana. Toca una columna para ver el detalle.", "nota"), grafica, ejes);
  return caja;
}

function mostrar() {
  const { respuestas, simulacros } = leerProgreso();
  if (respuestas.length === 0) {
    zona.replaceChildren(crear("p", "Todavía no has respondido preguntas.", "aviso"));
    return;
  }
  const semanas = agrupar(respuestas, r => lunesDe(r.fecha));
  const materias = agrupar(respuestas, r => r.materia);

  zona.replaceChildren(
    crear("h2", "Por semana"),
    crearGrafica(semanas),
    crear("h3", "Detalle"),
    crearTabla(["Semana del", "Respondidas", "Aciertos"],
      Object.keys(semanas).sort().reverse().map(s => [s, semanas[s].total, porcentaje(semanas[s])])),
    crear("h2", "Por materia"),
    crearTabla(["Materia", "Respondidas", "Aciertos"],
      MATERIAS.filter(m => materias[m.id]).map(m => [m.nombre, materias[m.id].total, porcentaje(materias[m.id])]))
  );
  if (simulacros.length > 0) {
    zona.append(crear("h2", "Simulacros"),
      crearTabla(["Fecha", "Materia", "Resultado", "Minutos"],
        [...simulacros].reverse().map(s => [
          new Date(s.fecha).toLocaleDateString("es-CO"),
          s.materia === "todas" ? "Todas" : nombreMateria(s.materia),
          s.aciertos + " de " + s.total,
          Math.round(s.segundos / 60)
        ])));
  }
}

// Exportar: crea un archivo con tu progreso y lo descarga.
document.querySelector("#exportar").addEventListener("click", function () {
  const archivo = new Blob([JSON.stringify(leerProgreso(), null, 2)], { type: "application/json" });
  const enlace = document.createElement("a");
  enlace.href = URL.createObjectURL(archivo);
  enlace.download = "saber11-progreso.json";
  enlace.click();
  URL.revokeObjectURL(enlace.href);
});

// Revisa que el archivo tenga la forma correcta antes de aceptarlo.
function esValido(datos) {
  const fechaBuena = x => !Number.isNaN(Date.parse(x.fecha));
  return datos !== null && Array.isArray(datos.respuestas) && Array.isArray(datos.simulacros)
    && datos.respuestas.every(r => r && typeof r.id === "string" && typeof r.acerto === "boolean"
      && fechaBuena(r) && MATERIAS.some(m => m.id === r.materia))
    && datos.simulacros.every(s => s && fechaBuena(s)
      && (s.materia === "todas" || MATERIAS.some(m => m.id === s.materia)));
}

// Importar: REEMPLAZA lo guardado en este navegador.
document.querySelector("#importar").addEventListener("change", async function (evento) {
  const archivo = evento.target.files[0];
  if (!archivo) return;
  try {
    const datos = JSON.parse(await archivo.text());
    if (!esValido(datos)) throw new Error("formato");
    if (confirm("Esto reemplaza el progreso de este dispositivo. ¿Continuar?")) {
      guardarProgreso(datos);
      mostrar();
      mensaje.textContent = "Progreso importado.";
    }
  } catch (error) {
    mensaje.textContent = "Ese archivo no es un progreso válido. No se cambió nada.";
  }
  evento.target.value = "";
});

mostrar();
