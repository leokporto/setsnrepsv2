# Telas e fluxos

Telas, fluxos e escopo do setsnreps. As regras de cada ação estão em [architecture.md](architecture.md); os componentes, em [design/components.md](design/components.md); os termos, em `GLOSSARY.md`, na raiz.

**Ciclo principal:** montar a rotina uma vez, iniciar na academia, registrar cada série com o mínimo de toques vendo os valores anteriores e salvar.

Os IDs são estáveis: outros documentos se referem às telas (S) e aos fluxos (F) por eles.

## Telas

É um só app, com layout que muda conforme a largura. Quando a versão de celular difere bastante, ela tem ID próprio.

### Computador

| ID | Tela | Propósito | Componentes | Estados |
| --- | --- | --- | --- | --- |
| S01 | Login | entrar | e-mail e senha | vazio, erro, bloqueado, carregando |
| S02 | Planos e rotinas | ver e organizar | plano recolhível com contador, período e menu; rotinas avulsas; "Novo plano", "Nova rotina" | sem plano, só rascunho, com ativo, com desativados, carregando, erro |
| S03 | Detalhe da rotina | consultar | exercícios com séries, repetições e nota; "Editar rotina" | preenchida, de plano desativado, não encontrada, carregando |
| S04 | Editor de rotina | criar e editar | título, blocos de exercício, resumo e biblioteca fixos à direita; "Salvar como nova rotina" | nova, sem exercícios, não salva, conflito, erro ao salvar, sem rede |
| S05 | Exercícios | catálogo e detalhe | busca, filtros, equipamento, músculos, "Ver execução" | nenhum selecionado, sem resultado, sem vídeo |
| S06 | Configurações | preferências | tema, idioma, unidades, exportar | falha ao salvar |
| S20 | Criar exercício | cadastrar sem sair da tela | nome, tipo, equipamento, músculo principal, outros músculos, vídeo | vazio, erro, nome parecido, enviando |
| S21 | Novo plano | criar plano | nome, cancelar, criar | vazio, nome já usado (permitido) |

**Editor de rotina (S04),** a tela mais importante no computador:

- **Bloco:** alça de arrastar, miniatura, nome, menu e nota da rotina.
- **Tabela:** série, kg e repetições, com remover por linha e "Adicionar série" embaixo. Carga vazia é aceita.
- **Biblioteca:** filtro de equipamento, filtro de músculo, busca e "+", que adiciona sem abrir janela.
- **Resumo:** acompanha o que está sendo editado, antes de salvar.

### Celular

| ID | Tela | Como chegar | Propósito | Componentes | Estados |
| --- | --- | --- | --- | --- | --- |
| S07 | Treino (início) | aba Treino | iniciar treino | rotinas do plano ativo, avulsas, treino livre | sem plano ativo, treino em andamento, sem rede |
| S08 | Editor de rotina | nova rotina ou editar | igual ao S04 | blocos e teclado numérico | nova, editando, não salva, sem rede |
| S09 | Seletor de exercícios | adicionar exercício | buscar e selecionar vários | busca, filtros, criar | sem resultado (oferece criar), sem rede |
| S10 | Detalhe do exercício | tocar no exercício | ver músculos e execução | "Ver execução", editar vídeo | sem vídeo, sem rede |
| S11 | Criar exercício | S09 ou aba Exercícios | cadastrar | mesmos campos do S20 | erro de validação, nome parecido |
| S12 | Treino em andamento | iniciar | registrar séries | tabela de séries, valor anterior, concluir | sem rede, app reaberto, superset |
| S14 | Finalizar treino | "Finalizar" | revisar e salvar | título, duração total, notas, "Só hoje" ou "Atualizar rotina" | séries não marcadas, envio pendente |
| S15 | Configurações | aba Ajustes | igual ao S06 | tema, idioma, unidades | falha ao salvar |

S13, tela de descanso, está fora do escopo e só volta à discussão com um app nativo.

### Entregas seguintes

