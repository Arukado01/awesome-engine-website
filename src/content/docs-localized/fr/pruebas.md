---
title: Tests du moteur
description: Exécuter les tests avec CMake et CTest et consulter la couverture de chaque suite.
order: 10
category: Tests
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## Compiler et exécuter les tests

À la racine du dépôt, configurez CMake avec les tests activés, compilez et lancez CTest.

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

Les suites de l’éditeur et de CharacterLab existent avec `AE_BUILD_EDITOR`, activée quand le moteur est le projet principal. Celles du réseau n’existent qu’avec le réseau optionnel :

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

Ainsi, sous Windows, CTest enregistre 137 tests. Certaines suites ne se compilent que sous Windows, et leur section le précise. Celles du réseau n’écoutent et n’envoient que sur `127.0.0.1` ; seuls les exemples optionnels accèdent à internet, et uniquement avec `AE_TEST_NETWORK=1`.

<span id="suites-disponibles" aria-hidden="true"></span>

## Suites disponibles

<span id="colisiones-2d" aria-hidden="true"></span>

### Collisions 2D

Six cas couvrent l’intersection, les boîtes séparées, le chevauchement initial, un impact en mouvement, un balayage sans impact et un contact par un coin.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_collision_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

Pour exécuter uniquement le test principal (sans le test négatif), utilisez `-R '^core[.]collision$'`.

`core.collision` vérifie les six cas sans ouvrir de fenêtre. `core.collision.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL` et vérifie que l’exécutable renvoie un code de sortie non nul.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/CollisionTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Animation de sprites

Dix cas couvrent l’état initial, l’avancement des frames, une boucle complète, la fin du mode `Once`, la pause et la reprise, la réinitialisation, l’annulation de l’avancement depuis un callback, le rectangle de chaque frame, les paramètres invalides et le changement de mode.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_sprite_animator_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` vérifie les dix cas sans ouvrir de fenêtre : lecture en modes `Loop` et `Once`, conservation de la fraction de frame en pause, tolérance aux durées ou vitesses invalides et calcul du rectangle de la frame active avec `FrameRect`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SpriteAnimatorTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Sauvegarde et persistance

Vingt-cinq cas vérifient SaveManager, chacun dans son propre répertoire temporaire :

- **Clés :** le démarrage sans fichier ou avec un fichier vide, les clés conservées lors d’une modification et la suppression parmi plusieurs clés. La suppression de la dernière clé et `Clear` sont conservés à la réouverture.
- **Écriture :** `Flush` écrit immédiatement et ne touche pas au disque s’il n’y a aucun changement en attente. Un `Save.json` au format précédent est réécrit à l’identique, octet par octet.
- **Échecs :** un `Save.json` endommagé, tronqué ou qui ne contient pas un objet est conservé sans être écrasé, et le fichier temporaire laissé par un arrêt brutal n’est jamais lu. Si le fichier temporaire ne peut pas être écrit ou si le verrou est pris, la sauvegarde précédente reste intacte. Un texte qui n’est pas en UTF-8 renvoie une erreur sans fermer le programme.
- **Slots :** documents versionnés séparés de `Save.json`, versions anciennes et futures, slots endommagés, verrou par slot et noms refusés. Avec un autre dossier racine, tout est sauvegardé à l’intérieur de celui-ci.
- **Requêtes :** les outils lisent les clés en mémoire, ce qui reste à écrire et les slots sans toucher au disque.

Trois cas ne se compilent que sous Windows : un remplacement qui échoue parce que le fichier est en lecture seule ou ouvert dans un autre programme, un `Save.json` qu’un autre programme n’ouvre qu’un instant, comme un antivirus qui analyse ce qui vient d’être écrit, et un `Save.json` qui existe mais ne peut pas être lu. Si le remplacement échoue ou si le fichier ne peut pas être lu, le précédent est conservé ; si un autre programme l’ouvre un instant, la sauvegarde attend qu’il le libère.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_save_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` vérifie les cas sans ouvrir de fenêtre et ne touche jamais à votre vrai `Content/Save.json`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SaveManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Configuration du moteur

Cinq cas vérifient le chargement de `Config.json` à l’aide de fixtures sélectionnés par la variable `AE_CONFIG_CASE` : le scénario `valid` couvre un fichier complet avec deux jeux et une limite de 60 FPS ; le scénario `minimal` confirme les valeurs par défaut, dont 120 FPS et un curseur de 24 px ; `invalid` lit un JSON tronqué : le diagnostic indique où il se casse et le démarrage ne lève pas d’exception ; `types` produit un diagnostic par champ avec son nom et sa cause, et conserve ce qui est valide ; et `missing` démarre sans `Config.json` : un diagnostic indique le chemin et le moteur utilise les valeurs par défaut. Dans les cinq cas, l’entrée fournie par le registre généré —ici un substitut, `ProjectRegistryStub.cpp`— reste dans le menu après celles de `Config.json`.

Le scénario `valid` vérifie aussi la scène initiale et la taille minimale de la fenêtre que déclare le projet, toutes deux optionnelles et diagnostiquées si elles sont mal écrites ; le titre, décodé en UTF-8 ; et que `EngineConfig::Parse`, ce qu’utiliserait un outil, lit le même fichier exactement comme le moteur sans toucher à `gConfig`.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_engine_config_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Les cinq cas s’exécutent sans ouvrir de fenêtre. Chacun lit le `Content/Config.json` de son dossier dans `Tests/Fixtures/Config`, sauf `missing`, qui démarre à la racine de ce dossier, où il n’y a pas de `Content/`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineConfigTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### Dossier de démarrage

Deux suites vérifient où un exécutable se place au démarrage. `core.launch_folder` connaît le chemin de son propre exécutable et, lancé depuis un autre dossier, n’entre dans le sien que s’il a à côté de lui ce qu’on lui demande ; un nom vide ou un chemin absolu ne comptent pas, et y entrer de nouveau ne change rien. `core.runner_start.own` et `core.runner_start.bare` lient le démarrage du runner comme un jeu et sont lancés depuis un dossier qui contient un autre `Content/` : celui qui a son `Content/` à côté de lui se place dans son dossier et lit son propre `Config.json` ; celui qui n’en a pas, comme l’exécutable minimal du moteur, reste dans le dossier d’où il a été lancé et lit celui de ce dossier.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_launch_folder_tests`, `ae_runner_start_own_tests` et `ae_runner_start_bare_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

Les trois tests sont `headless` : ils n’ouvrent aucune fenêtre.

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/RunnerStartTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Cache des ressources

Six cas vérifient ResourceManager avec des fichiers préparés dans un répertoire temporaire :

