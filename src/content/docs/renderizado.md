---
title: Renderizado y efectos
description: Cómo se dibuja una escena 2D, se aplican Bloom y Monitor y se controlan las vistas y partículas.
order: 5
category: Sistemas
---

## Una escena, una textura intermedia

`RenderManager` dibuja los objetos SFML de la escena en `target_` mediante `Draw(const sf::Drawable&)`. La textura se ajusta al tamaño de la ventana.

Al comenzar el frame, `BeginDrawing` limpia el target y dibuja el fondo. `FinishDrawing` publica la textura, aplica los efectos y devuelve la textura que Engine presenta en la ventana. Las escenas no necesitan gestionar directamente la ventana.

## Cadena de posprocesado

Esta es la selección de efectos del código de referencia:

```cpp
// Post Process Effects
 effects_.emplace_back(std::make_unique<EffectBloom>());
 effects_.emplace_back(std::make_unique<EffectMonitor>());
 // effects_.emplace_back(std::make_unique<EffectGlitch>());
```

Bloom y Monitor se añaden únicamente si los shaders están disponibles. Para aplicar varios efectos, `FinishDrawing` alterna dos targets: la salida de una pasada se convierte en la entrada de la siguiente.

| Efecto | Estado | Función |
| --- | --- | --- |
| Bloom | Implementado y activo | Difumina la imagen a media resolución y suma el resultado a la imagen original. |
| Monitor | Implementado y activo | Aplica el shader de monitor, con resolución y tiempo como parámetros. |
| Glitch | Experimental; desactivado | Su clase y shader existen, pero la incorporación al pipeline está comentada. |
| Inversión | Experimental; no conectada | Su clase y shader existen; RenderManager no lo añade a la cadena. |

La etiqueta experimental describe su integración actual. No presupone una fecha prevista de activación.

## Las cuatro etapas de Bloom

```text
Imagen de la escena
       ↓
1. Downsample → textura A, mitad de ancho y alto
       ↓
2. Blur vertical → textura B
       ↓
3. Blur horizontal → textura A
       ↓
4. Composición aditiva: original + textura A
```

`EffectBloom` carga `Default.vert`, `Downsample.frag`, `Blur.frag` y `Additive.frag` desde `Content/Shaders`. Las texturas intermedias se dimensionan al construir el efecto.

Esta organización permite describir las pasadas existentes; no hay mediciones publicadas que permitan asignar un porcentaje de mejora de rendimiento.

## Vistas y coordenadas

El manager expone dos operaciones sencillas:

```cpp
void RenderManager::SetView(const sf::View &view) {
  target_.setView(view);
}

void RenderManager::ResetView() {
  SetView(target_.getDefaultView());
}
```

Se trata de acceso a vistas 2D de SFML. No existe un `CameraManager` ni cámara 3D. Solo las escenas documentales centran la vista en el objeto que lleva su cámara principal; en las demás, la escena mueve su vista. `CursorManager` permite consultar la posición del cursor convertida a una `sf::View`.

`RenderManager::Resize` ajusta las texturas principales de escena y posprocesado al tamaño real de la ventana. `GetFitView` centra el área de juego sin estirarla. El fondo cubre el espacio restante y la interfaz y el cursor usan la misma vista de contenido.

## Partículas

`ParticleManager` mantiene partículas con posición, velocidad, aceleración, tiempo de vida, tamaño y color. `Update` avanza su movimiento y elimina las que terminan; `Render` dibuja cuadrados que pierden opacidad con el tiempo.

El límite por defecto es **128 partículas**. El vector reserva esa capacidad y `Emit` descarta nuevas partículas cuando no hay espacio o la vida es inválida. El límite es una configuración de implementación, no una medida de capacidad máxima del motor.

La escena decide cuándo actualizar y renderizar las partículas. Engine las limpia al cambiar de escena. Runner utiliza este sistema para el polvo de movimiento.

`EmitBurst` genera partículas usando `ParticleEmitterConfig` y `RandomManager`. Comprueba los rangos y limita la cantidad a la capacidad disponible.

## Animación y colisiones

`SpriteAnimator` avanza clips en bucle o una vez, informa los fotogramas cruzados y calcula rectángulos de una hoja de sprites. `AnimationManager` administra identificadores, grupos y pausas; Runner obtiene un animador y avanza su carrera directamente.

`CollisionManager` expone `Intersect` y `Sweep` para cajas alineadas a los ejes. El barrido devuelve el tiempo de contacto, la normal y si ya existía solapamiento; Runner y Bounce lo usan en colisiones seleccionadas. No es un motor físico general.

Crea y configura el animador una vez; conserva el grupo y avánzalo en cada actualización:

```cpp
const AnimationGroup group = 1;
const AnimationHandle handle = ctx.animations.Create(group);
ctx.animations.Configure(handle, {0, 6, 12.f}, SpritePlaybackMode::Loop);
ctx.animations.AdvanceGroup(group, ctx.time.GetDeltaTime());
```

## Fuentes

- [Pipeline de RenderManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/RenderManager.cpp).
- [Implementación de Bloom](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Graphics/Effects/EfflectBloom.cpp).
- [Shader Monitor](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Content/Shaders/Monitor.frag).
- [Partículas](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/ParticleManager.cpp).
- [AnimationManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Managers/AnimationManager.h).
- [SpriteAnimator](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Graphics/SpriteAnimator/SpriteAnimator.h).
- [CollisionManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Include/Managers/CollisionManager.h).
