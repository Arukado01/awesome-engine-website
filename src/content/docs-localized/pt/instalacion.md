---
title: Instalação e compilação
description: Prepare o CMake e um compilador C++20, compile o executável e execute-o a partir do diretório correto.
order: 2
category: Primeiros passos
---

<span id="requisitos-del-proyecto" aria-hidden="true"></span>

## Requisitos do projeto

| Ferramenta | Requisito verificado |
| --- | --- |
| Compilador C++ | Compatibilidade com C++20 e com a biblioteca padrão utilizada, incluindo `std::format`. |
| CMake | Versão 3.28 ou posterior. |
| Git | Necessário para clonar o projeto e baixar o SFML por meio de FetchContent. |
| Ninja | Necessário se você escolher o gerador dos comandos deste guia. |
| Conexão com a Internet | A configuração inicial baixa as dependências. |

O ambiente configurado em `.vscode` usa Windows, MinGW GCC, Ninja e GDB. Os comandos abaixo derivam do `CMakeLists.txt` e dessa configuração; não representam uma matriz de compilações certificada.

<span id="obtener-el-código" aria-hidden="true"></span>

## Obter o código

Em um terminal com as ferramentas disponíveis no `PATH`:

```sh
git clone https://github.com/Arukado01/AwesomeEngine.git
cd AwesomeEngine
```

Para consultar exatamente o código descrito nesta documentação, você pode selecionar a revisão auditada em uma cópia nova:

```sh
git checkout 9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf
```

Esse último comando deixa a cópia em um commit específico. Se você pretende desenvolver alterações, crie sua própria branch antes de trabalhar. A documentação também vincula cada fonte a essa revisão para permitir comparações com futuras atualizações.

<span id="configurar-y-compilar" aria-hidden="true"></span>

## Configurar e compilar

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug
cmake --build Build --parallel
```

Desde o commit `341e902`, o CMake compila `Engine/Source` como uma biblioteca estática, e o mesmo build gera o `ae-project`, o gerador de projetos. Desde `90c8a77`, os jogos já não estão no motor: o `AwesomeEngine` é um executável mínimo, só com o menu. Ao compilar o motor sozinho, `AE_BUILD_EDITOR` fica ativa e o build gera também o editor, `AwesomeEditor`; `-DAE_ENABLE_LAN=ON` acrescenta a rede e o servidor de salas `ae-rooms`. As dependências são obtidas por meio de `FetchContent`:

- SFML 3.1.0.
- nlohmann/json 3.12.0.
- spdlog 1.16.0.
- TGUI 1.13.0.
- magic_enum 0.9.8.
- Dear ImGui 1.91.9b, ramo docking, e ImGui-SFML 3.0, só com `AE_BUILD_EDITOR`.

Para uma compilação Release separada:

```sh
cmake -S . -B BuildRelease -G Ninja -DCMAKE_BUILD_TYPE=Release
cmake --build BuildRelease --parallel
```

O projeto também inclui opções do compilador MSVC, mas os passos acima usam Ninja e o compilador disponível no seu ambiente. Não misture geradores nem compiladores no mesmo diretório de compilação.

<span id="ejecutar-las-pruebas-unitarias" aria-hidden="true"></span>

## Executar os testes unitários

Consulte o [guia de testes do motor](/pt/docs/pruebas/) para ver os comandos e as suítes disponíveis.

<span id="ejecutar-en-windows" aria-hidden="true"></span>

## Executar no Windows

Mantenha o terminal na **raiz do repositório**, ao lado de `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

O motor inicia no menu principal. Desde o commit `90c8a77`, ele não traz jogos: sem projetos, o menu mostra “Sin juegos disponibles”. Quando um projeto traz jogos, use o clique esquerdo ou o botão Sul do controle para abrir o jogo sob o cursor, e o clique direito ou o botão Oeste para ver os controles.

O diretório de trabalho importa. A configuração, os shaders, a fonte e os demais recursos são carregados por caminhos relativos, como `Content/Config.json`. Executar a partir de `Build` pode impedir que o motor os encontre.

<span id="crear-un-proyecto-propio" aria-hidden="true"></span>

## Criar um projeto próprio