- Une texture absente ou endommagée renvoie `nullptr` à chaque tentative et se charge dès que le fichier est réparé.
- Le même nom renvoie toujours le même pointeur, même après l’arrivée de dizaines d’autres textures, et une texture en cache ne relit jamais le disque.
- Les polices respectent le même contrat et continuent de générer des glyphes après leur entrée dans le cache.
- Les sons, qui réessayaient déjà les chargements échoués, sont couverts comme régression.
- Les outils ne voient que ce qui est entré dans le cache, trié, et le consulter ne charge rien.
- Le curseur du moteur utilise sa propre texture si le dossier en contient une et, sinon, l’icône ; l’icône de fenêtre d’un projet ne change pas le curseur.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_resource_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` crée des textures et des glyphes avec OpenGL. C’est pourquoi elle porte les étiquettes `integration` et `graphics` au lieu de `headless`, comme les autres suites qui ont besoin de graphismes. Pour exécuter uniquement les tests `headless`, qui n’ont pas besoin de graphismes, filtrez par étiquette :

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ResourceManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Entrée et flancs

Trente cas vérifient InputManager sans ouvrir de fenêtre :

- **Flancs :** `Pressed` désigne toujours le niveau actuel de n’importe laquelle des commandes liées ; maintenir une touche déclenche un seul flanc, la relâcher déclenche le flanc de sortie, et un appui suivi d’un relâchement entre deux frames est aussi observé. Plusieurs appuis dans la même frame émettent l’action une seule fois, et avec deux touches liées la seconde ne répète pas le flanc tant que la première reste enfoncée.
- **Périphériques :** la souris et la manette produisent des flancs avec leurs événements, comme le clavier ; débrancher la manette avec le bouton enfoncé relâche l’action, et les axes produisent des flancs en franchissant le seuil dans les deux sens.
- **Molette :** les crans de la frame s’additionnent, le vertical et l’horizontal restent séparés et tout revient à zéro à la frame suivante.
- **Pause :** avec le menu ouvert ou sans focus, tout répond au neutre et ce qui arrive n’est pas conservé ; au retour, un nouvel appui est un flanc, et relâcher pendant la pause ne l’est jamais. Rappeler `SetPaused` avec la même valeur n’efface rien.
- **Liaisons :** lier une commande déjà enfoncée ne produit pas de faux flanc, une commande sans liaison ne déclenche aucune action, et `Clear` retire liaisons, flancs et molette pour que la scène suivante démarre proprement. Un flanc ne survit pas à une frame pendant laquelle la scène n’est pas mise à jour.
- **Souris relative :** le mouvement s’additionne pendant la frame, revient à zéro à la suivante et reste neutre en pause. Le constructeur par défaut lit le vrai matériel sans avoir besoin de fenêtre.
- **Manette :** les préférences sont ramenées dans leur intervalle et font l’aller-retour avec `Save.json`, où un champ mal écrit invalide la valeur. Le profil `Auto` choisit selon le fabricant, et celui que fixe le joueur vaut pour n’importe quelle manette. Quand le profil n’a pas de bouton pour L2 et R2, elles sont lues sur leur axe, et les gâchettes que le système fournit séparément, comme XInput avec une manette Xbox, peuvent être enfoncées ensemble même si elles s’annulent sur Z.
- **Aides et sticks :** on sait avec quoi la dernière commande a été donnée, pour afficher les aides du clavier ou celles de la manette, et quelle manette est utilisée. La direction de menu donne une impulsion quand on incline le stick, une autre après le délai initial, puis une par intervalle ; le stick du curseur reste au repos dans la zone morte, et l’axe d’une manette donnée va de -1 à 1 avec la zone morte du joueur et reste neutre en pause.
- **Requêtes :** les outils lisent chaque commande liée, triée par action, et l’état neutre.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_input_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` vérifie les trente cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/InputManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Changement de scène

Six cas vérifient SceneManager. Quatre valident les noms : sans registre, n’importe quel nom est accepté, comme avant, et le premier changement de la frame l’emporte ; avec un registre, un nom inconnu est refusé sans bloquer un changement valide de la même frame ; le nom respecte la casse, donc `runner` n’est pas `Runner` ; et redémarrer avant la première scène ne programme pas un nom vide. Les deux autres vérifient que, par défaut, la pause et la fermeture appartiennent au moteur —la scène demande les siennes et le moteur les reprend au changement de scène— et que quitter se demande et reste en attente jusqu’à ce que le moteur le traite, sans changer de scène.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_scene_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` vérifie les six cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Confirmation de l'affichage

Dix-sept cas vérifient le changement de mode d’affichage avec confirmation et ce qui en est sauvegardé : confirmer avant le délai garde le nouveau mode et ne laisse rien en attente ; annuler rétablit le mode précédent, et laisser expirer le délai revient aussi en arrière, mais rien ne se passe avant la fin du délai. Avec le jeu en pause, seule l’horloge réelle avance, donc le délai expire quand même. Une seconde demande avant confirmation conserve le dernier mode confirmé, et sans rien en attente, confirmer, annuler ou expirer ne renvoie rien. Le mode est sauvegardé dans `Save.json` : le format fait l’aller-retour et celui qui existe déjà dans les sauvegardes est lu, tandis qu’une valeur dans un autre format n’est pas interprétée et le moteur reste en fenêtre.

Chaque mode garde sa taille, une taille mal écrite invalide toute la valeur et les anciennes sauvegardes ne changent pas ; le mode sans bordure n’est sauvegardé que s’il est actif. Les tailles de fenêtre proposées sont les tailles habituelles qui tiennent sur le bureau, plus celle de conception et celle du bureau, sans doublons et de la plus petite à la plus grande ; les résolutions plein écran sont celles du système qui atteignent le minimum, plus celle du bureau, et un mode demandé est ajusté à ce que la fenêtre accepte. Le rythme est aussi sauvegardé : la synchronisation verticale toujours, et la limite de FPS seulement si elle a été choisie. Un rythme dans un autre format n’est pas appliqué et le démarrage utilise celui du projet, et avec la synchronisation verticale aucune limite n’est imposée.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_display_settings_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` vérifie les dix-sept cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DisplaySettingsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Ajustement de la vue

Onze cas vérifient l’ajustement du contenu dans la fenêtre : sans échelle entière, l’ajustement est identique à celui d’avant à toutes les tailles ; avec l’échelle entière, le contenu mesure un multiple exact de la conception et commence sur un pixel entier ; si la conception ne tient même pas à l’échelle 1, l’ajustement fractionnaire habituel est utilisé, et une fenêtre réduite renvoie la vue par défaut sans diviser par zéro. Le picking fonctionne dans les deux modes —les coins et le centre du contenu sont les coordonnées de conception— et une conception non carrée respecte l’axe le plus court.

Avec la conception étendue, toute la fenêtre est du contenu : le côté qui s’ajuste mesure la même chose que la conception et l’autre s’agrandit, et avec l’échelle entière chaque unité de conception occupe un nombre entier de pixels. L’extension se demande : par défaut, l’ajustement reste l’habituel, avec des bandes, et une fenêtre sans surface ne divise pas non plus par zéro lors de l’extension. L’interface du moteur garde ses bandes, sauf si la scène étend sa conception et aussi son interface ; elle utilise alors la même vue que la scène.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_view_fit_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` vérifie les onze cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/ViewFitTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### Fenêtre et modes d’affichage

Dix cas vérifient WindowManager : ce qu’une scène demande à la fenêtre et ce que le moteur lui indique, avec un moteur simulé par le test. Tant que le moteur ne dit rien, le gestionnaire n’accepte aucune demande, comme avec la fenêtre d’un hôte. Ce que le moteur applique est visible, et la révision ne change que lorsque quelque chose change. Le plein écran se demande avec le mode complet et chaque mode garde sa taille ; agrandir relève de la fenêtre, et fixer une taille la ramène en fenêtre normale. Deux demandes de la même frame s’additionnent, un changement à l’essai est vu et la scène y répond, le mode sans bordure est une forme de fenêtre non agrandie, et la synchronisation verticale et la limite de FPS se demandent séparément du mode.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_window_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` vérifie les dix cas sans ouvrir de fenêtre. `core.window_manager.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL` et vérifie que l’exécutable renvoie un code de sortie non nul.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/WindowManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### Surface de présentation

Cinq cas vérifient comment le jeu est présenté sur une surface qui n’est pas toute la fenêtre, comme le panneau d’un hôte, avec une fausse cible dont SFML n’utilise que la taille. Sur chaque surface, l’ajustement reste centré et sans déformation, et un point de conception fait l’aller-retour avec au plus un pixel d’erreur. Une surface qui occupe toute la fenêtre garde l’ajustement habituel, une fenêtre réduite ne change pas la vue et ne divise pas par zéro, et une surface sans aire laisse un viewport fini et vide. L’interface étendue remplit la surface, y compris dans le panneau d’un hôte, et ramène chaque point au pixel de la scène, comme le curseur du moteur.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_presentation_surface_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` vérifie les cinq cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/PresentationSurfaceTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### Hôte et raccourcis du moteur

Deux suites de logique pure vérifient ce que le moteur laisse décider à son hôte et à la scène :

- `core.engine_host`, dix-huit cas : l’hôte par défaut est le jeu autonome, avec sa propre fenêtre, le menu et le curseur du moteur, et chaque point qu’un autre hôte redéfinit est consulté à travers la base. La pause par défaut arrête ensemble la scène et l’entrée ; si l’horloge ne se met pas en pause sans focus, la scène continue et seule l’entrée reste au neutre. La lecture en pause avance d’un `Update` par pas demandé, avec le delta d’une frame à la limite de FPS, et l’arrêter abandonne les pas. Les événements de la souris et du tactile passent à l’origine de la texture, et le filtre de répétitions laisse passer le premier appui de chaque touche et son caractère, mais pas les répétitions.
- `core.engine_shortcuts`, six cas : par défaut, les raccourcis sont les habituels. Une scène qui gère sa propre pause reçoit Échap, R, M, Start et Select sans que le moteur en fasse quoi que ce soit, sauf face à un changement d’affichage non confirmé, dont la question prime. Fermer la fenêtre ferme le moteur, sauf si la scène demande à en décider elle-même, et une scène qui pose elle-même la question du changement d’affichage reçoit Entrée, Échap et Start.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_engine_host_tests` et `ae_engine_shortcuts_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

Les deux sont `headless` : elles n’ouvrent aucune fenêtre et ne démarrent pas le moteur.

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/EngineShortcutsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Grille hexagonale

Six cas vérifient les utilitaires de grille hexagonale : la distance cubique est nulle avec elle-même, symétrique et correspond à la valeur attendue ; les voisins suivent l'ordre historique, tous distincts et à un pas ; une rotation amène chaque direction à la suivante de l'ordre, six rotations reviennent au départ, les négatives vont à l'envers, et la distance à l'origine ne change pas. La rotation de positions continues coïncide avec celle des cases, et les cases se trient par `q` puis par `r`, le départage des recherches.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_hex_grid_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` vérifie les six cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Navigation/HexGridTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Recherche pondérée

