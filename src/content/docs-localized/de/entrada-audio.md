---
title: Eingabe, Audio und Oberfläche
description: Aktionsbelegung, Controller, globale Tastenkürzel, Audiowiedergabe und TGUI-Widgets.
order: 8
category: Systeme
---

<span id="una-acción-varias-entradas" aria-hidden="true"></span>

## Eine Aktion, mehrere Eingaben

InputManager verwendet ganzzahlige Aktionskennungen und eine `unordered_multimap` für Belegungen. Eine Aktion kann mit mehreren Eingaben verknüpft werden. `Pressed(action)` gibt wahr zurück, sobald eine der zugewiesenen Eingaben gedrückt ist.

Die Referenzrevision enthält folgende Belegungstypen:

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

Diese Typen gehören zum Namensraum `Input`. `Pressed` liefert den aktuellen Zustand; `JustPressed` und `JustReleased` liefern die Flanke des Frames, berechnet direkt vor `Scene::Update`. Für einzelne Ereignisse steht den Szenen auch `OnEvent` zur Verfügung.

Achsen werden durch Division ihres Werts durch 100 normalisiert und mit der eingestellten positiven oder negativen Schwelle verglichen. Engine löscht die Belegungen beim Szenenwechsel; jedes Spiel muss seine Belegungen beim Start erneut setzen.

<span id="mandos-y-cursor" aria-hidden="true"></span>

## Controller und Cursor

Der Code enthält Tabellen logischer Tasten für Xbox und PlayStation; das generische Profil verwendet jede physische Taste unverändert. Mit dem Standardprofil `Auto` wird bei Erkennung des Herstellers Microsoft die Xbox-Tabelle gewählt, andernfalls die PlayStation-Tabelle. Der Spieler kann in den Controller-Einstellungen, die die Engine in `Save.json` speichert, ein anderes Profil festlegen. Diese Heuristik garantiert keine gleiche Belegung aller Controller.

Die L2/R2-Trigger besitzen in der Xbox-Tabelle keinen Button, daher wird eine L2- oder R2-Tastenbelegung aus den Triggern gelesen: unter Windows über XInput, wenn der Controller von Microsoft stammt; sonst aus der gemeinsamen Z-Achse oder aus Z und R, wenn die Einstellungen die Trigger trennen. Achsen sind ein eigenständiger Belegungstyp.

CursorManager bewegt den Cursor mit dem linken Stick, mit Totzone, Empfindlichkeit und Invertierung aus den Controller-Einstellungen. Er rechnet außerdem die Mausposition in die Koordinaten einer Ansicht um. GuiManager wandelt den logischen Button South in Klickereignisse für Widgets um.

<span id="atajos-globales" aria-hidden="true"></span>

## Globale Tastenkürzel

| Eingabe | Aktion |
| --- | --- |
| F12 | Eine PNG-Aufnahme speichern. |
| Alt + Eingabetaste | Vollbild zur Probe umschalten, mit Bestätigung. Die Eingabetaste am Ziffernblock funktioniert ebenfalls. |
| Eingabetaste | Den ausstehenden Anzeigemodus behalten und speichern. Ohne ausstehende Änderung erreicht sie die Szene wie jede andere Taste. |
| R | Die aktive Szene neu starten. |
| Escape / Start am Controller | Das Pausenmenü während eines Spiels ein- oder ausblenden. Bei einer ausstehenden Anzeigeänderung diese zurücknehmen. |
| M / Select am Controller | Zum Hauptmenü zurückkehren. |

Die Tastenkürzel werden in `EngineVisitor` verarbeitet. Eine Szene, die in ihrer `ScenePolicy` `handlesPause` angibt, erhält Escape, Start, R, M und Select wie jede andere Taste. Bei Fokusverlust wird die Szene pausiert. Bei Rückkehr des Fokus wird sie nur fortgesetzt, wenn weder das Overlay noch die Bestätigung des Anzeigemodus geöffnet ist.

Alt + Eingabetaste wendet den neuen Modus zur Probe an und öffnet ein Fenster mit einem 10-Sekunden-Countdown, der in Echtzeit läuft, auch wenn die Szene pausiert ist. Die Eingabetaste oder die Schaltfläche Mantener behalten den Modus und speichern ihn in `Content/Save.json`; Escape, Start, die Schaltfläche Revertir, ein weiteres Alt + Eingabetaste oder das Ende der Frist stellen den vorherigen wieder her. Der bestätigte Modus wird beim nächsten Start ohne erneute Nachfrage angewendet.

<span id="audio-de-la-revisión-de-referencia" aria-hidden="true"></span>

## Audio in der Referenzrevision

AudioManager verwaltet globale Lautstärke und Music-/Effect-Pegel. ResourceManager liefert gemeinsame Puffer und Musik; jede Szene verwaltet ihre Quellen.

```cpp
void AudioManager::SetGlobalVolume(float volume) {
  sf::Listener::setGlobalVolume(volume);
}
```

<span id="trabajo-local-en-desarrollo" aria-hidden="true"></span>

<span id="grupos-de-audio" aria-hidden="true"></span>

### Audiogruppen

`AudioManager::CreateGroup` erstellt eine `AudioGroup` für Sounds und Musik einer Szene. Sie pausiert und startet nur zuvor laufende Quellen und kann Kanäle stoppen oder einstellen. Runner und Bounce nutzen sie.

Bewahre die Gruppe in der Szene auf, damit ihre Quellen erhalten bleiben; zum Beispiel:

```cpp
auto sound = audioGroup.AddSound(ctx.resources.AcquireSound("RunnerJump.wav"), 20.f);
if (sound) audioGroup.Play(*sound);
```

<span id="interfaz-tgui" aria-hidden="true"></span>

## TGUI-Oberfläche

GuiManager verbindet TGUI mit dem SFML-Fenster. Er lädt `Content/Themes/Dark.txt`, verwendet die Schrift `Relidux.otf`, aktiviert Tab-Navigation und bietet Methoden zum Hinzufügen und Entfernen von Widgets.

Das Overlay erstellt Buttons mithilfe von `magic_enum` aus `OverlaySelection`. Die Auswahl wird einmal verarbeitet, und Engine führt die zugehörige Aktion aus. Die GUI wird nach der Nachbearbeitung der Szene gezeichnet.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Eingabetypen](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Utils/InputBindings.h).
- [Abfrage der Belegungen](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/InputManager.cpp).
- [Controller-Zuordnung](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Utils/InputBindings.cpp).
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/AudioManager.cpp).
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/GuiManager.cpp).
- [Globale Tastenkürzel](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineVisitor.cpp).
- [Bestätigung des Anzeigemodus](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).

- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Managers/AudioGroup.h).
