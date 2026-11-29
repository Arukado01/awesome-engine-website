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

Dois casos verificam o carregamento do `Config.json` por meio de fixtures escolhidos com a variável `AE_CONFIG_CASE`: o cenário `valid` cobre um arquivo completo com dois jogos e limite de 60 FPS; o cenário `minimal` confirma os valores padrão, incluindo 120 FPS e cursor de 24 px.

Para compilar e executar apenas esta suíte, use o alvo `ae_engine_config_tests` e filtre pelo nome.

```sh
cmake --build Build --target ae_engine_config_tests --parallel
ctest --test-dir Build -R '^core[.]engine_config[.]' --output-on-failure --no-tests=error
```

Os casos `core.engine_config.valid` e `core.engine_config.minimal` rodam sem abrir uma janela, cada um a partir de seu fixture em `Tests/Fixtures/Config`.

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/Core/EngineConfigTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/d20cf006b765bbc7c9f09c2726d99e5f34746610/Tests/CMakeLists.txt)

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

Diferentemente das outras suítes, `core.resource_manager` cria texturas e glifos com OpenGL. Por isso, leva os rótulos `integration` e `graphics` em vez de `headless`. Para executar apenas os testes que não precisam de gráficos, filtre por rótulo:

```sh
ctest --test-dir Build -L headless --output-on-failure --no-tests=error
```

[Código dos testes](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/Core/ResourceManagerTests.cpp) · [Registro no CTest](https://github.com/Arukado01/AwesomeEngine/blob/9bcd83affce131e10ef0d0a1b2de83ae7b182e70/Tests/CMakeLists.txt)
