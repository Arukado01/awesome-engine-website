---
title: Installation et compilation
description: Préparez CMake et un compilateur C++20, construisez l’exécutable et lancez-le depuis le bon répertoire.
order: 2
category: Premiers pas
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## Prérequis du projet

| Outil | Prérequis vérifié |
| --- | --- |
| Compilateur C++ | Prise en charge de C++20 et de la bibliothèque standard utilisée, notamment `std::format`. |
| CMake | Version 3.28 ou ultérieure. |
| Git | Nécessaire pour cloner le projet et télécharger SFML avec FetchContent. |
| Ninja | Nécessaire si vous choisissez le générateur des commandes de ce guide. |
| Connexion Internet | La configuration initiale télécharge les dépendances. |

L’environnement défini dans `.vscode` utilise Windows, MinGW GCC, Ninja et GDB. Les commandes suivantes sont tirées de `CMakeLists.txt` et de cette configuration ; elles ne constituent pas une matrice de compilations certifiées.

<span id="obtener-el-código" aria-hidden="true"></span>

## Récupérer le code

Dans un terminal où les outils sont disponibles dans `PATH` :

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

Pour consulter exactement le code décrit ici, vous pouvez sélectionner la révision auditée dans une nouvelle copie :

```sh
git checkout 9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf
```

Cette dernière commande place la copie sur un commit précis. Si vous souhaitez développer des changements, créez votre propre branche avant de travailler. Chaque source de la documentation pointe aussi vers cette révision afin de permettre des comparaisons avec les mises à jour futures.

<span id="configurar-y-compilar" aria-hidden="true"></span>

## Configurer et compiler

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

Depuis le commit `341e902`, CMake compile `Engine/Source` comme une bibliothèque statique, et le même build produit `ae-project`, le générateur de projets. Depuis `90c8a77`, les jeux ne sont plus dans le moteur : `AwesomeEngine` est un exécutable minimal qui ne contient que le menu. Quand le moteur est compilé seul, `AE_BUILD_EDITOR` est activée et le build produit aussi l’éditeur, `AwesomeEditor` ; `-DAE_ENABLE_LAN=ON` ajoute le réseau et le serveur de salons `ae-rooms`. Les dépendances sont obtenues avec `FetchContent` :

- SFML 3.1.0.
- nlohmann/json 3.12.0.
- spdlog 1.16.0.
- TGUI 1.13.0.
- magic_enum 0.9.8.
- Dear ImGui 1.91.9b, branche docking, et ImGui-SFML 3.0, uniquement avec `AE_BUILD_EDITOR`.

Pour une compilation Release séparée :

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

Le projet prévoit également des options du compilateur MSVC, mais les étapes ci-dessus utilisent Ninja et le compilateur disponible dans votre environnement. Ne mélangez pas générateurs et compilateurs dans le même répertoire de compilation.

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## Exécuter les tests unitaires

Consultez le [guide des tests du moteur](/fr/docs/pruebas/) pour les commandes et les suites disponibles.

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## Exécuter sous Windows

Gardez le terminal à la **racine du dépôt**, à côté de `Content` :

```powershell
.\Build\AwesomeEngine.exe
```

Le moteur démarre dans le menu principal. Depuis le commit `90c8a77`, il ne contient aucun jeu : sans projets, le menu affiche « Sin juegos disponibles ». Quand un projet apporte des jeux, utilisez le clic gauche ou le bouton Sud de la manette pour lancer le jeu sous le curseur ; le clic droit ou le bouton Ouest affiche ses commandes.

Le répertoire de travail est important. La configuration, les shaders, la police et les autres ressources sont chargés avec des chemins relatifs tels que `Content/Config.json`. Un lancement depuis `Build` peut empêcher le moteur de les trouver.

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## Créer votre propre projet

`ae-project` existe depuis le commit `341e902` et crée un projet dans son propre dossier, hors du moteur, à partir d’un profil du catalogue. Le catalogue propose quatre profils : `minimal@1`, une scène 2D navigable qui s’ouvre depuis le menu, se met en pause, redémarre et revient au menu ; `level-2d@1`, avec des niveaux sous forme de données dans `Content/Scenes` ; `tactical-hex@1`, un plateau hexagonal avec des itinéraires selon le coût ; et `tactical-stealth@1`, un décor sur deux hauteurs avec un observateur. Depuis la racine du moteur, `list` affiche le catalogue, `plan` montre les fichiers qu’il publierait sans rien écrire et `create` les publie :

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

`create` publie `CMakeLists.txt`, `Content/Config.json` et les fichiers de la scène dans `Games/Include` et `Games/Source` ; vient en dernier le descripteur `Games/Projects/IslaDemo.json`, qui marque le projet comme complet. Répéter la commande avec les mêmes options ne change rien, et `create` n’écrase jamais un fichier que vous avez modifié. Pour changer le projet, modifiez le descripteur au lieu de relancer `create`. `add-part` ajoute une paire `.h`/`.cpp` au projet et `validate --all` vérifie ses descripteurs et ses fichiers.

Deux options de `create` décident de la place du projet : `--order` fixe la position de son bouton dans le menu, de 1 à 999, et les projets sans position passent ensuite, par ID ; `--project` nomme le projet CMake et l’exécutable quand la racine n’a pas encore de `CMakeLists.txt`, et sans lui l’ID est utilisé. Les neuf démos sont construites de la même façon : depuis `90c8a77`, elles forment le projet AwesomeDemos.

Compilez le projet avec votre copie du moteur et lancez-le depuis son dossier `Build`, où CMake copie les ressources de base de `Content/` du moteur et le `Content/` du projet :

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

Le menu du moteur affiche le bouton du projet. Dans PowerShell, gardez les guillemets autour de `-DAE_ENGINE_DIR` : sans eux, la variable arrive vide à CMake. Pour un build reproductible sans copie locale, passez `-DAE_ENGINE_GIT_REPOSITORY` avec l’URL du moteur et `-DAE_ENGINE_GIT_TAG` avec un tag ou un commit fixe ; `main`, `master`, `develop` et `HEAD` sont refusés, car ils bougent.

Pour tester le projet, `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` compile un test avec ses scènes et son registre, sans le `main` du runner, et le déclare dans CTest pour qu’il s’exécute depuis son répertoire d’exécution.

`ae-project` se termine avec 0 en cas de succès, 1 pour une entrée invalide, 2 pour un conflit, sans toucher à vos fichiers, et 3 pour une erreur du système de fichiers.

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## Travailler avec VS Code

Le dépôt contient des tâches de compilation et une configuration de débogage avec GDB. La configuration de débogage lance l’éditeur, `Build/Editor/AwesomeEditor.exe`, avec ce même dossier comme répertoire de travail.

Certaines options de l’éditeur contiennent des chemins absolus propres à l’ordinateur de l’auteur. Adaptez les chemins du compilateur et des outils à votre installation ; ne les traitez pas comme des exigences universelles.

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## En cas d’échec de la compilation ou du lancement

Consultez le [Dépannage](/fr/docs/problemas/) : les problèmes d’outils, de téléchargement des dépendances, de ressources et les limites connues du code y sont distingués. Aucun installateur ni binaire multiplateforme n’est publié dans le cadre de ce guide.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/CMakeLists.txt).
- [Tâches de compilation](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/tasks.json).
- [Débogage et répertoire de travail](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/launch.json).
- [Commandes d’ae-project](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Source/Cli.cpp).
- [Fonction `ae_add_project`](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/cmake/AwesomeEngineProject.cmake).
- [Modèle CMake des projets](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in).
- [Texte du menu sans jeux](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/Menu/MenuConfig.h).
