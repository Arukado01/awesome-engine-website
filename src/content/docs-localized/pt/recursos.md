---
title: Recursos e persistência
description: Carregamento de texturas, sons, fontes e música; salvamento em JSON e capturas do motor.
order: 6
category: Sistemas
---

<span id="dónde-busca-los-archivos" aria-hidden="true"></span>

## Onde os arquivos são procurados

O ResourceManager resolve nomes dentro de diretórios específicos. Forneça um nome de arquivo relativo à categoria correspondente, não o caminho completo a partir da raiz.

| API | Diretório | Resultado |
| --- | --- | --- |
| `FetchTexture(filename)` | `Content/Textures/` | `sf::Texture*` |
| `FetchSound(filename)` | `Content/Sounds/` | `sf::SoundBuffer*` |
| `FetchFont(filename)` | `Content/Fonts/` | `sf::Font*` |
| `FetchMusic(filename)` | `Content/Musics/` | `std::optional<sf::Music>` |

Os caminhos são relativos ao diretório de trabalho do aplicativo. Por isso, você deve executar a partir da raiz do repositório, onde existe `Content`.

<span id="cómo-funciona-la-caché" aria-hidden="true"></span>

## Como o cache funciona

Texturas, buffers de som e fontes são armazenados em mapas indexados pelo nome do arquivo. Uma solicitação posterior consulta a entrada existente. A função abaixo vem do código de referência:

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

O manager mantém a propriedade desses objetos. Os consumidores não devem excluir os ponteiros que recebem. Também não existe uma operação pública para descarregar recursos, invalidar o cache ou recarregar automaticamente.

Verifique o resultado antes de usar. Se uma carga falhar, você recebe `nullptr` e o cache não guarda nada, então a próxima solicitação volta a ler o disco: basta reparar o arquivo para recuperá-lo, sem reiniciar. Texturas, fontes e sons cumprem esse contrato. Os ponteiros entregues continuam válidos mesmo quando o cache cresce.

<span id="música-y-sonido" aria-hidden="true"></span>

## Música e som

Sons curtos usam objetos `sf::SoundBuffer` em cache. O jogo cria e mantém suas fontes `sf::Sound` enquanto usa esses buffers.

`FetchMusic` abre um arquivo em um objeto `sf::Music` e o retorna dentro de um `optional`; se não conseguir abrir, retorna `std::nullopt`. A música não é mantida no cache do ResourceManager: a cena mantém o objeto recebido e controla sua reprodução.

Nem todos os carregamentos do projeto passam pelo manager. O fundo do RenderManager, os shaders e determinados recursos do núcleo são abertos diretamente por suas classes.

<span id="guardado-json" aria-hidden="true"></span>

## Salvamento em JSON

O SaveManager lê `Save.json` da sua pasta raiz ao ser construído. A raiz padrão é `Content`, e o construtor aceita outra pasta. Se o arquivo não existir ou estiver vazio, começa com um objeto vazio. Sua interface oferece `Set`, `Get`, `Has`, `Erase` e `Clear`.

`Set`, `Erase` e `Clear` deixam alterações pendentes. `Flush()` as grava no momento, e o destrutor o chama ao sair; sem alterações pendentes, não toca no disco. Apagar a última chave ou esvaziar tudo com `Clear` também é salvo.

Cada gravação segue três passos:

1. Obtém o bloqueio `Save.json.lock`, que admite um único escritor.
2. Grava `Save.json.tmp` na mesma pasta e o lê de novo para conferi-lo.
3. Renomeia o temporário sobre `Save.json` em um único passo.

Se algo falhar, o arquivo anterior permanece intacto e a alteração continua pendente para o próximo `Flush()`. O formato não muda: JSON com recuo de quatro espaços. Continua sendo armazenamento local, sem salvamento na nuvem.

`Flush()`, `LoadResult()` e as operações de slots informam o resultado com um `SaveResult`: um estado e uma mensagem com o arquivo e a causa.

| Estado | Significado |
| --- | --- |
| `Ok` | A operação terminou bem. |
| `Missing` | Não há documento: não existe ou está vazio. |
| `InvalidData` | O conteúdo está danificado ou não tem a forma esperada. |
| `FutureVersion` | Foi gravado por uma versão mais nova; não é alterado. |
| `Busy` | Outro escritor tem o bloqueio. |
| `IoError` | Não foi possível ler, gravar ou substituir o arquivo. |
| `InvalidArgument` | O nome do slot ou a versão não são válidos. |

Se o `Save.json` estiver danificado, não contiver um objeto ou não puder ser lido, o jogo continua com os valores padrão. `LoadResult()` descreve o problema, o log o registra e o arquivo é conservado como está: nada é salvo nele até que você o repare e abra o jogo novamente.

<span id="slots-con-versión" aria-hidden="true"></span>

### Slots com versão

Os slots guardam documentos independentes das chaves do `Save.json`, um arquivo por slot em `<raiz>/Slots/<nome>.json`. Cada arquivo envolve os dados do jogo, que o motor não interpreta, junto com a versão do seu formato:

```json
{
    "data": {
        "turn": 12
    },
    "schemaVersion": 2
}
```

- `WriteSlot(name, version, data)` grava com os mesmos passos do `Save.json` e um bloqueio próprio para cada slot.
- `ReadSlot(name, supportedVersion)` retorna um `SlotDocument` com o resultado, a versão e os dados.
- Os nomes aceitam letras minúsculas, dígitos, `-` e `_`, até 64 caracteres. As versões começam em 1.
- Uma versão antiga é entregue como está; migrá-la cabe ao jogo. Uma versão mais nova retorna `FutureVersion` sem dados.
- `WriteSlot` nunca substitui um slot danificado ou de uma versão mais nova.

Para testar alterações na persistência, mantenha uma cópia dos seus dados antes de modificar o arquivo.

<span id="capturas-de-pantalla" aria-hidden="true"></span>

## Capturas de tela

**F12** chama `ScreenshotManager::Take`. O manager copia a janela para uma textura, obtém a imagem e salva um PNG em `Content/Screenshots`, criando o diretório se necessário.

O nome contém a data e a hora com milissegundos. O resultado é registrado, e um som é reproduzido quando o salvamento é concluído com sucesso. O aplicativo precisa de permissão de escrita nesse diretório.

<span id="fuentes" aria-hidden="true"></span>

## Fontes

- [Carregamento e cache de recursos](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Engine/Source/Managers/ResourceManager.cpp).
- [API do ResourceManager](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Include/Managers/ResourceManager.h).
- [Persistência do SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Source/Managers/SaveManager.cpp).
- [API do SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Engine/Include/Managers/SaveManager.h).
- [Bloqueio de escritor único](https://github.com/Arukado01/AwesomeEngine/blob/0cd7286d246c24730046fd357491fa2dfacdd8e1/Engine/Source/Utils/FileLock.cpp).
- [Capturas PNG](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/ScreenshotManager.cpp).
