# Saber 11: app web para preparar el ICFES

## Objetivo
- Prepararme para el examen Saber 11 del **22 de agosto de 2027**.
- Dejarle después la app a mi hermano menor.
- Aprender a programar mientras la construyo (voy a estudiar Ingeniería de Sistemas).

## Reglas de trabajo para Claude
- Hacer **una etapa por sesión**. No avanzar a la siguiente sin que yo lo pida.
- Mostrar primero el plan de la etapa y esperar mi visto bueno.
- Explicar en español y con palabras sencillas cada archivo nuevo y sus partes importantes.
- **Preguntar antes de instalar** cualquier cosa.
- Tengo de 2 a 3 horas por semana: preferir pasos pequeños.
- Uso Windows y ya tengo Node, Python y Git. Dar los comandos para Windows.

## Reglas técnicas
- Solo HTML, CSS y JavaScript puros, sin frameworks.
- Las preguntas van en archivos JSON, uno por materia.
- El progreso se guarda en `localStorage` (vive en cada navegador, no se sincroniza).
- La app debe verse bien en el celular.
- Se publica gratis en GitHub Pages, con repositorio público: no guardar datos personales ni claves.

## Regla sobre los cuadernillos del Icfes
- Guardar solo: número de pregunta, clave (respuesta correcta), tema, página y enlace al PDF.
- Citar siempre al Icfes como fuente.
- **Nunca copiar el texto** de las preguntas, las opciones ni las lecturas.
- La pregunta se lee en el PDF y se responde en la app.

## Pendiente del banco de preguntas
- Sociales solo tiene 12 preguntas, tomadas de la guía oficial 2017-2. Falta un cuadernillo oficial en www.icfes.gov.co.
- Los temas de Matemáticas y Ciencias los asignó Claude; el Icfes no los publica así.

## Diseño
- Colores y tamaños en `css/estilos.css`; todo lo que se mueve, en `css/animaciones.css`.
- Mantener modo oscuro y respetar a quien pide menos movimiento.

## Versión mínima
1. Banco de preguntas por materia.
2. Registro de errores.
3. Simulacros cronometrados.
4. Progreso semana a semana.

Materias: Lectura Crítica, Matemáticas, Sociales y Ciudadanas, Ciencias Naturales, Inglés.

## Las 8 etapas
- [x] **Etapa 0. Plan:** este archivo, Git y el primer commit.
- [x] **Etapa 1. Página inicial:** las 5 materias, pensada para celular (HTML y CSS).
- [x] **Etapa 2. Banco de preguntas:** JSON con las 5 materias (211 preguntas).
- [x] **Etapa 3. Responder:** marcar una opción y ver si acerté (JavaScript).
- [x] **Etapa 4. Registro de errores:** guardar los fallos en `localStorage` y repasarlos.
- [x] **Etapa 5. Simulacros:** varias preguntas con cronómetro y resultado final.
- [x] **Etapa 6. Progreso:** avance semana a semana, y exportar e importar los datos.
- [ ] **Etapa 7. Publicar:** GitHub Pages y versión lista para mi hermano.

Al terminar una etapa, marcarla con `[x]` y hacer un commit.
