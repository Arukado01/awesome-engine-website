---
title: Ressources et persistance
description: Chargement des textures, sons, polices et musiques ; sauvegarde JSON et captures du moteur.
order: 6
category: Systèmes
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## Où les fichiers sont recherchés

ResourceManager résout les noms dans des répertoires précis. Fournissez un nom de fichier relatif à la catégorie correspondante, pas le chemin complet depuis la racine.

| API | Répertoire | Résultat |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

Les chemins sont relatifs au répertoire de travail de l’application. Vous devez donc lancer celle-ci depuis la racine du dépôt, où se trouve `Content`.

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## Fonctionnement du cache

Les textures, buffers sonores et polices sont conservés dans des tables indexées par nom de fichier. Une demande ultérieure consulte l’entrée existante. La fonction suivante provient du code de référence :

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

Le gestionnaire reste propriétaire de ces objets. Leurs utilisateurs ne doivent pas supprimer les pointeurs reçus. Il n’existe pas non plus d’opération publique de déchargement, d’invalidation du cache ou de rechargement automatique.

Vérifiez le résultat avant utilisation. Si un chargement échoue, vous recevez `nullptr` et le cache ne conserve rien : la demande suivante relit donc le disque, et il suffit de réparer le fichier pour le récupérer, sans redémarrer. Les textures, les polices et les sons respectent ce contrat. Les pointeurs renvoyés restent valides même lorsque le cache grandit.

<span id="música-y-sonido" aria-hidden="true"></span>

## Musique et sons

Les sons courts utilisent des `sf::SoundBuffer` mis en cache. Le jeu crée et conserve ses sources `sf::Sound` pendant qu’il utilise ces buffers.

`FetchMusic` ouvre un fichier dans un objet `sf::Music` et le renvoie dans un `optional` ; en cas d’échec, il renvoie `std::nullopt`. La musique n’est pas conservée dans le cache de ResourceManager : la scène garde l’objet reçu et contrôle sa lecture.

Tous les chargements du projet ne passent pas par ce gestionnaire. Le fond de RenderManager, les shaders et certaines ressources du noyau sont ouverts directement par leurs classes.

<span id="guardado-json" aria-hidden="true"></span>

## Sauvegarde JSON

SaveManager lit `Save.json` dans son dossier racine lors de sa construction. La racine par défaut est `Content`, et le constructeur accepte un autre dossier. Si le fichier n'existe pas ou est vide, il commence avec un objet vide. Son interface propose `Set`, `Get`, `Has`, `Erase` et `Clear`.

`Set`, `Erase` et `Clear` laissent des changements en attente. `Flush()` les écrit immédiatement, et le destructeur l'appelle à la sortie ; sans changement en attente, il ne touche pas au disque. La suppression de la dernière clé ou le vidage complet avec `Clear` sont aussi enregistrés.

Chaque écriture suit trois étapes :

1. Elle prend le verrou `Save.json.lock`, qui n'admet qu'un seul écrivain.
2. Elle écrit `Save.json.tmp` dans le même dossier et le relit pour le vérifier.
3. Elle renomme le fichier temporaire par-dessus `Save.json` en une seule étape.

Si quelque chose échoue, le fichier précédent reste intact et le changement reste en attente pour le prochain `Flush()`. Le format ne change pas : JSON indenté de quatre espaces. Il s'agit toujours d'un stockage local, sans sauvegarde dans le cloud.

`Flush()`, `LoadResult()` et les opérations sur les slots rendent compte avec un `SaveResult` : un état et un message indiquant le fichier et la cause.

| État | Signification |
| --- | --- |
| `Ok` | L'opération s'est bien terminée. |
| `Missing` | Il n'y a pas de document : il n'existe pas ou il est vide. |
| `InvalidData` | Le contenu est endommagé ou n'a pas la forme attendue. |
| `FutureVersion` | Une version plus récente l'a écrit ; il n'est pas modifié. |
| `Busy` | Un autre écrivain détient le verrou. |
| `IoError` | Le fichier n'a pas pu être lu, écrit ou remplacé. |
| `InvalidArgument` | Le nom du slot ou la version n'est pas valide. |

Si `Save.json` est endommagé, ne contient pas d'objet ou ne peut pas être lu, le jeu continue avec les valeurs par défaut. `LoadResult()` décrit le problème, le journal le consigne et le fichier est conservé tel quel : rien n'y est enregistré tant que vous ne l'avez pas réparé et que vous n'avez pas relancé le jeu.

<span id="slots-con-versión" aria-hidden="true"></span>

### Slots versionnés

Les slots enregistrent des documents indépendants des clés de `Save.json`, un fichier par slot dans `<racine>/Slots/<nom>.json`. Chaque fichier enveloppe les données du jeu, que le moteur n'interprète pas, avec la version de leur format :

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` écrit avec les mêmes étapes que `Save.json` et un verrou propre à chaque slot.
- `ReadSlot(name, supportedVersion)` renvoie un `SlotDocument` avec le résultat, la version et les données.
- Les noms acceptent les minuscules, les chiffres, `-` et `_`, jusqu'à 64 caractères. Les versions commencent à 1.
- Une version ancienne est renvoyée telle quelle ; sa migration revient au jeu. Une version plus récente renvoie `FutureVersion` sans données.
- `WriteSlot` ne remplace jamais un slot endommagé ou d'une version plus récente.

Pour tester des changements de persistance, conservez une copie de vos données avant de modifier le fichier.

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## Captures d’écran

**F12** appelle `ScreenshotManager::Take`. Le gestionnaire copie la fenêtre dans une texture, récupère l’image et enregistre un PNG dans `Content/Screenshots`, en créant le répertoire si nécessaire.

Le nom contient la date et l’heure avec les millisecondes. Le résultat est journalisé et un son est joué lorsque la sauvegarde réussit. L’application doit disposer des droits d’écriture dans ce répertoire.

<span id="fuentes" aria-hidden="true"></span>

## Sources

- [Chargement et cache des ressources](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp).
- [API de ResourceManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h).
- [Persistance de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp).
- [API de SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h).
- [Verrou à écrivain unique](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp).
- [Captures PNG](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp).