Douze cas vérifient la recherche à coûts sur la grille : une égalité entre deux routes est départagée par l'ordre historique et deux exécutions donnent le même résultat ; chaque case atteignable possède une route continue dont le coût correspond à celui enregistré ; une case bloquée force un détour et la route ne la foule jamais, et une case isolée existe mais n'est pas atteinte, si bien qu'une destination inaccessible est rejetée. Le rayon zéro ne renvoie que la case de départ à coût zéro ; un budget insuffisant laisse une destination à coût 3 hors de portée avec 2 et à portée avec 3 ; les coûts par unité ralentissent l'infanterie dans la forêt mais pas le cavalier, et chacun choisit sa route. Un coût zéro est permis et termine la recherche ; un coût négatif est traité comme un blocage et aucune distance négative n'apparaît ; une carte irrégulière avec des trous est contournée sans perdre la cohérence ; un coût énorme ne fait pas déborder l'entier, et reconstruire avec des données incomplètes n'invente pas de routes.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_weighted_search_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` vérifie les douze cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Navigation/WeightedSearchTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Projection axonométrique

Sept cas vérifient la projection axonométrique : avec la base historique, le résultat coïncide avec la formule de Plaguefront ; l'aller-retour dans les six orientations et avec zoom récupère le point avec une erreur inférieure à un pixel, et six rotations rendent exactement la base initiale. L'inverse coïncide avec celui de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— et dépend de la hauteur : le même pixel tombe sur un autre point si une autre hauteur est supposée. Les bases non inversables sont rejetées avec la bonne cause, et une base très aplatie mais valide est acceptée, avec des hauteurs qui peuvent ne rien déplacer, comme la vue de dessus.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_axonometric_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` vérifie les sept cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Graphics/Axonometric2DTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Grille du menu

Cinq cas vérifient `LayoutButtons`, qui répartit les boutons du menu : sans jeux, il renvoie une grille vide, sans colonnes ni division par zéro ; un jeu occupe une seule colonne centrée, en (400, 432) dans la fenêtre de 800 × 800 ; huit jeux forment deux colonnes et quatre rangées, avec le cinquième bouton —Runner dans le menu des démos— en (213.3, 510.2) ; neuf ajoutent une cinquième rangée avec le dernier bouton dans la première colonne ; et de 1 à 20 jeux, aussi dans une fenêtre de 1280 × 720, tout est fini, tient dans la fenêtre et reste sous l’en-tête. Chaque bouton reste dans la carte avec au moins `CARD_PADDING` de marge.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_menu_layout_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` vérifie les cinq cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/MenuLayoutTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Registre des projets

Deux cas vérifient le pont entre le moteur et le registre que génère `ae-project`, avec une doublure à la place de la table générée : enregistrer deux fois le même nom échoue avec une erreur qui le nomme et conserve la scène déjà enregistrée ; et la recherche de catalogue par `projectId` est exacte, sensible à la casse et, sans ligne, indique que le projet n’a pas de catalogue.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_registry_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` lie la bibliothèque du moteur et vérifie les deux cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ProjectRegistryTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### Requêtes des gestionnaires

Quatre cas vérifient les requêtes en lecture seule que les panneaux de l’éditeur adressent aux gestionnaires, sans rien modifier : la pause est lue sur l’horloge de jeu ; les groupes audio vivants et leurs sources correspondent à ce que voient les sources elles-mêmes, et un groupe fermé cesse de compter ; chaque animateur vivant indique son groupe, son clip, son image, sa vitesse et sa pause ; et les particules vivantes ne dépassent jamais le quota lu.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_manager_queries_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` crée des sources sonores et ouvre le périphérique audio ; elle porte donc l’étiquette `integration`. `core.manager_queries.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL` et vérifie que l’exécutable le signale.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/ManagerQueriesTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### Le moteur en marche

Trois suites démarrent un vrai `Engine` dans une fenêtre enfant d’une autre qui n’est jamais affichée : rien n’apparaît et le focus n’est jamais volé.

- `core.scene_service`, six cas : le moteur appelle `OnService` à chaque itération, y compris sans focus, avec la pause ouverte et avec la lecture en pause ou arrêtée, et `GetRealDeltaTime` donne des secondes réelles, plafonnées à 1.
- `core.interface_dialogs` : avec `RenderPolicy::extendInterface`, l’interface TGUI occupe la conception étendue de la scène, et la pause et la question d’affichage s’y centrent, en largeur (21:9) comme en hauteur (5:4) ; sans l’étendre, rien ne change.
- `core.scene_cycles` : entrer dans une scène depuis le menu, la redémarrer, perdre le focus, ouvrir la pause et revenir au menu, vingt fois, sans que ne grandissent les widgets, les sons, les textures, la mémoire ni ce que le processus détient auprès du système.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_scene_service_tests`, `ae_interface_dialogs_tests` et `ae_scene_cycles_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

Elles n’existent que sous Windows, portent l’étiquette `integration` et s’exécutent une par une (`RUN_SERIAL`). Les variantes `detects_failure` des dialogues et des cycles forcent un échec ; celle des cycles laisse derrière elle des widgets, des sons, des textures et de la mémoire à chaque tour et n’échoue que si la mesure le détecte.

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneCyclesTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### Niveaux sous forme de documents

Trois suites couvrent les niveaux que le moteur enregistre sous forme de documents :

- `core.scene_document` : le document de scène v1, sans fenêtre ni SFML. Charger l’exemple, l’écrire et le relire donne les mêmes octets, qui ne dépendent ni de l’ordre des clés, ni des espaces, ni de l’écriture des nombres ; chaque document invalide est refusé avec fichier, champ et cause sans remplacer celui qui est chargé ; une version future n’est ni interprétée ni réécrite, et les migrations travaillent sur une copie.
- `core.document_world` : le niveau en cours d’exécution, sans fenêtre ni ressources. Les comportements se mettent à jour dans l’ordre du document, l’animation avance une fois par pas et chaque passage dans un déclencheur donne une entrée et une sortie ; les ajouts, les suppressions, les prefabs et le changement de niveau demandés en cours de route s’appliquent à la fin et dans l’ordre, et vingt chargements laissent le gestionnaire d’animations tel qu’il était.
- `core.document_scene` : la scène documentaire avec fenêtre, textures et audio, comme un jeu. Elle dessine par calques avec sa caméra, se met en pause, reprend, redémarre et revient au menu vingt fois sans que les compteurs changent, joue le son de l’arrivée quand on la franchit, affiche l’écran d’erreur avec le retour au menu face à un comportement inconnu ou à une ressource absente, et charge le niveau initial du modèle `scene-doc@1`.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_scene_document_tests`, `ae_document_world_tests` et `ae_document_scene_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

Les deux premières sont `headless` et ont leur variante `detects_failure`. `core.document_scene` porte les étiquettes `integration`, `graphics` et `audio`, s’exécute seule (`RUN_SERIAL`) et travaille sur une copie de la base de `Content/`, sans `Save.json`.

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Core/DocumentSceneTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### Apparence des personnages

Deux suites vérifient le noyau logique du Character System, sans fenêtre, SFML ni moteur de rendu :

