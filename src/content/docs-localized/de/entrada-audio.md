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

Diese Typen gehören zum Namensraum `Input`. Die Abfrage liefert den aktuellen Zustand und erkennt nicht automatisch den Zeitpunkt des Tastendrucks. Für einzelne Ereignisse steht den Szenen auch `OnEvent` zur Verfügung.

Achsen werden durch Division ihres Werts durch 100 normalisiert und mit der eingestellten positiven oder negativen Schwelle verglichen. Engine löscht die Belegungen beim Szenenwechsel; jedes Spiel muss seine Belegungen beim Start erneut setzen.

<span id="mandos-y-cursor" aria-hidden="true"></span>

## Controller und Cursor

Der Code enthält Tabellen logischer Tasten für Xbox und PlayStation. Bei Erkennung des Herstellers Microsoft wird die Xbox-Tabelle gewählt, andernfalls die PlayStation-Tabelle. Diese Heuristik garantiert keine gleiche Belegung aller Controller.

Die L2/R2-Trigger besitzen in der Xbox-Tabelle keinen Button: In dieser Tastenbelegung ist ihr Eintrag als nicht verfügbar markiert. Achsen sind ein eigenständiger Belegungstyp.

CursorManager bewegt den Cursor mit dem Stick unter Berücksichtigung von `joystickDeadzone`. Er rechnet außerdem die Mausposition in die Koordinaten einer Ansicht um. GuiManager wandelt den logischen Button South in Klickereignisse für Widgets um.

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

Die Tastenkürzel werden in `EngineVisitor` verarbeitet. Bei Fokusverlust wird die Szene pausiert. Bei Rückkehr des Fokus wird sie nur fortgesetzt, wenn weder das Overlay noch die Bestätigung des Anzeigemodus geöffnet ist.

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

- [Eingabetypen](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/utils/InputBindings.h).
- [Abfrage der Belegungen](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/InputManager.cpp).
- [Controller-Zuordnung](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Utils/InputBindings.cpp).
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/AudioManager.cpp).
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/GuiManager.cpp).
- [Globale Tastenkürzel](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Engine/Source/Core/EngineVisitor.cpp).
- [Bestätigung des Anzeigemodus](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Engine/Source/Core/Engine.cpp).

- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/AudioGroup.h).
