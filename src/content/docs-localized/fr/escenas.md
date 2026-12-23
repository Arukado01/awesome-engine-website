---
title: Scènes et cycle de vie
description: Le contrat Scene, l’enregistrement des jeux, les transitions différées et le nettoyage de l’état.
order: 7
category: Cœur du moteur
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## Le contrat d’une scène

Une scène reçoit `EngineContext` par référence et définit comment démarrer, se mettre à jour et se dessiner. Ce contrat existe dans la révision de référence :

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

`Start`, `Update` et `Render` sont obligatoires. Les autres callbacks ont une implémentation vide et sont spécialisés lorsque le jeu en a besoin.

<span id="responsabilidades-por-etapa" aria-hidden="true"></span>

## Responsabilités de chaque étape

| Étape | Moment | Utilisation dans le jeu |
| --- | --- | --- |
| Constructeur | Lors de la création du registre initial des scènes. | Préparer les objets et ressources de l’instance. |
| `Start` | À l’activation ou au redémarrage de la scène. | Réinitialiser la partie et enregistrer ses commandes. |
| `OnEvent` | À la réception d’événements lorsqu’aucune fenêtre modale n’est ouverte. | Traiter les événements ponctuels du jeu. |
| `Update` | À chaque image, avec le focus et sans fenêtre modale ouverte. | Faire avancer la logique, le mouvement et l’état. |
| `Render` | Lors du dessin de l’image de la scène active. | Envoyer les objets à `ctx.renderer`. |
| `OnPause` | Lorsque l’état de pause change. | Suspendre ou reprendre les éléments contrôlés par la scène. |
| `OnCleanup` | Avant de quitter ou de redémarrer la scène. | Arrêter l’audio et nettoyer l’état qui ne doit pas persister. |
| `OnService` | Une fois par itération du moteur, même sans focus, en pause ou avec une fenêtre modale ouverte. | Assurer les services de session, comme le réseau local ou les minuteries en temps réel. |

Le constructeur et `Start` ne sont pas équivalents. Les instances restent dans le registre et peuvent recevoir plusieurs appels à `Start`.

<span id="registro-de-juegos" aria-hidden="true"></span>

## Enregistrement des jeux

`SceneFactory::Scenes` est un `unordered_map` qui associe des noms à des `unique_ptr<Scene>`. Depuis le commit `a706f69`, la fabrique du moteur n’enregistre que la scène du menu, puis les scènes des projets décrits dans `Games/Projects/*.json` ; les neuf jeux sont enregistrés dans le projet AwesomeDemos.

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

Sauf indication contraire, `Engine` démarre dans `Menu` ; `firstScene` dans `Config.json` peut fixer une autre scène enregistrée. Le menu lit `games` dans `Content/Config.json`. Depuis le commit `a706f69`, le moteur laisse cette liste vide, et après ses entrées le menu ajoute un bouton pour chaque projet généré, sauf ceux créés avec `--hidden` : d’abord ceux qui fixent `menu.order`, du plus petit au plus grand, puis les autres, par ID. Sans boutons, il affiche « Sin juegos disponibles ».

<span id="transición-diferida" aria-hidden="true"></span>

## Transition différée

`SceneManager::ChangeScene` mémorise le nom demandé si la scène est enregistrée et qu’il n’y a pas déjà un autre changement en attente ; un nom inconnu est refusé avec une erreur dans le journal. Engine consomme cette demande au début du traitement d’événements suivant.

```text
ChangeScene(nom)
     ↓
Demande en attente
     ↓
Prochain ProcessEvent
     ↓
OnCleanup de la scène précédente
     ↓
Nettoyage des particules, des animations, des entrées et des politiques de la scène
     ↓
Changement du pointeur actif
     ↓
Start de la scène demandée
     ↓
Synchronisation de la pause
```

`RestartCurrentScene` utilise le même mécanisme avec le nom actuel. Il ne détruit ni ne reconstruit l’objet : `Start` doit donc ramener la partie dans un état valide même lors d’appels répétés.

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## Explorer une implémentation réelle

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/72ae0d3159d045886da7620b1dc0b74ee2535458/Games/Source/Bounce.cpp) montre comment une classe de jeu reçoit le contexte, prépare sa raquette et ses statistiques, demande des sons et de la musique et utilise les callbacks de scène.

Depuis le commit `a706f69`, le moteur n’accepte plus de scènes de jeu dans sa propre arborescence : le test `engine.boundary` échoue si un fichier apparaît dans `Games/`. Pour ajouter une scène, [créez votre propre projet](/fr/docs/instalacion/#crear-un-proyecto-propio) avec `ae-project` : déclarez-la dans le `Games/Include` du projet, implémentez-la dans son `Games/Source`, et le registre généré l’ajoute à partir du descripteur à chaque build. Il n’existe pas de plugin de scènes chargé à l’exécution.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="limite-de-laccès-au-menu" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Revenir au menu principal

Pendant une partie, revenez au menu avec **Menu** dans le panneau de pause, **M** ou **Select** sur la manette.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Contrat Scene](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Scene.h).
- [Fabrique de scènes](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Registre des projets générés](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/ProjectRegistry.h).
- [Vérification de frontière](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Boundary/CheckEngineBoundary.cmake).
- [Demandes de SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Managers/SceneManager.cpp).
- [Transitions dans Engine](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Core/Engine.cpp).
