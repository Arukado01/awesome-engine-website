# Procedencia de recursos visuales

Auditoría de AwesomeEngine realizada el 1 de noviembre de 2026. Revisión del código: `26f87960712bb1d5ff91ddce9370ff65256bf191`.

## Imagen fija de la portada

`public/images/runner-hero-v2.webp` es la foto `public/media/showcase/runner/screenshots/runner-city.png` en WebP con calidad 90; la genera `scripts/optimize-images.mjs`. La foto es de la carrera de Runner grabada el **25 de diciembre de 2026, hora de Colombia**, a los 4 s de la toma `runner-carrera` (herramienta y procedencia en [CAPTURE.md](CAPTURE.md)). Mide 800 × 800 y muestra al personaje de Runner, obstáculos, la ciudad nocturna y el HUD. Es el mismo instante que el primer cuadro del GIF, así que pasar de la imagen fija a la animación no da saltos. El sitio la usa también al pausar la animación y cuando se prefiere movimiento reducido. No debe rotularse como captura de otra escena, un editor visual o una función nueva del motor.

Sustituye a `runner-hero.webp`, que salía de una captura de noviembre (`Content/Screenshots/Screenshot_20261101_161342_465.png` del motor, revisada en la auditoría) y sigue en la historia de Git.

Atribución sugerida: «Runner · captura real de Awesome Engine. Carlos Cortina, 2026».

## GIF de Runner en la portada

Rehecho el **25 de diciembre de 2026, hora de Colombia**, con la misma toma que la imagen fija. Conserva lo que pidió el usuario en noviembre: **8,5 segundos por ciclo** y una unión suave entre final e inicio. Ahora es un solo tramo continuo de la partida, con un fundido de medio segundo en el punto de bucle; no se generaron imágenes con IA ni se recreó el juego.

- Archivo publicado: `public/images/runner-hero-loop-v2.gif`. El nombre cambia para que nadie vea la versión anterior desde la caché: las imágenes se guardan un día (`firebase.json`).
- Fuente: `public/media/showcase/runner/videos/runner-gameplay.mp4`, tramo **00:03.500–00:12.500** (9 s). Ese MP4 son los primeros 34,6 s de la toma, sin cortes. El tramo muestra carrera, saltos, obstáculos, ciudad nocturna y HUD; el primer choque llega a los 32 s, fuera del tramo.
- Lienzo: **800 × 800**, sin reescalar. Salida: **102 fotogramas a 12 FPS nominales**, **8500 ms exactos por ciclo** y repetición infinita (extensión NETSCAPE2.0, loop 0).
- La velocidad y el sentido de avance se conservan. Pasar a 12 FPS descarta cuadros de la grabación, sin ralentizar ni acelerar el gameplay. El fundido de 0,5 s reduce los 9 s del tramo a los 8,5 s del ciclo.

La edición usa índices base cero a 12 FPS. El tramo A contiene 108 cuadros. La secuencia de salida es:

| Tramo | Fotogramas fuente | Cuadros de salida | Duración |
|---|---|---:|---:|
| Carrera | A 6–101 | 96 | 8 s |
| Fundido final → inicio | A 102–107 con A 0–5 | 6 | 0,5 s |

En el fundido, el peso del inicio es `alpha = min(2,4 × t, 1)`, con tiempo local `t = 0, 1/12, …, 5/12` segundos: pasa del final puro al inicio puro. El último cuadro del ciclo es A 5; al repetir continúa con A 6, el cuadro del segundo 4 de la toma. No hay reversa, cuadro de parada ni duplicación del límite. El fundido es una edición visible, no una escena naturalmente periódica.

- Optimización: paleta de 64 colores, sin dithering y codificación de diferencias. No se reescala ni se reconstruye movimiento. Las demoras de 80/90 ms del GIF suman exactamente **8500 ms**.
- Tamaño: **17.830.524 bytes** (17,00 MiB). Se conserva la resolución nativa y la legibilidad del arte; la paleta reducida puede introducir bandas suaves en el cielo oscuro.

Se inspeccionaron hojas del ciclo completo y de los ocho últimos cuadros seguidos de los ocho primeros. El GIF se decodificó completo sin errores y se verificaron dimensiones, cantidad de cuadros, demoras y extensión de repetición.

Sustituye al GIF de noviembre (`runner-hero-loop-8-5s.gif`), un montaje de dos fragmentos de las tomas de entonces que sigue en la historia de Git.

Comando reproducible desde la raíz del sitio (FFmpeg 8.1.1):

