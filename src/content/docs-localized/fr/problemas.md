---
title: Dépannage
description: Diagnostics concrets pour la compilation, les ressources, les commandes, les sauvegardes et les limites de la révision auditée.
order: 9
category: Référence
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## CMake ne configure pas le projet

Vérifiez que vous êtes à la bonne racine et que `cmake --version` indique la version 3.28 ou ultérieure. Si vous avez choisi `-G Ninja`, assurez-vous que Ninja et le compilateur sont disponibles dans le terminal.

CMake utilise FetchContent pour télécharger les dépendances. Un problème de connexion, de proxy ou de Git peut interrompre cette phase avant la compilation du moteur. Conservez le message d’origine pour distinguer un téléchargement échoué d’une erreur C++.

Si vous devez changer de générateur ou de compilateur, configurez un nouveau répertoire ; ne réutilisez pas un cache créé avec d’autres outils.

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## Le compilateur ne trouve pas certaines fonctions de C++20

Le projet demande C++20 et utilise des fonctions de la bibliothèque standard telles que `std::format`. Sélectionner la norme n’ajoute pas les fonctions absentes d’une ancienne bibliothèque de compilateur. Vérifiez à la fois la version du compilateur et celle de sa bibliothèque standard.

Les chemins de `.vscode` correspondent à l’ordinateur de l’auteur. Un chemin invalide dans ces options ne signifie pas que vous devez installer les outils au même emplacement.

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## L’exécutable ne trouve pas Config.json ou les ressources

Lancez-le depuis la racine, à côté de `Content` :

```powershell
.\Build\AwesomeEngine.exe
```