- `characters.appearance` : le catalogue de l’exemple d’atelier se lit et reste cohérent, et chaque erreur —une pièce absente du catalogue, un slot obligatoire sans valeur de repli, une exclusion impossible, un champ inconnu— est diagnostiquée avec fichier et champ. L’apparence s’écrit avec ses cinq champs et revient avec les mêmes octets, celle d’un autre catalogue ou d’une autre version est diagnostiquée, et chaque refus nomme son slot et sa règle sans modifier l’apparence d’entrée. Un faux adaptateur traduit les ID en « modèles 3D » pour montrer que le noyau ne dépend pas du graphisme.
- `characters.representation`, trois cas avec un exécutable qui ne lie que JSON : l’apparence se rouvre depuis le disque par ses ID, sans rien d’aucune représentation ; la pose simulée reçoit la sélection, l’action et le tick séparément sans changer l’identité, l’inventaire ni l’équipement de l’acteur ; et une révision compatible qui déplace les régions de l’atlas ne change que la version lors de la migration.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characters_appearance_tests` et `ae_characters_representation_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

Les deux sont `headless`. `characters.representation.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RepresentationTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### Catalogue de personnages

Deux suites ouvrent des catalogues de personnages 2D :

- `characters.catalog`, sans fenêtre : deux jeux avec les mêmes ID locaux et un paquet partagé. Chaque jeu résout sa propre pièce avec son `Content/`, sans voir les fichiers de l’autre, et le paquet qu’ils importent tous les deux donne la même pièce. Les vues manquantes s’obtiennent par miroir ; sont refusés les pièces sans graphisme, les importations non autorisées ou du catalogue d’un autre jeu, les cycles d’importation, les références aux ressources d’un autre jeu et une page dont l’empreinte ou la taille ne correspond pas, et le catalogue actif reste intact pendant les tentatives échouées.
- `characters.consumer` : lie tout le moteur comme un jeu et ouvre son catalogue par la table du registre généré. Un projet sans catalogue n’a pas de ligne et s’exécute quand même ; l’apparence que l’outil a sauvegardée est validée par rapport au catalogue puis appliquée, et la scène joue l’action sans CharacterLab dans le chemin de chargement.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characters_catalog_tests` et `ae_characters_consumer_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` est `headless` ; `characters.consumer` porte les étiquettes `graphics` et `generator`.

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/ConsumerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### Compositeur, pistes et rigs des personnages

Cinq suites vérifient comment un personnage 2D est composé et se déplace :

- `characters.sprite` : le compositeur et l’horloge, sans dessiner. Le sélecteur de vue quantifie le cap en quatre ou huit secteurs avec hystérésis, l’échelle visuelle n’est appliquée qu’une fois, chaque acteur a sa propre horloge, et plusieurs mises à jour qui totalisent le même temps donnent la même image et les mêmes marqueurs. S’équiper ou se tourner au milieu d’une action conserve l’image, et W s’obtient par miroir de E.
- `characters.render` : dessine réellement dans une texture de rendu, sans fenêtre : la lanterne, la teinte par multiplication, la transparence, le miroir, l’échelle 2 depuis les pieds et une révision qui replace les régions de l’atlas et se dessine à l’identique, pixel par pixel.
- `characters.tracks` : jambes et torse avec des actions différentes, reliés par le bassin. Chaque piste a son horloge et sa pause, le torse suit le bassin dans chaque vue et à chaque image, et l’ordre d’une posture est décidé par l’action des jambes.
- `characters.rigs` : l’amplitude de chaque articulation par vue, pour qu’un genou à l’envers ne soit pas publié ; les jonctions entre pièces ; et les modèles de rig, dont les dérivés se modifient sans y toucher.
- `characters.motion` : la longueur de chaque os par vue, les appuis et l’avancée de chaque action, pour que le pied posé ne glisse pas ; la silhouette ; les modèles de clip avec leurs dérivés ; et la projection du graphisme d’une pièce.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characters_sprite_tests`, `ae_characters_render_tests`, `ae_characters_tracks_tests`, `ae_characters_rigs_tests` et `ae_characters_motion_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

Toutes sont `headless`, sauf `characters.render`, qui dessine avec OpenGL et porte l’étiquette `graphics`.

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Characters/MotionTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Frontière du moteur

Un script CMake vérifie que le moteur ne contient plus de jeux : il échoue s’il y a un fichier dans `Games/`, si `Content/` garde quelque chose hors de la base du moteur —configuration, police, thème, shaders, icône, fond, musique du menu, son de capture et images du README— ou si une source d’`Engine/` inclut l’en-tête de l’un des neuf jeux. `Save.json`, les captures et les slots sont ignorés, car ce sont des fichiers locaux de l’utilisateur.

Il surveille aussi les dépendances des outils : il échoue si une source du moteur inclut l’éditeur, Dear ImGui ou CharacterLab, si `ae-project` inclut CharacterLab, s’il y a des fichiers de CharacterLab hors de `Tools/CharacterLab/` et de ses tests, ou si le Character System inclut un jeu, CharacterLab ou le générateur, ou si son noyau logique inclut SFML.

Il n’y a rien à compiler : la vérification s’exécute avec `cmake -P`, donc le filtre par nom suffit.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` contrôle l’arborescence du moteur. `engine.boundary.detects_failure` exécute le même script sur un fixture qui contient un fichier dans `Games/` et vérifie qu’il échoue, pour que la vérification ne puisse pas donner un faux succès. Quatre autres tests négatifs lui donnent un fixture avec une seule fuite —un en-tête de l’éditeur, un de CharacterLab, un fichier de CharacterLab parmi les sources de l’éditeur et un Character System qui inclut le générateur ou SFML— et exigent le message de cette cause.

[Script de vérification](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Boundary/CheckEngineBoundary.cmake) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Générateur de projets

Sept groupes de cas vérifient les pièces d’`ae-project` sans créer de projets :

- **Empreintes et textes :** SHA-256 avec les vecteurs officiels de FIPS 180-4, et textes échappés en littéraux ASCII qui, une fois compilés, reproduisent les octets d’origine. Les noms qui servent de cible CMake, comme `demos`, sont aussi reconnus.
- **Catalogue :** celui qui est publié propose `minimal@1`, `level-2d@1`, `tactical-hex@1` et `tactical-stealth@1`, avec leurs exemples remplis sans marqueurs restants, et n’a plus rien de planifié : `character-2d`, le document de scène et le réseau sont disponibles avec leur intégration. Il ne réserve plus les noms des démos, même si un catalogue peut encore déclarer des scènes héritées, et une fiche cassée est détectée même si aucune scène ne l’utilise.
- **Résolution :** chaque capacité apparaît une seule fois et après ses dépendances, l’ordre de `--enable` ne change pas le résultat, et sont refusés les conflits, les modules absents ou planifiés, les profils planifiés et les versions inconnues. Désactiver ce que la clôture exige montre la chaîne, et une exigence du profil ne peut pas être désactivée. Un module qui demande une option de build, comme le réseau avec `AE_ENABLE_LAN`, entre avec cette option activée ; avec `enableWhen`, il est omis sans erreur si elle est désactivée et, demandé sans condition, il est refusé en nommant l’option.
- **Descripteur v1 :** sont refusés les ID réservés, les noms de périphérique, les variantes de casse et ceux qui ne correspondent pas à leur fichier ; sont aussi validés les textes UTF-8, les paires, les chemins d’assets, la référence `characterCatalog` et `menu.order`, un entier de 1 à 999 écrit entre `visible` et `title`. Un descripteur valide est réécrit avec les mêmes octets, et `add-part` ne touche qu’à `parts`.
- **Registre généré :** scènes publiques et masquées, littéraux échappés, octets stables et boutons dans l’ordre de `menu.order`, les autres ensuite par ID et sans les masqués.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_generator_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` vérifie les cas sans ouvrir de fenêtre et ne lie que le noyau de l’outil, `ae_project_core` ; jamais le moteur.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/GeneratorTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Publication de projets

Onze groupes de cas publient de vrais projets, chacun dans son propre répertoire temporaire :