```powershell
$loopFilter = @"
[0:v]fps=12,trim=end_frame=108,setpts=N/(12*TB),split=3[hs][ms][ts];[hs]trim=end_frame=6,setpts=PTS-STARTPTS[h];[ms]trim=start_frame=6:end_frame=102,setpts=PTS-STARTPTS[m];[ts]trim=start_frame=102:end_frame=108,setpts=PTS-STARTPTS[t];[t][h]blend=all_expr='A*(1-min(T*2.4,1))+B*min(T*2.4,1)':shortest=1[x];[m][x]concat=n=2:v=1:a=0,setpts=N/(12*TB),split[a][b];[a]palettegen=max_colors=64:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle
"@
ffmpeg -hide_banner -loglevel error -y -ss 3.5 -t 9 -i public/media/showcase/runner/videos/runner-gameplay.mp4 -filter_complex $loopFilter -loop 0 public/images/runner-hero-loop-v2.gif
```

## Otros recursos existentes

- `Build/RunnerStress.png`: captura real de una prueba de resistencia. El programa de prueba retira obstáculos antes de que alcancen al jugador. No representa una partida normal ni demuestra un rendimiento garantizado.
- `Build/RunnerTikTokPreview.png`: composición promocional preexistente con imagen del juego y textos añadidos. No es una captura íntegra de la ventana.
- `Content/Textures/Runner*.png`: recursos usados por la escena Runner. Su incorporación está registrada en el commit `5cb924b0c1799a5a406fbe40431d08ce425aec38`.

La presencia de estos archivos en el motor no implica que todos estén incluidos en el sitio. Después de la auditoría inicial se grabaron ejecuciones reales de Runner y Plaguefront. En diciembre de 2026 se grabaron de nuevo, junto con noTrace y el editor del motor; las revisiones, el procedimiento y los seis MP4 publicados se documentan en [CAPTURE.md](CAPTURE.md). El arte que muestran es el de cada juego y viaja en su repositorio.

## Licencias y alcance

El repositorio del motor contiene una licencia MIT con copyright 2026 Carlos Cortina: [LICENSE.md](https://github.com/Arukado01/AwesomeEngine/blob/26f87960712bb1d5ff91ddce9370ff65256bf191/LICENSE.md).

No contiene un manifiesto de autoría o licencia individual para cada textura, fuente y sonido. Este documento registra el origen observable de los archivos, sin atribuir una licencia individual que no está documentada. La licencia MIT del código nuevo del sitio no cambia los derechos de recursos de terceros. Conservar las atribuciones originales y completar el registro de procedencia al incorporar nuevos materiales.

El sitio no necesita copiar la fuente `Relidux.otf` ni distribuir sonidos del motor para presentar la captura.

Los diagramas de arquitectura y el logotipo vectorial elaborados para este sitio son recursos propios del sitio. Los diagramas explican el código y deben identificarse como diagramas, no como capturas del motor.

## Incorporar una captura nueva

1. Obtenerla de una ejecución real del motor y conservar el archivo original.
2. Registrar escena, revisión del motor, fecha y ruta de origen.
3. Exportar un formato optimizado para la web, sin alterar la funcionalidad mostrada.
4. Añadir texto alternativo descriptivo y dimensiones para evitar saltos de diseño.
5. Incorporar la atribución y cualquier licencia específica conocida.

## Identidad visual aprobada

El usuario eligió expresamente el símbolo A diseñado para el sitio y su paleta lavanda. Los correos utilizan la variante blanca sobre fondo oscuro. La variante con trazo oscuro y acento lavanda está disponible en public/images/awesome-engine-logo-dark.png y se utiliza en la copia local del motor. La fuente vectorial es public/images/awesome-engine-mark.svg; su derivado PNG transparente de 512 × 512 es public/images/awesome-engine-logo.png. El favicon y Open Graph emplean el mismo diseño. Al finalizar la entrega se sustituye únicamente Content/Textures/icon.png del motor, por petición explícita del usuario. El icono anterior se conserva fuera de los archivos públicos en .capture-work/originals/engine-icon-original.png. El cursor del sitio es ese mismo símbolo, como el cursor del motor: girado 29,5° alrededor de la punta de la A, que es el punto de clic, con 24 px de lado mayor y un borde fino del tono contrario. Se deriva de public/images/awesome-engine-mark.svg en public/images/awesome-engine-cursor.png, con la A clara para el tema oscuro, y public/images/awesome-engine-cursor-dark.png, con la A oscura para el tema claro, cada uno con su versión @2x.

## Fuentes del sitio

Inter, Space Grotesk y Jersey 10 se sirven localmente mediante Fontsource y conservan SIL Open Font License 1.1. Los textos completos, incluidos sus avisos de autoría, se distribuyen en public/fonts/OFL-Inter.txt, public/fonts/OFL-SpaceGrotesk.txt y public/fonts/OFL-Jersey10.txt. Jersey 10 se limita a etiquetas cortas de la interfaz (estilo arcade); títulos y texto de lectura usan Space Grotesk e Inter.

