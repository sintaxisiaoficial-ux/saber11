# Saber 11

App web para preparar el examen Saber 11 con los cuadernillos oficiales del Icfes. No es una app oficial.

## Abrirla en el PC (Windows)
La app lee archivos JSON, y el navegador no lo permite con doble clic. Hace falta un servidor local:

1. Abre una terminal en esta carpeta.
2. Escribe `python -m http.server 8000`
3. Abre http://localhost:8000 en el navegador.
4. Para apagarlo, pulsa Ctrl + C en la terminal.

## Agregar preguntas
Cada materia tiene su archivo en `datos/`. Ejemplo de la forma (datos inventados):

```json
{
  "materia": "Matemáticas",
  "fuente": "Icfes",
  "cuadernillos": [
    { "id": "mat-ejemplo", "titulo": "Cuadernillo de ejemplo", "url": "https://..." }
  ],
  "preguntas": [
    { "id": "mat-ejemplo-1", "cuadernillo": "mat-ejemplo", "numero": 1, "clave": "A", "tema": "Porcentajes", "pagina": 6 }
  ]
}
```

- El `id` de cada pregunta no se puede repetir ni cambiar: con él se guarda tu progreso.
- Si una pregunta no tiene opciones A a D, añade por ejemplo `"opciones": ["A", "B", "C"]`.
- Nunca copies el texto de las preguntas: solo número, clave, tema, página y enlace.