- **Répéter et conserver :** répéter `create` ne change rien et respecte les modifications de l’auteur, et une racine qui a son propre `CMakeLists.txt` le garde.
- **Nom et ordre :** `--project` nomme le projet CMake et l’exécutable d’une nouvelle racine, et `--order` fixe la position du bouton ; une position répétée est un conflit avant l’écriture, celle qui est modifiée à la main est détectée par `validate` et `registry`, et les noms que CMake, le moteur ou Windows réservent sont refusés.
- **Conflits :** le même ID avec un autre profil ou d’autres options, ou un fichier étranger dans un chemin revendiqué, renvoie un conflit expliqué sans rien écrire.
- **Interruptions :** une coupure après n’importe quelle étape laisse, au nouvel essai, un seul projet complet ; avant le descripteur, aucun CPP à moitié écrit n’entre dans le build, et ce que l’auteur a modifié entre-temps est conservé.
- **Contenu du modèle :** `scene-doc@1` publie aussi le niveau initial, qui entre dans le journal, se termine après une coupure et n’écrase jamais un niveau déjà présent.
- **Concurrence :** deux auteurs qui créent le même ID en même temps obtiennent un projet complet ou un conflit expliqué, et `add-part` détecte les écrivains concurrents et se rétablit s’il est coupé.
- **Modification du descripteur :** changer un champ, comme le fait l’éditeur, ne change que ce champ, n’est pas écrit si `validate` le refuserait et n’écrase pas un autre écrivain.
- **Registre :** `registry` écrit des octets stables, masque le bouton d’un projet dont `menu.visible` vaut `false` sans retirer sa scène, supprime les dérivés d’un descripteur retiré et échoue avant de publier un ensemble invalide, comme un module qui exige une option désactivée.
- **Catalogue de personnages :** avec `character-2d` disponible, `validate` et `registry` acceptent le manifeste et émettent sa ligne ; ce que le moteur ne pourrait pas ouvrir est refusé avec projet et champ, et la référence n’entre pas sans `character-2d` dans l’ensemble résolu.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_publish_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` vérifie les cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/PublishTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### Retrait de jeux

Cinq groupes de cas vérifient `ae-project remove` et `restore` sur une racine avec deux jeux, avec journal et sous le verrou de création. Rien n’est supprimé : le descripteur, les sources, les paires et les fichiers propres du jeu vont dans `Games/Projects/.ae-trash/`, et la restauration les rend avec les mêmes octets. Une coupure après n’importe quelle étape se termine en répétant `remove` ou s’annule avec `restore`, sans état intermédiaire. Rien n’est déplacé à travers un lien ou un point de montage, un nouveau jeu avec le même ID n’est jamais écrasé et un journal falsifié n’est pas suivi. La suite vérifie aussi que déplacer, supprimer et copier des dossiers attendent un fichier qu’un autre processus ouvre un instant, et que ce qui ne tient pas dans un chemin Windows est refusé avant l’écriture.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_remove_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` vérifie les cas sans ouvrir de fenêtre et, comme le reste du générateur, ne lie que `ae_project_core`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/RemoveTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Commandes d’ae-project

Un parcours complet lance l’`ae-project` fraîchement compilé comme un processus à part : `list --all`, qui n’affiche plus rien de planifié ; `describe` et `plan`, qui n’écrit rien et affiche la position et le projet fixés par `--order` et `--project` ; un `create` coupé net après sa cinquième étape, qui laisse son journal de publication sans retenir le verrou ; le nouvel essai, qui le récupère avec les mêmes octets qu’une création sans coupure ; puis `add-part`, `validate --all` et `registry`. Il crée aussi des jeux avec `tactical-stealth@1` et `tactical-hex@1` et compare leur descripteur à celui des exemples, essaie le réseau avec `AE_ENABLE_LAN` activée puis désactivée, lance deux `create` à la fois et coupe `remove` en cours de route pour le terminer ou l’annuler avec `restore`. Les codes de sortie : 2 en cas de conflit, avec les fichiers intacts, et 1 pour un ID qui entre en collision avec le moteur, un `--order` qui n’est pas un nombre, une option ou une commande inconnues, ou le réseau demandé avec `AE_ENABLE_LAN=OFF`.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_cli_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` lance des processus ; c’est pourquoi il porte l’étiquette `integration` au lieu de `headless`. La coupure est provoquée par la variable `AE_PROJECT_FAIL_AFTER_STEP`, qui n’existe que pour les tests. Pour exécuter en une fois toutes les suites d’outils, y compris les exemples et, avec le réseau, celle d’`ae-rooms` :

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/CliTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### Exemples des profils tactiques

Deux tests compilent avec le build du moteur l’exemple que publie chaque profil tactique, rempli comme le fait `ae-project`, et le testent comme un projet, avec son registre, ses capacités et son `Content/` :

- `tools.project_hex_sample`, le modèle `hex-demo@1` de `tactical-hex@1` : chaque case se choisit par sa face supérieure à n’importe quelle échelle entière et avec le plateau décalé, le mur d’une case surélevée lui appartient, et le pion suit l’itinéraire le moins coûteux, comparé à un autre algorithme, en contournant les cases bloquées et les dénivelés.
- `tools.project_stealth_sample`, le modèle `stealth-demo@1` de `tactical-stealth@1` : le même point à deux hauteurs tombe dans la même colonne et plus haut, la rampe monte sans à-coups et le bord de la zone surélevée ne se saute pas, et l’observateur voit l’acteur, le perd derrière l’obstacle ou le voit par-dessus depuis le haut ; neutraliser l’obstacle change ce qu’il voit sans déplacer personne.

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

Les deux portent les étiquettes `tools`, `integration` et `graphics`. `tools.project_cli` vérifie que le descripteur de chaque exemple est celui qu’écrit `ae-project create`.

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### Messages et codes de salon

Les suites réseau n’existent qu’avec `-DAE_ENABLE_LAN=ON`, et tout ce qu’elles écoutent ou envoient passe par `127.0.0.1` : rien n’est diffusé sur le réseau local, rien ne sort vers internet et le pare-feu de Windows ne pose aucune question. Ces deux-là sont de la logique pure, sans SFML :

- `network.compression`, dix cas : le codec des messages restitue les mêmes données avec une entrée vide, avec des données aléatoires aux tailles limites du format et avec des données répétitives, y compris avec la correspondance la plus lointaine possible ; la taille maximale passe et un octet de plus est refusé avant toute allocation, et les entrées endommagées, une bombe de décompression de 100 Mo et les octets modifiés au hasard ne lisent ni n’écrivent jamais hors limites.
- `network.room_code`, six cas : le code de salon `XXXX-XXXX-XXXX` fait l’aller-retour ; il se lit en minuscules, sans tirets ou avec des espaces, avec I ou L pour 1 et O pour 0 ; et il refuse tout symbole modifié ou toute paire de voisins intervertie. Une IPv4 non encodée fonctionne aussi, avec ou sans port.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_network_compression_tests` et `ae_network_room_code_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL` : une suite qui ne peut pas échouer ne prouve rien.

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RoomCodeTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### Transport sur le réseau local

Trois suites vérifient le transport du réseau local :

- `network.transport`, douze cas : un hôte et trois invités en TCP avec des ports éphémères ; messages directs et diffusés, un quatrième invité refusé et son numéro réutilisé, expulsions et fermeture du salon ; limites de taille, files saturées, délais, trames coupées ou collées, poignées de main d’une autre version et un budget de messages par `Update`.
- `network.discovery`, sept cas : la liste des salons, avec des annonces UDP envoyées uniquement vers `127.0.0.1`. Un salon apparaît avec ce qu’il annonce, vieillit et est oublié au bout de 3 s, celui d’un autre jeu n’apparaît pas et les datagrammes invalides sont ignorés.
- `network.port_mapping`, neuf cas face à un faux routeur UPnP dans le même processus : ouvrir le port et le retirer à la fermeture, un routeur qui refuse, un routeur sans service de connexion, aucun routeur, une IP « publique » de CGNAT qui avertit qu’on ne peut pas entrer par internet, et les plages d’adresses privées.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_network_transport_tests`, `ae_network_discovery_tests` et `ae_network_port_mapping_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

Les trois sont `headless` et portent l’étiquette `lan`.

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/PortMappingTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### Point de rencontre

Trois suites vérifient `ae-rooms`, le point de rencontre où les salons sont publiés et par lequel leurs messages sont relayés :

