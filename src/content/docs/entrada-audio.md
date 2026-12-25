---
title: Entrada, audio e interfaz
description: Asignación de acciones, mandos, atajos globales, reproducción sonora y widgets TGUI.
order: 8
category: Sistemas
---

## Una acción, varias entradas

InputManager utiliza identificadores enteros de acción y un `unordered_multimap` de bindings. Una acción puede asociarse a más de una entrada. `Pressed(action)` devuelve verdadero cuando alguna de las asignaciones está presionada.

Los tipos de binding de la revisión de referencia son:

```cpp
struct Keyboard {
  sf::Keyboard::Scan key;
};
struct Mouse {
  sf::Mouse::Button button;
};
struct Gamepad {
  GamepadButton button;
  int id = 0;
};
struct Axis {
  sf::Joystick::Axis axis;
  float threshold = 0.5f;
  int id = 0;
};

using Binding = std::variant<Keyboard, Mouse, Gamepad, Axis>;
```

Estos tipos pertenecen al namespace `Input`. `Pressed` consulta el estado actual; `JustPressed` y `JustReleased` dan el flanco del frame, calculado justo antes de `Scene::Update`. Para eventos discretos, las escenas también disponen de `OnEvent`.

Los ejes se normalizan dividiendo su valor entre 100 y se comparan con el umbral positivo o negativo configurado. Engine limpia los bindings al cambiar de escena; cada juego debe volver a establecer los suyos al comenzar.

## Mandos y cursor

El código contiene tablas de botones lógicos para Xbox y PlayStation; el perfil genérico usa cada botón físico tal cual. Con el perfil `Auto`, el predeterminado, selecciona la tabla Xbox cuando identifica el vendor de Microsoft y la de PlayStation en los demás casos. El jugador puede fijar otro perfil en las preferencias del mando, que el motor guarda en `Save.json`. Esta heurística no garantiza que todo mando tenga el mismo mapeo.

Los gatillos L2/R2 no tienen botón en la tabla Xbox, así que un binding de botón L2 o R2 se lee de los gatillos: en Windows, por XInput si el mando es de Microsoft; si no, del eje Z compartido, o de Z y R si las preferencias separan los gatillos. Los ejes son un tipo de binding independiente.

CursorManager mueve el cursor con la palanca izquierda, con la zona muerta, la sensibilidad y la inversión de las preferencias del mando. También convierte la posición del ratón a coordenadas de una vista. GuiManager transforma el botón lógico South en eventos de clic para los widgets.

## Atajos globales

| Entrada | Acción |
| --- | --- |
| F12 | Guardar una captura PNG. |
| Alt + Enter | Alternar pantalla completa a prueba, con confirmación. También funciona con Enter del teclado numérico. |
| Enter | Mantener el modo de pantalla pendiente y guardarlo. Sin cambio pendiente, llega a la escena como cualquier tecla. |
| R | Reiniciar la escena activa. |
| Escape / Start del mando | Alternar el panel de pausa durante una partida. Con un cambio de pantalla pendiente, lo revierte. |
| M / Select del mando | Volver al menú principal. |

Los atajos se procesan en `EngineVisitor`. Una escena que declara `handlesPause` en su `ScenePolicy` recibe Escape, Start, R, M y Select como cualquier tecla. La pérdida de foco pausa la escena. Al recuperarlo, se reanuda únicamente si no siguen abiertos el overlay ni la confirmación de pantalla.

Alt + Enter aplica el modo nuevo a prueba y abre una ventana con cuenta atrás de 10 segundos, medidos en tiempo real aunque la escena esté en pausa. Enter o el botón Mantener conservan el modo y lo guardan en `Content/Save.json`; Escape, Start, el botón Revertir, otro Alt + Enter o el fin del plazo devuelven el anterior. El modo confirmado se aplica en el siguiente arranque sin volver a preguntar.

## Audio de la revisión de referencia

AudioManager mantiene el volumen global y los niveles Music/Effect. ResourceManager entrega buffers compartidos y música; cada escena administra sus fuentes.

```cpp
void AudioManager::SetGlobalVolume(float volume) {
  sf::Listener::setGlobalVolume(volume);
}
```

<span id="trabajo-local-en-desarrollo" aria-hidden="true"></span>

### Grupos de audio

`AudioManager::CreateGroup` crea un `AudioGroup` para reunir sonidos y música de una escena. El grupo pausa y reanuda únicamente las fuentes que estaban reproduciéndose, y permite detener o ajustar sus canales. Runner y Bounce lo utilizan.

Conserva el grupo en la escena para mantener sus fuentes; por ejemplo:

```cpp
auto sound = audioGroup.AddSound(ctx.resources.AcquireSound("RunnerJump.wav"), 20.f);
if (sound) audioGroup.Play(*sound);
```

## Interfaz TGUI

GuiManager conecta TGUI con la ventana SFML. Carga `Content/Themes/Dark.txt`, aplica la fuente `Relidux.otf`, habilita el uso de Tab y proporciona métodos para añadir o retirar widgets.

El overlay crea botones a partir de `OverlaySelection` usando `magic_enum`. La selección se consume una vez y Engine ejecuta la acción correspondiente. La GUI se dibuja después del posprocesado de la escena.

## Fuentes

- [Tipos de entrada](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Utils/InputBindings.h).
- [Consulta de bindings](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/InputManager.cpp).
- [Mapeo de mandos](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Utils/InputBindings.cpp).
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/AudioManager.cpp).
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/GuiManager.cpp).
- [Atajos globales](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineVisitor.cpp).
- [Confirmación de pantalla](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).
- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Managers/AudioGroup.h).
