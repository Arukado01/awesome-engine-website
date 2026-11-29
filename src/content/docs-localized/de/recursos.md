---
title: Ressourcen und Persistenz
description: Laden von Texturen, Sounds, Schriften und Musik sowie JSON-Speicherung und Bildschirmaufnahmen der Engine.
order: 6
category: Systeme
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## Wo nach Dateien gesucht wird

ResourceManager löst Namen innerhalb bestimmter Verzeichnisse auf. Übergib einen Dateinamen relativ zur passenden Kategorie, nicht den vollständigen Pfad ab dem Stammverzeichnis.

| API | Verzeichnis | Ergebnis |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

Die Pfade beziehen sich auf das Arbeitsverzeichnis der Anwendung. Starte sie deshalb aus dem Repository-Stammverzeichnis, in dem `Content` liegt.

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## Funktionsweise des Caches

Texturen, Soundbuffer und Schriften werden in nach Dateinamen indizierten Maps gespeichert. Eine spätere Anfrage nutzt den vorhandenen Eintrag. Die folgende Funktion stammt aus dem Referenzcode:

```cpp
sf::Texture *ResourceManager::FetchTexture(const std::string &filename) {
  if (const auto cached = textures_.find(filename); cached != textures_.end()) {
    return &cached->second;
  }

  sf::Texture texture;
  if (!texture.loadFromFile("Content/Textures/" + filename)) {
    LOG_ERROR("Failed to load texture: {}", filename);
    return nullptr;
  }

  return &textures_.emplace(filename, std::move(texture)).first->second;
}
```

Der Manager behält den Besitz dieser Objekte. Nutzer dürfen die erhaltenen Zeiger nicht löschen. Es gibt auch keine öffentliche Operation zum Entladen, zur Cache-Invalidierung oder zum automatischen Neuladen.

Prüfe das Ergebnis vor der Nutzung. Schlägt ein Ladevorgang fehl, erhältst du `nullptr`, und der Cache speichert nichts; die nächste Anfrage liest daher erneut von der Festplatte. Es genügt, die Datei zu reparieren, um sie ohne Neustart wiederherzustellen. Texturen, Schriftarten und Sounds erfüllen diesen Vertrag. Ausgegebene Zeiger bleiben gültig, auch wenn der Cache wächst.

<span id="música-y-sonido" aria-hidden="true"></span>

## Musik und Sounds

Kurze Sounds verwenden zwischengespeicherte `sf::SoundBuffer`. Das Spiel erstellt und hält seine `sf::Sound`-Quellen, während es diese Buffer nutzt.

`FetchMusic` öffnet eine Datei in einem `sf::Music`-Objekt und gibt es in einem `optional` zurück; bei einem Fehler liefert es `std::nullopt`. Musik wird nicht im Cache von ResourceManager gehalten: Die Szene hält das erhaltene Objekt und steuert seine Wiedergabe.

Nicht alle Ladevorgänge des Projekts laufen über den Manager. Der Hintergrund von RenderManager, Shader und bestimmte Kernressourcen werden direkt durch ihre Klassen geöffnet.

<span id="guardado-json" aria-hidden="true"></span>

## JSON-Speicherung

SaveManager liest beim Erstellen `Save.json` aus seinem Stammordner. Standardmäßig ist das `Content`; der Konstruktor akzeptiert auch einen anderen Ordner. Existiert die Datei nicht oder ist sie leer, beginnt er mit einem leeren Objekt. Seine Schnittstelle bietet `Set`, `Get`, `Has`, `Erase` und `Clear`.

`Set`, `Erase` und `Clear` hinterlassen ausstehende Änderungen. `Flush()` schreibt sie sofort, und der Destruktor ruft es beim Beenden auf; ohne ausstehende Änderungen bleibt die Festplatte unberührt. Auch das Löschen des letzten Schlüssels oder das vollständige Leeren mit `Clear` wird gespeichert.

Jeder Schreibvorgang folgt drei Schritten:

1. Er nimmt die Sperre `Save.json.lock`, die nur einen Schreiber zulässt.
2. Er schreibt `Save.json.tmp` in denselben Ordner und liest die Datei zur Prüfung erneut ein.
3. Er benennt die temporäre Datei in einem Schritt über `Save.json` um.

Schlägt etwas fehl, bleibt die vorherige Datei unverändert, und die Änderung bleibt für den nächsten `Flush()` ausstehend. Das Format ändert sich nicht: JSON mit vier Leerzeichen Einrückung. Es bleibt lokale Speicherung, ohne Cloud-Speicherung.

`Flush()`, `LoadResult()` und die Slot-Operationen melden ihr Ergebnis mit einem `SaveResult`: einem Status und einer Meldung mit Datei und Ursache.

| Status | Bedeutung |
| --- | --- |
| `Ok` | Der Vorgang war erfolgreich. |
| `Missing` | Es gibt kein Dokument: Es existiert nicht oder ist leer. |
| `InvalidData` | Der Inhalt ist beschädigt oder hat nicht die erwartete Form. |
| `FutureVersion` | Eine neuere Version hat es geschrieben; es bleibt unangetastet. |
| `Busy` | Ein anderer Schreiber hält die Sperre. |
| `IoError` | Die Datei konnte nicht gelesen, geschrieben oder ersetzt werden. |
| `InvalidArgument` | Der Slot-Name oder die Version ist ungültig. |

Ist `Save.json` beschädigt, enthält kein Objekt oder lässt sich nicht lesen, läuft das Spiel mit den Standardwerten weiter. `LoadResult()` beschreibt das Problem, das Protokoll hält es fest, und die Datei bleibt unverändert erhalten: Es wird nichts in ihr gespeichert, bis du sie reparierst und das Spiel neu startest.

<span id="slots-con-versión" aria-hidden="true"></span>

### Versionierte Slots

Slots speichern Dokumente unabhängig von den Schlüsseln in `Save.json`, eine Datei pro Slot unter `<Stammordner>/Slots/<Name>.json`. Jede Datei umschließt die Spieldaten, die die Engine nicht auswertet, zusammen mit der Version ihres Formats:

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` schreibt mit denselben Schritten wie bei `Save.json` und mit einer eigenen Sperre für jeden Slot.
- `ReadSlot(name, supportedVersion)` liefert ein `SlotDocument` mit Ergebnis, Version und Daten.
- Namen erlauben Kleinbuchstaben, Ziffern, `-` und `_`, bis zu 64 Zeichen. Versionen beginnen bei 1.
- Eine ältere Version wird unverändert geliefert; die Migration übernimmt das Spiel. Eine neuere Version liefert `FutureVersion` ohne Daten.
- `WriteSlot` ersetzt nie einen beschädigten Slot oder einen aus einer neueren Version.

Lege vor Tests an der Persistenz eine Kopie deiner Daten an, bevor du die Datei änderst.

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## Bildschirmaufnahmen

**F12** ruft `ScreenshotManager::Take` auf. Der Manager kopiert das Fenster in eine Textur, entnimmt das Bild und speichert ein PNG unter `Content/Screenshots`. Das Verzeichnis wird bei Bedarf erstellt.

Der Name enthält Datum und Uhrzeit samt Millisekunden. Das Ergebnis wird protokolliert, und bei erfolgreicher Speicherung wird ein Ton abgespielt. Die Anwendung benötigt Schreibrechte für dieses Verzeichnis.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Laden und Caching von Ressourcen](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp).
- [ResourceManager-API](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h).
- [Persistenz mit SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp).
- [SaveManager-API](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h).
- [Sperre für nur einen Schreiber](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp).
- [PNG-Aufnahmen](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp).
