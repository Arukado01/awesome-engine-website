---
title: Testes do motor
description: Como executar os testes com CMake e CTest e consultar o que cada suíte cobre.
order: 10
category: Testes
---

<span id="compilar-y-ejecutar-las-pruebas" aria-hidden="true"></span>

## Compilar e executar os testes

Na raiz do repositório, habilite os testes no CMake, compile e execute o CTest.

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON
cmake --build Build --parallel
ctest --test-dir Build --output-on-failure --no-tests=error
```

As suítes do editor e do CharacterLab existem com `AE_BUILD_EDITOR`, ativada quando o motor é o projeto principal. As de rede só existem com a rede opcional:

```sh
cmake -S . -B Build -G Ninja -DCMAKE_BUILD_TYPE=Debug -DBUILD_TESTING=ON -DAE_ENABLE_LAN=ON
```

Assim, no Windows, o CTest registra 137 testes. Algumas suítes só são compiladas no Windows, e a seção delas indica isso. As de rede escutam e enviam apenas em `127.0.0.1`; só os exemplos opcionais acessam a internet, e apenas com `AE_TEST_NETWORK=1`.

<span id="suites-disponibles" aria-hidden="true"></span>

## Suítes disponíveis

<span id="colisiones-2d" aria-hidden="true"></span>

### Colisões 2D

Seis casos cobrem interseção, caixas separadas, sobreposição inicial, impacto em movimento, varredura sem impacto e contato em um canto.

Para compilar e executar apenas esta suíte, use o alvo `ae_collision_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_collision_tests --parallel
ctest --test-dir Build -R '^core[.]collision(\.|$)' --output-on-failure --no-tests=error
```

Para executar apenas o teste principal (sem o teste negativo), use `-R '^core[.]collision$'`.

`core.collision` verifica os seis casos sem abrir uma janela. `core.collision.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL` e verifica se o executável retorna um código diferente de zero.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/CollisionTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Animação de sprites

Dez casos cobrem o estado inicial, o avanço de quadros, o ciclo completo, o término do modo `Once`, a pausa e a retomada, o reinício, o cancelamento do avanço por um callback, o retângulo de cada quadro, os parâmetros inválidos e a mudança de modo.

Para compilar e executar apenas esta suíte, use o alvo `ae_sprite_animator_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` verifica os dez casos sem abrir uma janela: reproduz nos modos `Loop` e `Once`, conserva a fração de quadro em pausa, ignora durações ou velocidades inválidas e calcula o retângulo do quadro ativo com `FrameRect`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SpriteAnimatorTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Salvamento e persistência

Vinte e cinco casos verificam o SaveManager, cada um em seu próprio diretório temporário:

- **Chaves:** a inicialização sem arquivo ou com um arquivo vazio, as chaves que se mantêm ao modificar e a remoção entre várias chaves. Remover a última chave e `Clear` se mantêm ao reabrir.
- **Escrita:** `Flush` grava na hora e não toca o disco se não houver mudanças pendentes. Um `Save.json` no formato anterior é regravado igual, byte a byte.
- **Falhas:** um `Save.json` danificado, truncado ou que não contém um objeto é preservado sem ser sobrescrito, e o temporário deixado por um encerramento brusco nunca é lido. Se não for possível gravar o temporário ou se o bloqueio estiver ocupado, o salvamento anterior fica intacto. Um texto que não é UTF-8 retorna um erro sem fechar o programa.
- **Slots:** documentos com versão separados do `Save.json`, versões antigas e futuras, slots danificados, bloqueio por slot e nomes não aceitos. Com outra pasta raiz, tudo é salvo dentro dela.
- **Consultas:** as ferramentas leem as chaves em memória, o que falta gravar e os slots sem tocar o disco.

Três casos só são compilados no Windows: uma substituição que falha porque o arquivo é somente leitura ou está aberto em outro programa, um `Save.json` que outro programa abre só por um instante, como um antivírus que analisa o que acabou de ser gravado, e um `Save.json` que existe mas não pode ser lido. Se a substituição falhar ou o arquivo não puder ser lido, o anterior é preservado; se outro programa o abrir por um instante, o salvamento espera até que ele o solte.

Para compilar e executar apenas esta suíte, use o alvo `ae_save_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` verifica os casos sem abrir uma janela e nunca toca o seu `Content/Save.json` real.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SaveManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Configuração do motor

Cinco casos verificam o carregamento do `Config.json` com fixtures selecionados pela variável `AE_CONFIG_CASE`: o cenário `valid` cobre um arquivo completo com dois jogos e limite de 60 FPS; o cenário `minimal` confirma os valores padrão, incluindo 120 FPS e cursor de 24 px; `invalid` lê um JSON cortado: o diagnóstico aponta onde ele quebra e a inicialização não lança exceção; `types` gera um diagnóstico por campo com seu nome e sua causa, e mantém o que é válido; e `missing` inicia sem `Config.json`: um diagnóstico indica o caminho e o motor usa os valores padrão. Nos cinco, a entrada fornecida pelo registro gerado —aqui um substituto, `ProjectRegistryStub.cpp`— fica no menu depois das de `Config.json`.

O cenário `valid` verifica também a cena inicial e o tamanho mínimo da janela que o projeto declara, ambos opcionais e diagnosticados se estiverem mal escritos; o título, que é decodificado como UTF-8; e que `EngineConfig::Parse`, que é o que uma ferramenta usaria, lê o mesmo arquivo igual ao motor sem tocar em `gConfig`.

Para compilar e executar apenas esta suíte, use o alvo `ae_engine_config_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Os cinco casos são executados sem abrir uma janela. Cada um lê o `Content/Config.json` da sua pasta em `Tests/Fixtures/Config`, exceto `missing`, que inicia na raiz dessa pasta, onde não há `Content/`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/EngineConfigTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="carpeta-de-arranque" aria-hidden="true"></span>

### Pasta de inicialização

Duas suítes verificam onde um executável se posiciona ao iniciar. `core.launch_folder` conhece o caminho do próprio executável e, iniciado a partir de outra pasta, só entra na sua se tiver ao lado o que lhe é pedido; um nome vazio ou um caminho absoluto não contam, e entrar de novo não muda nada. `core.runner_start.own` e `core.runner_start.bare` linkam a inicialização do runner como um jogo e são iniciados a partir de uma pasta com outro `Content/`: o que tem seu `Content/` ao lado se posiciona na sua pasta e lê o seu `Config.json`; o que não tem, como o executável mínimo do motor, continua na pasta de onde foi iniciado e lê o dela.

Para compilar e executar apenas estas suítes, use os alvos `ae_launch_folder_tests`, `ae_runner_start_own_tests` e `ae_runner_start_bare_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_launch_folder_tests ae_runner_start_own_tests ae_runner_start_bare_tests --parallel
ctest --test-dir Build -R '^core[.](launch_folder|runner_start)' --output-on-failure --no-tests=error
```

Os três testes são `headless`: não abrem nenhuma janela.

[LaunchFolderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/LaunchFolderTests.cpp) · [RunnerStartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/RunnerStartTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Cache de recursos

Seis casos verificam o ResourceManager com arquivos preparados em um diretório temporário:

- Uma textura ausente ou danificada retorna `nullptr` em cada tentativa e é carregada assim que o arquivo é reparado.
- O mesmo nome sempre entrega o mesmo ponteiro, mesmo depois que entram dezenas de texturas, e uma textura em cache não volta a ler o disco.
- As fontes cumprem o mesmo contrato e continuam gerando glifos depois de entrar no cache.
- Os sons, que já tentavam de novo os carregamentos com falha, ficam cobertos como regressão.
- As ferramentas veem apenas o que entrou no cache, em ordem, e consultá-lo não carrega nada.
- O cursor do motor usa a própria textura se a pasta a tiver e, se não, o ícone; o ícone de janela de um projeto não muda o cursor.

Para compilar e executar apenas esta suíte, use o alvo `ae_resource_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

`core.resource_manager` cria texturas e glifos com OpenGL. Por isso, leva os rótulos `integration` e `graphics` em vez de `headless`, como as demais suítes que precisam de gráficos. Para executar apenas os testes `headless`, que não precisam de gráficos, filtre por rótulo:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/ResourceManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Entrada e flancos

Trinta casos verificam o InputManager sem abrir uma janela:

- **Flancos:** `Pressed` continua significando o nível atual de qualquer uma das entradas vinculadas; manter pressionado dispara um único flanco, soltar dispara o de saída, e pressionar e soltar entre dois frames também é observado. Várias pressões no mesmo frame emitem a ação uma única vez, e com duas teclas vinculadas a segunda não repete o flanco enquanto a primeira continua pressionada.
- **Dispositivos:** mouse e controle geram flancos com seus eventos, assim como o teclado; desconectar o controle com o botão pressionado solta a ação, e os eixos geram flancos ao cruzar o limiar nos dois sentidos.
- **Roda:** os giros do frame se somam, vertical e horizontal ficam separados e tudo volta a zero no frame seguinte.
- **Pausa:** com o menu aberto ou sem foco, tudo responde em neutro e o que chega não é guardado; ao voltar, uma pressão nova é um flanco, e soltar durante a pausa nunca é. Repetir `SetPaused` com o mesmo valor não apaga nada.
- **Vínculos:** vincular uma entrada que já está pressionada não gera um flanco falso, uma entrada sem vínculo não ativa nenhuma ação, e `Clear` remove bindings, flancos e roda para que a cena seguinte comece limpa. Um flanco não sobrevive a um frame em que a cena não é atualizada.
- **Mouse relativo:** o movimento se soma no frame, volta a zero no seguinte e é neutro na pausa. O construtor padrão lê o hardware real sem precisar de janela.
- **Controle:** as preferências se ajustam ao seu intervalo e fazem a ida e volta com o `Save.json`, onde um campo mal escrito invalida o valor. O perfil `Auto` escolhe pelo fabricante, e o que o jogador fixa vale para qualquer controle. Onde o perfil não tem botão para L2 e R2, eles são lidos do seu eixo, e os gatilhos que o sistema entrega separados, como o XInput com um controle de Xbox, podem ser pressionados juntos, mesmo que em Z se anulem.
- **Dicas e analógicos:** sabe-se com o que foi dado o último comando, para mostrar as dicas do teclado ou as do controle, e qual controle está em uso. A direção de menu dá um pulso ao inclinar o analógico, outro após a espera inicial e um por intervalo; o analógico do cursor fica em repouso dentro da zona morta, e o eixo de um controle específico vai de -1 a 1 com a zona morta do jogador e fica em neutro na pausa.
- **Consultas:** as ferramentas leem cada entrada vinculada, ordenada por ação, e o estado em neutro.

Para compilar e executar apenas esta suíte, use o alvo `ae_input_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` verifica os trinta casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/InputManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Troca de cenas

Seis casos verificam o SceneManager. Quatro validam os nomes: sem registro, qualquer nome é aceito, como antes, e a primeira troca do frame vence; com registro, um nome desconhecido é rejeitado sem bloquear uma troca válida do mesmo frame; o nome diferencia maiúsculas de minúsculas, de modo que `runner` não é `Runner`; e reiniciar antes da primeira cena não agenda um nome vazio. Os outros dois verificam que, por padrão, a pausa e o fechamento são do motor —a cena pede os seus e o motor os recupera ao trocar de cena— e que sair é pedido e fica pendente até que o motor o atenda, sem trocar a cena.

Para compilar e executar apenas esta suíte, use o alvo `ae_scene_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` verifica os seis casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SceneManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Confirmação de tela

Dezessete casos verificam a troca de modo de tela com confirmação e o que é salvo dela: confirmar antes do prazo mantém o modo novo e não deixa nada pendente; cancelar devolve o modo anterior, e deixar o prazo vencer também reverte, embora antes do prazo nada aconteça. Com o jogo em pausa só avança o relógio real, então o prazo vence do mesmo jeito. Um segundo pedido antes de confirmar mantém o último modo confirmado, e, sem nada pendente, confirmar, cancelar ou vencer não devolve nada. O modo é salvo no `Save.json`: o formato faz a ida e volta e o que já existe nos salvamentos é lido, enquanto um valor em outro formato não é interpretado e o motor fica em janela.

Cada modo guarda seu tamanho, um tamanho mal escrito invalida o valor inteiro e os salvamentos antigos não mudam; sem bordas só é salvo quando é o caso. Os tamanhos de janela oferecidos são os habituais que cabem na área de trabalho, mais o de design e o da área de trabalho, sem repetir e do menor para o maior; as resoluções de tela cheia são as do sistema que chegam ao mínimo, mais a da área de trabalho, e um modo pedido se ajusta ao que a janela admite. O ritmo também é salvo: a sincronização vertical sempre, e o limite de FPS só se tiver sido escolhido. Um ritmo em outro formato não é aplicado e se inicia com o do projeto, e com a sincronização vertical não se impõe nenhum limite.

Para compilar e executar apenas esta suíte, use o alvo `ae_display_settings_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` verifica os dezessete casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/DisplaySettingsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Ajuste da vista

Onze casos verificam o encaixe do conteúdo na janela: sem escala inteira, o encaixe é idêntico ao de antes em qualquer tamanho; com escala inteira, o conteúdo mede um múltiplo exato do design e começa em um pixel inteiro; se o design não cabe nem em escala 1, usa-se o encaixe fracionário de sempre, e uma janela minimizada devolve a vista padrão sem dividir por zero. O picking funciona nos dois modos —os cantos e o centro do conteúdo são as coordenadas de design— e um design não quadrado respeita o eixo mais curto.

Com o design estendido, a janela inteira é conteúdo: o lado que encaixa mede o mesmo que o design e o outro cresce, e com escala inteira cada unidade de design ocupa um número inteiro de pixels. Estender é opcional: por padrão o encaixe é o de sempre, com faixas, e uma janela sem área também não divide por zero ao estender. A interface do motor mantém as faixas, a menos que a cena estenda o seu design e também a sua interface; nesse caso, usa a mesma vista que a cena.

Para compilar e executar apenas esta suíte, use o alvo `ae_view_fit_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` verifica os onze casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Graphics/ViewFitTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="ventana-y-modos-de-pantalla" aria-hidden="true"></span>

### Janela e modos de tela

Dez casos verificam o WindowManager: o que uma cena pede da janela e o que o motor lhe conta, com o motor simulado pelo teste. Enquanto o motor não diz nada, o gerenciador não aceita pedidos, como acontece com a janela de um anfitrião. O que o motor aplica fica visível, e a revisão só muda quando algo muda. A tela cheia é pedida com o modo inteiro e cada modo guarda seu tamanho; maximizar é coisa da janela, e fixar um tamanho a devolve a uma janela normal. Dois pedidos do mesmo frame se somam, uma troca em teste é vista e respondida pela cena, sem bordas é uma forma de janela sem maximizar, e a sincronização vertical e o limite de FPS são pedidos à parte do modo.

Para compilar e executar apenas esta suíte, use o alvo `ae_window_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_window_manager_tests --parallel
ctest --test-dir Build -R '^core[.]window_manager(\.|$)' --output-on-failure --no-tests=error
```

`core.window_manager` verifica os dez casos sem abrir uma janela. `core.window_manager.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL` e verifica se o executável retorna um código diferente de zero.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/WindowManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="superficie-de-presentación" aria-hidden="true"></span>

### Superfície de apresentação

Cinco casos verificam como o jogo é apresentado em uma superfície que não é a janela inteira, como o painel de um anfitrião, com um destino falso do qual o SFML só usa o tamanho. Em cada superfície, o encaixe fica centralizado e sem deformar, e um ponto de design vai e volta com no máximo um pixel de erro. Uma superfície que ocupa a janela inteira mantém o encaixe de sempre, uma janela minimizada não muda a vista nem divide por zero, e uma superfície sem área deixa um viewport finito e vazio. A interface estendida preenche a superfície, também no painel de um anfitrião, e leva cada ponto ao pixel da cena, como o cursor do motor.

Para compilar e executar apenas esta suíte, use o alvo `ae_presentation_surface_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_presentation_surface_tests --parallel
ctest --test-dir Build -R '^graphics[.]presentation_surface$' --output-on-failure --no-tests=error
```

`graphics.presentation_surface` verifica os cinco casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Graphics/PresentationSurfaceTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="anfitrión-y-atajos-del-motor" aria-hidden="true"></span>

### Anfitrião e atalhos do motor

Duas suítes de lógica pura verificam o que o motor deixa decidir a quem o hospeda e à cena:

- `core.engine_host`, dezoito casos: o anfitrião padrão é o jogo independente, com janela própria, menu e cursor do motor, e cada ponto que outro anfitrião redefine é consultado pela base. A pausa padrão para a cena e a entrada juntas; sem pausar o relógio quando falta o foco, a cena continua e só a entrada fica em neutro. A reprodução em pausa avança um `Update` por passo pedido, com o delta de um frame no limite de FPS, e pará-la descarta os passos. Os eventos do mouse e do toque passam para a origem da textura, e o filtro de repetições deixa passar o primeiro pressionamento de cada tecla e seu caractere, mas não as repetições.
- `core.engine_shortcuts`, seis casos: por padrão, os atalhos são os de sempre. Uma cena que cuida da própria pausa recebe Esc, R, M, Start e Select sem que o motor faça nada com eles, exceto diante de uma troca de tela sem confirmar, cuja pergunta manda. Fechar a janela fecha o motor, a menos que a cena peça para decidir isso ela mesma, e uma cena que faz ela mesma a pergunta da troca de tela recebe Enter, Esc e Start.

Para compilar e executar apenas estas suítes, use os alvos `ae_engine_host_tests` e `ae_engine_shortcuts_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_engine_host_tests ae_engine_shortcuts_tests --parallel
ctest --test-dir Build -R '^core[.]engine_(host|shortcuts)$' --output-on-failure --no-tests=error
```

As duas são `headless`: não abrem nenhuma janela nem iniciam o motor.

[EngineHostTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/EngineHostTests.cpp) · [EngineShortcutsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/EngineShortcutsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Grade hexagonal

Seis casos verificam as utilidades de grade hexagonal: a distância cúbica é zero consigo mesma, simétrica e com o valor esperado; os vizinhos seguem a ordem histórica, todos distintos e a um passo; um giro leva cada direção à seguinte da ordem, seis giros voltam ao início, os negativos vão ao contrário, e a distância à origem não muda. O giro de posições contínuas coincide com o de células, e as células se ordenam por `q` e depois por `r`, o desempate das buscas.

Para compilar e executar apenas esta suíte, use o alvo `ae_hex_grid_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` verifica os seis casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Navigation/HexGridTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Busca ponderada

Doze casos verificam a busca com custos sobre a grade: um empate de duas rotas é decidido pela ordem histórica e duas execuções dão o mesmo resultado; cada célula alcançável tem uma rota contínua cujo custo coincide com o registrado; uma célula bloqueada obriga a contornar e a rota nunca a pisa, e uma célula isolada existe mas não é alcançada, de modo que um destino inacessível é rejeitado. O raio zero devolve só a célula de início com custo zero; um orçamento insuficiente deixa um destino de custo 3 fora com 2 e dentro com 3; os custos por unidade travam a infantaria na floresta e não o cavaleiro, e cada um escolhe sua rota. Um custo zero é permitido e termina a busca; um custo negativo é tratado como bloqueio e não aparecem distâncias negativas; um mapa irregular com buracos é contornado sem perder coerência; um custo enorme não faz o inteiro estourar, e reconstruir com dados incompletos não inventa rotas.

Para compilar e executar apenas esta suíte, use o alvo `ae_weighted_search_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` verifica os doze casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Navigation/WeightedSearchTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Projeção axonométrica

Sete casos verificam a projeção axonométrica: com a base histórica o resultado coincide com a fórmula de Plaguefront; a ida e volta nas seis orientações e com zoom recupera o ponto com erro menor que um pixel, e seis giros devolvem exatamente a base inicial. A inversa coincide com a de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— e depende da altura: o mesmo pixel cai em outro ponto se se supõe outra altura. Bases que não podem ser invertidas são rejeitadas com a causa correta, e uma base bem achatada mas válida é aceita, com alturas que podem não mover nada, como a vista de cima.

Para compilar e executar apenas esta suíte, use o alvo `ae_axonometric_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` verifica os sete casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Graphics/Axonometric2DTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Grade do menu

Cinco casos verificam `LayoutButtons`, que distribui os botões do menu: sem jogos devolve uma grade vazia, sem colunas nem divisões por zero; um jogo ocupa uma única coluna centralizada, em (400, 432) na janela de 800 × 800; oito jogos formam duas colunas e quatro linhas, com o quinto botão —Runner no menu das demos— em (213.3, 510.2); nove acrescentam uma quinta linha com o último botão na primeira coluna; e de 1 a 20 jogos, também com uma janela de 1280 × 720, tudo é finito, cabe na janela e fica abaixo do cabeçalho. Cada botão fica dentro do cartão com pelo menos `CARD_PADDING` de margem.

Para compilar e executar apenas esta suíte, use o alvo `ae_menu_layout_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` verifica os cinco casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/MenuLayoutTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Registro de projetos

Dois casos verificam a ponte entre o motor e o registro que o `ae-project` gera, com um dublê no lugar da tabela gerada: registrar duas vezes o mesmo nome falha com um erro que o nomeia e conserva a cena já registrada; e a busca de catálogo por `projectId` é exata, diferencia maiúsculas e, sem linha, indica que o projeto não tem catálogo.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_registry_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` vincula a biblioteca do motor e verifica os dois casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/ProjectRegistryTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="consultas-de-los-gestores" aria-hidden="true"></span>

### Consultas dos gerenciadores

Quatro casos verificam as consultas somente leitura que os painéis do editor fazem aos gerenciadores, sem mudar nada: a pausa é lida do relógio do jogo; os grupos de áudio vivos e suas fontes coincidem com o que as próprias fontes veem, e um grupo fechado deixa de contar; cada animador vivo informa seu grupo, clipe, quadro, velocidade e pausa; e as partículas vivas nunca passam da cota que é lida.

Para compilar e executar apenas esta suíte, use o alvo `ae_manager_queries_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_manager_queries_tests --parallel
ctest --test-dir Build -R '^core[.]manager_queries(\.|$)' --output-on-failure --no-tests=error
```

`core.manager_queries` cria fontes de som e abre o dispositivo de áudio, por isso leva o rótulo `integration`. `core.manager_queries.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL` e verifica se o executável a informa.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/ManagerQueriesTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="el-motor-en-marcha" aria-hidden="true"></span>

### O motor em funcionamento

Três suítes iniciam um `Engine` de verdade em uma janela filha de outra que nunca é mostrada, então nada aparece e o foco nunca é roubado:

- `core.scene_service`, seis casos: o motor chama `OnService` em cada iteração, também sem foco, com a pausa aberta e com a reprodução em pausa ou parada, e `GetRealDeltaTime` dá segundos reais, limitados a 1.
- `core.interface_dialogs`: com `RenderPolicy::extendInterface`, a interface TGUI ocupa o design estendido da cena, e a pausa e a pergunta de tela se centralizam nele, na largura (21:9) e na altura (5:4); sem estendê-la, nada muda.
- `core.scene_cycles`: entrar em uma cena pelo menu, reiniciá-la, perder o foco, abrir a pausa e voltar ao menu, vinte vezes, sem que cresçam os widgets, os sons, as texturas, a memória nem o que o processo tem pedido ao sistema.

Para compilar e executar apenas estas suítes, use os alvos `ae_scene_service_tests`, `ae_interface_dialogs_tests` e `ae_scene_cycles_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_scene_service_tests ae_interface_dialogs_tests ae_scene_cycles_tests --parallel
ctest --test-dir Build -R '^core[.](scene_service|interface_dialogs|scene_cycles)' --output-on-failure --no-tests=error
```

Só existem no Windows, levam o rótulo `integration` e rodam uma de cada vez (`RUN_SERIAL`). As variantes `detects_failure` dos diálogos e dos ciclos forçam uma falha; a dos ciclos deixa para trás widgets, sons, texturas e memória em cada volta e só falha se a medição perceber.

[SceneServiceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SceneServiceTests.cpp) · [InterfaceDialogsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/InterfaceDialogsTests.cpp) · [SceneCyclesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SceneCyclesTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="niveles-como-documentos" aria-hidden="true"></span>

### Níveis como documentos

Três suítes cobrem os níveis que o motor guarda como documentos:

- `core.scene_document`: o documento de cena v1, sem janela nem SFML. Carregar o exemplo, gravá-lo e relê-lo dá os mesmos bytes, que não dependem da ordem das chaves, dos espaços nem da forma dos números; cada documento inválido é rejeitado com arquivo, campo e causa sem substituir o carregado; uma versão futura não é interpretada nem regravada, e as migrações trabalham sobre uma cópia.
- `core.document_world`: o nível em execução, sem janela nem recursos. Os comportamentos são atualizados na ordem do documento, a animação avança uma vez por passo e cada travessia de um disparador dá uma entrada e uma saída; as inclusões, as remoções, os prefabs e a troca de nível pedidos no meio são aplicados no final e em ordem, e vinte carregamentos deixam o gerenciador de animações como estava.
- `core.document_scene`: a cena documental com janela, texturas e áudio, como um jogo. Desenha por camadas com sua câmera, pausa, retoma, reinicia e volta ao menu vinte vezes sem que os contadores mudem, toca o som da meta ao cruzá-la, mostra a tela de erro com o retorno ao menu diante de um comportamento desconhecido ou de um recurso ausente, e carrega o nível inicial do modelo `scene-doc@1`.

Para compilar e executar apenas estas suítes, use os alvos `ae_scene_document_tests`, `ae_document_world_tests` e `ae_document_scene_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_scene_document_tests ae_document_world_tests ae_document_scene_tests --parallel
ctest --test-dir Build -R '^core[.](scene_document|document_world|document_scene)' --output-on-failure --no-tests=error
```

As duas primeiras são `headless` e têm sua variante `detects_failure`. `core.document_scene` leva os rótulos `integration`, `graphics` e `audio`, roda sozinha (`RUN_SERIAL`) e trabalha sobre uma cópia da base de `Content/`, sem `Save.json`.

[SceneDocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/SceneDocumentTests.cpp) · [DocumentWorldTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/DocumentWorldTests.cpp) · [DocumentSceneTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Core/DocumentSceneTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="apariencia-de-personajes" aria-hidden="true"></span>

### Aparência de personagens

Duas suítes verificam o núcleo lógico do Character System, sem janela, SFML nem renderizador:

- `characters.appearance`: o catálogo do exemplo de oficina é lido e é coerente, e cada erro —uma peça que o catálogo não tem, um slot obrigatório sem reserva, uma exclusão impossível, um campo desconhecido— é diagnosticado com arquivo e campo. A aparência é gravada com seus cinco campos e volta com os mesmos bytes, a de outro catálogo ou de outra versão é diagnosticada, e cada rejeição nomeia seu slot e sua regra sem mudar a aparência de entrada. Um adaptador falso traduz os IDs para “modelos 3D” para demonstrar que o núcleo não depende da arte.
- `characters.representation`, três casos com um executável que só linka JSON: a aparência é reaberta do disco pelos seus IDs, sem nada de nenhuma representação; a pose simulada recebe seleção, ação e tick separadamente sem mudar a identidade, o inventário nem o equipamento do ator; e uma revisão compatível que realoca as regiões do atlas só muda a versão ao migrar.

Para compilar e executar apenas estas suítes, use os alvos `ae_characters_appearance_tests` e `ae_characters_representation_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characters_appearance_tests ae_characters_representation_tests --parallel
ctest --test-dir Build -R '^characters[.](appearance|representation)' --output-on-failure --no-tests=error
```

As duas são `headless`. `characters.representation.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/AppearanceTests.cpp) · [RepresentationTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/RepresentationTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="catálogo-de-personajes" aria-hidden="true"></span>

### Catálogo de personagens

Duas suítes abrem catálogos de personagens 2D:

- `characters.catalog`, sem janela: dois jogos com os mesmos IDs locais e um pacote compartilhado. Cada jogo resolve a própria peça com seu `Content/`, sem ver os arquivos do outro, e o pacote que os dois importam dá a mesma peça. As vistas que faltam saem por espelhamento; são rejeitadas as peças sem arte, as importações não permitidas ou do catálogo de outro jogo, os ciclos de importação, as referências a recursos de outro jogo e uma página cujo hash ou tamanho não coincide, e o catálogo ativo continua intacto durante as tentativas que falham.
- `characters.consumer`: linka o motor inteiro como um jogo e abre seu catálogo pela tabela do registro gerado. Um projeto sem catálogo não tem linha e roda igual; a aparência que a ferramenta salvou é validada contra o catálogo e aplicada, e a cena reproduz a ação sem o CharacterLab no caminho de carregamento.

Para compilar e executar apenas estas suítes, use os alvos `ae_characters_catalog_tests` e `ae_characters_consumer_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characters_catalog_tests ae_characters_consumer_tests --parallel
ctest --test-dir Build -R '^characters[.](catalog|consumer)$' --output-on-failure --no-tests=error
```

`characters.catalog` é `headless`; `characters.consumer` leva os rótulos `graphics` e `generator`.

[CatalogTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/CatalogTests.cpp) · [ConsumerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/ConsumerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="compositor-pistas-y-rigs-de-personajes" aria-hidden="true"></span>

### Compositor, trilhas e rigs de personagens

Cinco suítes verificam como um personagem 2D é composto e se move:

- `characters.sprite`: o compositor e o relógio, sem desenhar. O seletor de vista quantiza o rumo em quatro ou oito setores com histerese, a escala visual é aplicada uma única vez, cada ator tem seu relógio, e várias atualizações que somam o mesmo tempo dão o mesmo quadro e as mesmas marcas. Equipar ou virar no meio de uma ação mantém o quadro, e W sai do reflexo de E.
- `characters.render`: desenha de verdade em uma textura de renderização, sem janela: a lanterna, o tingimento por multiplicação, a transparência, o espelho, a escala 2 a partir dos pés e uma revisão que reposiciona as regiões do atlas e é desenhada igual, pixel a pixel.
- `characters.tracks`: pernas e torso com ações diferentes, unidos pela pelve. Cada trilha tem seu relógio e sua pausa, o torso segue a pelve em cada vista e em cada quadro, e a ordem de uma postura é decidida pela ação das pernas.
- `characters.rigs`: a amplitude de cada articulação por vista, de modo que um joelho ao contrário não é publicado; as uniões entre peças; e os modelos de rig, cujos derivados são editados sem tocá-los.
- `characters.motion`: o comprimento de cada osso por vista, os apoios e o avanço de cada ação, de modo que o pé apoiado não escorrega; a silhueta; os modelos de clipe com seus derivados; e a projeção da arte de uma peça.

Para compilar e executar apenas estas suítes, use os alvos `ae_characters_sprite_tests`, `ae_characters_render_tests`, `ae_characters_tracks_tests`, `ae_characters_rigs_tests` e `ae_characters_motion_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characters_sprite_tests ae_characters_render_tests ae_characters_tracks_tests ae_characters_rigs_tests ae_characters_motion_tests --parallel
ctest --test-dir Build -R '^characters[.](sprite|render|tracks|rigs|motion)$' --output-on-failure --no-tests=error
```

Todas são `headless`, exceto `characters.render`, que desenha com OpenGL e leva o rótulo `graphics`.

[SpriteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/SpriteTests.cpp) · [RenderTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/RenderTests.cpp) · [TrackTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/TrackTests.cpp) · [RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/RigTests.cpp) · [MotionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Characters/MotionTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Fronteira do motor

Um script do CMake verifica que o motor não volta a conter jogos: falha se houver qualquer arquivo em `Games/`, se `Content/` guardar algo fora da base do motor —configuração, fonte, tema, shaders, ícone, fundo, música do menu, som de captura e imagens do README— ou se um código-fonte de `Engine/` incluir o cabeçalho de um dos nove jogos. `Save.json`, as capturas e os slots são ignorados porque são arquivos locais do usuário.

Também vigia as dependências das ferramentas: falha se um código-fonte do motor incluir o editor, o Dear ImGui ou o CharacterLab, se o `ae-project` incluir o CharacterLab, se houver arquivos do CharacterLab fora de `Tools/CharacterLab/` e dos seus testes, ou se o Character System incluir um jogo, o CharacterLab ou o gerador, ou o seu núcleo lógico incluir o SFML.

Não há nada para compilar: a verificação é executada com `cmake -P`, então basta filtrar pelo nome.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` revisa a árvore do motor. `engine.boundary.detects_failure` executa o mesmo script sobre um fixture com um arquivo em `Games/` e verifica que ele falha, para que a verificação não possa dar um falso verde. Outros quatro testes negativos lhe dão um fixture com um único vazamento —um cabeçalho do editor, um do CharacterLab, um arquivo do CharacterLab entre os códigos-fonte do editor e um Character System que inclui o gerador ou o SFML— e exigem a mensagem dessa causa.

[Script da verificação](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Boundary/CheckEngineBoundary.cmake) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Gerador de projetos

Sete grupos de casos verificam as peças do `ae-project` sem criar projetos:

- **Hashes e textos:** SHA-256 com os vetores oficiais do FIPS 180-4, e textos escapados como literais ASCII que, depois de compilados, reproduzem os bytes originais. Também são reconhecidos os nomes que servem de target do CMake, como `demos`.
- **Catálogo:** o publicado oferece `minimal@1`, `level-2d@1`, `tactical-hex@1` e `tactical-stealth@1`, com seus exemplos preenchidos sem deixar marcadores, e já não tem nada planejado: `character-2d`, o documento de cena e a rede estão disponíveis com sua integração. Ele já não reserva os nomes das demos, embora um catálogo ainda possa declarar cenas herdadas, e uma ficha quebrada é detectada mesmo que nenhuma cena a use.
- **Resolução:** cada capacidade aparece uma única vez e depois das suas dependências, a ordem de `--enable` não muda o resultado, e são rejeitados os conflitos, os módulos ausentes ou planejados, os perfis planejados e as versões desconhecidas. Desativar o que o fechamento exige mostra a cadeia, e um requisito do perfil não pode ser desligado. Um módulo que pede uma opção de build, como a rede com `AE_ENABLE_LAN`, entra com ela ativada; com `enableWhen`, é omitido sem erro se ela estiver desligada e, pedido sem condição, é rejeitado com o nome da opção.
- **Descritor v1:** são rejeitados os IDs reservados, os nomes de dispositivo, as variantes de capitalização e os que não coincidem com seu arquivo; também são validados os textos UTF-8, os pares, os caminhos de assets, a referência `characterCatalog` e `menu.order`, um inteiro de 1 a 999 escrito entre `visible` e `title`. Um descritor válido é regravado com os mesmos bytes, e `add-part` só toca `parts`.
- **Registro gerado:** cenas públicas e ocultas, literais escapados, bytes estáveis e botões na ordem de `menu.order`, com o resto depois por ID e sem os ocultos.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_generator_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` verifica os casos sem abrir uma janela e só linka o núcleo da ferramenta, `ae_project_core`; nunca o motor.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Publicação de projetos

Onze grupos de casos publicam projetos reais, cada um em seu próprio diretório temporário:

- **Repetir e preservar:** repetir `create` não muda nada e respeita as edições do autor, e uma raiz com seu próprio `CMakeLists.txt` o mantém.
- **Nome e ordem:** `--project` dá nome ao projeto do CMake e ao executável de uma raiz nova, e `--order` fixa a posição do botão; uma posição repetida é um conflito antes de gravar, a que é editada à mão é detectada por `validate` e `registry`, e são rejeitados os nomes que o CMake, o motor ou o Windows reservam.
- **Conflitos:** o mesmo ID com outro perfil ou outras opções, ou um arquivo alheio em um caminho reivindicado, retorna um conflito explicado sem gravar nada.
- **Interrupções:** um corte após qualquer passo deixa, na nova tentativa, um único projeto completo; antes do descritor, nenhum CPP pela metade entra no build, e o que o autor editou nesse meio-tempo é preservado.
- **Conteúdo do modelo:** `scene-doc@1` publica também o nível inicial, que entra no diário, é concluído após um corte e nunca sobrescreve um que já exista.
- **Concorrência:** dois autores que criam o mesmo ID ao mesmo tempo obtêm um projeto completo ou um conflito explicado, e `add-part` detecta escritores concorrentes e se recupera se for cortado.
- **Edição do descritor:** mudar um campo, como faz o editor, só muda esse campo, não é gravado se `validate` o rejeitaria e não sobrescreve outro escritor.
- **Registro:** `registry` grava bytes estáveis, oculta o botão de um projeto com `menu.visible` em `false` sem retirar sua cena, remove os derivados de um descritor retirado e falha antes de publicar um conjunto inválido, como um módulo que exige uma opção desligada.
- **Catálogo de personagens:** com `character-2d` disponível, `validate` e `registry` aceitam o manifesto e emitem sua linha; o que o motor não conseguiria abrir é rejeitado com projeto e campo, e a referência não entra sem `character-2d` no conjunto resolvido.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_publish_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` verifica os casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/PublishTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="retirada-de-juegos" aria-hidden="true"></span>

### Retirada de jogos

Cinco grupos de casos verificam `ae-project remove` e `restore` sobre uma raiz com dois jogos, com diário e sob o bloqueio de autoria. Nada é apagado: o descritor, os códigos-fonte, os pares e os arquivos próprios do jogo vão para `Games/Projects/.ae-trash/`, e restaurar os devolve com os mesmos bytes. Um corte após qualquer passo é concluído ao repetir `remove` ou desfeito com `restore`, sem estados intermediários. Nada é movido através de um link ou de um ponto de montagem, um jogo novo com o mesmo ID nunca é sobrescrito, e um diário adulterado não é seguido. Também se verifica que mover, apagar e copiar pastas esperam por um arquivo que outro processo abre por um instante, e que o que não cabe em um caminho do Windows é rejeitado antes de gravar.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_remove_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_remove_tests --parallel
ctest --test-dir Build -R '^tools[.]project_remove$' --output-on-failure --no-tests=error
```

`tools.project_remove` verifica os casos sem abrir uma janela e, como o resto do gerador, só linka `ae_project_core`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/RemoveTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Comandos do ae-project

Um percurso completo inicia o `ae-project` recém-compilado como um processo à parte: `list --all`, que já não mostra nada planejado; `describe` e `plan`, que não escreve nada e mostra a posição e o projeto definidos por `--order` e `--project`; um `create` interrompido de forma abrupta após o quinto passo, que deixa o diário sem reter o bloqueio; a nova tentativa, que o recupera com os mesmos bytes de uma criação sem cortes; e depois `add-part`, `validate --all` e `registry`. Também cria jogos com `tactical-stealth@1` e `tactical-hex@1` e compara seu descritor com o dos exemplos, testa a rede com `AE_ENABLE_LAN` ligada e desligada, inicia dois `create` ao mesmo tempo e corta `remove` no meio para concluí-lo ou desfazê-lo com `restore`. Os códigos de saída: 2 diante de um conflito, com os arquivos intactos, e 1 para um ID que colide com o motor, um `--order` que não é um número, uma opção ou um comando desconhecidos, ou a rede pedida com `AE_ENABLE_LAN=OFF`.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_cli_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` inicia processos, por isso leva o rótulo `integration` em vez de `headless`. O corte é provocado com a variável `AE_PROJECT_FAIL_AFTER_STEP`, que existe só para os testes. Para executar de uma vez todas as suítes de ferramentas, incluindo os exemplos e, com a rede, a do `ae-rooms`:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/CliTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="muestras-de-los-perfiles-tácticos" aria-hidden="true"></span>

### Exemplos dos perfis táticos

Dois testes compilam com o build do motor o exemplo que cada perfil tático publica, preenchido como o `ae-project` faz, e o testam como um projeto, com seu registro, suas capacidades e seu `Content/`:

- `tools.project_hex_sample`, o modelo `hex-demo@1` de `tactical-hex@1`: cada casa é escolhida pela sua face superior em qualquer escala inteira e com o tabuleiro deslocado, a parede de uma casa elevada pertence a ela, e a peça segue a rota mais barata, comparada com outro algoritmo, contornando o que está bloqueado e os desníveis.
- `tools.project_stealth_sample`, o modelo `stealth-demo@1` de `tactical-stealth@1`: o mesmo ponto em duas alturas cai na mesma coluna e mais acima, a rampa sobe sem saltos e a borda da área elevada não é pulada, e o observador vê o ator, perde-o atrás do obstáculo ou o vê por cima a partir do alto; anular o obstáculo muda o que ele vê sem mover ninguém.

```sh
cmake --build Build --target tools_project_hex_sample tools_project_stealth_sample --parallel
ctest --test-dir Build -R '^tools[.]project_(hex|stealth)_sample$' --output-on-failure --no-tests=error
```

Os dois levam os rótulos `tools`, `integration` e `graphics`. `tools.project_cli` verifica que o descritor de cada exemplo é o que `ae-project create` grava.

[HexSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/HexSample/HexSampleTests.cpp) · [StealthSampleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/ProjectGenerator/StealthSample/StealthSampleTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="mensajes-y-códigos-de-sala" aria-hidden="true"></span>

### Mensagens e códigos de sala

As suítes de rede só existem com `-DAE_ENABLE_LAN=ON`, e tudo o que escutam ou enviam passa por `127.0.0.1`: nada é difundido na rede local, nada sai para a internet e o firewall do Windows não pergunta nada. Estas duas são lógica pura, sem SFML:

- `network.compression`, dez casos: o codec das mensagens devolve o mesmo com dados vazios, aleatórios nos tamanhos de fronteira do formato e repetitivos, também com a coincidência mais distante que cabe; o tamanho máximo passa e um a mais é rejeitado antes de reservar qualquer coisa, e as entradas danificadas, uma bomba de descompressão de 100 MB e os bytes trocados ao acaso nunca leem nem escrevem fora dos limites.
- `network.room_code`, seis casos: o código de sala `XXXX-XXXX-XXXX` vai e volta; é lido em minúsculas, sem hifens ou com espaços, com I ou L no lugar de 1 e O no lugar de 0; e rejeita qualquer símbolo trocado ou par de vizinhos invertido. Um IPv4 sem codificar também vale, com ou sem porta.

Para compilar e executar apenas estas suítes, use os alvos `ae_network_compression_tests` e `ae_network_room_code_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_network_compression_tests ae_network_room_code_tests --parallel
ctest --test-dir Build -R '^network[.](compression|room_code)' --output-on-failure --no-tests=error
```

`network.compression.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL`: uma suíte que não pode falhar não prova nada.

[CompressionTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/CompressionTests.cpp) · [RoomCodeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/RoomCodeTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="transporte-en-la-red-local" aria-hidden="true"></span>

### Transporte na rede local

Três suítes verificam o transporte da rede local:

- `network.transport`, doze casos: um anfitrião e três convidados por TCP com portas efêmeras; mensagens diretas e difundidas, um quarto convidado rejeitado e seu número reutilizado, expulsões e fechamento de sala; limites de tamanho, filas transbordadas, prazos, quadros cortados ou juntos, saudações de outra versão e um orçamento de mensagens por `Update`.
- `network.discovery`, sete casos: a lista de salas, com anúncios por UDP só para `127.0.0.1`. Uma sala aparece com o que anuncia, envelhece e é esquecida após 3 s, a de outro jogo não aparece e os datagramas inválidos são ignorados.
- `network.port_mapping`, nove casos contra um roteador UPnP falso no próprio processo: abrir a porta e removê-la ao fechar, um roteador que recusa, um sem serviço de conexão, nenhum roteador, um IP “público” de CGNAT que avisa que pela internet não se entra, e as faixas de endereços privados.

Para compilar e executar apenas estas suítes, use os alvos `ae_network_transport_tests`, `ae_network_discovery_tests` e `ae_network_port_mapping_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_network_transport_tests ae_network_discovery_tests ae_network_port_mapping_tests --parallel
ctest --test-dir Build -R '^network[.](transport|discovery|port_mapping)$' --output-on-failure --no-tests=error
```

As três são `headless` e levam o rótulo `lan`.

[TransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/TransportTests.cpp) · [DiscoveryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/DiscoveryTests.cpp) · [PortMappingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/PortMappingTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="punto-de-encuentro" aria-hidden="true"></span>

### Ponto de encontro

Três suítes verificam o `ae-rooms`, o ponto de encontro onde as salas são publicadas e pelo qual suas mensagens são retransmitidas:

- `network.room_protocol`: o protocolo sem sockets, com seus quadros, as saudações de cada papel, cada mensagem de ida e volta, os textos e códigos de sala, e corpos aleatórios que nunca quebram nada.
- `network.room_server`: o servidor no próprio processo, com relógios injetados e clientes TCP feitos à mão. Publica e lista salas sem nunca mostrar endereços, portas nem segredos; oculta as privadas, pagina em uma ordem estável e retransmite entre números de participante; e cobre a falsificação de identidade, as saídas, as expulsões, o segredo da sala e os limites de cada papel.
- `tools.room_server_cli`: as opções da linha de comando do `ae-rooms` e seu comando `probe` contra um servidor de verdade em outra thread, com uma sala publicada, sem servidor e com um jogo que não serve.

Para compilar e executar apenas estas suítes, use os alvos `ae_network_room_protocol_tests`, `ae_room_server_tests` e `ae_room_cli_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_network_room_protocol_tests ae_room_server_tests ae_room_cli_tests --parallel
ctest --test-dir Build -R '^(network[.]room_(protocol|server)|tools[.]room_server_cli)' --output-on-failure --no-tests=error
```

Tudo escuta e conecta em `127.0.0.1`, e em `127.0.0.2` para simular outro IPv4. `network.room_server.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL`.

[RoomProtocolTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/RoomProtocolTests.cpp) · [ServerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/RoomServer/ServerTests.cpp) · [CliTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/RoomServer/CliTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="transporte-por-el-punto-de-encuentro" aria-hidden="true"></span>

### Transporte pelo ponto de encontro

Duas suítes fazem o dono e os convidados passarem por um `ae-rooms` de verdade, no próprio processo:

- `network.relay_transport`, oito casos: uma sala com três convidados; saídas e expulsões com os mesmos motivos que na rede local; as recusas ao entrar; o fechamento do ponto de encontro em plena partida; a lista de salas públicas e privadas; uma fila cheia que não perde mensagens em silêncio; os sinais de vida que mantêm as conexões caladas ativas; e um equipamento que não é um ponto de encontro.
- `network.transport_parity`: o mesmo roteiro, conduzido só como `Transport`, dá os mesmos eventos, números, mensagens, motivos e resultados, na mesma ordem, pela rede local e pelo ponto de encontro.

Para compilar e executar apenas estas suítes, use os alvos `ae_network_relay_transport_tests` e `ae_network_transport_parity_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_network_relay_transport_tests ae_network_transport_parity_tests --parallel
ctest --test-dir Build -R '^network[.](relay_transport|transport_parity)' --output-on-failure --no-tests=error
```

Têm um limite de 300 s. `network.relay_transport.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL`.

[RelayTransportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/RelayTransportTests.cpp) · [TransportParityTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Network/TransportParityTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="preferencias-y-distribuciones-del-editor" aria-hidden="true"></span>

### Preferências e layouts do editor

As suítes do editor só existem com `AE_BUILD_EDITOR` e compilam os módulos que testam. Estas três não abrem nenhuma janela:

- `editor.preferences`: a pasta do editor, que é `AE_EDITOR_HOME` ou, sem ela, `AwesomeEngine/Editor` dentro da pasta do usuário, e `preferences.json`. A primeira inicialização não cria nada, salvar não deixa temporários nem bloqueios, as chaves de outra versão sobrevivem, um arquivo danificado é posto de lado em vez de ser sobrescrito, e um de um editor mais novo não é tocado.
- `editor.layout`: os layouts com nome e a sessão, em ida e volta exata e com arquivos de nome ASCII que nunca são nomes reservados do Windows, e o layout padrão, sobre um Dear ImGui sem janela nem OpenGL.
- `editor.monitor_layout`, dez casos: ao salvar, é anotado o monitor de cada painel fora da janela principal, e ao voltar cada painel segue seu monitor se ele mudou de lugar ou passa para a principal se ele já não está.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_preferences_tests`, `ae_editor_layout_tests` e `ae_editor_monitor_layout_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_preferences_tests ae_editor_layout_tests ae_editor_monitor_layout_tests --parallel
ctest --test-dir Build -R '^editor[.](preferences|layout|monitor_layout)' --output-on-failure --no-tests=error
```

As três são `headless`. `editor.layout.detects_failure` força uma falha com `AE_TEST_FORCE_FAIL`.

[PreferencesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/PreferencesTests.cpp) · [LayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/LayoutTests.cpp) · [MonitorLayoutTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/MonitorLayoutTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="entrada-cursor-y-textos-del-editor" aria-hidden="true"></span>

### Entrada, cursor e textos do editor

Cinco suítes sem janela verificam o que o editor recebe e mostra:

- `editor.input`: a tradução do mouse, da roda, do teclado e do foco do SFML para o Dear ImGui, também com painéis fora da principal, arrastos que saem da janela e janelas destruídas com o mouse em cima.
- `editor.game_input`, oito casos: para onde vai cada evento com um jogo hospedado. Sem foco de jogo, nada chega ao jogo; um clique na vista dá esse foco, o teclado passa então a ir só para o jogo e sem repetições, o controle só conta a partir da janela principal, e Shift+F1 devolve o foco ao editor.
- `editor.cursor`: a imagem do cursor do motor, desenhada na CPU a partir do ícone real do motor, com a mesma ponta que o cursor do jogo.
- `editor.fonts`: as duas fontes do editor cobrem todos os textos da sua interface.
- `editor.console`: a “Consola” mantém as mensagens em ordem, descarta as mais antigas quando enche, filtra por nível e por texto, e recebe o que o registro do motor escreve, também a partir de várias threads, sem perder nem repetir nada.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_input_tests`, `ae_editor_game_input_tests`, `ae_editor_cursor_tests`, `ae_editor_fonts_tests` e `ae_editor_console_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_input_tests ae_editor_game_input_tests ae_editor_cursor_tests ae_editor_fonts_tests ae_editor_console_tests --parallel
ctest --test-dir Build -R '^editor[.](input|game_input|cursor|fonts|console)$' --output-on-failure --no-tests=error
```

As cinco são `headless`.

[InputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/InputTests.cpp) · [GameInputTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/GameInputTests.cpp) · [CursorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/CursorTests.cpp) · [FontsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/FontsTests.cpp) · [ConsoleTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ConsoleTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="ventanas-del-editor" aria-hidden="true"></span>

### Janelas do editor

Quatro testes abrem a janela real do editor e a conduzem com mensagens publicadas nela, sem precisar do foco nem mover o mouse de quem usa o computador:

- `editor.frame`: a primeira inicialização com o layout padrão e um único cursor; acoplar um painel nas cinco zonas de outro; salvar um layout próprio; reduzir a janela ao mínimo; mudar a escala do texto em “Preferencias”; e iniciar com arquivos danificados. `editor.frame.single_window` repete o percurso com os painéis limitados à janela principal.
- `editor.viewports`: desacoplar um painel em sua própria janela, que continua respondendo ao mouse e ao teclado; redimensioná-lo, acoplar outro dentro e minimizar a principal; e desacoplar e acoplar cinquenta vezes sem que cresçam as janelas, os objetos do sistema, as texturas nem a memória.
- `editor.monitors`: os painéis fora da principal voltam ao seu monitor, ou à principal se o monitor deles já não está; com um único monitor, a sessão simula o que falta ou o que mudou de lugar.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_frame_tests`, `ae_editor_viewports_tests` e `ae_editor_monitors_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_frame_tests ae_editor_viewports_tests ae_editor_monitors_tests --parallel
ctest --test-dir Build -R '^editor[.](frame|viewports|monitors)' --output-on-failure --no-tests=error
```

Só existem no Windows, levam os rótulos `integration` e `graphics` e rodam uma de cada vez (`RUN_SERIAL`), com um limite de 300 s. `editor.frame.single_window` só existe com `AE_EDITOR_MULTIVIEWPORT`, ativada por padrão no Windows; com ela desligada, `editor.viewports` verifica que os painéis não saem da principal.

[FrameTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/FrameTests.cpp) · [ViewportsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ViewportsTests.cpp) · [MonitorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/MonitorsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="gestor-de-proyectos-y-editores-de-raíz" aria-hidden="true"></span>

### Gerenciador de projetos e editores de raiz

Cinco suítes cobrem o gerenciador com que o `AwesomeEditor` inicia e o editor de cada raiz:

- `editor.project_store`, sem janela: `projects.json`, com dois processos que escrevem ao mesmo tempo, arquivos danificados e versões futuras; o estado de cada raiz; e a inclusão de uma raiz existente sem modificá-la.
- `editor.create_wizard`, sem janela: o assistente “Nuevo proyecto” cria o mesmo, byte a byte, que `ae-project create` com as mesmas opções, mostra o plano de `ae-project plan` e mostra cada conflito com arquivo e campo antes de gravar.
- `editor.projects`, com janela: a primeira inicialização só com o gerenciador, adicionar raízes, criar um jogo com o assistente usando o mouse e o teclado, e abrir o editor da raiz criada.
- `editor.root_editors`: o gerenciador compila só `<projeto>_editor`, abre-o em seu próprio processo, traz para a frente se já estiver aberto e o reabre após “Compilar y reabrir”; um erro de compilação, um cancelamento ou uma pasta ocupada não abrem nada.
- `editor.root_editor`, com janela: o editor de uma raiz inicia com sua raiz aberta e sem o gerenciador, salva sua sessão à parte e recupera seu layout ao ser reaberto.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_project_store_tests`, `ae_editor_create_wizard_tests`, `ae_editor_projects_tests`, `ae_editor_root_editors_tests` e `ae_editor_root_editor_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_project_store_tests ae_editor_create_wizard_tests ae_editor_projects_tests ae_editor_root_editors_tests ae_editor_root_editor_tests --parallel
ctest --test-dir Build -R '^editor[.](project_store|create_wizard|projects|root_editors|root_editor)$' --output-on-failure --no-tests=error
```

As duas primeiras são `headless` e são compiladas em qualquer sistema; as demais só existem no Windows. Em `editor.projects` e `editor.root_editors`, um simulador faz o papel do CMake e do editor da raiz.

[ProjectStoreTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ProjectStoreTests.cpp) · [CreateWizardTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/CreateWizardTests.cpp) · [ProjectsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ProjectsTests.cpp) · [RootEditorsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/RootEditorsTests.cpp) · [RootEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/RootEditorTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="explorador-contenido-y-detalles" aria-hidden="true"></span>

### Painéis Explorador, Contenido e Detalles

Quatro suítes cobrem os painéis com que se percorre uma raiz:

- `editor.file_tree`, sem janela: a árvore da raiz agrupada por jogo, sem faltar nem sobrar nenhum arquivo em relação ao disco, sem a compilação nem os internos do gerador, sem seguir links e com a base do motor à parte, somente leitura.
- `editor.asset_index`, sem janela: a origem de cada asset, os filtros, uma prévia fiel ao arquivo, importar e atribuir com o protocolo de escritores e mudar o menu de um jogo, sem nunca gravar fora da raiz.
- `editor.explorer`, com janela: o mesmo de ponta a ponta, com a prévia de texturas, sons, músicas e fontes e um arquivo adicionado de fora que aparece sem reiniciar. Com `AE_TEST_DEMOS_ROOT`, percorre também uma cópia dos nove jogos do AwesomeDemos.
- `editor.details`, com janela: o que foi escrito em “Detalles” sem salvar sobrevive enquanto outro escritor muda a raiz, e um choque entre a leitura e a escrita não sobrescreve nada e pode ser repetido.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_file_tree_tests`, `ae_editor_asset_index_tests`, `ae_editor_explorer_tests` e `ae_editor_details_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_file_tree_tests ae_editor_asset_index_tests ae_editor_explorer_tests ae_editor_details_tests --parallel
ctest --test-dir Build -R '^editor[.](file_tree|asset_index|explorer|details)$' --output-on-failure --no-tests=error
```

As duas primeiras são `headless`; as de janela só existem no Windows e rodam uma de cada vez (`RUN_SERIAL`).

[FileTreeTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/FileTreeTests.cpp) · [AssetIndexTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/AssetIndexTests.cpp) · [ExplorerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ExplorerTests.cpp) · [DetailsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/DetailsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="eliminar-sin-perder-nada" aria-hidden="true"></span>

### Excluir sem perder nada

Duas suítes verificam que limpar, remover e excluir não perdem o que não devem:

- `editor.delete_guards`, oito casos sem janela: as sete proteções de “Eliminar del disco”, cada uma com sua causa; com uma proteção que falha ou um nome mal digitado, nenhum arquivo é tocado; o Git avisa de mudanças sem commit ou sem remoto; “Limpiar la compilación” apaga `Build` e devolve `Save.json`, os slots e as capturas com os mesmos bytes; e “Quitar de la lista” só toca `projects.json`.
- `editor.root_actions`, com janela: o mesmo a partir do gerenciador, uma raiz aberta em um editor que não se deixa excluir, e retirar um jogo em “Detalles” e devolvê-lo pelo “Explorador”, também após uma retirada interrompida.

Com `AE_TEST_RECYCLE_BIN=1`, as duas enviam também uma raiz de teste para a Lixeira do Windows e a restauram a partir dela.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_delete_guards_tests` e `ae_editor_root_actions_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_delete_guards_tests ae_editor_root_actions_tests --parallel
ctest --test-dir Build -R '^editor[.](delete_guards|root_actions)$' --output-on-failure --no-tests=error
```

`editor.delete_guards` é `headless`; `editor.root_actions` só existe no Windows e roda sozinha (`RUN_SERIAL`).

[DeleteGuardsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/DeleteGuardsTests.cpp) · [RootActionsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/RootActionsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="compilar-y-ejecutar-desde-el-editor" aria-hidden="true"></span>

### Compilar e executar a partir do editor

Três suítes cobrem como o editor inicia ferramentas e processos:

- `editor.process_runner`, sem janela, com um processo filho de teste que faz o papel do CMake, do CTest e do jogo: chega toda a saída, também com acentos; cancelar encerra a árvore inteira; os erros do GCC, do Clang e do MSVC são lidos com seu arquivo e sua linha; é nomeada exatamente a ferramenta que falta; e uma compilação lenta rejeita a segunda.
- `editor.dialog_thread`: os diálogos do sistema rodam em uma thread STA própria enquanto a thread do editor, em MTA, continua respondendo mensagens; nenhuma janela fica visível.
- `editor.build`, com janela e com o simulador do CMake: compilar a partir do painel, jogar em uma janela à parte, os testes da raiz, um erro que abre seu arquivo na linha, uma compilação longa que não bloqueia a interface e a falta do Ninja. Com `AE_TEST_REAL_BUILD=1` e `AE_TEST_DEPS_DIR`, repete o percurso com as ferramentas de verdade sobre uma raiz recém-criada.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_process_runner_tests`, `ae_editor_dialog_thread_tests` e `ae_editor_build_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_process_runner_tests ae_editor_dialog_thread_tests ae_editor_build_tests --parallel
ctest --test-dir Build -R '^editor[.](process_runner|dialog_thread|build)$' --output-on-failure --no-tests=error
```

As três só existem no Windows, onde o editor encerra a árvore de processos com objetos de trabalho.

[ProcessRunnerTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/ProcessRunnerTests.cpp) · [DialogThreadTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/DialogThreadTests.cpp) · [BuildTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/BuildTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="muestras-opcionales" aria-hidden="true"></span>

### Exemplos opcionais

Duas suítes cobrem as demos que o editor oferece para baixar:

- `editor.samples`, sem janela: o manifesto do motor fixa cada demo por tag e commit; o download por git ou por arquivo compactado é verificado com remotos locais (`file://`), e um hash alterado, um remoto que não existe, uma queda de rede ou um cancelamento não deixam nada pela metade.
- `editor.samples_ui`, com janela: o cartão de boas-vindas e seu “No volver a preguntar”, a aba “Muestras”, baixar, abrir, compilar e jogar o exemplo com o simulador, e removê-lo como qualquer raiz.

Com `AE_TEST_NETWORK=1`, as duas usam também as demos de verdade do GitHub, fixadas na tag `v1.0.1`; `editor.samples_ui` precisa ainda de `AE_TEST_REAL_BUILD=1` e `AE_TEST_DEPS_DIR` para chegar ao menu delas. Sem essas variáveis, nada sai para a internet.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_samples_tests` e `ae_editor_samples_ui_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_samples_tests ae_editor_samples_ui_tests --parallel
ctest --test-dir Build -R '^editor[.]samples' --output-on-failure --no-tests=error
```

Só existem no Windows e têm um limite de 300 s.

[SamplesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/SamplesTests.cpp) · [SamplesUiTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/SamplesUiTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="vista-de-juego-y-paneles-de-los-sistemas" aria-hidden="true"></span>

### Vista de jogo e painéis dos sistemas

Três suítes cobrem o jogo hospedado no editor e os painéis que leem o motor:

- `editor.game_view`, vinte casos com o jogo de teste Probe: a vista no seu painel a 1:1, sem esticar; a barra de reprodução, em que cada passo é exatamente um `Update`; o foco de jogo, que um clique na vista dá e Shift+F1 devolve; o cursor, Alt+Enter, o seletor de cena, a vista em um painel fora da principal e a cena que a sessão salva.
- `editor.system_views`, sem janela: o que os painéis calculam —percentis de frame, controles em palavras, carregamentos com falha, mudanças no `Save.json`— e o rascunho de “Ajustes del proyecto”, que regrava `Content/Config.json` igual, muda só a linha editada e rejeita um valor inválido com arquivo, campo e causa.
- `editor.system_panels`: os painéis de “Depuración” leem ao vivo e mudam o jogo pela API pública; “Guardado” não grava sem confirmar, e ao fechar nenhum `Save.json` muda sem uma ação explícita.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_game_view_tests`, `ae_editor_system_views_tests` e `ae_editor_system_panels_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_game_view_tests ae_editor_system_views_tests ae_editor_system_panels_tests --parallel
ctest --test-dir Build -R '^editor[.](game_view|system_views|system_panels)' --output-on-failure --no-tests=error
```

`editor.system_views` é `headless` e tem sua variante `detects_failure`; as outras duas só existem no Windows, rodam na pasta do editor da raiz de teste e deixam o `Content/` dela como estava.

[GameViewTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/GameViewTests.cpp) · [SystemViewsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/SystemViewsTests.cpp) · [SystemPanelsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/SystemPanelsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="editor-de-niveles" aria-hidden="true"></span>

### Editor de níveis

Quatro suítes cobrem a edição de níveis sobre a raiz de teste Isla, um jogo `level-2d`:

- `editor.level_commands`, sem janela: cada comando é desfeito e refeito, e desfazer todos dá os bytes de partida; um comando que deixaria o nível inválido não entra; mudar de pai mantém a pose no mundo; um arrasto deixa um único comando; e copiar, colar, os prefabs e os arquivos de nível não sobrescrevem nada, porque o que é posto de lado vai para `.ae-trash` com seus bytes.
- `editor.level_picking`, sem janela: a câmera livre, que faz a mesma conta que o SFML; a seleção do objeto visível mais alto com um pixel de tolerância; a seleção por retângulo; as camadas ocultas ou bloqueadas; a câmera primária; e os manipuladores de mover, girar e escalar.
- `editor.level_editor`, com janela: o percurso inteiro da edição; salvar, jogar e parar sem mudar o nível em edição; e a vista de edição, que coincide com o primeiro frame do jogo.
- `editor.level_tools`, com janela: prefabs, camadas, câmera, marcadores, disparadores e texturas, e um jogo que usa a câmera editada, encontra os marcadores e percebe a zona.

Para compilar e executar apenas estas suítes, use os alvos `ae_editor_level_commands_tests`, `ae_editor_level_picking_tests`, `ae_editor_level_editor_tests` e `ae_editor_level_tools_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_editor_level_commands_tests ae_editor_level_picking_tests ae_editor_level_editor_tests ae_editor_level_tools_tests --parallel
ctest --test-dir Build -R '^editor[.]level_' --output-on-failure --no-tests=error
```

As duas primeiras são `headless` e têm sua variante `detects_failure`; as de janela só existem no Windows, trabalham sobre uma cópia da raiz de teste e rodam uma de cada vez (`RUN_SERIAL`).

[LevelCommandsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/LevelCommandsTests.cpp) · [LevelPickingTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/LevelPickingTests.cpp) · [LevelEditorTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/LevelEditorTests.cpp) · [LevelToolsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/Editor/LevelToolsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="dibujo-en-characterlab" aria-hidden="true"></span>

### Desenho no CharacterLab

O CharacterLab fica em `Tools/CharacterLab`, e suas suítes só existem com o editor. Sete cobrem o desenho e o espaço de trabalho:

- `characterlab.document`: a imagem RGBA, as camadas e sua composição, o histórico limitado aos últimos sessenta e quatro passos, as transações, Base64 com os vetores da RFC 4648 e os textos.
- `characterlab.drafts`: os rascunhos, com bytes canônicos, leitura estrita com um diagnóstico por causa, nomes válidos e salvamento atômico.
- `characterlab.raster` e `characterlab.painter`: linhas sem falhas, formas, pincel, preenchimento, espelho, seleções, laço, transformações e área de transferência; cada traço é um passo que se desfaz.
- `characterlab.palettes`: paletas próprias, do GIMP e `.hex`, e imagens PNG de ida e volta.
- `characterlab.workbench`: a sessão com a raiz, com seu catálogo validado pelo Character System, o salvamento automático após dois segundos sem tocar no desenho e as trocas de projeto ou de raiz, que salvam e fecham o que está aberto.
- `characterlab.workspace`, com janela: o espaço de trabalho “Personajes” do editor, conduzido com cliques publicados na sua janela, do “Lienzo” e das “Capas” à mesa de importação, aos rigs, à linha do tempo e às perspectivas.

Para compilar e executar apenas estas suítes, use os alvos `ae_characterlab_document_tests`, `ae_characterlab_drafts_tests`, `ae_characterlab_raster_tests`, `ae_characterlab_painter_tests`, `ae_characterlab_palettes_tests`, `ae_characterlab_workbench_tests` e `ae_characterlab_workspace_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characterlab_document_tests ae_characterlab_drafts_tests ae_characterlab_raster_tests ae_characterlab_painter_tests ae_characterlab_palettes_tests ae_characterlab_workbench_tests ae_characterlab_workspace_tests --parallel
ctest --test-dir Build -R '^characterlab[.](document|drafts|raster|painter|palettes|workbench|workspace)$' --output-on-failure --no-tests=error
```

Todas são `headless`, exceto `characterlab.workspace`, que só existe no Windows, roda sozinha (`RUN_SERIAL`) e tem um limite de 300 s.

[DocumentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/DocumentTests.cpp) · [DraftTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/DraftTests.cpp) · [RasterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/RasterTests.cpp) · [PainterTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PainterTests.cpp) · [PaletteTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PaletteTests.cpp) · [WorkbenchTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/WorkbenchTests.cpp) · [WorkspaceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/WorkspaceTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="piezas-de-characterlab" aria-hidden="true"></span>

### Peças do CharacterLab

Quatro suítes cobrem como uma peça nasce e é publicada:

- `characterlab.import`: a mesa de importação corta uma folha em células, mantém o pé de cada pivô ao recortar, rotula e distribui as células e prepara um catálogo candidato que o Character System valida. Uma folha sintética com a forma da folha de unidades do Plaguefront chega até a composição do motor sem que a arte dela entre no repositório.
- `characterlab.publish`: publicar cria uma versão nova e imutável do catálogo, validada pelo Character System, e muda só `characterCatalog` no descritor com o protocolo de escritores; outro escritor fora de hora não sobrescreve nada, e sem `character-2d` em `enable` nada é publicado.
- `characterlab.parts`: a ficha de uma peça, com sua identidade, sua cobertura e quem a usa; editar metadados ou arte com o mesmo `partId` é PATCH ou MINOR, e a arte volta à mesa idêntica.
- `characterlab.assembly`: a peça por camadas do desenho, com sua ordem, e a vista montada com as outras peças da definição ativa, com variante e canal tingível; tudo é reaberto em outra sessão com os mesmos bytes.

Para compilar e executar apenas estas suítes, use os alvos `ae_characterlab_import_tests`, `ae_characterlab_publish_tests`, `ae_characterlab_parts_tests` e `ae_characterlab_assembly_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characterlab_import_tests ae_characterlab_publish_tests ae_characterlab_parts_tests ae_characterlab_assembly_tests --parallel
ctest --test-dir Build -R '^characterlab[.](import|publish|parts|assembly)$' --output-on-failure --no-tests=error
```

As quatro são `headless`. Com `AE_TEST_PLAGUEFRONT_UNITS`, `characterlab.import` ensaia também com uma cópia da folha real de unidades do Plaguefront.

[ImportTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/ImportTests.cpp) · [PublishTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PublishTests.cpp) · [PartTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PartTests.cpp) · [AssemblyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/AssemblyTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="apariencias-y-equipo" aria-hidden="true"></span>

### Aparências e equipamento

Três suítes cobrem o que um personagem veste:

- `characterlab.appearance`: o que pode ir em cada slot; a aparência inicial, com a reserva do slot obrigatório; as mudanças, que só se aplicam ao validar com “Aplicar”; as rejeições, que nomeiam o slot e a regra; dois atores independentes sobre o mesmo catálogo; e as peças aceitas em uma definição sem que nada chegue a `Content/`.
- `characterlab.saved`: a aparência aplicada é salva em um slot do SaveManager por projeto e nome, só com IDs lógicos, é reaberta com os mesmos bytes e migra de versão de forma explícita, sobre uma cópia e sem gravar nada até ser aceita.
- `characterlab.equipment`: a lanterna montada a partir do CharacterLab, o equipamento trocado no meio de um ataque sem repetir o golpe, e arma, escudo, armadura e capacete em seus sockets com a ordem de cada vista.

Para compilar e executar apenas estas suítes, use os alvos `ae_characterlab_appearance_tests`, `ae_characterlab_saved_tests` e `ae_characterlab_equipment_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characterlab_appearance_tests ae_characterlab_saved_tests ae_characterlab_equipment_tests --parallel
ctest --test-dir Build -R '^characterlab[.](appearance|saved|equipment)$' --output-on-failure --no-tests=error
```

As três são `headless`.

[AppearanceTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/AppearanceTests.cpp) · [SavedTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/SavedTests.cpp) · [EquipmentTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/EquipmentTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="rigs-y-animación-en-characterlab" aria-hidden="true"></span>

### Rigs e animação no CharacterLab

Seis suítes cobrem o esqueleto e o movimento:

- `characterlab.rigs`: o rig em edição, com seu esqueleto, suas poses e as amplitudes que o arrasto respeita, seu rascunho na raiz, a verificação com o Character System e sua publicação como `rigs2d`.
- `characterlab.rigparts`: as peças sobre o rig, com o socket e a camada de cada fragmento, o que elas cobrem, um desenho por quadro e as uniões, que aparecem abertas antes de validar.
- `characterlab.rigtemplates`: um rig feito com as operações do painel, salvo como modelo e aplicado a duas definições; editar um derivado não toca no modelo, e outra revisão não é compatível.
- `characterlab.pieces`: um modelo de rig lateral a partir de peças separadas, com sockets onde elas se tocam, camadas de cruzamento onde uma passa na frente da outra e o hash de cada arquivo de origem; o compositor do motor reproduz cada quadro pixel a pixel, e também seu espelho.
- `characterlab.timeline`: a linha do tempo, com clipes, quadros, marcas, movimento e trilhas de peça, e um personagem de teste com cinco ações em oito vistas que o ator do jogo amostra igual à prévia; três sabotagens —um joelho ao contrário, uma união aberta e um pé que escorrega— são detectadas.
- `characterlab.cliptemplates`: a caminhada, salva como modelo de clipe e derivada em outro personagem compatível, que a reproduz; editar a derivada não toca no modelo.

Para compilar e executar apenas estas suítes, use os alvos `ae_characterlab_rigs_tests`, `ae_characterlab_rigparts_tests`, `ae_characterlab_rigtemplates_tests`, `ae_characterlab_pieces_tests`, `ae_characterlab_timeline_tests` e `ae_characterlab_cliptemplates_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characterlab_rigs_tests ae_characterlab_rigparts_tests ae_characterlab_rigtemplates_tests ae_characterlab_pieces_tests ae_characterlab_timeline_tests ae_characterlab_cliptemplates_tests --parallel
ctest --test-dir Build -R '^characterlab[.](rigs|rigparts|rigtemplates|pieces|timeline|cliptemplates)$' --output-on-failure --no-tests=error
```

As seis são `headless`. Com `AE_TEST_PIECES_RECIPE`, `characterlab.pieces` lê também uma receita de fora do repositório.

[RigTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/RigTests.cpp) · [RigPartsTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/RigPartsTests.cpp) · [RigTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/RigTemplateTests.cpp) · [PiecesTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PiecesTests.cpp) · [TimelineTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/TimelineTests.cpp) · [ClipTemplateTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/ClipTemplateTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)

<span id="biblioteca-perspectivas-y-maniquíes" aria-hidden="true"></span>

### Biblioteca, perspectivas e manequins

Quatro suítes percorrem o fluxo inteiro entre jogos:

- `characterlab.library`: um jogo publica um pacote compartilhado com uma peça e seus modelos; outros dois inserem a peça por importação declarada, os modelos por cópia com sua procedência e uma paleta, e quando o pacote é atualizado cada um decide quando passar para a versão nova.
- `characterlab.perspectives`: as variantes zenital, isométrica e lateral de uma família, cada uma com seu rig, sua definição e seu clipe; a arte de uma não vale em outra, o equipamento cai no lugar certo em cada vista e um jogo que só linka o motor carrega as três.
- `characterlab.mannequins`: o roteiro monta do zero os manequins de teste do motor; o Character System valida suas peças e ações, cada quadro composto pelo motor pinta algo e cabe na sua tela, e repetir a montagem dá os mesmos bytes, os do pacote que acompanha o motor.
- `characterlab.journey`: os onze passos de ponta a ponta com dois jogos `minimal@1`, uma versão publicada enquanto `add-part` roda e a cena de cada jogo em seu próprio processo, que só linka o motor.

Para compilar e executar apenas estas suítes, use os alvos `ae_characterlab_library_tests`, `ae_characterlab_perspectives_tests`, `ae_characterlab_mannequins_tests` e `ae_characterlab_journey_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_characterlab_library_tests ae_characterlab_perspectives_tests ae_characterlab_mannequins_tests ae_characterlab_journey_tests --parallel
ctest --test-dir Build -R '^characterlab[.](library|perspectives|mannequins|journey)$' --output-on-failure --no-tests=error
```

`characterlab.library` e `characterlab.mannequins` são `headless`; `characterlab.perspectives` e `characterlab.journey` iniciam processos e levam o rótulo `integration`.

[LibraryTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/LibraryTests.cpp) · [PerspectiveTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/PerspectiveTests.cpp) · [MannequinTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/MannequinTests.cpp) · [JourneyTests.cpp](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CharacterLab/JourneyTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9d63e66fe1ebdda8a58a32a817ebcc5a048cdacf/Tests/CMakeLists.txt)
