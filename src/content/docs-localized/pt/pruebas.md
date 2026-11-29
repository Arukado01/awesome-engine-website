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

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/Core/CollisionTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/61a3244690f7763d41a8f0ba6f0f2ac3deb53ee2/Tests/CMakeLists.txt)

<span id="animación-de-sprites" aria-hidden="true"></span>

### Animação de sprites

Dez casos cobrem o estado inicial, o avanço de quadros, o ciclo completo, o término do modo `Once`, a pausa e a retomada, o reinício, o cancelamento do avanço por um callback, o retângulo de cada quadro, os parâmetros inválidos e a mudança de modo.

Para compilar e executar apenas esta suíte, use o alvo `ae_sprite_animator_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_sprite_animator_tests --parallel
ctest --test-dir Build -R '^core[.]sprite_animator$' --output-on-failure --no-tests=error
```

`core.sprite_animator` verifica os dez casos sem abrir uma janela: reproduz nos modos `Loop` e `Once`, conserva a fração de quadro em pausa, ignora durações ou velocidades inválidas e calcula o retângulo do quadro ativo com `FrameRect`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/Core/SpriteAnimatorTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/34702d1447e3252b156df7e71cda3030dd80cdf9/Tests/CMakeLists.txt)

<span id="guardado-y-persistencia" aria-hidden="true"></span>

### Salvamento e persistência

Vinte e três casos verificam o SaveManager, cada um em seu próprio diretório temporário:

- **Chaves:** a inicialização sem arquivo ou com um arquivo vazio, as chaves conservadas ao modificar e a remoção entre várias chaves. Apagar a última chave e `Clear` persistem ao reabrir.
- **Escrita:** `Flush` grava no momento e não toca no disco quando não há alterações pendentes. Um `Save.json` no formato anterior é regravado igual, byte a byte.
- **Falhas:** um `Save.json` danificado, truncado ou que não contém um objeto é conservado sem ser sobrescrito, e o arquivo temporário deixado por um encerramento abrupto nunca é lido. Se não for possível gravar o temporário ou se o bloqueio estiver ocupado, o salvamento anterior permanece intacto. Um texto que não é UTF-8 retorna um erro sem fechar o programa.
- **Slots:** documentos com versão separados do `Save.json`, versões antigas e futuras, slots danificados, bloqueio por slot e nomes não aceitos. O último caso verifica que, com outra pasta raiz, tudo é salvo dentro dela.

Dois casos só são compilados no Windows: uma substituição que falha porque o arquivo é somente leitura ou está aberto em outro programa, e um `Save.json` que existe, mas não pode ser lido. Em ambos, o arquivo anterior é conservado.

Para compilar e executar apenas esta suíte, use o alvo `ae_save_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_save_manager_tests --parallel
ctest --test-dir Build -R '^core[.]save_manager$' --output-on-failure --no-tests=error
```

`core.save_manager` verifica os casos sem abrir uma janela e nunca toca no seu `Content/Save.json` real.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/Core/SaveManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/e51fb6036659ba4ee581fa02d4f8cfaf613b4cf0/Tests/CMakeLists.txt)

<span id="configuración-del-motor" aria-hidden="true"></span>

### Configuração do motor

Cinco casos verificam o carregamento do `Config.json` por meio de fixtures escolhidos com a variável `AE_CONFIG_CASE`: o cenário `valid` cobre um arquivo completo com dois jogos e limite de 60 FPS; o cenário `minimal` confirma os valores padrão, incluindo 120 FPS e cursor de 24 px; `invalid` lê um JSON truncado: o diagnóstico indica onde ele quebra e a inicialização não lança exceção; `types` gera um diagnóstico por campo com o nome e a causa, e mantém o que é válido; e `missing` inicia sem `Config.json`: um diagnóstico indica o caminho e o motor usa os valores padrão. Nos cinco, a entrada que o registro gerado acrescenta —aqui um dublê, `ProjectRegistryStub.cpp`— fica no menu depois das de `Config.json`.

