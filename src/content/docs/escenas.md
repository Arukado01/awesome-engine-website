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
  virtual void OnService() {}
};
```

`Start`, `Update` y `Render` son obligatorios. Los demás callbacks tienen una implementación vacía y se especializan cuando el juego los necesita.

## Responsabilidades por etapa

| Etapa | Cuándo ocurre | Uso dentro del juego |
| --- | --- | --- |
| Constructor | Al crear el registro inicial de escenas. | Preparar objetos y recursos de la instancia. |
| `Start` | Al activar o reiniciar la escena. | Restablecer la partida y registrar sus controles. |
| `OnEvent` | Al recibir eventos sin una ventana modal abierta. | Atender eventos discretos del juego. |
| `Update` | Por frame, con foco y sin una ventana modal abierta. | Avanzar lógica, movimiento y estado. |
| `Render` | Al dibujar el frame de la escena activa. | Enviar objetos a `ctx.renderer`. |
| `OnPause` | Cuando cambia el estado de pausa. | Pausar o reanudar los elementos que controla la escena. |
| `OnCleanup` | Antes de salir o reiniciar la escena. | Detener audio y limpiar estado que no debe continuar. |
| `OnService` | Una vez por iteración del motor, también sin foco, en pausa o con una ventana modal abierta. | Atender servicios de sesión, como la red local o los temporizadores en tiempo real. |

El constructor y `Start` no son equivalentes. Las instancias permanecen en el registro y pueden recibir `Start` varias veces.

## Registro de juegos

`SceneFactory::Scenes` es un `unordered_map` que asocia nombres con `unique_ptr<Scene>`. Desde el commit `90c8a77`, la fábrica del motor registra solo la escena del menú y, después, las escenas de los proyectos descritos en `Games/Projects/*.json`; los nueve juegos se registran en el proyecto AwesomeDemos.

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

Sin otra indicación, `Engine` inicia en `Menu`; `firstScene` en `Config.json` puede fijar otra escena registrada. El menú lee `games` de `Content/Config.json`. Desde el commit `90c8a77`, el motor deja esa lista vacía, y detrás de sus entradas el menú añade un botón por cada proyecto generado, salvo los creados con `--hidden`: primero los que fijan `menu.order`, de menor a mayor, y después el resto, por ID. Sin botones, muestra «Sin juegos disponibles».

## Transición diferida

`SceneManager::ChangeScene` almacena el nombre solicitado si la escena está registrada y todavía no hay otro cambio pendiente; un nombre desconocido se rechaza con un error en el registro. Engine consume esa solicitud al principio del siguiente procesamiento de eventos.

```text
ChangeScene(nombre)
     ↓
Solicitud pendiente
     ↓
Siguiente ProcessEvent
     ↓
OnCleanup de la escena anterior
     ↓
Limpieza de partículas, animaciones, entrada y políticas de la escena
     ↓
Cambio del puntero activo
     ↓
Start de la escena solicitada
     ↓
Sincronización de pausa
```

`RestartCurrentScene` utiliza el mismo mecanismo con el nombre actual. No destruye y reconstruye el objeto: por eso `Start` debe dejar la partida en un estado válido al repetirse.

## Explorar una implementación real

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/d9621ec9f2ab9792eebb4f41e2d3c3a817bea990/Games/Source/Bounce.cpp) muestra cómo una clase de juego recibe el contexto, prepara su paleta y estadísticas, solicita sonido y música y utiliza los callbacks de escena.

Desde el commit `90c8a77`, el motor no admite escenas de juego en su propio árbol: la prueba `engine.boundary` falla si aparece cualquier archivo en `Games/`. Para incorporar una escena, [crea un proyecto propio](/docs/instalacion/#crear-un-proyecto-propio) con `ae-project`: se declara en el `Games/Include` del proyecto, se implementa en su `Games/Source` y el registro generado la añade en cada build a partir del descriptor. No existe un plugin de escenas cargado en tiempo de ejecución.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

## Volver al menú principal

Durante una partida, vuelve al menú con **Menu** en el panel de pausa, con **M** o con **Select** del mando.

## Fuentes

- [Contrato Scene](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/Scene.h).
- [Fábrica de escenas](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Registro de proyectos generados](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/ProjectRegistry.h).
- [Comprobación de frontera](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Boundary/CheckEngineBoundary.cmake).
- [Solicitudes de SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/SceneManager.cpp).
- [Transiciones en Engine](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).