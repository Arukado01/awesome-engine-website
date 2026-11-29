---
title: Configuration
description: Paramètres de fenêtre, de temps, d’audio et de curseur, et limites de la configuration JSON actuelle.
order: 3
category: Premiers pas
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## Le fichier de configuration

Le moteur lit `Content/Config.json` au démarrage. Cet exemple montre une seule entrée de `games`. Depuis le commit `865759c`, le fichier du moteur laisse cette liste vide.

```json
{
  "windowTitle": "Awesome Engine",
  "windowSize": [800, 800],
  "frameRateLimit": 120,
  "disableSfmlLogs": true,
  "maximumDeltaTime": 0.03,
  "globalVolume": 100,
  "backgroundColor": [100, 100, 100],
  "cursorSize": 21,
  "cursorSpeed": 800,
  "joystickDeadzone": 0.1,
  "games": [
    {
      "name": "Clicker",
      "title": "Clicker",
      "controls": "Hit: Left Click / South"
    }
  ]
}
```

<span id="qué-controla-cada-valor" aria-hidden="true"></span>

## Rôle de chaque valeur

| Clé | Effet |
| --- | --- |
| `windowTitle` | Titre de la fenêtre SFML. |
| `windowSize` | Taille initiale en mode fenêtré et taille logique de la zone de jeu. |
| `frameRateLimit` | Limite d’images demandée à la fenêtre ; 120 par défaut si la clé est absente. |
| `disableSfmlLogs` | Désactive le flux d’erreurs de SFML lorsque la valeur est `true`. |
| `maximumDeltaTime` | Delta de simulation maximal, en secondes, fourni par TimeManager pour chaque image. |
| `globalVolume` | Volume global appliqué à l’écouteur SFML. |
| `backgroundColor` | Teinte RVB du fond utilisé par RenderManager. |
| `cursorSize` | Taille en pixels du côté le plus long du curseur basé sur `Icon.png`. La valeur par défaut est 24. |
| `cursorSpeed` | Vitesse du curseur lorsqu’il est déplacé avec la manette. |
| `joystickDeadzone` | Seuil sous lequel les petits mouvements du stick sont ignorés pour déplacer le curseur. |

La limite de 120 images est un réglage, **pas une mesure de performances**. Elle n’implique pas non plus un pas de simulation fixe : le temps varie à chaque image et est borné par `maximumDeltaTime`.

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## Modifier la configuration

Modifiez le JSON lorsque l’application est fermée, puis relancez-la depuis la racine du dépôt. La configuration est chargée au démarrage ; il n’existe ni rechargement automatique du fichier ni panneau de préférences écrivant ces valeurs.

Conservez les clés et les types de l’exemple. Un fichier absent ou un JSON invalide n’empêche pas le démarrage : le moteur utilise toutes les valeurs par défaut. Si une clé manque, a un autre type ou sort de sa plage, seule cette clé prend sa valeur par défaut et le reste est conservé. Chaque problème est consigné dans le journal au démarrage, avec le fichier, le champ et la cause, par exemple `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` définit la taille de référence utilisée par les jeux. Quand la fenêtre change de taille, le moteur adapte le rendu à sa taille réelle et conserve les coordonnées et proportions de référence.

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## Configuration de chaque jeu

La liste `games` définit les jeux du menu et leur ordre. `name` doit correspondre à la clé de `SceneFactory`. `title` est le libellé et `controls` le texte d’aide. Redémarrez le moteur après modification. Une entrée dont `name`, `title` ou `controls` n’est pas du texte est retirée du menu ; si `name` ne correspond à aucune scène enregistrée, son bouton apparaît mais ne fait rien. Le journal signale les deux cas au démarrage.

Après ces entrées, le menu ajoute un bouton pour chaque projet généré avec `ae-project`, même si `Config.json` est absent ou invalide ; ceux créés avec `--hidden` sont enregistrés seulement par leur nom. Ceux qui fixent `menu.order` passent d’abord, du plus petit au plus grand, et les autres ensuite, par ID ; sans aucun bouton, le menu affiche « Sin juegos disponibles ». Le `Config.json` du moteur et celui de chaque projet généré laissent `games` vide, car les boutons viennent des descripteurs. Consultez [Créer votre propre projet](/fr/docs/instalacion/#crear-un-proyecto-propio).

Les règles de chaque jeu se trouvent dans le `Games/Include/Config` de son projet. Toute modification exige une recompilation. `Engine` lance la scène `Menu`.

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## Préférences du site et du moteur

Le sélecteur clair, sombre ou système de ce site ne modifie que son interface web. Le moteur configure TGUI avec `Content/Themes/Dark.txt` ; la documentation ne suppose pas que ce sélecteur web existe dans l’exécutable.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Valeurs d’origine de Config.json](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Content/Config.json).
- [Config.json sans jeux](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Content/Config.json).
- [Lecture d’EngineConfig](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Core/EngineConfig.cpp).
- [Ordre des boutons générés](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tools/ProjectGenerator/Source/Registry.cpp).
- [Enregistrement des scènes au démarrage](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Engine/Source/Core/Engine.cpp).
- [Calcul du delta time](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/TimeManager.cpp).