Para compilar e executar apenas esta suíte, use o alvo `ae_engine_config_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Os cinco casos rodam sem abrir uma janela. Cada um lê o `Content/Config.json` de sua pasta em `Tests/Fixtures/Config`, exceto `missing`, que inicia na raiz dessa pasta, onde não há `Content/`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/Core/EngineConfigTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/5a74e229e179b52c433e2e18289c1ec772835285/Tests/CMakeLists.txt)

<span id="caché-de-recursos" aria-hidden="true"></span>

### Cache de recursos

Quatro casos verificam o ResourceManager com arquivos preparados em um diretório temporário:

- Uma textura ausente ou danificada retorna `nullptr` a cada tentativa e é carregada assim que o arquivo é reparado.
- O mesmo nome sempre entrega o mesmo ponteiro, mesmo depois de dezenas de outras texturas, e uma textura em cache não volta a ler o disco.
- As fontes cumprem o mesmo contrato e continuam gerando glifos depois de entrar no cache.
- Os sons, que já tentavam novamente as cargas que falharam, continuam cobertos como teste de regressão.

Para compilar e executar apenas esta suíte, use o alvo `ae_resource_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_resource_manager_tests --parallel
ctest --test-dir Build -R '^core[.]resource_manager$' --output-on-failure --no-tests=error
```

Diferentemente das outras suítes, `core.resource_manager` cria texturas e glifos com OpenGL. Por isso, leva os rótulos `integration` e `graphics` em vez de `headless`. Para executar apenas os testes `headless`, que não precisam de gráficos, filtre por rótulo:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)

<span id="entrada-y-flancos" aria-hidden="true"></span>

### Entrada e flancos

Dezenove casos verificam o InputManager sem abrir uma janela:

- **Flancos:** `Pressed` continua significando o nível atual de qualquer controle vinculado; manter pressionado dispara um único flanco, soltar dispara o de saída, e um pressionar e soltar entre dois frames é observado. Vários pressionamentos no mesmo frame emitem a ação uma só vez, e com duas teclas vinculadas a segunda não repete o flanco enquanto a primeira segue pressionada.
- **Dispositivos:** mouse e controle geram flancos com seus eventos, igual ao teclado; desconectar o controle com o botão pressionado solta a ação, e os eixos geram flancos ao cruzar o limite nos dois sentidos.
- **Roda:** os giros de roda do frame se somam, vertical e horizontal ficam separados, e tudo volta a zero no frame seguinte.
- **Pausa:** com o menu aberto ou sem foco tudo responde em neutro e o que chega não é guardado; ao voltar, um pressionamento novo sim é um flanco, e soltar durante a pausa nunca é. Repetir `SetPaused` com o mesmo valor não apaga nada.
- **Vínculos:** vincular um controle que já está pressionado não gera um flanco falso, um controle sem vínculo não ativa nada, e `Clear` remove vínculos, flancos e roda para que a cena seguinte comece limpa. Um flanco não sobrevive a um frame em que a cena não é atualizada.
- **Mouse relativo:** o movimento se soma no frame, volta a zero no seguinte e é neutro na pausa. O construtor padrão lê o hardware real sem precisar de janela.

Para compilar e executar apenas esta suíte, use o alvo `ae_input_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_input_manager_tests --parallel
ctest --test-dir Build -R '^core[.]input_manager$' --output-on-failure --no-tests=error
```

`core.input_manager` verifica os dezenove casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/InputManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="cambio-de-escenas" aria-hidden="true"></span>

### Troca de cenas

Quatro casos verificam a validação de nomes no SceneManager: sem registro, qualquer nome é aceito, como antes, e a primeira troca do frame vence; com registro, um nome desconhecido é rejeitado sem bloquear uma troca válida do mesmo frame; o nome diferencia maiúsculas, de modo que `runner` não é `Runner`; e reiniciar antes da primeira cena não programa um nome vazio.

Para compilar e executar apenas esta suíte, use o alvo `ae_scene_manager_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_scene_manager_tests --parallel
ctest --test-dir Build -R '^core[.]scene_manager$' --output-on-failure --no-tests=error
```

`core.scene_manager` verifica os quatro casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/SceneManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="confirmación-de-pantalla" aria-hidden="true"></span>

### Confirmação de tela

Oito casos verificam a troca de tela com confirmação: confirmar antes do prazo mantém o novo modo e nada fica pendente; cancelar devolve o modo anterior, e deixar o prazo vencer também reverte, embora nada aconteça antes do prazo. Com o jogo em pausa só o relógio real avança, de modo que o prazo vence igual. Uma segunda solicitação antes de confirmar mantém o último modo confirmado, e sem nada pendente, confirmar, cancelar ou vencer não devolve nada. O modo é guardado no `Save.json`: o formato faz a ida e volta e o já presente nos saves é lido, enquanto um valor em outro formato não é interpretado e o motor fica em janela.

Para compilar e executar apenas esta suíte, use o alvo `ae_display_settings_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_display_settings_tests --parallel
ctest --test-dir Build -R '^core[.]display_settings$' --output-on-failure --no-tests=error
```

`core.display_settings` verifica os oito casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Core/DisplaySettingsTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="ajuste-de-la-vista" aria-hidden="true"></span>

### Ajuste da vista

Seis casos verificam como o conteúdo se encaixa na janela: sem escala inteira o encaixe é idêntico ao de antes em qualquer tamanho; com escala inteira o conteúdo mede um múltiplo exato do design e começa em um pixel inteiro; se o design não cabe nem na escala 1 usa-se o encaixe fracionário de sempre, e uma janela minimizada devolve a vista padrão sem dividir por zero. O picking funciona nos dois modos —os cantos e o centro do conteúdo são as coordenadas de design— e um design não quadrado respeita o eixo mais curto.

Para compilar e executar apenas esta suíte, use o alvo `ae_view_fit_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_view_fit_tests --parallel
ctest --test-dir Build -R '^graphics[.]view_fit$' --output-on-failure --no-tests=error
```

`graphics.view_fit` verifica os seis casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/ViewFitTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-hexagonal" aria-hidden="true"></span>

### Grade hexagonal

Seis casos verificam as utilidades de grade hexagonal: a distância cúbica é zero consigo mesma, simétrica e com o valor esperado; os vizinhos seguem a ordem histórica, todos distintos e a um passo; um giro leva cada direção à seguinte da ordem, seis giros voltam ao início, os negativos vão ao contrário, e a distância à origem não muda. O giro de posições contínuas coincide com o de células, e as células se ordenam por `q` e depois por `r`, o desempate das buscas.

Para compilar e executar apenas esta suíte, use o alvo `ae_hex_grid_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_hex_grid_tests --parallel
ctest --test-dir Build -R '^navigation[.]hex_grid$' --output-on-failure --no-tests=error
```

`navigation.hex_grid` verifica os seis casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/HexGridTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="búsqueda-ponderada" aria-hidden="true"></span>

### Busca ponderada

Doze casos verificam a busca com custos sobre a grade: um empate de duas rotas é decidido pela ordem histórica e duas execuções dão o mesmo resultado; cada célula alcançável tem uma rota contínua cujo custo coincide com o registrado; uma célula bloqueada obriga a contornar e a rota nunca a pisa, e uma célula isolada existe mas não é alcançada, de modo que um destino inacessível é rejeitado. O raio zero devolve só a célula de início com custo zero; um orçamento insuficiente deixa um destino de custo 3 fora com 2 e dentro com 3; os custos por unidade travam a infantaria na floresta e não o cavaleiro, e cada um escolhe sua rota. Um custo zero é permitido e termina a busca; um custo negativo é tratado como bloqueio e não aparecem distâncias negativas; um mapa irregular com buracos é contornado sem perder coerência; um custo enorme não faz o inteiro estourar, e reconstruir com dados incompletos não inventa rotas.

Para compilar e executar apenas esta suíte, use o alvo `ae_weighted_search_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_weighted_search_tests --parallel
ctest --test-dir Build -R '^navigation[.]weighted_search$' --output-on-failure --no-tests=error
```

`navigation.weighted_search` verifica os doze casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Navigation/WeightedSearchTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="proyección-axonométrica" aria-hidden="true"></span>

### Projeção axonométrica

Sete casos verificam a projeção axonométrica: com a base histórica o resultado coincide com a fórmula de Plaguefront; a ida e volta nas seis orientações e com zoom recupera o ponto com erro menor que um pixel, e seis giros devolvem exatamente a base inicial. A inversa coincide com a de Plaguefront —`q = x / 30`, `r = (y + 6h - 14q) / 28`— e depende da altura: o mesmo pixel cai em outro ponto se se supõe outra altura. Bases que não podem ser invertidas são rejeitadas com a causa correta, e uma base bem achatada mas válida é aceita, com alturas que podem não mover nada, como a vista de cima.

Para compilar e executar apenas esta suíte, use o alvo `ae_axonometric_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_axonometric_tests --parallel
ctest --test-dir Build -R '^graphics[.]axonometric2d$' --output-on-failure --no-tests=error
```

`graphics.axonometric2d` verifica os sete casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/Graphics/Axonometric2DTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/6eee54f1d97259ef7e91943296e08274a23cbc29/Tests/CMakeLists.txt)

<span id="rejilla-del-menú" aria-hidden="true"></span>

### Grade do menu

Cinco casos verificam `LayoutButtons`, que distribui os botões do menu: sem jogos devolve uma grade vazia, sem colunas nem divisões por zero; um jogo ocupa uma única coluna centralizada, em (400, 432) na janela de 800 × 800; oito jogos formam duas colunas e quatro linhas, com o quinto botão —Runner no menu das demos— em (213.3, 510.2); nove acrescentam uma quinta linha com o último botão na primeira coluna; e de 1 a 20 jogos, também com uma janela de 1280 × 720, tudo é finito, cabe na janela e fica abaixo do cabeçalho. Cada botão fica dentro do cartão com pelo menos `CARD_PADDING` de margem.

Para compilar e executar apenas esta suíte, use o alvo `ae_menu_layout_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_menu_layout_tests --parallel
ctest --test-dir Build -R '^core[.]menu_layout$' --output-on-failure --no-tests=error
```

`core.menu_layout` verifica os cinco casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/MenuLayoutTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="registro-de-proyectos" aria-hidden="true"></span>

### Registro de projetos

Dois casos verificam a ponte entre o motor e o registro que o `ae-project` gera, com um dublê no lugar da tabela gerada: registrar duas vezes o mesmo nome falha com um erro que o nomeia e conserva a cena já registrada; e a busca de catálogo por `projectId` é exata, diferencia maiúsculas e, sem linha, indica que o projeto não tem catálogo.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_registry_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_registry_tests --parallel
ctest --test-dir Build -R '^core[.]project_registry$' --output-on-failure --no-tests=error
```

