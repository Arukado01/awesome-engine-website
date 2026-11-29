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

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Animation de sprites

Dix cas couvrent l’état initial, l’avancement des frames, une boucle complète, la fin du mode `Once`, la pause et la reprise, la réinitialisation, l’annulation de l’avancement depuis un callback, le rectangle de chaque frame, les paramètres invalides et le changement de mode.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_sprite_animator_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` vérifie les dix cas sans ouvrir de fenêtre : lecture en modes `Loop` et `Once`, conservation de la fraction de frame en pause, tolérance aux durées ou vitesses invalides et calcul du rectangle de la frame active avec `FrameRect`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Sauvegarde et persistance

Vingt-trois cas vérifient SaveManager, chacun dans son propre répertoire temporaire :

- **Clés :** le démarrage sans fichier ou avec un fichier vide, les clés conservées lors d'une modification et la suppression parmi plusieurs clés. La suppression de la dernière clé et `Clear` sont conservées à la réouverture.
- **Écriture :** `Flush` écrit immédiatement et ne touche pas au disque s'il n'y a aucun changement en attente. Un `Save.json` au format précédent est réécrit à l'identique, octet par octet.
- **Échecs :** un `Save.json` endommagé, tronqué ou qui ne contient pas d'objet est conservé sans être écrasé, et le fichier temporaire laissé par un arrêt brutal n'est jamais lu. Si le fichier temporaire ne peut pas être écrit ou si le verrou est occupé, la sauvegarde précédente reste intacte. Un texte qui n'est pas en UTF-8 renvoie une erreur sans fermer le programme.
- **Slots :** des documents versionnés séparés de `Save.json`, des versions anciennes et futures, des slots endommagés, un verrou par slot et des noms refusés. Le dernier cas vérifie qu'avec un autre dossier racine, tout est enregistré dans ce dossier.

Deux cas ne sont compilés que sous Windows : un remplacement qui échoue parce que le fichier est en lecture seule ou ouvert dans un autre programme, et un `Save.json` qui existe mais ne peut pas être lu. Dans les deux cas, le fichier précédent est conservé.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_save_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` vérifie les cas sans ouvrir de fenêtre et ne touche jamais à votre vrai `Content/Save.json`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Configuration du moteur

Cinq cas vérifient le chargement de `Config.json` via des fixtures choisis avec la variable `AE_CONFIG_CASE` : le scénario `valid` couvre un fichier complet avec deux jeux et une limite de 60 FPS ; le scénario `minimal` confirme les valeurs par défaut, dont 120 FPS et un curseur de 24 px ; `invalid` lit un JSON tronqué : le diagnostic indique où il casse et le démarrage ne lève pas d'exception ; `types` produit un diagnostic par champ avec son nom et sa cause, et conserve ce qui est valide ; et `missing` démarre sans `Config.json` : un diagnostic indique le chemin et le moteur utilise les valeurs par défaut. Dans les cinq, l’entrée qu’ajoute le registre généré —ici une doublure, `ProjectRegistryStub.cpp`— reste dans le menu après celles de `Config.json`.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_engine_config_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Les cinq cas s'exécutent sans ouvrir de fenêtre. Chacun lit le `Content/Config.json` de son dossier dans `Tests/Fixtures/Config`, sauf `missing`, qui démarre à la racine de ce dossier, où il n'y a pas de `Content/`.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Cache des ressources

Quatre cas vérifient ResourceManager avec des fichiers préparés dans un répertoire temporaire :

- Une texture absente ou endommagée renvoie `nullptr` à chaque tentative et se charge dès que le fichier est réparé.
- Le même nom renvoie toujours le même pointeur, même après l'ajout de dizaines d'autres textures, et une texture en cache ne relit pas le disque.
- Les polices respectent le même contrat et continuent de générer des glyphes après leur entrée dans le cache.
- Les sons, qui réessayaient déjà les chargements échoués, restent couverts comme test de régression.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_resource_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

Contrairement aux autres suites, `core.resource_manager` crée des textures et des glyphes avec OpenGL. C'est pourquoi elle porte les étiquettes `integration` et `graphics` au lieu de `headless`. Pour exécuter uniquement les tests `headless`, qui n'ont pas besoin de graphismes, filtrez par étiquette :

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Entrée et flancs