- `network.room_protocol` : le protocole sans sockets, avec ses trames, les poignées de main de chaque rôle, chaque message en aller-retour, les textes et codes de salon, et des corps aléatoires qui ne cassent jamais rien.
- `network.room_server` : le serveur dans le même processus, avec des horloges injectées et des clients TCP faits à la main. Il publie et liste les salons sans jamais montrer d’adresses, de ports ni de secrets ; il masque les salons privés, pagine dans un ordre stable et relaie entre numéros de participant ; et il couvre l’usurpation, les départs, les expulsions, le secret du salon et les plafonds de chaque rôle.
- `tools.room_server_cli` : les options de la ligne de commande d’`ae-rooms` et sa commande `probe` face à un vrai serveur dans un autre thread, avec un salon publié, sans serveur et avec un jeu qui ne convient pas.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_network_room_protocol_tests`, `ae_room_server_tests` et `ae_room_cli_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

Tout écoute et se connecte sur `127.0.0.1`, et sur `127.0.0.2` pour simuler une autre IPv4. `network.room_server.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL`.

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/RoomServer/CliTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### Transport par le point de rencontre

Deux suites font passer le propriétaire et les invités par un vrai `ae-rooms`, dans le même processus :

- `network.relay_transport`, huit cas : un salon avec trois invités ; départs et expulsions avec les mêmes motifs que sur le réseau local ; les refus à l’entrée ; la fermeture du point de rencontre en pleine partie ; la liste des salons publics et privés ; une file pleine qui ne perd jamais de messages en silence ; les messages de maintien qui gardent en vie les connexions silencieuses ; et une machine qui n’est pas un point de rencontre.
- `network.transport_parity` : le même scénario, piloté uniquement comme `Transport`, donne les mêmes événements, numéros, messages, motifs et résultats, dans le même ordre, sur le réseau local et par le point de rencontre.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_network_relay_transport_tests` et `ae_network_transport_parity_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

Elles ont une limite de 300 s. `network.relay_transport.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL`.

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Network/TransportParityTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### Préférences et dispositions de l’éditeur

Les suites de l’éditeur n’existent qu’avec `AE_BUILD_EDITOR` et compilent les modules qu’elles testent. Ces trois-là n’ouvrent aucune fenêtre :

- `editor.preferences` : le dossier de l’éditeur, qui est `AE_EDITOR_HOME` ou, à défaut, `AwesomeEngine/Editor` dans le dossier de l’utilisateur, et `preferences.json`. Le premier démarrage ne crée rien, la sauvegarde ne laisse ni fichiers temporaires ni verrous, les clés d’une autre version survivent, un fichier endommagé est mis de côté au lieu d’être écrasé, et celui d’un éditeur plus récent n’est pas touché.
- `editor.layout` : les dispositions nommées et la session, en aller-retour exact et dans des fichiers aux noms ASCII qui ne sont jamais des noms réservés de Windows, et la disposition par défaut, sur un Dear ImGui sans fenêtre ni OpenGL.
- `editor.monitor_layout`, dix cas : à la sauvegarde, le moniteur de chaque panneau hors de la fenêtre principale est noté, et au retour chaque panneau suit son moniteur s’il a changé de place ou passe dans la fenêtre principale s’il n’est plus là.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_preferences_tests`, `ae_editor_layout_tests` et `ae_editor_monitor_layout_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

Les trois sont `headless`. `editor.layout.detects_failure` force un échec avec `AE_TEST_FORCE_FAIL`.

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/MonitorLayoutTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### Entrée, curseur et textes de l’éditeur

Cinq suites sans fenêtre vérifient ce que l’éditeur reçoit et affiche :

- `editor.input` : la traduction de la souris, de la molette, du clavier et du focus de SFML vers Dear ImGui, y compris avec des panneaux hors de la fenêtre principale, des glissements qui sortent de la fenêtre et des fenêtres détruites avec la souris au-dessus.
- `editor.game_input`, huit cas : où va chaque événement avec un jeu hébergé. Sans focus de jeu, rien n’atteint le jeu ; un clic sur la vue le donne, le clavier va alors uniquement au jeu et sans répétitions, la manette ne compte que depuis la fenêtre principale, et Maj+F1 rend le focus à l’éditeur.
- `editor.cursor` : l’image du curseur du moteur, dessinée sur le CPU à partir de la vraie icône du moteur, avec la même pointe que le curseur du jeu.
- `editor.fonts` : les deux polices de l’éditeur couvrent tous les textes de son interface.
- `editor.console` : la « Consola » conserve les messages dans l’ordre, écarte les plus anciens quand elle est pleine, filtre par niveau et par texte, et reçoit ce qu’écrit le journal du moteur, y compris depuis plusieurs threads, sans rien perdre ni répéter.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_input_tests`, `ae_editor_game_input_tests`, `ae_editor_cursor_tests`, `ae_editor_fonts_tests` et `ae_editor_console_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

Les cinq sont `headless`.

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ConsoleTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### Fenêtres de l’éditeur

Quatre tests ouvrent la vraie fenêtre de l’éditeur et la pilotent avec des messages qui y sont postés, sans avoir besoin du focus ni déplacer la souris de la personne qui utilise l’ordinateur :

- `editor.frame` : le premier démarrage avec la disposition par défaut et un seul curseur ; ancrer un panneau dans les cinq zones d’un autre ; sauvegarder une disposition personnelle ; réduire la fenêtre à sa taille minimale ; changer l’échelle du texte dans « Preferencias » ; et démarrer avec des fichiers endommagés. `editor.frame.single_window` répète le parcours avec les panneaux limités à la fenêtre principale.
- `editor.viewports` : détacher un panneau dans sa propre fenêtre, qui continue de répondre à la souris et au clavier ; la redimensionner, y ancrer un autre panneau et réduire la fenêtre principale ; puis détacher et ancrer cinquante fois sans que ne grandissent les fenêtres, les objets système, les textures ni la mémoire.
- `editor.monitors` : les panneaux hors de la fenêtre principale reviennent sur leur moniteur, ou dans la fenêtre principale si leur moniteur n’est plus là ; avec un seul moniteur, la session simule celui qui manque ou celui qui a changé de place.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_frame_tests`, `ae_editor_viewports_tests` et `ae_editor_monitors_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

Elles n’existent que sous Windows, portent les étiquettes `integration` et `graphics` et s’exécutent une par une (`RUN_SERIAL`), avec une limite de 300 s. `editor.frame.single_window` n’existe qu’avec `AE_EDITOR_MULTIVIEWPORT`, activée par défaut sous Windows ; quand elle est désactivée, `editor.viewports` vérifie que les panneaux ne sortent pas de la fenêtre principale.

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/MonitorsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### Gestionnaire de projets et éditeurs de racine

Cinq suites couvrent le gestionnaire avec lequel démarre `AwesomeEditor` et l’éditeur de chaque racine :

- `editor.project_store`, sans fenêtre : `projects.json`, avec deux processus qui écrivent en même temps, des fichiers endommagés et des versions futures ; l’état de chaque racine ; et l’ajout d’une racine existante sans la modifier.
- `editor.create_wizard`, sans fenêtre : l’assistant « Nuevo proyecto » crée la même chose, octet par octet, qu’`ae-project create` avec les mêmes options, affiche le plan d’`ae-project plan` et montre chaque conflit avec fichier et champ avant d’écrire.
- `editor.projects`, avec fenêtre : le premier démarrage avec seulement le gestionnaire, l’ajout de racines, la création d’un jeu avec l’assistant à la souris et au clavier, et l’ouverture de l’éditeur de la racine créée.
- `editor.root_editors` : le gestionnaire ne compile que `<projet>_editor`, l’ouvre dans son propre processus, le ramène au premier plan s’il est déjà ouvert et le rouvre après « Compilar y reabrir » ; une erreur de compilation, une annulation ou un dossier occupé n’ouvrent rien.
- `editor.root_editor`, avec fenêtre : l’éditeur d’une racine démarre avec sa racine ouverte et sans le gestionnaire, sauvegarde sa session à part et retrouve sa disposition à la réouverture.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_project_store_tests`, `ae_editor_create_wizard_tests`, `ae_editor_projects_tests`, `ae_editor_root_editors_tests` et `ae_editor_root_editor_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

Les deux premières sont `headless` et se compilent sur n’importe quel système ; les autres n’existent que sous Windows. Dans `editor.projects` et `editor.root_editors`, un simulateur joue le rôle de CMake et de l’éditeur de la racine.

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootEditorTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Panneaux Explorador, Contenido et Detalles

Quatre suites couvrent les panneaux qui servent à parcourir une racine :