`core.project_registry` vincula a biblioteca do motor e verifica os dois casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Core/ProjectRegistryTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="frontera-del-motor" aria-hidden="true"></span>

### Fronteira do motor

Um script do CMake verifica que o motor não volta a conter jogos: falha se houver qualquer arquivo em `Games/`, se `Content/` guardar algo fora da base do motor —configuração, fonte, tema, shaders, ícone, fundo, música do menu, som de captura e imagens do README— ou se uma fonte de `Engine/` incluir o cabeçalho de um dos nove jogos. `Save.json`, as capturas e os slots são ignorados porque são arquivos locais do usuário.

Não há nada para compilar: a verificação é executada com `cmake -P`, então basta filtrar pelo nome.

```sh
ctest --test-dir Build -R '^engine[.]boundary' --output-on-failure --no-tests=error
```

`engine.boundary` revisa a árvore do motor. `engine.boundary.detects_failure` executa o mesmo script sobre um fixture com um arquivo em `Games/` e verifica que ele falha, para que a verificação não possa dar um falso verde.

[Script da verificação](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/Boundary/CheckEngineBoundary.cmake) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="generador-de-proyectos" aria-hidden="true"></span>

### Gerador de projetos

Sete grupos de casos verificam as peças do `ae-project` sem criar projetos:

