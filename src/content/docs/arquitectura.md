---
title: Arquitectura del motor
description: Recorre el bucle principal, EngineContext, la propiedad de los objetos y la relación entre sistemas.
order: 4
category: Núcleo del motor
---

## De la entrada al frame

`main()` construye un `Engine` y un `FrameProfiler`, y repite tres operaciones del motor mientras la ventana sigue abierta; el perfilador solo escribe intervalos si la variable de entorno `AE_FRAME_LOG` indica un CSV. Este fragmento procede del código de referencia:

```cpp
while (engine.IsRunning()) {
  engine.ProcessEvent();
  engine.Update();

  if (!engine.HasFocus()) {
    sf::sleep(sf::milliseconds(10));
    continue;
  }

  engine.Render();
  profiler.Frame();
}
```

Sin foco, el bucle sigue procesando eventos y actualizando el reloj; omite el renderizado y duerme 10 ms. `Engine::Update` también comprueba el foco antes de avanzar la escena.

## Responsabilidades de Engine

`Engine` posee un `EngineContext`, el registro de escenas, la referencia a la escena activa, un overlay de pausa y su ventana, salvo cuando un anfitrión como el editor aporta la suya. Su función es coordinar estos elementos.

```text
Engine
├── sf::RenderWindow
├── EngineContext
│   ├── renderer · resources · particles
│   ├── animations · collisions
│   ├── input · cursor · gui
│   ├── audio · time · random
│   └── scenes · save · screenshot · clipboard · window
├── SceneFactory::Scenes
│   └── nombre → unique_ptr<Scene>
├── currentScene → Scene activa
└── Overlay → widgets TGUI
```

El contexto se pasa por referencia a cada escena. Así, un juego accede a `ctx.renderer`, `ctx.input` o `ctx.resources` sin construir servicios duplicados.

## Procesamiento de eventos

Al comenzar `ProcessEvent`, el motor consume el cambio de escena pendiente. Después extrae los eventos de `sf::RenderWindow` y los distribuye:

1. `EngineVisitor` atiende cierre, foco, tamaño, mandos y atajos globales.
2. `GuiManager` envía el evento a TGUI.
3. Sin una ventana modal abierta, como la pausa o la confirmación de pantalla, `InputManager` anota el evento y la escena lo recibe en `OnEvent`.
4. El motor procesa cualquier selección del overlay y sincroniza el estado de pausa.

La GUI y la escena participan en el mismo procesamiento; no hay un bus de eventos separado documentado.

## Actualización y tiempo

`TimeManager` calcula el tiempo transcurrido desde el frame anterior y lo limita a `gConfig.maximumDeltaTime`. Después se actualiza el cursor y, si no hay una ventana modal abierta, se llama a `Scene::Update`.

El sistema no implementa un acumulador de pasos fijos. Los juegos deciden cómo utilizar el delta de tiempo y sus propios temporizadores.

`TimeManager` distingue tiempo real y tiempo de juego. Engine pausa el reloj de juego con la escena; un `Cooldown` vinculado usa ese reloj por defecto. Un cooldown independiente conserva su reloj real.

Un cooldown vinculado usa tiempo de juego por defecto:

```cpp
auto cooldown = ctx.time.CreateCooldown(1.f, TimeDomain::Game);
```

## Renderizado y capas

La escena dibuja sobre una `sf::RenderTexture`. RenderManager aplica la cadena de efectos y devuelve la textura final. Engine la presenta en la ventana y dibuja encima la GUI y el cursor.

```text
Scene::Render
     ↓
RenderManager / RenderTexture
     ↓
Bloom → Monitor
     ↓
Ventana → GUI → Cursor → display
```

Los efectos solo se incorporan cuando `sf::Shader::isAvailable()` devuelve verdadero. La GUI y el cursor se dibujan después del posprocesado. Consulta [Renderizado](/docs/renderizado/) para seguir las pasadas de Bloom.

## Propiedad y memoria

- Las escenas se almacenan en un `unordered_map` de `unique_ptr<Scene>`.
- Los efectos se almacenan en un vector de `unique_ptr<Effect>`.
- La escena activa es un puntero sin propiedad; su objeto sigue perteneciendo al registro.
- Los managers forman parte de `EngineContext` por valor.
- ResourceManager mantiene texturas y fuentes por valor, y comparte los buffers de sonido mediante `shared_ptr`.

El proyecto emplea RAII y contenedores estándar. No hay un gestor de memoria personalizado ni un ECS genérico. Todas las escenas registradas se construyen en `CreateScenes`; el cambio de escena no construye una nueva instancia en cada transición.

## Organización del código

| Directorio | Contenido |
| --- | --- |
| `Engine/Include` | Contratos y tipos del núcleo, managers, escenas, efectos y utilidades. |
| `Engine/Source` | Implementaciones y punto de entrada. |
| `Games/Include` | Clases de juego, tipos y constantes de configuración. Desde el commit `88783ce` están en cada proyecto, no en el motor. |
| `Games/Source` | Lógica y renderizado de los juegos, también en cada proyecto. |
| `Content` | Recursos gráficos y sonoros, fuentes, shaders, tema y JSON. |
| `Tools/ProjectGenerator` | Generador `ae-project`: catálogo de perfiles y módulos, plantillas y código de la herramienta. |
| `cmake` | `AwesomeEngineProject.cmake`, con la función `ae_add_project`, que compila un proyecto contra el motor. |

## Fuentes

- [Bucle principal](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Main.cpp).
- [Coordinación de Engine](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).
- [Definición de EngineContext](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Core/EngineContext.h).
- [Propiedad de las escenas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Include/Scene/SceneFactory.h).