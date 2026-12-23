---
title: Solução de problemas
description: Diagnósticos práticos para compilação, recursos, controles, salvamento e limites da revisão auditada.
order: 9
category: Referência
---

<span id="cmake-no-configura-el-proyecto" aria-hidden="true"></span>

## O CMake não configura o projeto

Verifique se você está na raiz correta e se `cmake --version` mostra 3.28 ou posterior. Se escolheu `-G Ninja`, confira se o Ninja e o compilador estão disponíveis no terminal.

O CMake usa FetchContent para baixar dependências. Um erro de conexão, proxy ou Git pode interromper essa fase antes da compilação do motor. Preserve a mensagem original para distinguir uma falha de download de um erro de C++.

Se precisar mudar de gerador ou compilador, configure em um diretório novo; não reutilize um cache gerado com ferramentas diferentes.

<span id="el-compilador-no-encuentra-funciones-de-c20" aria-hidden="true"></span>

## O compilador não encontra recursos de C++20

O projeto solicita C++20 e usa recursos da biblioteca padrão como `std::format`. Selecionar o padrão não adiciona funções ausentes em uma biblioteca de compilador antiga. Verifique tanto a versão do compilador quanto sua biblioteca padrão.

Os caminhos de `.vscode` correspondem ao computador do autor. Um caminho inválido nessas opções não significa que você deva instalar as ferramentas no mesmo local.

<span id="el-ejecutable-no-encuentra-configjson-o-los-recursos" aria-hidden="true"></span>

## O executável não encontra Config.json ou os recursos

Execute a partir da raiz, ao lado de `Content`:

```powershell
.\Build\AwesomeEngine.exe
```