- `editor.file_tree`, sans fenêtre : l’arborescence de la racine regroupée par jeu, sans fichier manquant ni en trop par rapport au disque, sans la compilation ni les fichiers internes du générateur, sans suivre les liens et avec la base du moteur à part, en lecture seule.
- `editor.asset_index`, sans fenêtre : l’origine de chaque asset, les filtres, un aperçu fidèle au fichier, l’importation et l’affectation avec le protocole des écrivains, et le changement du menu d’un jeu, sans jamais écrire hors de la racine.
- `editor.explorer`, avec fenêtre : la même chose de bout en bout, avec l’aperçu des textures, sons, musiques et polices, et un fichier ajouté de l’extérieur qui apparaît sans redémarrer. Avec `AE_TEST_DEMOS_ROOT`, elle parcourt aussi une copie des neuf jeux d’AwesomeDemos.
- `editor.details`, avec fenêtre : ce qui est saisi dans « Detalles » sans sauvegarder survit pendant qu’un autre écrivain modifie la racine, et un conflit entre la lecture et l’écriture n’écrase rien et peut être relancé.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_file_tree_tests`, `ae_editor_asset_index_tests`, `ae_editor_explorer_tests` et `ae_editor_details_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

Les deux premières sont `headless` ; celles avec fenêtre n’existent que sous Windows et s’exécutent une par une (`RUN_SERIAL`).

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DetailsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### Supprimer sans rien perdre

Deux suites vérifient que nettoyer, retirer et supprimer ne perdent pas ce qui doit être gardé :

- `editor.delete_guards`, huit cas sans fenêtre : les sept garde-fous de « Eliminar del disco », chacun avec sa cause ; avec un garde-fou en échec ou un nom mal saisi, aucun fichier n’est touché ; Git avertit des modifications non validées ou de l’absence de dépôt distant ; « Limpiar la compilación » supprime `Build` et rend `Save.json`, les slots et les captures avec les mêmes octets ; et « Quitar de la lista » ne touche qu’à `projects.json`.
- `editor.root_actions`, avec fenêtre : la même chose depuis le gestionnaire, une racine ouverte dans un éditeur qui ne se laisse pas supprimer, et le retrait d’un jeu depuis « Detalles » puis son retour depuis l’« Explorador », y compris après un retrait interrompu.

Avec `AE_TEST_RECYCLE_BIN=1`, les deux envoient aussi une racine de test dans la Corbeille de Windows et l’en restaurent.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_delete_guards_tests` et `ae_editor_root_actions_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` est `headless` ; `editor.root_actions` n’existe que sous Windows et s’exécute seule (`RUN_SERIAL`).

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/RootActionsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### Compiler et exécuter depuis l’éditeur

Trois suites couvrent la façon dont l’éditeur lance des outils et des processus :

- `editor.process_runner`, sans fenêtre, avec un processus enfant de test qui joue le rôle de CMake, de CTest et du jeu : toute la sortie arrive, accents compris ; annuler termine toute l’arborescence ; les erreurs de GCC, Clang et MSVC sont lues avec leur fichier et leur ligne ; l’outil manquant est nommé précisément ; et une compilation lente refuse la seconde.
- `editor.dialog_thread` : les dialogues du système s’exécutent dans leur propre thread STA pendant que le thread de l’éditeur, en MTA, continue de répondre aux messages ; aucune fenêtre n’est visible.
- `editor.build`, avec fenêtre et avec le simulateur de CMake : compiler depuis le panneau, jouer dans une fenêtre à part, les tests de la racine, une erreur qui ouvre son fichier à la bonne ligne, une longue compilation qui ne bloque pas l’interface et l’absence de Ninja. Avec `AE_TEST_REAL_BUILD=1` et `AE_TEST_DEPS_DIR`, elle répète le parcours avec les vrais outils sur une racine fraîchement créée.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_process_runner_tests`, `ae_editor_dialog_thread_tests` et `ae_editor_build_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

Les trois n’existent que sous Windows, où l’éditeur termine l’arborescence de processus avec des objets de tâche.

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/BuildTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### Exemples optionnels

Deux suites couvrent les démos que l’éditeur propose de télécharger :

- `editor.samples`, sans fenêtre : le manifeste du moteur fixe chaque démo par tag et par commit ; le téléchargement par git ou par archive est vérifié avec des dépôts distants locaux (`file://`), et une empreinte altérée, un dépôt distant inexistant, une coupure réseau ou une annulation ne laissent rien à moitié fait.
- `editor.samples_ui`, avec fenêtre : la carte d’accueil et son « No volver a preguntar », l’onglet « Muestras », le téléchargement, l’ouverture, la compilation et le lancement de l’exemple avec le simulateur, et son retrait comme n’importe quelle racine.

Avec `AE_TEST_NETWORK=1`, les deux utilisent aussi les vraies démos depuis GitHub, fixées sur le tag `v1.0.1` ; `editor.samples_ui` a aussi besoin d’`AE_TEST_REAL_BUILD=1` et d’`AE_TEST_DEPS_DIR` pour arriver jusqu’à leur menu. Sans ces variables, rien ne sort vers internet.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_samples_tests` et `ae_editor_samples_ui_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

Elles n’existent que sous Windows et ont une limite de 300 s.

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SamplesUiTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### Vue de jeu et panneaux des systèmes

Trois suites couvrent le jeu hébergé dans l’éditeur et les panneaux qui lisent le moteur :