O `ae-project` existe desde o commit `341e902` e cria um projeto em sua própria pasta, fora do motor, a partir de um perfil do catálogo. O catálogo traz quatro perfis: `minimal@1`, uma cena 2D navegável que abre pelo menu, pausa, reinicia e volta ao menu; `level-2d@1`, com níveis como dados em `Content/Scenes`; `tactical-hex@1`, um tabuleiro hexagonal com rotas por custo; e `tactical-stealth@1`, um cenário em duas alturas com um observador. Na raiz do motor, `list` mostra o catálogo, `plan` mostra os arquivos que publicaria sem escrever nada e `create` os publica:

```sh
./Build/ae-project list
./Build/ae-project plan --id IslaDemo --profile minimal@1 --root ../IslaDemo
./Build/ae-project create --id IslaDemo --profile minimal@1 --root ../IslaDemo
```

O `create` publica `CMakeLists.txt`, `Content/Config.json` e os arquivos da cena em `Games/Include` e `Games/Source`; por último, o descritor `Games/Projects/IslaDemo.json`, que marca o projeto como completo. Repetir o comando com as mesmas opções não muda nada, e o `create` nunca sobrescreve um arquivo que você editou. Para mudar o projeto, edite o descritor em vez de repetir o `create`. O `add-part` adiciona um par `.h`/`.cpp` ao projeto e o `validate --all` verifica seus descritores e arquivos.

Duas opções de `create` decidem como o projeto aparece: `--order` fixa a posição do botão no menu, de 1 a 999, e os projetos sem posição vêm depois, por ID; `--project` dá nome ao projeto CMake e ao executável quando a raiz ainda não tem `CMakeLists.txt`, e sem ele usa-se o ID. As nove demos também são construídas assim: desde `90c8a77`, formam o projeto AwesomeDemos.

Compile o projeto contra sua cópia do motor e execute-o a partir da pasta `Build` dele, onde o CMake copia os recursos base de `Content/` do motor e o `Content/` do projeto:

```sh
cd ../IslaDemo
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug "-DAE_ENGINE_DIR=../AwesomeEngine"
cmake --build Build --parallel
```

```powershell
cd Build
.\IslaDemo.exe
```

O menu do motor mostra o botão do projeto. No PowerShell, mantenha as aspas de `-DAE_ENGINE_DIR`: sem elas, a variável chega vazia ao CMake. Para um build reproduzível sem cópia local, passe `-DAE_ENGINE_GIT_REPOSITORY` com a URL do motor e `-DAE_ENGINE_GIT_TAG` com uma tag ou um commit fixo; `main`, `master`, `develop` e `HEAD` são rejeitados porque mudam.

Para testar o projeto, `ae_add_project_test(<name> PROJECT <target> SOURCES <cpp>... [LABELS <label>...])` compila um teste contra as cenas e o registro dele, sem o `main` do runner, e o registra no CTest para que rode a partir do diretório de execução.

O `ae-project` termina com 0 quando tudo dá certo, 1 diante de uma entrada inválida, 2 diante de um conflito, sem tocar nos seus arquivos, e 3 diante de um erro do sistema de arquivos.

<span id="trabajo-con-vs-code" aria-hidden="true"></span>

## Trabalhar com o VS Code

O repositório contém tarefas de compilação e uma configuração de depuração com GDB. A configuração de depuração inicia o editor, `Build/Editor/AwesomeEditor.exe`, com essa mesma pasta como diretório de trabalho.

Algumas opções do editor contêm caminhos absolutos do computador do autor. Adapte os caminhos do compilador e das ferramentas à sua instalação; não os copie como requisitos universais.

<span id="si-la-compilación-o-el-arranque-fallan" aria-hidden="true"></span>

## Se a compilação ou a inicialização falhar

Consulte [Solução de problemas](/pt/docs/problemas/): ela separa problemas de ferramentas, download de dependências, recursos e limitações conhecidas do código. Nenhum instalador ou binário multiplataforma é publicado como parte deste guia.

<span id="fuentes" aria-hidden="true"></span>

## Fontes

- [CMakeLists.txt](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/CMakeLists.txt).
- [Tarefas de compilação](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/tasks.json).
- [Depuração e diretório de trabalho](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/.vscode/launch.json).
- [Comandos do ae-project](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Source/Cli.cpp).
- [Função `ae_add_project`](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/cmake/AwesomeEngineProject.cmake).
- [Modelo CMake dos projetos](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tools/ProjectGenerator/Templates/scene-basic@1/CMakeLists.txt.in).
- [Texto do menu sem jogos](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Engine/Include/Scene/Menu/MenuConfig.h).
