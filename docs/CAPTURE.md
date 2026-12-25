# Registro de captura de juegos

El showcase publica capturas y videos de tres juegos hechos con AwesomeEngine: Runner, Plaguefront y noTrace. Todos salen de las tomas del **24 y 25 de diciembre de 2026, hora de Colombia**, que sustituyen a las de noviembre. El directorio público de Plaguefront conserva el identificador `plagetale`.

## Revisiones

| Proyecto | Revisión | Qué aparece |
|---|---|---|
| AwesomeEngine | `965b5ebd73c30b55a65c21f030e2e151edf08f4f` | El motor de todas las tomas y el editor de la página del motor. |
| AwesomeDemos | `d9621ec9f2ab9792eebb4f41e2d3c3a817bea990` | Runner. |
| AwesomeLevels | `2564d8e2c1471d8f1a977fe95cf3f7715ff06d9d` | Luciérnagas, abierto en el editor. |
| Plaguefront (repositorio privado) | `c9e562e5a273d96fff98300a7b7a53a277ebe147` | Portada nocturna, preparación y dos batallas contra la IA. |
| noTrace (repositorio privado) | `e0f7196308d3a640b917729b3c44a7c7e536e88c` | Menú, campaña, la Cacería y su editor de niveles. |

Cada juego se compiló en Release con el contenido de esa revisión, en una copia aislada y con el motor de la tabla. Las herramientas de captura se añaden a la compilación desde fuera: no cambian el código de los juegos ni forman parte de ningún repositorio.

## Cómo se graba

Cada herramienta ejecuta el juego con el motor real, compuesto fuera de pantalla al tamaño de su diseño y avanzado a paso fijo: 1/60 s de juego por imagen. Cada imagen pasa directamente a ffmpeg, que graba a 60 FPS. No hay ventana visible ni sonido, y no se usan el ratón ni el foco del equipo. La partida se conduce por guion con un teclado y un ratón simulados:

- **Runner** (800 × 800): juega un piloto automático que pulsa W y S como una persona. En cada imagen lee la partida, prueba por delante con la física del juego si saltar, deslizarse o caer rápido, y actúa cuando ya no puede esperar. Sus fotos salen solas: a los 4 s, en el primer salto sobre un obstáculo, en el primer deslizamiento bajo uno aéreo y en el primer fin de partida.
- **Plaguefront** (1920 × 1080): el guion lleva el ratón como una persona: elige cada tropa, la acerca a la fortaleza rival y ataca si llega. El rival es la IA del juego. La herramienta no cambia el estado de la partida.
- **noTrace** (1920 × 1080): el guion recorre el menú, la campaña, la Cacería y el editor de niveles. En las misiones, la herramienta repone en cada imagen la salud del agente para que la toma no se corte y, en las de combate, le da el arma y munición de sobra. Los guardias son la IA del juego, sin cambios. En la Cacería, los tres rivales son sesiones invitadas sin ventana, conectadas por TCP en 127.0.0.1 y movidas por el mismo guion que el agente. Terminada la toma, la herramienta da al agente el límite de puntos para cerrar la partida: el informe del final del video es el de esa partida.

## Archivos publicados

| Video | Duración | Contenido y tomas |
|---|---:|---|
| `runner/videos/runner-gameplay.mp4` | 35 s | Primeros 34,6 s de `runner-carrera.mp4`: carrera, saltos, deslizamientos y obstáculos aéreos hasta el primer choque, a los 32 s, y la pantalla de fin de partida con distancia 117. |
| `runner/videos/runner-systems.mp4` | 24 s | Primeros 24 s de `runner-reinicio.mp4`: el piloto deja de jugar a los 12 s, choca, sale el fin de partida, el juego se reinicia a los 15 s y el piloto vuelve a jugar. |
| `plagetale/videos/plaguefront-gameplay.mp4` | 44 s | Portada (5,8 s), preparación (2 s) y los primeros 36 s de una batalla contra la IA en «La frontera gris». |
| `plagetale/videos/plaguefront-tactics.mp4` | 34 s | Primeros 34 s de una batalla en «Los tres pasos» (188 casillas): órdenes, rutas y turno de la IA. |
| `notrace/videos/notrace-campaign.mp4` | 54 s | Siete cortes: menú, página de la campaña, sigilo en la operación 2, derribo en la operación 1, escondite bajo una mesa de la base, combate en la operación 1 y primera persona en la operación 3. |
| `notrace/videos/notrace-hunt.mp4` | 31 s | Siete cortes: sala de la Cacería con los tres rivales, despliegue con la sala completa, tres tramos del duelo (0–7, 14–17 y 24–27,9 s de la toma), informe final y editor de niveles. |

Todas las rutas son relativas a `public/media/showcase/`. Los seis videos usan H.264, yuv420p, 30 FPS, CRF 23 y `faststart`, sin audio y sin reescalar. Pasar de 60 a 30 FPS descarta cuadros de las tomas: la velocidad del juego no cambia y no se inventan imágenes. Solo se recortan tomas y se unen por corte; no se añaden interfaces ni se retocan imágenes. ffprobe y una decodificación completa de cada video, sin errores, quedan en `docs/media-verification.json`.

