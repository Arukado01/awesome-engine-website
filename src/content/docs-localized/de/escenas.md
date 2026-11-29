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

`SceneFactory::Scenes` ist eine `unordered_map`, die Namen mit `unique_ptr<Scene>` verbindet. Die Factory registriert neun Spiele, die Menüszene und zuletzt die Szenen der in `Games/Projects/*.json` beschriebenen Projekte.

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

`Engine` startet in `Menu`. Das Menü lädt `games` aus `Content/Config.json`. Bounce ist registriert und kann ergänzt werden. Nach diesen Einträgen fügt das Menü für jedes generierte Projekt eine Schaltfläche hinzu, außer für die mit `--hidden` erstellten.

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

Um eine Szene in deiner Kopie hinzuzufügen, halte dich an die bestehende Aufteilung: Deklaration unter `Games/Include`, Implementierung unter `Games/Source` und explizite Registrierung in `SceneFactory.cpp`. Die `CMakeLists.txt` im Stammverzeichnis zählt diese `.cpp`-Dateien einzeln auf; füge deine also der Liste hinzu. Wenn du die Engine nicht anfassen möchtest, [erstelle ein eigenes Projekt](/de/docs/instalacion/#crear-un-proyecto-propio) mit `ae-project`: Seine Szene wird bei jedem Build aus dem Deskriptor registriert. Es gibt kein zur Laufzeit geladenes Szenen-Plugin.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="einschränkung-beim-menüzugriff" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Zum Hauptmenü zurückkehren

Kehre im Spiel mit **Menu** im Pausenfenster, **M** oder **Select** am Controller zum Hauptmenü zurück.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Scene-Vertrag](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Scene/Scene.h).
- [SceneFactory-Register](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Scene/SceneFactory.cpp).
- [Register der generierten Projekte](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Include/Scene/ProjectRegistry.h).
- [Anfragen an SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/SceneManager.cpp).
- [Übergänge in Engine](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Core/Engine.cpp).
