---
title: Architecture du moteur
description: Explorez la boucle principale, EngineContext, la propriété des objets et les relations entre systèmes.
order: 4
category: Cœur du moteur
---

<span id="de-la-entrada-al-frame" aria-hidden="true"></span>

## De l’entrée à l’image

`main()` construit un `Engine` et un `FrameProfiler`, et répète trois opérations du moteur tant que la fenêtre reste ouverte ; le profileur n’écrit des intervalles que si la variable d’environnement `AE_FRAME_LOG` indique un CSV. Cet extrait provient du code de référence :

```cpp
while (engine.IsRunning()) {
  engine.ProcessEvent();
  engine.Update();

  if (!engine.HasFocus()) {
    sf::sleep(sf::milliseconds(10));
    continue;
  }

  engine.Render();
  profiler.Frame();
}
```

Sans focus, la boucle continue à traiter les événements et à mettre l’horloge à jour ; elle omet le rendu et attend 10 ms. `Engine::Update` vérifie aussi le focus avant de faire avancer la scène.

<span id="responsabilidades-de-engine" aria-hidden="true"></span>

## Responsabilités d’Engine

`Engine` possède un `EngineContext`, le registre des scènes, la référence à la scène active, un panneau de pause et sa fenêtre, sauf lorsqu’un hôte comme l’éditeur fournit la sienne. Son rôle est de coordonner ces éléments.

```text
Engine
├── sf::RenderWindow
├── EngineContext
│   ├── renderer · resources · particles
│   ├── animations · collisions
│   ├── input · cursor · gui
│   ├── audio · time · random
│   └── scenes · save · screenshot · clipboard · window
├── SceneFactory::Scenes
│   └── nom → unique_ptr<Scene>
├── currentScene → Scene active
└── Overlay → widgets TGUI
```

Le contexte est transmis par référence à chaque scène. Un jeu accède ainsi à `ctx.renderer`, `ctx.input` ou `ctx.resources` sans créer de services en double.

<span id="procesamiento-de-eventos" aria-hidden="true"></span>

## Traitement des événements

Au début de `ProcessEvent`, le moteur consomme le changement de scène en attente. Il récupère ensuite les événements de `sf::RenderWindow` et les distribue :

1. `EngineVisitor` traite la fermeture, le focus, la taille, les manettes et les raccourcis globaux.
2. `GuiManager` transmet l’événement à TGUI.
3. En l’absence de fenêtre modale ouverte, comme la pause ou la confirmation d’affichage, `InputManager` note l’événement et la scène le reçoit dans `OnEvent`.
4. Le moteur traite toute sélection du panneau et synchronise l’état de pause.

La GUI et la scène participent au même traitement ; aucun bus d’événements distinct n’est documenté.

<span id="actualización-y-tiempo" aria-hidden="true"></span>

## Mise à jour et temps

`TimeManager` calcule le temps écoulé depuis l’image précédente et le limite à `gConfig.maximumDeltaTime`. Le curseur est ensuite mis à jour et, si aucune fenêtre modale n’est ouverte, `Scene::Update` est appelé.

Le système n’implémente pas d’accumulateur à pas fixe. Les jeux décident comment utiliser le delta de temps et leurs propres temporisateurs.

`TimeManager` distingue le temps réel du temps de jeu. Engine met l’horloge de jeu en pause avec la scène ; un `Cooldown` lié utilise cette horloge par défaut. Un cooldown indépendant garde son horloge réelle.

Un cooldown lié utilise le temps de jeu par défaut :

```cpp
auto cooldown = ctx.time.CreateCooldown(1.f, TimeDomain::Game);
```

<span id="renderizado-y-capas" aria-hidden="true"></span>

## Rendu et couches

La scène dessine sur une `sf::RenderTexture`. RenderManager applique la chaîne d’effets et renvoie la texture finale. Engine la présente dans la fenêtre, puis dessine la GUI et le curseur par-dessus.

```text
Scene::Render
     ↓
RenderManager / RenderTexture
     ↓
Bloom → Monitor
     ↓
Fenêtre → GUI → Cursor → display
```

Les effets ne sont ajoutés que lorsque `sf::Shader::isAvailable()` renvoie vrai. La GUI et le curseur sont dessinés après le post-traitement. Consultez le [Rendu](/fr/docs/renderizado/) pour suivre les passes de Bloom.

<span id="propiedad-y-memoria" aria-hidden="true"></span>

## Propriété et mémoire

- Les scènes sont stockées dans un `unordered_map` de `unique_ptr<Scene>`.
- Les effets sont stockés dans un vecteur de `unique_ptr<Effect>`.
- La scène active est un pointeur non propriétaire ; son objet appartient toujours au registre.
- Les gestionnaires font partie d’`EngineContext` par valeur.
- ResourceManager stocke textures et polices par valeur et partage les tampons audio avec `shared_ptr`.

Le projet utilise RAII et les conteneurs standard. Il n’existe ni gestionnaire de mémoire personnalisé ni ECS générique. Toutes les scènes enregistrées sont construites dans `CreateScenes` ; chaque transition ne crée pas une nouvelle instance.

<span id="organización-del-código" aria-hidden="true"></span>

## Organisation du code

| Répertoire | Contenu |
| --- | --- |
| `Engine/Include` | Contrats et types du noyau, gestionnaires, scènes, effets et utilitaires. |
| `Engine/Source` | Implémentations et point d’entrée. |
| `Games/Include` | Classes de jeu, types et constantes de configuration. Depuis le commit `90c8a77`, ils se trouvent dans chaque projet, pas dans le moteur. |
| `Games/Source` | Logique et rendu des jeux, eux aussi dans chaque projet. |
| `Content` | Ressources graphiques et sonores, polices, shaders, thème et JSON. |
| `Tools/ProjectGenerator` | Générateur `ae-project` : catalogue de profils et de modules, modèles et code de l’outil. |
| `cmake` | `AwesomeEngineProject.cmake`, avec la fonction `ae_add_project`, qui compile un projet avec le moteur. |

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Boucle principale](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Main.cpp).
- [Coordination d’Engine](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Source/Core/Engine.cpp).
- [Définition d’EngineContext](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Core/EngineContext.h).
- [Propriété des scènes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/SceneFactory.h).