- `editor.game_view`, vingt cas avec le jeu de test Probe : la vue dans son panneau à 1:1, sans étirement ; la barre de lecture, où chaque pas correspond exactement à un `Update` ; le focus de jeu, qu’un clic sur la vue donne et que Maj+F1 rend ; le curseur, Alt+Entrée, le sélecteur de scène, la vue dans un panneau hors de la fenêtre principale et la scène que la session sauvegarde.
- `editor.system_views`, sans fenêtre : ce que calculent les panneaux —centiles de frame, commandes en toutes lettres, chargements échoués, modifications de `Save.json`— et le brouillon de « Ajustes del proyecto », qui réécrit `Content/Config.json` à l’identique, ne change que la ligne modifiée et refuse une valeur invalide avec fichier, champ et cause.
- `editor.system_panels` : les panneaux de « Depuración » lisent en direct et modifient le jeu par l’API publique ; « Guardado » n’écrit rien sans confirmation, et à la fermeture aucun `Save.json` ne change sans action explicite.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_game_view_tests`, `ae_editor_system_views_tests` et `ae_editor_system_panels_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` est `headless` et a sa variante `detects_failure` ; les deux autres n’existent que sous Windows, s’exécutent dans le dossier de l’éditeur de la racine de test et laissent son `Content/` tel quel.

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/SystemPanelsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### Éditeur de niveaux

Quatre suites couvrent l’édition de niveaux sur la racine de test Isla, un jeu `level-2d` :

- `editor.level_commands`, sans fenêtre : chaque commande s’annule et se rétablit, et tout annuler redonne les octets de départ ; une commande qui rendrait le niveau invalide n’entre pas ; changer de parent conserve la pose dans le monde ; un glissement ne laisse qu’une commande ; et copier, coller, les prefabs et les fichiers de niveau n’écrasent rien, car ce qui est mis de côté va dans `.ae-trash` avec ses octets.
- `editor.level_picking`, sans fenêtre : la caméra libre, qui fait le même calcul que SFML ; la sélection de l’objet visible le plus haut avec un pixel de tolérance ; la sélection par rectangle ; les calques masqués ou verrouillés ; la caméra principale ; et les manipulateurs de déplacement, de rotation et d’échelle.
- `editor.level_editor`, avec fenêtre : tout le parcours d’édition ; sauvegarder, jouer et arrêter sans changer le niveau en cours d’édition ; et la vue d’édition, qui correspond à la première frame du jeu.
- `editor.level_tools`, avec fenêtre : prefabs, calques, caméra, marqueurs, déclencheurs et textures, et un jeu qui utilise la caméra modifiée, trouve les marqueurs et remarque la zone.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_editor_level_commands_tests`, `ae_editor_level_picking_tests`, `ae_editor_level_editor_tests` et `ae_editor_level_tools_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

Les deux premières sont `headless` et ont leur variante `detects_failure` ; celles avec fenêtre n’existent que sous Windows, travaillent sur une copie de la racine de test et s’exécutent une par une (`RUN_SERIAL`).

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Editor/LevelToolsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### Dessin dans CharacterLab

CharacterLab se trouve dans `Tools/CharacterLab`, et ses suites n’existent qu’avec l’éditeur. Sept couvrent le dessin et l’espace de travail :

- `characterlab.document` : l’image RGBA, les calques et leur composition, l’historique limité aux soixante-quatre dernières étapes, les transactions, Base64 avec les vecteurs de la RFC 4648 et les textes.
- `characterlab.drafts` : les brouillons, avec des octets canoniques, une lecture stricte avec un diagnostic par cause, des noms valides et une sauvegarde atomique.
- `characterlab.raster` et `characterlab.painter` : lignes sans trous, formes, pinceau, remplissage, miroir, sélections, lasso, transformations et presse-papiers ; chaque trait est une étape qui s’annule.
- `characterlab.palettes` : palettes propres, de GIMP et `.hex`, et images PNG en aller-retour.
- `characterlab.workbench` : la session avec la racine, avec son catalogue validé par le Character System, la sauvegarde automatique après deux secondes sans toucher au dessin et les changements de projet ou de racine, qui sauvegardent et ferment ce qui est ouvert.
- `characterlab.workspace`, avec fenêtre : l’espace de travail « Personajes » de l’éditeur, piloté par des clics postés dans sa fenêtre, du « Lienzo » et des « Capas » jusqu’à la table d’importation, aux rigs, à la ligne de temps et aux perspectives.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characterlab_document_tests`, `ae_characterlab_drafts_tests`, `ae_characterlab_raster_tests`, `ae_characterlab_painter_tests`, `ae_characterlab_palettes_tests`, `ae_characterlab_workbench_tests` et `ae_characterlab_workspace_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

Toutes sont `headless`, sauf `characterlab.workspace`, qui n’existe que sous Windows, s’exécute seule (`RUN_SERIAL`) et a une limite de 300 s.

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/WorkspaceTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### Pièces de CharacterLab

Quatre suites couvrent la naissance et la publication d’une pièce :

- `characterlab.import` : la table d’importation découpe une planche en cellules, conserve le pied de chaque pivot lors du recadrage, étiquette et répartit les cellules et prépare un catalogue candidat que le Character System valide. Une planche synthétique qui a la forme de la planche d’unités de Plaguefront arrive jusqu’à la composition du moteur sans que son graphisme entre dans le dépôt.
- `characterlab.publish` : publier crée une nouvelle version immuable du catalogue, validée par le Character System, et ne change que `characterCatalog` dans le descripteur avec le protocole des écrivains ; un autre écrivain arrivé à contretemps n’écrase rien, et sans `character-2d` dans `enable` rien n’est publié.
- `characterlab.parts` : la fiche d’une pièce, avec son identité, sa couverture et qui l’utilise ; modifier les métadonnées ou le graphisme avec le même `partId` est un PATCH ou un MINOR, et le graphisme revient sur la table à l’identique.
- `characterlab.assembly` : la pièce par calques du dessin, avec son ordre, et la vue assemblée avec les autres pièces de la définition active, avec une variante et un canal teintable ; tout se rouvre dans une autre session avec les mêmes octets.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characterlab_import_tests`, `ae_characterlab_publish_tests`, `ae_characterlab_parts_tests` et `ae_characterlab_assembly_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

Les quatre sont `headless`. Avec `AE_TEST_PLAGUEFRONT_UNITS`, `characterlab.import` s’exerce aussi sur une copie de la vraie planche d’unités de Plaguefront.

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/AssemblyTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### Apparences et équipement

Trois suites couvrent ce que porte un personnage :

- `characterlab.appearance` : ce qui peut aller dans chaque slot ; l’apparence initiale, avec la valeur de repli du slot obligatoire ; les changements, qui ne s’appliquent qu’une fois validés avec « Aplicar » ; les refus, qui nomment le slot et la règle ; deux acteurs indépendants sur le même catalogue ; et les pièces acceptées dans une définition sans que rien n’arrive dans `Content/`.
- `characterlab.saved` : l’apparence appliquée est sauvegardée dans un slot de SaveManager par projet et par nom, uniquement avec des ID logiques, se rouvre avec les mêmes octets et migre de version de façon explicite, sur une copie et sans rien écrire avant d’être acceptée.
- `characterlab.equipment` : la lanterne montée depuis CharacterLab, l’équipement changé au milieu d’une attaque sans répéter le coup, et l’arme, le bouclier, l’armure et le casque dans leurs sockets avec l’ordre de chaque vue.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characterlab_appearance_tests`, `ae_characterlab_saved_tests` et `ae_characterlab_equipment_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

Les trois sont `headless`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/EquipmentTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### Rigs et animation dans CharacterLab

Six suites couvrent le squelette et le mouvement :

- `characterlab.rigs` : le rig en cours d’édition, avec son squelette, ses poses et les amplitudes que respecte le glissement, son brouillon dans la racine, la vérification par le Character System et sa publication sous forme de `rigs2d`.
- `characterlab.rigparts` : les pièces sur le rig, avec le socket et le calque de chaque fragment, ce qu’elles masquent, un dessin par image et les jonctions, qui apparaissent ouvertes avant la validation.
- `characterlab.rigtemplates` : un rig fait avec les opérations du panneau, sauvegardé comme modèle et appliqué à deux définitions ; modifier un dérivé ne touche pas au modèle, et une autre révision n’est pas compatible.
- `characterlab.pieces` : un modèle de rig de profil à partir de pièces séparées, avec des sockets là où elles se touchent, des calques de croisement là où l’une passe devant l’autre et l’empreinte de chaque fichier source ; le compositeur du moteur reproduit chaque image pixel par pixel, ainsi que son miroir.
- `characterlab.timeline` : la ligne de temps, avec clips, images, marqueurs, mouvement et pistes de pièce, et un personnage de test avec cinq actions dans huit vues que l’acteur du jeu échantillonne exactement comme l’aperçu ; trois sabotages —un genou à l’envers, une jonction ouverte et un pied qui glisse— sont détectés.
- `characterlab.cliptemplates` : la marche, sauvegardée comme modèle de clip et dérivée sur un autre personnage compatible, qui la joue ; modifier le clip dérivé ne touche pas au modèle.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characterlab_rigs_tests`, `ae_characterlab_rigparts_tests`, `ae_characterlab_rigtemplates_tests`, `ae_characterlab_pieces_tests`, `ae_characterlab_timeline_tests` et `ae_characterlab_cliptemplates_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

Les six sont `headless`. Avec `AE_TEST_PIECES_RECIPE`, `characterlab.pieces` lit aussi une recette située hors du dépôt.

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/ClipTemplateTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### Bibliothèque, perspectives et mannequins

Quatre suites parcourent tout le flux entre jeux :

- `characterlab.library` : un jeu publie un paquet partagé avec une pièce et ses modèles ; deux autres insèrent la pièce par importation déclarée, les modèles par copie avec leur provenance et une palette, et quand le paquet est mis à jour, chacun décide quand passer à la nouvelle version.
- `characterlab.perspectives` : les variantes vue de dessus, isométrique et de profil d’une famille, chacune avec son rig, sa définition et son clip ; le graphisme de l’une ne vaut pas pour une autre, l’équipement tombe à sa place dans chaque vue et un jeu qui ne lie que le moteur charge les trois.
- `characterlab.mannequins` : le script construit de zéro les mannequins de test du moteur ; le Character System valide leurs pièces et leurs actions, chaque image composée par le moteur peint quelque chose et tient dans son canevas, et répéter la construction donne les mêmes octets, ceux du paquet livré avec le moteur.
- `characterlab.journey` : les onze étapes de bout en bout avec deux jeux `minimal@1`, une version publiée pendant qu’`add-part` s’exécute et la scène de chaque jeu dans son propre processus, qui ne lie que le moteur.

Pour compiler et exécuter uniquement ces suites, utilisez les cibles `ae_characterlab_library_tests`, `ae_characterlab_perspectives_tests`, `ae_characterlab_mannequins_tests` et `ae_characterlab_journey_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` et `characterlab.mannequins` sont `headless` ; `characterlab.perspectives` et `characterlab.journey` lancent des processus et portent l’étiquette `integration`.

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CharacterLab/JourneyTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/CMakeLists.txt)
