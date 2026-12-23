---
title: Cenas e ciclo de vida
description: O contrato Scene, o registro de jogos, as transições adiadas e a limpeza de estado.
order: 7
category: Núcleo do motor
---

<span id="el-contrato-de-una-escena" aria-hidden="true"></span>

## O contrato de uma cena

Uma cena recebe `EngineContext` por referência e define como iniciar, atualizar e desenhar. Este contrato existe na revisão de referência:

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

`Start`, `Update` e `Render` são obrigatórios. Os demais callbacks têm implementação vazia e são especializados quando o jogo precisa deles.

## Responsabilidades por etapa

| Etapa | Quando ocorre | Uso dentro do jogo |
| --- | --- | --- |
| Construtor | Ao criar o registro inicial de cenas. | Preparar objetos e recursos da instância. |
| `Start` | Ao ativar ou reiniciar a cena. | Restabelecer a partida e registrar seus controles. |
| `OnEvent` | Ao receber eventos sem uma janela modal aberta. | Tratar eventos discretos do jogo. |
| `Update` | Por quadro, com foco e sem uma janela modal aberta. | Avançar lógica, movimento e estado. |
| `Render` | Ao desenhar o quadro da cena ativa. | Enviar objetos para `ctx.renderer`. |
| `OnPause` | Quando o estado de pausa muda. | Pausar ou retomar os elementos controlados pela cena. |
| `OnCleanup` | Antes de sair da cena ou reiniciá-la. | Parar o áudio e limpar estados que não devem continuar. |
| `OnService` | Uma vez por iteração do motor, também sem foco, em pausa ou com uma janela modal aberta. | Atender serviços de sessão, como a rede local ou temporizadores em tempo real. |

O construtor e `Start` não são equivalentes. As instâncias permanecem no registro e podem receber `Start` várias vezes.

<span id="registro-de-juegos" aria-hidden="true"></span>

## Registro de jogos

`SceneFactory::Scenes` é um `unordered_map` que associa nomes a `unique_ptr<Scene>`. Desde o commit `a706f69`, a fábrica do motor registra só a cena do menu e, depois, as cenas dos projetos descritos em `Games/Projects/*.json`; os nove jogos são registrados no projeto AwesomeDemos.

```cpp
scenes.emplace("Menu", std::make_unique<Menu::Game>(context));
GeneratedProjects::RegisterScenes(scenes, context);
```

Sem outra indicação, o `Engine` inicia em `Menu`; `firstScene` no `Config.json` pode fixar outra cena registrada. O menu lê `games` de `Content/Config.json`. Desde o commit `a706f69`, o motor deixa essa lista vazia, e depois das entradas dela o menu acrescenta um botão para cada projeto gerado, exceto os criados com `--hidden`: primeiro os que fixam `menu.order`, do menor para o maior, e depois o restante, por ID. Sem botões, mostra “Sin juegos disponibles”.

<span id="transición-diferida" aria-hidden="true"></span>

## Transição adiada

`SceneManager::ChangeScene` armazena o nome solicitado se a cena estiver registrada e ainda não houver outra mudança pendente; um nome desconhecido é rejeitado com um erro no log. O Engine consome essa solicitação no início do próximo processamento de eventos.

```text
ChangeScene(nome)
     ↓
Solicitação pendente
     ↓
Próximo ProcessEvent
     ↓
OnCleanup da cena anterior
     ↓
Limpeza de partículas, animações, entrada e políticas da cena
     ↓
Troca do ponteiro ativo
     ↓
Start da cena solicitada
     ↓
Sincronização da pausa
```

`RestartCurrentScene` usa o mesmo mecanismo com o nome atual. Ele não destrói e reconstrói o objeto: por isso, `Start` deve deixar a partida em um estado válido mesmo quando repetido.

<span id="explorar-una-implementación-real" aria-hidden="true"></span>

## Explorar uma implementação real

[Bounce](https://github.com/Arukado01/AwesomeDemos/blob/72ae0d3159d045886da7620b1dc0b74ee2535458/Games/Source/Bounce.cpp) mostra como uma classe de jogo recebe o contexto, prepara sua raquete e estatísticas, solicita som e música e usa os callbacks da cena.

Desde o commit `a706f69`, o motor não aceita cenas de jogo na própria árvore: o teste `engine.boundary` falha se aparecer qualquer arquivo em `Games/`. Para adicionar uma cena, [crie um projeto próprio](/pt/docs/instalacion/#crear-un-proyecto-propio) com o `ae-project`: declare-a no `Games/Include` do projeto, implemente-a no `Games/Source` dele, e o registro gerado a adiciona a partir do descritor a cada build. Não existe plugin de cenas carregado em tempo de execução.

<span id="limitación-del-acceso-al-menú" aria-hidden="true"></span>

<span id="limitação-de-acesso-ao-menu" aria-hidden="true"></span>

<span id="volver-al-menú-principal" aria-hidden="true"></span>

## Voltar ao menu principal

Durante a partida, volte ao menu com **Menu** no painel de pausa, **M** ou **Select** no controle.

<span id="fuentes" aria-hidden="true"></span>

## Fontes

- [Contrato Scene](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/Scene.h).
- [Fábrica de cenas](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Registro de projetos gerados](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Include/Scene/ProjectRegistry.h).
- [Verificação de fronteira](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Tests/Boundary/CheckEngineBoundary.cmake).
- [Solicitações do SceneManager](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Managers/SceneManager.cpp).
- [Transições no Engine](https://github.com/Arukado01/AwesomeEngine/blob/5a9adff77ebc2a9d86c13f94fa03e0d64a8a2d52/Engine/Source/Core/Engine.cpp).