| ID | Tela | Conteúdo | Quando |
| --- | --- | --- | --- |
| S16 | Histórico de treinos | lista por data | segunda entrega |
| S17 | Detalhe do treino | séries feitas, corrigir, excluir | segunda entrega |
| S18 | Histórico por exercício | rotina, data e séries em "kg x reps" | segunda entrega |
| S19 | Painel | duração, repetições e volume por período; calendário mensal | depois |

No S19, o número em destaque é sempre o total do período selecionado.

## Fluxos

Cliques e toques são metas, sem contar digitação.

```
F01 Criar rotina
    S02 -> S04   |   S07 -> S08 -> S09 -> S08
    meta: até 3 cliques + 1 por exercício e 1 por série adicionada
    adicionar série repete a carga e as repetições da anterior
    edge: sair sem salvar, exercício inexistente (-> F03), rotina sem exercícios

F02 Montar um plano de treino
    S02 -> S21 -> S04
    meta: 3 cliques para criar o plano
    edge: ativar com outro já ativo (desativa o anterior), copiar plano desativado,
          desfazer desativação, excluir rascunho com rotinas

F03 Criar exercício ausente no catálogo
    computador: S04 -> S20 -> S04        celular: S09 (sem resultado) -> S11 -> S09
    volta com o exercício já selecionado
    edge: nome parecido, sem rede no meio do treino

F04 Executar treino pela rotina
    S07 -> S12 -> S14
    meta: 1 toque para iniciar, 1 por série quando os valores se repetem
    edge: app encerrado, tela bloqueada, sem rede, série pulada,
          exercício trocado, segundo treino iniciado com um em andamento

F05 Treino livre
    S07 -> S12 -> S09 -> S12 -> S14

F06 Finalizar com alterações
    S12 -> S14: "Só hoje" ou "Atualizar rotina"
    edge: rotina editada no computador durante o treino, rotina arquivada,
          plano desativado

F07 Ajustar preferências
    S06 ou S15: tema, idioma, unidades
    edge: trocar unidade durante um treino em andamento

F08 Entrar no app
    S01 -> S02 ou S07
    edge: sessão expira durante o treino (não pode perder dados)
```

## Animações de exercícios

Hoje a execução é consultada por link de vídeo, editável em cada exercício. Se os vídeos não bastarem, estas são as opções levantadas:

| Opção | Conteúdo | Licença |
| --- | --- | --- |
| [free-exercise-db](https://github.com/yuhonas/free-exercise-db) | 800+ exercícios em inglês | dados Unlicense; o README avisa para **não** supor que as imagens são livres |
| [Tradução pt-BR](https://github.com/joao-gugel/exercicios-bd-ptbr) | 800+ em português, derivada da anterior | JSON em CC0; imagens não incluídas |
| [wger](https://github.com/wger-project/wger) | 989 exercícios, 178 vídeos MP4 | CC-BY-SA 4 nos registros conferidos; varia por registro |
| [RepDB Free](https://github.com/RepDB/exercise-dataset) | 708 exercícios, ilustrações estáticas | uso em app com crédito visível |
| [RepDB Standard](https://repdb.co/license/) | animações em WebP, MP4 e GIF | US$ 499, pagamento único |
| [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) | 1.324 GIFs de 180x180 | GIFs da Gym visual, com licença própria não lida |

Antes de comprar a RepDB:

- **A cobertura é contraditória:** o README fala em 551 de 708 exercícios animados; a página de preços, em 857 exercícios e 668 clipes. Peça a lista e cruze com o catálogo.
- **A licença veta usar o material como entrada de IA generativa.**
- A origem do material é declarada pelo próprio fornecedor, sem verificação independente.

## Fora do escopo

- Rede social: feed, seguidores, comentários, perfil público e compartilhamento.
- Assinatura, cadastro público, login social e exclusão de conta: desnecessários no uso próprio.
- Importação de histórico de outros aplicativos.
- Cronômetro e aviso de descanso: rever só se houver app nativo.
- Apple Watch, Live Activity e Apple Health: exigem app nativo.
- Android: o app abre no navegador, mas não será testado.

A lista completa, com prioridades, está em [features.csv](features.csv).