Dix-neuf cas vérifient InputManager sans ouvrir de fenêtre :

- **Flancs :** `Pressed` continue de signifier le niveau actuel de n'importe quel contrôle lié ; maintenir appuyé déclenche un seul flanc, relâcher déclenche le flanc de sortie, et un appui et un relâchement entre deux frames sont observés. Plusieurs appuis dans la même frame émettent l'action une seule fois, et avec deux touches liées la seconde ne répète pas le flanc tant que la première reste enfoncée.
- **Périphériques :** la souris et la manette génèrent des flancs avec leurs événements, comme le clavier ; débrancher la manette avec le bouton enfoncé relâche l'action, et les axes génèrent des flancs en franchissant le seuil dans les deux sens.
- **Molette :** les rotations de la frame s'additionnent, vertical et horizontal restent séparés, et tout revient à zéro à la frame suivante.
- **Pause :** avec le menu ouvert ou sans focus, tout répond au neutre et ce qui arrive n'est pas conservé ; au retour, un nouvel appui est un flanc, et relâcher pendant la pause n'en est jamais un. Répéter `SetPaused` avec la même valeur n'efface rien.
- **Liaisons :** lier un contrôle déjà enfoncé ne produit pas de faux flanc, un contrôle non lié n'active rien, et `Clear` retire les liaisons, les flancs et la molette pour que la scène suivante commence propre. Un flanc ne survit pas à une frame où la scène n'est pas mise à jour.
- **Souris relative :** le mouvement s'additionne dans la frame, revient à zéro à la suivante et est neutre pendant la pause. Le constructeur par défaut lit le vrai matériel sans besoin de fenêtre.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_input_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` vérifie les dix-neuf cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Changement de scène

Quatre cas vérifient la validation des noms dans SceneManager : sans registre, tout nom est accepté, comme avant, et le premier changement de la frame gagne ; avec un registre, un nom inconnu est rejeté sans bloquer un changement valide de la même frame ; le nom distingue les majuscules, donc `runner` n'est pas `Runner` ; et redémarrer avant la première scène ne programme pas un nom vide.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_scene_manager_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` vérifie les quatre cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Confirmation de l'affichage

Huit cas vérifient le changement d'écran avec confirmation : confirmer avant l'échéance conserve le nouveau mode et rien ne reste en attente ; annuler restaure le mode précédent, et laisser expirer l'échéance fait de même, bien que rien ne se passe avant l'échéance. Avec le jeu en pause, seule l'horloge réelle avance, si bien l'échéance expire quand même. Une seconde demande avant de confirmer conserve le dernier mode confirmé, et sans rien en attente, confirmer, annuler ou expirer ne renvoie rien. Le mode est enregistré dans `Save.json` : le format fait l'aller-retour et celui déjà présent dans les sauvegardes est lu, tandis qu'une valeur dans un autre format n'est pas interprétée et le moteur reste en fenêtre.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_display_settings_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` vérifie les huit cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Ajustement de la vue

Six cas vérifient l'ajustement du contenu à la fenêtre : sans échelle entière, l'ajustement est identique au précédent à n'importe quelle taille ; avec échelle entière, le contenu mesure un multiple exact du design et commence sur un pixel entier ; si le design ne tient pas même à l'échelle 1, l'ajustement fractionnaire habituel est utilisé, et une fenêtre minimisée renvoie la vue par défaut sans division par zéro. Le picking fonctionne dans les deux modes —les coins et le centre du contenu sont les coordonnées du design— et un design non carré respecte l'axe le plus court.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_view_fit_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` vérifie les six cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Grille hexagonale

Six cas vérifient les utilitaires de grille hexagonale : la distance cubique est nulle avec elle-même, symétrique et correspond à la valeur attendue ; les voisins suivent l'ordre historique, tous distincts et à un pas ; une rotation amène chaque direction à la suivante de l'ordre, six rotations reviennent au départ, les négatives vont à l'envers, et la distance à l'origine ne change pas. La rotation de positions continues coïncide avec celle des cases, et les cases se trient par `q` puis par `r`, le départage des recherches.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_hex_grid_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` vérifie les six cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Recherche pondérée