- **Hashes e textos:** SHA-256 com os vetores oficiais do FIPS 180-4, e textos escapados como literais ASCII que, depois de compilados, reproduzem os bytes originais. Também se reconhecem os nomes que servem de target do CMake, como `demos`.
- **Catálogo:** o publicado oferece `minimal@1`, marca os perfis táticos como planejados e já não reserva os nomes das demos, embora um catálogo ainda possa declarar cenas herdadas; uma ficha quebrada é detectada mesmo que nenhuma cena a use.
- **Resolução:** cada capacidade aparece uma só vez e depois das suas dependências, a ordem de `--enable` não muda o resultado, e são rejeitados conflitos, módulos ausentes ou planejados, perfis planejados e versões desconhecidas.
- **Descritor v1:** são rejeitados IDs reservados, nomes de dispositivo, variações de maiúsculas e IDs que não coincidem com o seu arquivo; também são validados os textos UTF-8, os pares, os caminhos de assets e `menu.order`, um inteiro de 1 a 999 escrito entre `visible` e `title`, e um descritor válido é reescrito com os mesmos bytes.
- **Registro gerado:** cenas públicas e ocultas, literais escapados, bytes estáveis e botões na ordem de `menu.order`, com o restante depois por ID e sem os ocultos.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_generator_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_generator_tests --parallel
ctest --test-dir Build -R '^tools[.]project_generator$' --output-on-failure --no-tests=error
```

`tools.project_generator` verifica os casos sem abrir uma janela e só vincula o núcleo da ferramenta, `ae_project_core`; nunca o motor.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/GeneratorTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="publicación-de-proyectos" aria-hidden="true"></span>

### Publicação de projetos

Nove grupos de casos publicam projetos reais, cada um em seu próprio diretório temporário:

- **Repetir e conservar:** repetir `create` não muda nada e respeita as edições do autor, e uma raiz com seu próprio `CMakeLists.txt` o mantém.
- **Nome e ordem:** `--project` nomeia o projeto CMake e o executável de uma raiz nova, e `--order` fixa a posição do botão; uma posição repetida é um conflito antes de escrever, a editada à mão é detectada por `validate` e `registry`, e são rejeitados os nomes que o CMake, o motor ou o Windows reservam.
- **Conflitos:** o mesmo ID com outro perfil ou outras opções, ou um arquivo alheio em um caminho reivindicado, retorna um conflito explicado sem escrever nada.
- **Interrupções:** um corte após qualquer passo deixa, ao tentar de novo, um único projeto completo; antes do descritor nenhum CPP pela metade entra no build, e o que o autor editou nesse meio-tempo é conservado.
- **Concorrência:** dois autores que criam o mesmo ID ao mesmo tempo obtêm um projeto completo ou um conflito explicado, e `add-part` detecta escritores concorrentes e se recupera se for interrompido.
- **Registro:** `registry` escreve bytes estáveis, oculta o botão de um projeto com `menu.visible` em `false` sem remover sua cena, elimina os derivados de um descritor retirado e falha antes de publicar um conjunto inválido.
- **Catálogo de personagens:** a referência do descritor é rejeitada enquanto `character-2d` continuar planejado.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_publish_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_publish_tests --parallel
ctest --test-dir Build -R '^tools[.]project_publish$' --output-on-failure --no-tests=error
```

