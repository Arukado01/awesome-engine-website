---
title: Szenen und Lebenszyklus
description: Der Scene-Vertrag, die Spielregistrierung, verzögerte Übergänge und das Aufräumen des Zustands.
order: 7
category: Engine-Kern
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## Der Vertrag einer Szene

Eine Szene erhält `EngineContext` als Referenz und definiert, wie sie startet, aktualisiert und gezeichnet wird. Dieser Vertrag existiert in der Referenzrevision:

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

`Start`, `Update` und `Render` sind verpflichtend. Die anderen Callbacks haben eine leere Implementierung und werden bei Bedarf vom Spiel spezialisiert.

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## Aufgaben nach Phase

| Phase | Zeitpunkt | Verwendung im Spiel |
| --- | --- | --- |
| Konstruktor | Beim Erstellen des anfänglichen Szenenregisters. | Objekte und Ressourcen der Instanz vorbereiten. |
| `Start` | Beim Aktivieren oder Neustarten der Szene. | Die Partie zurücksetzen und ihre Steuerung registrieren. |
| `OnEvent` | Bei Ereignissen mit verborgenem Overlay. | Einzelne Spielereignisse behandeln. |
| `Update` | Pro Frame, mit Fokus und ohne sichtbares Overlay. | Logik, Bewegung und Zustand fortschreiben. |
| `Render` | Beim Zeichnen des Frames der aktiven Szene. | Objekte an `ctx.renderer` senden. |
| `OnPause` | Bei einer Änderung des Pausenzustands. | Die von der Szene verwalteten Elemente pausieren oder fortsetzen. |
| `OnCleanup` | Vor dem Verlassen oder Neustarten der Szene. | Audio stoppen und Zustand entfernen, der nicht fortbestehen soll. |

Konstruktor und `Start` sind nicht gleichbedeutend. Instanzen bleiben im Register und können mehrere `Start`-Aufrufe erhalten.

<span id="registro-de-juegos" aria-hidden="true"></span>

## Registrierung der Spiele

`SceneFactory::Scenes` ist eine `unordered_map`, die Namen mit `unique_ptr<Scene>` verbindet. Seit Commit `865759c` registriert die Factory der Engine nur die Menüszene und danach die Szenen der in `Games/Projects/*.json` beschriebenen Projekte; die neun Spiele werden im Projekt AwesomeDemos registriert.

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

`Engine` startet in `Menu`. Das Menü lädt `games` aus `Content/Config.json`. Seit Commit `865759c` lässt die Engine diese Liste leer, und nach ihren Einträgen fügt das Menü für jedes generierte Projekt eine Schaltfläche hinzu, außer für die mit `--hidden` erstellten: zuerst die mit `menu.order`, aufsteigend, danach die übrigen nach ID. Ohne Schaltflächen zeigt es „Sin juegos disponibles“.

<span id="transición-diferida" aria-hidden="true"></span>

## Verzögerter Übergang

`SceneManager::ChangeScene` speichert den angeforderten Namen, sofern noch kein anderer Wechsel aussteht. Engine verarbeitet die Anfrage zu Beginn des nächsten Ereignisverarbeitungsschritts.

```text
ChangeScene(Name)
     ↓
Ausstehende Anfrage
     ↓
Nächster ProcessEvent-Aufruf
     ↓
OnCleanup der vorherigen Szene
     ↓
Partikel und Eingabebindungen löschen
     ↓
Aktiven Zeiger wechseln
     ↓
Start der angeforderten Szene
     ↓
Pausenzustand synchronisieren
```

`RestartCurrentScene` verwendet denselben Mechanismus mit dem aktuellen Namen. Das Objekt wird nicht zerstört und neu aufgebaut; deshalb muss `Start` die Partie auch bei wiederholtem Aufruf in einen gültigen Zustand versetzen.

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## Eine echte Implementierung erkunden

[Bounce](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Games/Source/Bounce.cpp) zeigt, wie eine Spielklasse den Kontext erhält, Schläger und Statistiken vorbereitet, Sound und Musik anfordert und die Szenen-Callbacks verwendet.

Seit Commit `865759c` nimmt die Engine keine Spielszenen in ihrem eigenen Baum mehr auf: Der Test `engine.boundary` schlägt fehl, sobald eine Datei in `Games/` auftaucht. Um eine Szene hinzuzufügen, [erstelle ein eigenes Projekt](/de/docs/instalacion/#crear-un-proyecto-propio) mit `ae-project`: Deklariere sie im `Games/Include` des Projekts, implementiere sie in seinem `Games/Source`, und das generierte Register fügt sie bei jedem Build aus dem Deskriptor hinzu. Es gibt kein zur Laufzeit geladenes Szenen-Plugin.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="einschränkung-beim-menüzugriff" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Zum Hauptmenü zurückkehren

Kehre im Spiel mit **Menu** im Pausenfenster, **M** oder **Select** am Controller zum Hauptmenü zurück.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Scene-Vertrag](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Scene/Scene.h).
- [Szenen-Factory](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Register der generierten Projekte](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Include/Scene/ProjectRegistry.h).
- [Grenzprüfung](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake).
- [Anfragen an SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/SceneManager.cpp).
- [Übergänge in Engine](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Core/Engine.cpp).