Ne vous placez pas d’abord dans le répertoire `Build`. La configuration, les shaders, textures, polices et sons utilisent des chemins relatifs. Vérifiez aussi que les noms correspondent exactement aux fichiers de votre copie. Pour un projet créé avec `ae-project`, c’est l’inverse : lancez-le depuis son dossier `Build`, où CMake copie les ressources de base du moteur et le `Content/` du projet. Consultez [Créer votre propre projet](/fr/docs/instalacion/#crear-un-proyecto-propio).

Sans `Config.json`, ou avec un JSON invalide, le moteur démarre quand même avec les valeurs par défaut et le signale dans le journal ; par exemple, lancé hors de la racine, il affiche `Content/Config.json: cannot open the file; using default settings`. Une clé d’un autre type ou hors de sa plage ne perd que sa propre valeur. Comparez avec le [fichier de référence](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Content/Config.json) et conservez les types attendus.

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## Échecs sur les systèmes sensibles à la casse

Jusqu’au commit `cb15321`, Git conservait `Engine/Include/utils` en minuscules alors que les includes écrivaient `Utils`, et le moteur ne compilait pas sur les systèmes sensibles à la casse. Depuis ce commit, le dossier s’appelle aussi `Utils` dans Git.

Windows tolère ces différences dans sa configuration habituelle et d’autres systèmes peuvent les refuser : vérifiez la casse des nouveaux chemins que vous ajoutez. Hormis le serveur de salons `ae-rooms`, compilé et testé sous Ubuntu 24.04 avec WSL, la documentation ne valide pas la compatibilité Linux/macOS et ne présente pas leur compilation comme vérifiée.

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-ou-la-touche-m-arrêtent-lapplication" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## Un jeu manque dans le menu

Depuis le commit `bdddbb4`, le moteur ne contient aucun jeu : sans projets, le menu affiche « Sin juegos disponibles ». Le bouton d’un projet généré vient de son descripteur : vérifiez qu’il n’a pas été créé avec `--hidden` et contrôlez-le avec `ae-project validate --all`. Si le jeu vient de `games` dans `Content/Config.json`, vérifiez que `name`, `title` et `controls` sont du texte : une entrée d’un autre type est ignorée et le journal indique laquelle. Redémarrez le moteur après enregistrement.

Si le jeu apparaît mais que son bouton ne fait rien, `name` ne correspond pas exactement à la clé de `SceneFactory` ; le journal le signale au démarrage.

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## Le jeu se met en pause en changeant de fenêtre

C’est le comportement prévu : Engine répond à la perte du focus en mettant la scène en pause. La boucle suspend le rendu sans focus, mais maintient l’horloge à jour. Si le panneau reste visible au retour, utilisez Resume ou Échap.

L’horloge de jeu et les cooldowns liés s’arrêtent pendant la pause ; l’horloge réelle continue. Un `Cooldown` indépendant utilise le temps réel.

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## Les effets sont absents ou changent d’aspect au redimensionnement

La chaîne est configurée uniquement si `sf::Shader::isAvailable()` renvoie vrai. Lorsqu’elle est créée, Bloom et Monitor sont actifs ; Glitch et l’inversion ne sont pas reliés au fonctionnement normal.

Au redimensionnement, le moteur adapte les textures principales et conserve les proportions de la zone de jeu. Les textures internes de Bloom sont dimensionnées à partir de la taille de référence lors de la création de l’effet.

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## Une manette réagit de manière inattendue

Avec le profil `Auto`, la correspondance des boutons distingue le fabricant Microsoft et utilise la table PlayStation pour les autres manettes. Si une manette ne convient pas, une scène peut fixer le profil Xbox, PlayStation ou générique, que le moteur enregistre dans `Save.json`. Vérifiez `InputBindings.cpp` et l’identification fournie par SFML. Il n’existe ni base de données universelle de manettes ni réaffectation des boutons.

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="la-sauvegarde-nest-pas-effacée-par-clear" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## Le jeu n'enregistre pas les changements

Consultez le journal et l'état renvoyé par `Flush()` ou `LoadResult()` :

- **`InvalidData` ou `IoError` au démarrage :** `Save.json` était endommagé ou illisible. SaveManager le conserve tel quel et n'y enregistre rien ; le journal indique le fichier et la cause. Application fermée, réparez le fichier ou mettez-le de côté, puis relancez l'application.
- **`Busy` :** un autre écrivain détient `Save.json.lock`, par exemple une autre instance du moteur qui utilise le même dossier. Fermez-la et réessayez.
- **`IoError` à l'écriture :** le fichier temporaire n'a pas pu être écrit ou le fichier n'a pas pu être remplacé. Sous Windows, cela arrive par exemple si `Save.json` est en lecture seule ou ouvert dans un autre programme. La sauvegarde précédente reste intacte et le changement reste en attente pour le prochain `Flush()`.
- **`InvalidData` à l'écriture :** un texte enregistré n'est pas en UTF-8 valide. Rien n'est écrit et le fichier précédent est conservé.

Un `Save.json.tmp` laissé par un arrêt brutal n'est jamais lu ; la sauvegarde suivante le remplace. Avant de tester des changements, copiez `Content/Save.json`.

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## Une capture n’est pas enregistrée

F12 enregistre dans `Content/Screenshots`. Vérifiez les droits d’écriture et l’espace disponible. ScreenshotManager indique dans les journaux si l’image a été enregistrée ; le son de capture n’est joué que lorsque l’opération d’enregistrement réussit.

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## Signaler un problème reproductible

Lors de l’ouverture d’un ticket dans le [dépôt](https://github.com/Arukado01/AwesomeEngine), indiquez le commit utilisé, le système d’exploitation, le compilateur, la commande exécutée, le répertoire de travail, le message d’erreur et les étapes de reproduction. Précisez si votre copie contient des changements locaux pour distinguer le code publié du travail encore en développement.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Configuration de compilation](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/CMakeLists.txt).
- [Comportement d’Engine](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/Engine.cpp).
- [Diagnostics de Config.json](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Core/EngineConfig.cpp).
- [Registre réel des scènes](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Persistance de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e2efa3af6776169ba3b1bc3e364cb14fb134fed5/Engine/Source/Managers/SaveManager.cpp).
