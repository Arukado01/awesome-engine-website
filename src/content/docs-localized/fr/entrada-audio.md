---
title: Entrées, audio et interface
description: Association d’actions, manettes, raccourcis globaux, lecture sonore et widgets TGUI.
order: 8
category: Systèmes
---

<span id="una-acción-varias-entradas" aria-hidden="true"></span>

## Une action, plusieurs entrées

InputManager utilise des identifiants d’action entiers et un `unordered_multimap` d’associations. Une action peut être liée à plusieurs entrées. `Pressed(action)` renvoie vrai lorsqu’au moins une entrée associée est enfoncée.

Les types d’association de la révision de référence sont :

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

Ces types appartiennent à l’espace de noms `Input`. `Pressed` vérifie l’état actuel ; `JustPressed` et `JustReleased` donnent le front de l’image, calculé juste avant `Scene::Update`. Pour les événements ponctuels, les scènes disposent aussi d’`OnEvent`.

Les axes sont normalisés en divisant leur valeur par 100, puis comparés au seuil positif ou négatif configuré. Engine supprime les associations lors d’un changement de scène ; chaque jeu doit rétablir les siennes au démarrage.

<span id="mandos-y-cursor" aria-hidden="true"></span>

## Manettes et curseur

Le code contient des tables de boutons logiques Xbox et PlayStation ; le profil générique utilise chaque bouton physique tel quel. Avec le profil `Auto`, celui par défaut, il choisit la table Xbox lorsqu’il identifie le fabricant Microsoft et la table PlayStation dans les autres cas. Le joueur peut fixer un autre profil dans les préférences de la manette, que le moteur enregistre dans `Save.json`. Cette heuristique ne garantit pas une correspondance identique sur toutes les manettes.

Les gâchettes L2/R2 n’ont pas de bouton dans la table Xbox ; une association de bouton L2 ou R2 est donc lue sur les gâchettes : sous Windows, via XInput si la manette est de Microsoft ; sinon, sur l’axe Z partagé, ou sur Z et R si les préférences séparent les gâchettes. Les axes constituent un type d’association séparé.

CursorManager déplace le curseur avec le stick gauche, selon la zone morte, la sensibilité et l’inversion des préférences de la manette. Il convertit aussi la position de la souris en coordonnées d’une vue. GuiManager transforme le bouton logique South en événements de clic pour les widgets.

<span id="atajos-globales" aria-hidden="true"></span>

## Raccourcis globaux

| Entrée | Action |
| --- | --- |
| F12 | Enregistrer une capture PNG. |
| Alt + Entrée | Basculer en plein écran à l’essai, avec confirmation. La touche Entrée du pavé numérique fonctionne aussi. |
| Entrée | Conserver le mode d’affichage en attente et l’enregistrer. Sans changement en attente, la touche parvient à la scène comme une autre. |
| R | Redémarrer la scène active. |
| Échap / Start de la manette | Afficher ou masquer le panneau de pause pendant une partie. Avec un changement d’affichage en attente, l’annuler. |
| M / Select de la manette | Revenir au menu principal. |

Les raccourcis sont traités dans `EngineVisitor`. Une scène qui déclare `handlesPause` dans sa `ScenePolicy` reçoit Escape, Start, R, M et Select comme n’importe quelle touche. La perte du focus met la scène en pause. Lorsqu’il revient, la scène reprend uniquement si ni le panneau ni la confirmation de l’affichage ne sont ouverts.

Alt + Entrée applique le nouveau mode à l’essai et ouvre une fenêtre avec un compte à rebours de 10 secondes, mesuré en temps réel même lorsque la scène est en pause. Entrée ou le bouton Mantener conservent le mode et l’enregistrent dans `Content/Save.json` ; Échap, Start, le bouton Revertir, un autre Alt + Entrée ou la fin du délai rétablissent le précédent. Le mode confirmé s’applique au démarrage suivant sans redemander.

<span id="audio-de-la-revisión-de-referencia" aria-hidden="true"></span>

## Audio de la révision de référence

AudioManager gère le volume global et les niveaux Music/Effect. ResourceManager fournit les tampons partagés et la musique ; chaque scène gère ses sources.

```cpp
void AudioManager::SetGlobalVolume(float volume) {
  sf::Listener::setGlobalVolume(volume);
}
```

<span id="trabajo-local-en-desarrollo" aria-hidden="true"></span>

<span id="grupos-de-audio" aria-hidden="true"></span>

### Groupes audio

`AudioManager::CreateGroup` crée un `AudioGroup` pour les sons et la musique d’une scène. Il met en pause et reprend uniquement les sources en lecture et permet d’arrêter ou régler les canaux. Runner et Bounce l’utilisent.

Conservez le groupe dans la scène pour garder ses sources ; par exemple :

```cpp
auto sound = audioGroup.AddSound(ctx.resources.AcquireSound("RunnerJump.wav"), 20.f);
if (sound) audioGroup.Play(*sound);
```

<span id="interfaz-tgui" aria-hidden="true"></span>

## Interface TGUI

GuiManager relie TGUI à la fenêtre SFML. Il charge `Content/Themes/Dark.txt`, applique la police `Relidux.otf`, active la navigation par Tab et fournit des méthodes pour ajouter ou retirer des widgets.

Le panneau crée ses boutons à partir d’`OverlaySelection` avec `magic_enum`. La sélection est consommée une seule fois, puis Engine exécute l’action correspondante. La GUI est dessinée après le post-traitement de la scène.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Types d’entrée](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Utils/InputBindings.h).
- [Consultation des associations](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/InputManager.cpp).
- [Correspondance des manettes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Utils/InputBindings.cpp).
- [AudioManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/AudioManager.cpp).
- [GuiManager](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Managers/GuiManager.cpp).
- [Raccourcis globaux](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/EngineVisitor.cpp).
- [Confirmation de l’affichage](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).

- [AudioGroup](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Managers/AudioGroup.h).