Não entre antes no diretório `Build`. A configuração, os shaders, as texturas, as fontes e os sons usam caminhos relativos. Verifique também se os nomes correspondem exatamente aos arquivos da sua cópia. Em um projeto criado com o `ae-project` é o contrário: execute-o a partir da pasta `Build` dele, onde o CMake copia os recursos base do motor e o `Content/` do projeto. Consulte [Criar um projeto próprio](/pt/docs/instalacion/#crear-un-proyecto-propio).

Sem `Config.json`, ou com um JSON inválido, o motor inicia mesmo assim com valores padrão e indica isso no log; por exemplo, ao executá-lo fora da raiz aparece `Content/Config.json: cannot open the file; using default settings`. Uma chave com outro tipo ou fora do seu intervalo perde apenas o próprio valor. Compare com o [arquivo de referência](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Content/Config.json) e preserve os tipos esperados.

<span id="fallos-en-sistemas-sensibles-a-mayúsculas" aria-hidden="true"></span>

## Falhas em sistemas sensíveis a maiúsculas e minúsculas

Até o commit `b398853`, o Git guardava `Engine/Include/utils` em minúsculas enquanto os includes escreviam `Utils`, e o motor não compilava em sistemas que diferenciam maiúsculas. Desde esse commit a pasta se chama `Utils` também no Git.

O Windows tolera essas diferenças em sua configuração habitual e outros sistemas podem rejeitá-las: confira as maiúsculas dos caminhos novos que você adicionar. Exceto o servidor de salas `ae-rooms`, compilado e testado no Ubuntu 24.04 sobre WSL, a documentação não comprova compatibilidade com Linux/macOS nem apresenta a compilação nesses sistemas como verificada.

<span id="menu-o-la-tecla-m-detienen-la-aplicación" aria-hidden="true"></span>

<span id="menu-ou-a-tecla-m-encerram-a-execução" aria-hidden="true"></span>

<span id="el-menú-no-muestra-un-juego" aria-hidden="true"></span>

## Um jogo não aparece no menu

Desde o commit `88783ce`, o motor não traz jogos: sem projetos, o menu mostra “Sin juegos disponibles”. O botão de um projeto gerado vem do descritor dele: confirme que ele não foi criado com `--hidden` e revise-o com `ae-project validate --all`. Se o jogo vem de `games` em `Content/Config.json`, confirme que `name`, `title` e `controls` são textos: uma entrada com outro tipo é ignorada e o log indica qual. Reinicie o motor após salvar.

Se o jogo aparece, mas o botão não faz nada, `name` não corresponde à chave exata de `SceneFactory`; o log avisa ao iniciar.

<span id="el-juego-se-pausa-al-cambiar-de-ventana" aria-hidden="true"></span>

## O jogo pausa ao mudar de janela

É um comportamento definido: o Engine responde à perda de foco pausando a cena. O loop deixa de renderizar enquanto não tem foco e mantém o relógio atualizado. Se a sobreposição continuar visível ao voltar, use Resume ou Escape.

O relógio de jogo e os cooldowns vinculados param durante a pausa; o relógio real continua. Um `Cooldown` independente usa tempo real.

<span id="no-aparecen-los-efectos-o-cambia-su-aspecto-al-redimensionar" aria-hidden="true"></span>

## Os efeitos não aparecem ou mudam de aparência ao redimensionar

A cadeia só é configurada se `sf::Shader::isAvailable()` for verdadeiro. Quando criada, Bloom e Monitor estão ativos; Glitch e inversão não estão conectados ao fluxo normal.

Ao redimensionar, o motor ajusta as texturas principais e preserva as proporções da área de jogo. As texturas internas do Bloom são dimensionadas a partir do tamanho de referência na criação do efeito.

<span id="un-mando-responde-de-forma-inesperada" aria-hidden="true"></span>

## Um controle responde de forma inesperada

Com o perfil `Auto`, o mapeamento de botões distingue o fabricante Microsoft e usa a tabela PlayStation para os demais controles. Se um controle não se encaixar, uma cena pode fixar o perfil Xbox, PlayStation ou genérico, que o motor salva em `Save.json`. Revise `InputBindings.cpp` e a identificação fornecida pelo SFML. Não há uma base de dados universal de controles nem remapeamento de botões.

<span id="el-guardado-no-se-borra-al-llamar-clear" aria-hidden="true"></span>

<span id="os-dados-salvos-não-são-apagados-ao-chamar-clear" aria-hidden="true"></span>

<span id="el-juego-no-guarda-los-cambios" aria-hidden="true"></span>

## O jogo não salva as alterações

Verifique o log e o estado retornado por `Flush()` ou `LoadResult()`:

- **`InvalidData` ou `IoError` na inicialização:** o `Save.json` estava danificado ou não podia ser lido. O SaveManager o conserva como está e não salva nada nele; o log indica o arquivo e a causa. Com o aplicativo fechado, repare o arquivo ou mova-o para outro lugar e abra o aplicativo novamente.
- **`Busy`:** outro escritor tem o `Save.json.lock`, por exemplo outra instância do motor que usa a mesma pasta. Feche-a e tente novamente.
- **`IoError` ao gravar:** não foi possível gravar o temporário ou substituir o arquivo. No Windows isso acontece, por exemplo, se o `Save.json` for somente leitura ou estiver aberto em outro programa. O salvamento anterior permanece intacto e a alteração continua pendente para o próximo `Flush()`.
- **`InvalidData` ao gravar:** algum texto salvo não é UTF-8 válido. Nada é gravado e o arquivo anterior é conservado.

Um `Save.json.tmp` deixado por um encerramento abrupto nunca é lido; o próximo salvamento o substitui. Antes de testar alterações, mantenha uma cópia de `Content/Save.json`.

<span id="no-se-guarda-una-captura" aria-hidden="true"></span>

## Uma captura não é salva

F12 salva em `Content/Screenshots`. Confira as permissões de escrita e o espaço disponível. O ScreenshotManager registra se conseguiu salvar a imagem; o som de captura só é reproduzido quando a operação de salvamento retorna sucesso.

<span id="comunicar-un-problema-reproducible" aria-hidden="true"></span>

## Comunicar um problema reproduzível

Ao abrir uma issue no [repositório](https://github.com/Arukado01/AwesomeEngine), inclua o commit utilizado, sistema operacional, compilador, comando executado, diretório de trabalho, mensagem de erro e passos para reproduzir. Informe se sua cópia contém alterações locais: isso permite distinguir o código publicado do trabalho ainda em desenvolvimento.

<span id="fuentes" aria-hidden="true"></span>

## Fontes

- [Configuração de compilação](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/CMakeLists.txt).
- [Comportamento do Engine](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/Engine.cpp).
- [Diagnósticos do Config.json](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Core/EngineConfig.cpp).
- [Registro real de cenas](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Scene/ProjectSceneFactory.cpp).
- [Persistência do SaveManager](https://github.com/Arukado01/AwesomeEngine/blob/e0412a8fa0ba5af11b1050eeb030f7232996882c/Engine/Source/Managers/SaveManager.cpp).
