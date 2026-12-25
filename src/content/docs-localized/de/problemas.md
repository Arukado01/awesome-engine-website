---
title: Fehlerbehebung
description: Konkrete Diagnose für Builds, Ressourcen, Steuerung, Speicherung und Grenzen der geprüften Revision.
order: 9
category: Referenz
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## CMake konfiguriert das Projekt nicht

Prüfe, ob du im richtigen Stammverzeichnis bist und `cmake --version` mindestens Version 3.28 zeigt. Wenn du `-G Ninja` gewählt hast, müssen Ninja und der Compiler im Terminal erreichbar sein.

CMake verwendet FetchContent zum Herunterladen von Abhängigkeiten. Ein Verbindungs-, Proxy- oder Git-Fehler kann diese Phase schon vor dem Kompilieren der Engine stoppen. Bewahre die ursprüngliche Meldung auf, um einen fehlgeschlagenen Download von einem C++-Fehler unterscheiden zu können.

Wenn du Generator oder Compiler wechseln musst, konfiguriere ein neues Verzeichnis; verwende keinen Cache weiter, der mit anderen Werkzeugen erstellt wurde.

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## Der Compiler findet C++20-Funktionen nicht

Das Projekt fordert C++20 an und verwendet Standardbibliotheksfunktionen wie `std::format`. Die Auswahl des Standards ergänzt keine Funktionen, die einer alten Compilerbibliothek fehlen. Prüfe sowohl die Compilerversion als auch die Standardbibliothek.

Die Pfade in `.vscode` stammen vom Rechner des Autors. Ein ungültiger Pfad in diesen Einstellungen bedeutet nicht, dass du deine Werkzeuge am gleichen Ort installieren musst.

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## Das Programm findet Config.json oder Ressourcen nicht