Douze cas vérifient la recherche à coûts sur la grille : une égalité entre deux routes est départagée par l'ordre historique et deux exécutions donnent le même résultat ; chaque case atteignable possède une route continue dont le coût correspond à celui enregistré ; une case bloquée force un détour et la route ne la foule jamais, et une case isolée existe mais n'est pas atteinte, si bien qu'une destination inaccessible est rejetée. Le rayon zéro ne renvoie que la case de départ à coût zéro ; un budget insuffisant laisse une destination à coût 3 hors de portée avec 2 et à portée avec 3 ; les coûts par unité ralentissent l'infanterie dans la forêt mais pas le cavalier, et chacun choisit sa route. Un coût zéro est permis et termine la recherche ; un coût négatif est traité comme un blocage et aucune distance négative n'apparaît ; une carte irrégulière avec des trous est contournée sans perdre la cohérence ; un coût énorme ne fait pas déborder l'entier, et reconstruire avec des données incomplètes n'invente pas de routes.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_weighted_search_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` vérifie les douze cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Projection axonométrique

Sept cas vérifient la projection axonométrique : avec la base historique, le résultat coïncide avec la formule de Plaguefront ; l'aller-retour dans les six orientations et avec zoom récupère le point avec une erreur inférieure à un pixel, et six rotations rendent exactement la base initiale. L'inverse coïncide avec celui de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— et dépend de la hauteur : le même pixel tombe sur un autre point si une autre hauteur est supposée. Les bases non inversables sont rejetées avec la bonne cause, et une base très aplatie mais valide est acceptée, avec des hauteurs qui peuvent ne rien déplacer, comme la vue de dessus.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_axonometric_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` vérifie les sept cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Grille du menu

Cinq cas vérifient `LayoutButtons`, qui répartit les boutons du menu : sans jeux, il renvoie une grille vide, sans colonnes ni division par zéro ; un jeu occupe une seule colonne centrée, en (400, 432) dans la fenêtre de 800 × 800 ; huit jeux forment deux colonnes et quatre rangées, avec le cinquième bouton —Runner dans le menu des démos— en (213.3, 510.2) ; neuf ajoutent une cinquième rangée avec le dernier bouton dans la première colonne ; et de 1 à 20 jeux, aussi dans une fenêtre de 1280 × 720, tout est fini, tient dans la fenêtre et reste sous l’en-tête. Chaque bouton reste dans la carte avec au moins `CARD_PADDING` de marge.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_menu_layout_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` vérifie les cinq cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Registre des projets

Deux cas vérifient le pont entre le moteur et le registre que génère `ae-project`, avec une doublure à la place de la table générée : enregistrer deux fois le même nom échoue avec une erreur qui le nomme et conserve la scène déjà enregistrée ; et la recherche de catalogue par `projectId` est exacte, sensible à la casse et, sans ligne, indique que le projet n’a pas de catalogue.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_registry_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` lie la bibliothèque du moteur et vérifie les deux cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Frontière du moteur

Un script CMake vérifie que le moteur ne contient plus de jeux : il échoue s’il y a un fichier dans `Games/`, si `Content/` garde quelque chose hors de la base du moteur —configuration, police, thème, shaders, icône, fond, musique du menu, son de capture et images du README— ou si une source d’`Engine/` inclut l’en-tête de l’un des neuf jeux. `Save.json`, les captures et les slots sont ignorés, car ce sont des fichiers locaux de l’utilisateur.

Il n’y a rien à compiler : la vérification s’exécute avec `cmake -P`, donc le filtre par nom suffit.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` contrôle l’arborescence du moteur. `engine.boundary.detects_failure` exécute le même script sur un fixture qui contient un fichier dans `Games/` et vérifie qu’il échoue, pour que la vérification ne puisse pas donner un faux succès.

