---
title: Escenas y ciclo de vida
description: El contrato Scene, el registro de juegos, las transiciones diferidas y la limpieza de estado.
order: 7
category: Núcleo del motor
---

## El contrato de una escena

Una escena recibe `EngineContext` por referencia y define cómo comenzar, actualizarse y dibujarse. Este contrato existe en la revisión de referencia:

```cpp
class Scene {
protected:
  EngineContext &ctx;

public:
  Scene(EngineContext &context) : ctx(context) {}
  virtual ~Scene() = default;

  virtual void Start() = 0;
  virtual void Update() = 0;
  virtual void Render() const = 0;

  virtual void OnEvent(const sf::Event &) {};
  virtual void OnPause(bool /* pausa */) {};
  virtual void OnCleanup() {};
};
```

`Start`, `Update` y `Render` son obligatorios. Los demás callbacks tienen una implementación vacía y se especializan cuando el juego los necesita.

## Responsabilidades por etapa

| Etapa | Cuándo ocurre | Uso dentro del juego |
| --- | --- | --- |
| Constructor | Al crear el registro inicial de escenas. | Preparar objetos y recursos de la instancia. |
| `Start` | Al activar o reiniciar la escena. | Restablecer la partida y registrar sus controles. |
| `OnEvent` | Al recibir eventos con el overlay oculto. | Atender eventos discretos del juego. |
| `Update` | Por frame, con foco y sin overlay visible. | Avanzar lógica, movimiento y estado. |
| `Render` | Al dibujar el frame de la escena activa. | Enviar objetos a `ctx.renderer`. |
| `OnPause` | Cuando cambia el estado de pausa. | Pausar o reanudar los elementos que controla la escena. |
| `OnCleanup` | Antes de salir o reiniciar la escena. | Detener audio y limpiar estado que no debe continuar. |

El constructor y `Start` no son equivalentes. Las instancias permanecen en el registro y pueden recibir `Start` varias veces.

## Registro de juegos

`SceneFactory::Scenes` es un `unordered_map` que asocia nombres con `unique_ptr<Scene>`. La fábrica registra nueve juegos, la escena del menú y, al final, las escenas de los proyectos descritos en `Games/Projects/*.json`.

```cpp
scenes.emplace("Bounce", std::make_unique<Bounce::Game>(context));
scenes.emplace("Clicker", std::make_unique<Clicker::Game>(context));
scenes.emplace("MemoryCard", std::make_unique<MemoryCard::Game>(context));
scenes.emplace("TicTacToe", std::make_unique<TicTacToe::Game>(context));
scenes.emplace("MineSweeper", std::make_unique<MineSweeper::Game>(context));
scenes.emplace("Runner", std::make_unique<Runner::Game>(context));
scenes.emplace("Tetris", std::make_unique<Tetris::Game>(context));
scenes.emplace("Pong", std::make_unique<Pong::Game>(context));
scenes.emplace("Breakout", std::make_unique<Breakout::Game>(context));
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

`Engine` inicia en `Menu`. El menú lee `games` de `Content/Config.json`. Bounce está registrado y puede añadirse a esa lista. Detrás de esas entradas, el menú añade un botón por cada proyecto generado, salvo los creados con `--hidden`.

## Transición diferida

`SceneManager::ChangeScene` almacena el nombre solicitado si todavía no hay otro cambio pendiente. Engine consume esa solicitud al principio del siguiente procesamiento de eventos.

```text
ChangeScene(nombre)
     ↓
Solicitud pendiente
     ↓
Siguiente ProcessEvent
     ↓
OnCleanup de la escena anterior
     ↓
Limpieza de partículas y bindings de entrada
     ↓
Cambio del puntero activo
     ↓
Start de la escena solicitada
     ↓
Sincronización de pausa
```

`RestartCurrentScene` utiliza el mismo mecanismo con el nombre actual. No destruye y reconstruye el objeto: por eso `Start` debe dejar la partida en un estado válido al repetirse.

## Explorar una implementación real

[Bounce](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Games/Source/Bounce.cpp) muestra cómo una clase de juego recibe el contexto, prepara su paleta y estadísticas, solicita sonido y música y utiliza los callbacks de escena.

Para incorporar una escena en tu propia copia, sigue la separación existente: declaración en `Games/Include`, implementación en `Games/Source` y registro explícito en `SceneFactory.cpp`. El `CMakeLists.txt` raíz enumera esos `.cpp` uno por uno, así que añade el tuyo a la lista. Si prefieres no tocar el motor, [crea un proyecto propio](/docs/instalacion/#crear-un-proyecto-propio) con `ae-project`: su escena se registra a partir del descriptor en cada build. No existe un plugin de escenas cargado en tiempo de ejecución.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

## Volver al menú principal

Durante una partida, vuelve al menú con **Menu** en el panel de pausa, con **M** o con **Select** del mando.

## Fuentes

- [Contrato Scene](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Scene/Scene.h).
- [Registro SceneFactory](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Scene/SceneFactory.cpp).
- [Registro de proyectos generados](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Include/Scene/ProjectRegistry.h).
- [Solicitudes de SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/SceneManager.cpp).
- [Transiciones en Engine](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Core/Engine.cpp).