Starte es aus dem Stammverzeichnis neben `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

Wechsle vorher nicht in das Verzeichnis `Build`. Konfiguration, Shader, Texturen, Schriften und Sounds nutzen relative Pfade. Prüfe außerdem, ob die Namen genau mit den Dateien deiner Kopie übereinstimmen. Bei einem mit `ae-project` erstellten Projekt ist es umgekehrt: Starte es aus seinem Ordner `Build`, in den CMake die Basisressourcen der Engine und das `Content/` des Projekts kopiert. Siehe [Ein eigenes Projekt erstellen](/de/docs/instalacion/#crear-un-proyecto-propio).

Ohne `Config.json` oder mit ungültigem JSON startet die Engine trotzdem mit Standardwerten und meldet es im Protokoll; außerhalb des Stammverzeichnisses erscheint zum Beispiel `Content/Config.json: cannot open the file; using default settings`. Ein Schlüssel mit anderem Typ oder außerhalb seines Bereichs verliert nur seinen eigenen Wert. Vergleiche mit der [Referenzdatei](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Content/Config.json) und behalte die erwarteten Typen bei.

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## Fehler auf Systemen mit Beachtung der Großschreibung

Bis Commit `2fc6d20` speicherte Git `Engine/Include/utils` in Kleinbuchstaben, während die Includes `Utils` schrieben, und die Engine ließ sich auf Systemen mit Unterscheidung der Groß- und Kleinschreibung nicht bauen. Seit diesem Commit heißt der Ordner auch in Git `Utils`.

Windows toleriert diese Unterschiede in seiner üblichen Konfiguration, andere Systeme können sie ablehnen: Prüfe die Schreibweise neuer Pfade, die du hinzufügst. Abgesehen vom Raumserver `ae-rooms`, der unter Ubuntu 24.04 in WSL gebaut und getestet wurde, bestätigt die Dokumentation keine Linux-/macOS-Kompatibilität und stellt deren Builds nicht als geprüft dar.

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-oder-die-taste-m-stoppen-die-anwendung" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## Ein Spiel fehlt im Menü

Seit Commit `90c8a77` bringt die Engine keine Spiele mit: Ohne Projekte zeigt das Menü „Sin juegos disponibles“. Die Schaltfläche eines generierten Projekts stammt aus seinem Deskriptor: Prüfe, dass es nicht mit `--hidden` erstellt wurde, und kontrolliere es mit `ae-project validate --all`. Stammt das Spiel aus `games` in `Content/Config.json`, prüfe, ob `name`, `title` und `controls` Text sind: Ein Eintrag mit anderem Typ wird übersprungen, und das Protokoll nennt ihn. Starte die Engine nach dem Speichern neu.

Erscheint das Spiel, aber seine Schaltfläche bewirkt nichts, stimmt `name` nicht genau mit dem Schlüssel in `SceneFactory` überein; das Protokoll warnt beim Start davor.

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## Das Spiel pausiert beim Fensterwechsel

Das ist vorgesehenes Verhalten: Engine reagiert auf Fokusverlust, indem sie die Szene pausiert. Die Schleife rendert ohne Fokus nicht, hält aber die Uhr aktuell. Ist das Overlay nach der Rückkehr noch sichtbar, verwende Resume oder Escape.

Spieluhr und gebundene Cooldowns stoppen während der Pause; die Echtzeituhr läuft weiter. Ein eigenständiger `Cooldown` nutzt Echtzeit.

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## Effekte fehlen oder sehen nach einer Größenänderung anders aus

Die Kette wird nur konfiguriert, wenn `sf::Shader::isAvailable()` wahr ist. Bei ihrer Erstellung sind Bloom und Monitor aktiv; Glitch und Invertierung sind nicht in den normalen Ablauf eingebunden.

Bei einer Größenänderung passt die Engine die Haupttexturen an und behält die Proportionen des Spielbereichs bei. Die internen Bloom-Texturen werden beim Erstellen des Effekts anhand der Referenzgröße dimensioniert.

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## Ein Controller reagiert unerwartet

Mit dem Profil `Auto` unterscheidet die Tastenzuordnung den Hersteller Microsoft und verwendet für andere Controller die PlayStation-Tabelle. Passt ein Controller nicht, kann eine Szene das Profil Xbox, PlayStation oder generisch festlegen, das die Engine in `Save.json` speichert. Prüfe `InputBindings.cpp` und die von SFML gelieferte Identifikation. Es gibt keine universelle Controller-Datenbank und keine Neubelegung einzelner Tasten.

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="clear-löscht-den-spielstand-nicht" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## Das Spiel speichert Änderungen nicht

Prüfe das Protokoll und den Status, den `Flush()` oder `LoadResult()` liefern:

- **`InvalidData` oder `IoError` beim Start:** `Save.json` war beschädigt oder ließ sich nicht lesen. SaveManager bewahrt die Datei unverändert auf und speichert nichts in ihr; das Protokoll nennt Datei und Ursache. Repariere die Datei bei geschlossener Anwendung oder lege sie beiseite und starte die Anwendung erneut.
- **`Busy`:** Ein anderer Schreiber hält `Save.json.lock`, zum Beispiel eine weitere Instanz der Engine, die denselben Ordner nutzt. Schließe sie und versuche es erneut.
- **`IoError` beim Schreiben:** Die temporäre Datei ließ sich nicht schreiben oder die Datei nicht ersetzen. Unter Windows passiert das zum Beispiel, wenn `Save.json` schreibgeschützt oder in einem anderen Programm geöffnet ist. Der vorherige Spielstand bleibt unverändert, und die Änderung bleibt für den nächsten `Flush()` ausstehend.
- **`InvalidData` beim Schreiben:** Ein gespeicherter Text ist kein gültiges UTF-8. Es wird nichts geschrieben, und die vorherige Datei bleibt erhalten.

Eine `Save.json.tmp`, die nach einem abrupten Abbruch zurückbleibt, wird nie gelesen; der nächste Speichervorgang ersetzt sie. Sichere vor Tests `Content/Save.json`.

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## Eine Bildschirmaufnahme wird nicht gespeichert

F12 speichert unter `Content/Screenshots`. Prüfe Schreibrechte und freien Speicherplatz. ScreenshotManager protokolliert, ob das Bild gespeichert werden konnte; der Aufnahmeton wird nur abgespielt, wenn der Speichervorgang Erfolg meldet.

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## Ein reproduzierbares Problem melden

Gib beim Erstellen eines Issues im [Repository](https://github.com/Arukado01/AwesomeEngine) den verwendeten Commit, das Betriebssystem, den Compiler, den ausgeführten Befehl, das Arbeitsverzeichnis, die Fehlermeldung und die Schritte zur Reproduktion an. Teile mit, ob deine Kopie lokale Änderungen enthält: So lässt sich veröffentlichter Code von noch laufender Entwicklung unterscheiden.

<span id="fuentes" aria-hidden="true"></span>

## Quellen

- [Build-Konfiguration](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/CMakeLists.txt).
- [Verhalten von Engine](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).
- [Diagnosen von Config.json](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineConfig.cpp).
- [Tatsächliches Szenenregister](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Persistenz mit SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/SaveManager.cpp).