[Script de vérification](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Générateur de projets

Sept groupes de cas vérifient les pièces d’`ae-project` sans créer de projets :

- **Empreintes et textes :** SHA-256 avec les vecteurs officiels de FIPS 180-4, et des textes échappés en littéraux ASCII qui, une fois compilés, reproduisent les octets d’origine. Les noms utilisables comme cible CMake, comme `demos`, sont aussi reconnus.
- **Catalogue :** celui publié propose `minimal@1`, marque les profils tactiques comme planifiés et ne réserve plus les noms des démos, même si un catalogue peut encore déclarer des scènes héritées ; une fiche cassée est détectée même si aucune scène ne l’utilise.
- **Résolution :** chaque capacité apparaît une seule fois et après ses dépendances, l’ordre de `--enable` ne change pas le résultat, et les conflits, les modules absents ou planifiés, les profils planifiés et les versions inconnues sont refusés.
- **Descripteur v1 :** les ID réservés, les noms de périphérique, les variantes de casse et les ID qui ne correspondent pas à leur fichier sont refusés ; les textes UTF-8, les paires, les chemins d’assets et `menu.order`, un entier de 1 à 999 écrit entre `visible` et `title`, sont aussi validés, et un descripteur valide est réécrit avec les mêmes octets.
- **Registre généré :** scènes publiques et masquées, littéraux échappés, octets stables et boutons dans l’ordre de `menu.order`, les autres ensuite par ID, sans les masqués.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_generator_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` vérifie les cas sans ouvrir de fenêtre et ne lie que le cœur de l’outil, `ae_project_core` ; jamais le moteur.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Publication de projets

Neuf groupes de cas publient de vrais projets, chacun dans son propre répertoire temporaire :

- **Répéter et conserver :** répéter `create` ne change rien et respecte les modifications de l’auteur, et une racine avec son propre `CMakeLists.txt` le conserve.
- **Nom et ordre :** `--project` nomme le projet CMake et l’exécutable d’une nouvelle racine, et `--order` fixe la position du bouton ; une position répétée est un conflit avant toute écriture, celle modifiée à la main est détectée par `validate` et `registry`, et les noms que CMake, le moteur ou Windows réservent sont refusés.
- **Conflits :** le même ID avec un autre profil ou d’autres options, ou un fichier étranger sur un chemin réclamé, renvoie un conflit expliqué sans rien écrire.
- **Interruptions :** une coupure après n’importe quelle étape laisse, au nouvel essai, un seul projet complet ; avant le descripteur, aucun CPP à moitié écrit n’entre dans le build, et ce que l’auteur a modifié entre-temps est conservé.
- **Concurrence :** deux auteurs qui créent le même ID en même temps obtiennent un projet complet ou un conflit expliqué, et `add-part` détecte les écritures concurrentes et se rétablit s’il est coupé.
- **Registre :** `registry` écrit des octets stables, masque le bouton d’un projet avec `menu.visible` à `false` sans retirer sa scène, supprime les dérivés d’un descripteur retiré et échoue avant de publier un ensemble invalide.
- **Catalogue de personnages :** la référence du descripteur est refusée tant que `character-2d` reste planifié.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_publish_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` vérifie les cas sans ouvrir de fenêtre.

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Commandes d’ae-project

Un parcours complet lance l’`ae-project` fraîchement compilé comme un processus à part : `list --all`, `describe` et `plan`, qui n’écrit rien et affiche la position et le projet fixés par `--order` et `--project` ; un `create` coupé net après sa quatrième étape, qui laisse son journal de publication sans retenir le verrou ; le nouvel essai, qui le récupère avec les mêmes octets qu’une création sans coupure ; puis `add-part`, `validate --all` et `registry`. Il vérifie aussi les codes de sortie : 2 en cas de conflit, avec les fichiers intacts, et 1 pour un ID qui entre en collision avec le moteur, un profil planifié ou un `--order` qui n’est pas un nombre.

Pour compiler et exécuter uniquement cette suite, utilisez la cible `ae_project_cli_tests` et filtrez par nom.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` lance des processus ; c’est pourquoi il porte l’étiquette `integration` au lieu de `headless`. La coupure est provoquée par la variable `AE_PROJECT_FAIL_AFTER_STEP`, qui n’existe que pour les tests. Pour exécuter les trois suites du générateur en une fois :

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Code des tests](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [Déclaration dans CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