### Capturas

Las fotos de Runner y Plaguefront son PNG que la herramienta guarda de la misma imagen que va al video. Las de noTrace son cuadros de sus tomas. Las miniaturas de los videos son cuadros de cada video montado.

| Archivo | Origen |
|---|---|
| `runner/screenshots/runner-city.png` | Foto de la carrera a los 4 s. |
| `runner/screenshots/runner-jump.png` | Foto del primer salto sobre un obstáculo. |
| `runner/screenshots/runner-gameplay.png` | Foto del primer deslizamiento bajo un obstáculo aéreo. |
| `runner/screenshots/runner-obstacles.png` | Cuadro de `runner-carrera.mp4` a 24 s. |
| `runner/screenshots/runner-gameover.png` | Foto del primer fin de partida, con distancia 117. |
| `plagetale/screenshots/plaguefront-menu.png` | Foto de la portada nocturna. |
| `plagetale/screenshots/plaguefront-armies.png` | Foto de la preparación de la campaña. |
| `plagetale/screenshots/plaguefront-map.png` | Foto del tablero de «La frontera gris». |
| `plagetale/screenshots/plaguefront-route.png` | Foto de la ruta de Saber en «La frontera gris». |
| `plagetale/screenshots/plaguefront-orders.png` | Foto de Saber elegido en «Los tres pasos». |
| `notrace/screenshots/notrace-menu.png` | Cuadro de `menu.mp4` a 2 s. |
| `notrace/screenshots/notrace-takedown.png` | Cuadro de `n01-derribo.mp4` a 5,4 s. |
| `notrace/screenshots/notrace-firstperson.png` | Cuadro de `n03-fp.mp4` a 9 s. |
| `notrace/screenshots/notrace-hunt.png` | Cuadro de `caceria-b.mp4` a 4,2 s. |
| `notrace/screenshots/notrace-editor.png` | Cuadro de `editor.mp4` a 5,2 s. |

### Capturas del editor

La página del motor muestra cuatro capturas del editor de AwesomeEngine, en `public/media/editor/` y a 1600 × 900. Las hace una herramienta que abre el editor real sobre una copia de cada proyecto y lo maneja con los mismos mensajes que sus pruebas, sin ratón ni foco reales:

- `editor-plaguefront.png` y `editor-depuracion.png`: Plaguefront en la vista de juego y con el panel de recursos.
- `editor-niveles.png` y `editor-luciernagas.png`: Luciérnagas, de AwesomeLevels, en el editor de niveles (nivel Prado) y en la vista de juego.

### Portada del sitio

La portada usa la misma carrera de Runner: `public/images/runner-hero-v2.webp` es la foto `runner-city.png`, y `public/images/runner-hero-loop-v2.gif` recorre de 3,5 a 12,5 s de `runner-gameplay.mp4`, con un fundido en el punto de bucle. El detalle y el comando están en [ASSETS.md](ASSETS.md).

## Procedimiento reproducible

1. Compilar cada juego en Release con el contenido de su revisión y el motor de la tabla, y añadir las herramientas de captura desde fuera de su repositorio.
2. Lanzar cada toma en un escritorio aparte e invisible, sin sonido. La herramienta escribe sus videos a 60 FPS y sus fotos en PNG.
3. Revisar cada toma con hojas de contacto y elegir recortes y fotos.
4. Montar cada video con ffmpeg y sacar su miniatura como un cuadro del video montado. Con un solo recorte, el comando es este:

```powershell
ffmpeg -ss 0 -t 34.6 -i runner-carrera.mp4 -filter_complex "[0:v]fps=30,setpts=PTS-STARTPTS,format=yuv420p[v0];[v0]concat=n=1:v=1:a=0[v]" -map "[v]" -an -c:v libx264 -preset slow -crf 23 -pix_fmt yuv420p -movflags +faststart runner-gameplay.mp4
```

Con varios recortes, cada uno entra con su `-ss` y su `-t` y la cadena une todos con `concat`.

5. Pasar ffprobe y una decodificación completa a cada video y guardar el resultado en `docs/media-verification.json`.
6. Actualizar `src/data/showcase-media.json` con rutas, títulos, textos alternativos, duración y audio reales.

## Incidencias y límites

La primera toma de «Los tres pasos» abrió «La frontera gris»: la herramienta pedía el escenario antes de que el juego leyera su carpeta de escenarios. Se corrigió la herramienta y se repitió la toma; la equivocada no se publica.

En la Cacería, reponer la salud no evita un daño que mata en una sola imagen. Por eso el video usa solo los tramos con el agente vivo. La toma del derribo de noTrace se repitió hasta que el guardia quedó sometido.

Las tomas de noviembre de 2026 (Runner a 800 × 800 y Plaguefront a 1440 × 900, grabadas con gdigrab desde la ventana de cada juego) ya no se publican. Sus originales siguen fuera de Git, en `.capture-work/`.

La licencia y procedencia de arte se documentan en [ASSETS.md](ASSETS.md). La presencia de una captura no amplía las capacidades del motor base: Plaguefront y noTrace contienen sistemas propios de cada juego que no deben anunciarse como managers generales de AwesomeEngine.