`tools.project_publish` verifica os casos sem abrir uma janela.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/PublishTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)

<span id="órdenes-de-ae-project" aria-hidden="true"></span>

### Comandos do ae-project

Um percurso completo inicia o `ae-project` recém-compilado como um processo à parte: `list --all`, `describe` e `plan`, que não escreve nada e mostra a posição e o projeto definidos por `--order` e `--project`; um `create` interrompido de forma abrupta após o quarto passo, que deixa o diário sem reter o bloqueio; a nova tentativa, que o recupera com os mesmos bytes de uma criação sem cortes; e depois `add-part`, `validate --all` e `registry`. Também verifica os códigos de saída: 2 diante de um conflito, com os arquivos intactos, e 1 para um ID que colide com o motor, um perfil planejado ou um `--order` que não é um número.

Para compilar e executar apenas esta suíte, use o alvo `ae_project_cli_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_project_cli_tests --parallel
ctest --test-dir Build -R '^tools[.]project_cli$' --output-on-failure --no-tests=error
```

`tools.project_cli` inicia processos, por isso leva o rótulo `integration` em vez de `headless`. O corte é provocado com a variável `AE_PROJECT_FAIL_AFTER_STEP`, que existe só para os testes. Para executar as três suítes do gerador de uma vez:

```sh
ctest --test-dir Build -R '^tools[.]' --output-on-failure --no-tests=error
```

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/ProjectGenerator/CliTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/3d86934586accd4507f6a69722c175ea38eac19a/Tests/CMakeLists.txt)
