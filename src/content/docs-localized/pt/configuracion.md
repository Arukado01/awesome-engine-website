---
title: Configuração
description: Valores da janela, tempo, áudio e cursor, e limites da configuração JSON atual.
order: 3
category: Primeiros passos
---

<span id="el-archivo-de-configuración" aria-hidden="true"></span>

## O arquivo de configuração

O motor lê `Content/Config.json` ao iniciar. O exemplo mostra uma única entrada de `games`. Desde o commit `865759c`, o arquivo do motor deixa essa lista vazia.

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

## O que cada valor controla

| Chave | Efeito |
| --- | --- |
| `windowTitle` | Título da janela SFML. |
| `windowSize` | Tamanho inicial em modo janela e tamanho lógico da área de jogo. |
| `frameRateLimit` | Limite de quadros solicitado à janela; por padrão, 120 se a chave não existir. |
| `disableSfmlLogs` | Silencia o fluxo de erros do SFML quando definido como `true`. |
| `maximumDeltaTime` | Delta máximo de simulação, em segundos, fornecido pelo TimeManager por quadro. |
| `globalVolume` | Volume global aplicado ao listener do SFML. |
| `backgroundColor` | Tonalidade RGB do fundo usado pelo RenderManager. |
| `cursorSize` | Tamanho em pixels do lado mais longo do cursor baseado em `Icon.png`. O padrão é 24. |
| `cursorSpeed` | Velocidade do cursor ao movê-lo com o controle. |
| `joystickDeadzone` | Limiar usado para ignorar pequenos deslocamentos do analógico ao mover o cursor. |

O limite de 120 quadros é uma configuração, **não uma medição de desempenho**. Também não implica que a simulação use um passo de tempo fixo: o tempo varia por quadro e é limitado por `maximumDeltaTime`.

<span id="cambiar-la-configuración" aria-hidden="true"></span>

## Alterar a configuração

Modifique o JSON com o aplicativo fechado e execute-o novamente a partir da raiz do repositório. A configuração é carregada na inicialização; não há recarregamento automático do arquivo nem painel de preferências que escreva esses valores.

Preserve as chaves e os tipos do exemplo. Um arquivo ausente ou com JSON inválido não impede a inicialização: o motor usa todos os valores padrão. Se uma chave falta, tem outro tipo ou fica fora do seu intervalo, só essa chave recebe o valor padrão e o resto é mantido. Cada problema fica no log ao iniciar, com o arquivo, o campo e a causa, por exemplo `Content/Config.json: field 'globalVolume' must be between 0 and 100 (found 150); using the default value`.

`windowSize` define o tamanho de referência usado pelos jogos. Ao redimensionar a janela, o motor adapta a renderização ao tamanho real e preserva as coordenadas e proporções do projeto.

<span id="configuración-de-cada-juego" aria-hidden="true"></span>

## Configuração de cada jogo

A lista `games` define os jogos do menu e sua ordem. `name` deve corresponder à chave em `SceneFactory`. `title` é o rótulo e `controls` é o texto de ajuda. Reinicie o motor após editar o arquivo. Uma entrada cujo `name`, `title` ou `controls` não seja texto fica fora do menu; se `name` não corresponde a nenhuma cena registrada, o botão aparece, mas não faz nada. O log avisa dos dois casos ao iniciar.

Depois dessas entradas, o menu acrescenta um botão para cada projeto gerado com o `ae-project`, mesmo que o `Config.json` esteja ausente ou seja inválido; os criados com `--hidden` são registrados apenas pelo nome. Os que fixam `menu.order` vêm primeiro, do menor para o maior, e o restante depois, por ID; sem nenhum botão, o menu mostra “Sin juegos disponibles”. O `Config.json` do motor e o de cada projeto gerado deixam `games` vazio, porque os botões vêm dos descritores. Consulte [Criar um projeto próprio](/pt/docs/instalacion/#crear-un-proyecto-propio).

As regras de cada jogo ficam no `Games/Include/Config` do seu projeto e exigem recompilação após mudanças. O `Engine` inicia a cena `Menu`.

<span id="preferencias-del-sitio-y-del-motor" aria-hidden="true"></span>

## Preferências do site e do motor

O seletor claro, escuro ou sistema deste site altera apenas sua interface web. O motor configura o TGUI com `Content/Themes/Dark.txt`; a documentação não pressupõe que o seletor web exista dentro do executável.

<span id="fuentes" aria-hidden="true"></span>

## Fontes

- [Valores originais de Config.json](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Content/Config.json).
- [Config.json sem jogos](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Content/Config.json).
- [Leitura do EngineConfig](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Engine/Source/Core/EngineConfig.cpp).
- [Ordem dos botões gerados](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tools/ProjectGenerator/Source/Registry.cpp).
- [Registro de cenas na inicialização](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Engine/Source/Core/Engine.cpp).
- [Cálculo do delta time](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Engine/Source/Managers/TimeManager.cpp).
