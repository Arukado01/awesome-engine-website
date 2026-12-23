---
title: Configuración
description: Valores de la ventana, tiempo, audio y cursor, y límites de la configuración JSON actual.
order: 3
category: Primeros pasos
---

## El archivo de configuración

El motor lee `Content/Config.json` al iniciar. Este ejemplo muestra una sola entrada de `games`. Desde el commit `88783ce`, el archivo del motor deja esa lista vacía.

```json
{
  "windowTitle": "Awesome Engine",
  "windowSize": [800, 800],
  "frameRateLimit": 120,
  "disableSfmlLogs": true,
  "maximumDeltaTime": 0.03,
  "globalVolume": 100,
  "backgroundColor": [100, 100, 100],
  "cursorSize": 21,
  "cursorSpeed": 800,
  "joystickDeadzone": 0.1,
  "games": [
    {
      "name": "Clicker",
      "title": "Clicker",
      "controls": "Hit: Left Click / South"
    }
  ]
}
```

## Qué controla cada valor

| Clave | Efecto |
| --- | --- |
| `windowTitle` | Título de la ventana SFML. |
| `windowSize` | Tamaño inicial en modo ventana y tamaño lógico del área de juego. |
| `frameRateLimit` | Límite de frames solicitado a la ventana; por defecto, 120 si la clave no existe. |
| `disableSfmlLogs` | Silencia el stream de errores de SFML cuando vale `true`. |
| `maximumDeltaTime` | Máximo delta de simulación, en segundos, que entrega TimeManager por frame. |
| `globalVolume` | Volumen global aplicado al listener de SFML. |
| `backgroundColor` | Tinte RGB del fondo utilizado por RenderManager. |
| `cursorSize` | Tamaño en píxeles del lado más largo del cursor basado en `Icon.png`. Por defecto, 24. |
| `cursorSpeed` | Velocidad del cursor al moverlo con el mando. |
| `joystickDeadzone` | Zona muerta por defecto de las palancas del mando, para el cursor y para las escenas. La que el jugador guarde en `Save.json` tiene prioridad. |

El límite de 120 frames es una configuración, **no una medición de rendimiento**. Tampoco implica que la simulación use un timestep fijo: el tiempo varía por frame y se limita con `maximumDeltaTime`.

## Cambiar la configuración

Modifica el JSON con la aplicación cerrada y vuelve a ejecutarla desde la raíz del repositorio. La configuración se carga al inicio y no hay recarga automática del archivo. En el editor, «Ajustes del proyecto» edita el `Config.json` de la raíz abierta y lo valida igual que el motor al arrancar.

Conserva las claves y los tipos del ejemplo. Un archivo ausente o con JSON inválido no impide el arranque: el motor usa todos los valores por defecto. Si una clave falta, tiene otro tipo o queda fuera de su rango, solo esa clave toma su valor por defecto y el resto se conserva. Cada problema queda en el registro al arrancar con el archivo, el campo y la causa, por ejemplo `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` fija el tamaño de diseño que usan los juegos. Al cambiar el tamaño de la ventana, el motor adapta el renderizado al tamaño real y mantiene las coordenadas y proporciones del diseño.

## Configuración de cada juego

La lista `games` define qué juegos muestra el menú y en qué orden. `name` debe coincidir con la clave de `SceneFactory`. `title` es la etiqueta y `controls` es el texto de ayuda. Reinicia el motor tras editar el archivo. Una entrada cuyo `name`, `title` o `controls` no sea texto se omite del menú; si `name` no corresponde a ninguna escena registrada, su botón aparece pero no hace nada. El registro avisa de ambos casos al arrancar.

Detrás de esas entradas, el menú añade un botón por cada proyecto generado con `ae-project`, aunque `Config.json` falte o no sea válido; los creados con `--hidden` solo se registran por nombre. Los que fijan `menu.order` van primero, de menor a mayor, y el resto después, por ID; sin ningún botón, el menú muestra «Sin juegos disponibles». El `Config.json` del motor y el de cada proyecto generado dejan `games` vacío, porque los botones salen de los descriptores. Consulta [Crear un proyecto propio](/docs/instalacion/#crear-un-proyecto-propio).

Las reglas de cada juego están en el `Games/Include/Config` de su proyecto y requieren recompilar si cambian. Sin otra indicación, `Engine` inicia la escena `Menu`; la clave `firstScene` puede nombrar otra escena registrada.

## Preferencias del sitio y del motor

El selector claro, oscuro o sistema de este sitio modifica únicamente su interfaz web. El motor configura TGUI con `Content/Themes/Dark.txt`; la documentación no presupone que el selector web exista dentro del ejecutable.

## Fuentes

- [Valores originales de Config.json](https://github.com/Arukado01/AwesomeEngine/blob/843ff80279f1a12efdbd940d0ded5068246daf81/Content/Config.json).
- [Config.json sin juegos](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Config.json).
- [Lectura de EngineConfig](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineConfig.cpp).
- [Orden de los botones generados](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Tools/ProjectGenerator/Source/Registry.cpp).
- [Registro de escenas al arrancar](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).
- [Cálculo del delta time](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/TimeManager.cpp).