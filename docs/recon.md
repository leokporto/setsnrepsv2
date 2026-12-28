# Recon map: Hevy (iPhone + web)

- **Escopo:** exercícios, rotinas e execução de treino. Histórico e dashboards na etapa 2. Sem rede social.
- **Para quem:** uso próprio, um usuário (decidido em 2026-12-28). Sem cobrança, cadastro público ou publicação na App Store. As licenças de mídia continuam valendo.
- **Cliente do clone:** um SPA responsivo, instalado no iPhone pela tela de início (decidido em 2026-12-28). As telas S07 a S15 descrevem o app do Hevy e viram a versão estreita do mesmo SPA.
- **Data:** 2026-12-28, segunda versão. Parte da avaliação feita pela extensão do Claude e acrescenta 10 prints da web.

Legenda de evidência: **[O]** observado nos seus prints, **[P]** fonte pública, **[I]** inferido ou proposto.

## O que mudou nesta versão

- Editor, detalhe de rotina, catálogo, configurações e perfil da web passaram de inferidos a observados.
- Entraram duas telas (S20 e S21) e 10 features. Os IDs antigos não mudaram.
- O cliente virou um SPA único e os tipos de série saíram; só o superset é sinalizado. Descanso e aquecimento ficaram fora.
- A "pasta" do Hevy vira **plano de treino** no clone, porque é assim que você a usa: ABCDE é o plano, com cinco rotinas.
- Com o uso próprio definido, login social, exclusão de conta e assinatura saíram do escopo.
- A tradução pt-BR tem licença identificada (CC0), e os números da RepDB foram corrigidos.
- **O iPhone continua sem nenhum print.** Todo o fluxo de execução ainda vem de texto público.

## Limites deste levantamento

- Segundo a leitura da extensão, os termos do Hevy (vigentes desde 30/11/2026) não proíbem criar um concorrente, mas vetam engenharia reversa do software, obras derivadas, uso da marca e uso por bots sem autorização. Nesta versão o site recusou a leitura automática (HTTP 403), então **essa leitura não foi reconferida**.
- Pela mesma recusa, as fontes 2 a 9 vêm da avaliação anterior ou de resumos de busca.
- Sua conta não foi navegada. Nenhum bundle, binário ou tráfego de rede foi inspecionado.
- O backend do Hevy não é público. O modelo abaixo deriva da API pública e do comportamento do produto.
- Isto não é parecer jurídico. Se virar produto, vale uma revisão dos termos.

## Fontes

| # | Fonte | URL | Uso |
| --- | --- | --- | --- |
| 1 | Seus prints da web | https://hevy.com/routines e outras rotas | layout, campos, estados |
| 2 | Termos | https://www.hevyapp.com/terms-and-conditions/ | limites |
| 3 | Visão geral de features | https://help.hevyapp.com/hc/en-us/articles/33106320824727 | features, limites Free/Pro |
| 4 | Rotinas, supersets, tipos de série | https://help.hevyapp.com/hc/en-us/articles/34953606698903 | fluxos |
| 5 | Rotina x treino | https://help.hevyapp.com/hc/en-us/articles/33703513582871 | conceitos |
| 6 | Atualizar rotina x manter original | https://help.hevyapp.com/hc/en-us/articles/38387296276375-Update-Routine-vs-Keep-Original-Routine | fim do treino (só resumo lido) |
| 7 | Configurações de treino | https://help.hevyapp.com/hc/en-us/articles/33882110558743 | configurações |
| 8 | Peso corporal | https://help.hevyapp.com/hc/en-us/articles/38386262243223 | cálculo de volume |
| 9 | Exercícios personalizados | https://www.hevyapp.com/features/custom-exercises/ | campos e tipos |
| 10 | API pública: exercícios | https://apis.io/apis/hevy/hevy-exercisetemplates-api/ | enums |
| 11 | Cliente Go de terceiros da API | https://pkg.go.dev/github.com/obay/hevycli/internal/api | campos de rotina e treino |
| 12 | App Store (lida nesta versão) | https://apps.apple.com/us/app/id1458862350 | features do iPhone, preços, versões |

Prints em `docs/screens/`, só no seu computador: o `.gitignore` da pasta os mantém fora do Git, porque têm dados pessoais e arte de terceiros.

| Print | Tela | Rota |
| --- | --- | --- |
| 1 | S02 Rotinas | `/routines` |
| 2 | S04 Criar rotina | `/create-routine` |
| 3 e 6 | S20 Exercício personalizado | modal |
| 4 | S21 Nova pasta | modal em `/routines` |
| 5 | S05 Exercício, aba Histórico | `/exercise/{id}` |
| 7 | S19 Perfil com estatísticas | `/profile` |
| 8 | S06 Configurações, Unidades | `/settings?units` |
| 9 | S03 Detalhe da rotina | `/routine/{id curto}` |
| 10 | S04 Editar rotina | `/edit-routine/{uuid}` |

## Core loop

Montar a rotina uma vez, iniciar na academia, registrar cada série com o mínimo de toques vendo os valores anteriores e salvar.

Distinção central: **rotina** é o plano; **treino** é a execução. O treino copia a rotina ao iniciar e não muda se ela for editada depois.

## Telas

### Web

| ID | Tela | Rota | Propósito | Componentes | Estados | Ev. |
| --- | --- | --- | --- | --- | --- | --- |
| S01 | Login | a definir | acesso | formulário | a cobrir: vazio, erro, carregando | [I] |
| S02 | Rotinas | `/routines` | listar por pasta | pasta recolhível com contador e menu, grupo padrão "Minhas rotinas", card com nome e resumo truncado, painel "Nova rotina / Nova pasta" | visto: preenchido. A cobrir: vazio, erro, carregando | [O] |
| S03 | Detalhe da rotina | `/routine/{id}` | consultar o plano | exercícios com séries, repetições, descanso e nota; "Editar rotina"; resumo com exercícios, séries, duração estimada, mapa muscular e séries por músculo; menu | visto: preenchido. A cobrir: não encontrada, carregando | [O] |
| S04 | Editor de rotina | `/create-routine`, `/edit-routine/{id}` | criar e editar | título, blocos de exercício, resumo e biblioteca fixos à direita | visto: criação com título vazio (salvar desabilitado) e edição preenchida. A cobrir: sem exercícios, não salvo, erro ao salvar | [O] |
| S05 | Exercícios | `/exercise`, `/exercise/{id}` | catálogo e detalhe | biblioteca à direita; detalhe com equipamento, músculos, demonstração e abas Estatísticas, Histórico, Instruções | visto: detalhe, busca com resultado, nenhum selecionado. A cobrir: busca sem resultado, sem histórico, sem mídia | [O] |
| S06 | Configurações | `/settings?{seção}` | preferências | menu por grupo e seletores; Unidades tem peso, distância e medida corporal | visto: Unidades. A cobrir: demais seções, falha ao salvar | [O] parcial |
| S20 | Criar exercício | modal em S04 e S05 | cadastrar sem sair da tela | imagem, nome, tipo, equipamento, músculo primário, outros músculos | visto: vazio com botão desabilitado. A cobrir: erro, duplicado, enviando | [O] |
| S21 | Nova pasta | modal em S02 | criar pasta | campo de nome, cancelar, criar | visto: preenchido. A cobrir: vazio, nome repetido | [O] |

A sidebar também tem Feed, Trainer, Perfil e busca de usuários [O]. Feed, Trainer e busca ficam fora. Do Perfil, só as estatísticas e o calendário interessam, e viram o S19.

**Anatomia do editor (S04)** [O], a tela web mais importante:

- Bloco: alça de arrastar, miniatura, nome, seletor de descanso ("Desativado" ou "01:00"), menu, nota fixada à rotina.
- Tabela: SÉRIE, KG e REPS, com remover por linha e "Adicionar série" embaixo. Carga vazia é aceita.
- O seletor ao lado de REPS provavelmente alterna para faixa de repetições [I].
- Biblioteca: filtro de equipamento, filtro de músculo, busca e "+" que adiciona sem abrir modal.
- O resumo já reflete os exercícios e séries do rascunho.

### iPhone

Nenhuma destas telas foi vista. São descrições de texto público, e o layout é proposta.

| ID | Tela | Como chegar | Propósito | Componentes | Estados a cobrir | Ev. |
| --- | --- | --- | --- | --- | --- | --- |
| S07 | Treino (início) | aba Workout | iniciar treino, ver rotinas | iniciar vazio, nova rotina, pastas, cards com "iniciar" | vazio, treino em andamento, offline | [P] |
| S08 | Editor de rotina | nova rotina / editar | igual ao S04 | blocos arrastáveis, teclado numérico | novo, editando, não salvo | [P] |
| S09 | Seletor de exercícios | adicionar exercício | buscar e selecionar vários | busca, filtros, criar | sem resultado (oferece criar), offline | [P] |
| S10 | Detalhe do exercício | tocar no exercício | ver execução | animação, músculos, instruções | sem mídia, mídia carregando | [P] |
| S11 | Criar exercício | catálogo > criar | cadastrar | mesmos campos do S20 | erro de validação, nome parecido já existe | [P] |
| S12 | Treino ativo | iniciar | registrar séries | duração, tabela de séries, valor anterior, check | offline, app reaberto, 1 ou N exercícios | [P] |
| S13 | Descanso | concluir série | contar pausa | barra inferior, ajuste, pular | fora do clone por decisão sua | [P] |
| S14 | Finalizar treino | "Finalizar" | revisar e salvar | título, duração, notas, atualizar ou manter rotina | séries incompletas, falha de sync | [P] |
| S15 | Configurações | Perfil > engrenagem | preferências | tema, idioma, unidades | offline, falha ao salvar | [P] |

### Etapa 2 (web e iPhone)

| ID | Tela | O que se sabe | Ev. |
| --- | --- | --- | --- |
| S16 | Histórico de treinos | lista cronológica | [I] |
| S17 | Detalhe do treino | séries executadas, editar | [I] |
| S18 | Histórico por exercício | na web é uma aba do S05: nome da rotina, data e hora, séries em "kg x reps" | [O] |
| S19 | Dashboard | na web fica em `/profile`: barras de duração ou repetições, seletor de período e calendário mensal com os dias treinados | [O] |

No print 7 o destaque diz "0 min, este ano", mas as barras somam várias horas. Não dá para saber o motivo pelo print. No clone, o número em destaque deve ser o total do período selecionado.

## Fluxos

Cliques da web contados nos prints (sem contar digitação). Os toques do iPhone são meta de projeto [I]; o Hevy não foi cronometrado.

```
F01 Criar rotina (web ou iPhone)
    S02 -> S04   |   S07 -> S08 -> S09 -> S08
    web, a bater: 3 cliques + 1 por exercício (nova rotina, título, "+", salvar),
          mais 1 por série adicionada e 1 por campo
    melhoria: replicar a carga e as repetições da série anterior ao adicionar
    edge: sair sem salvar, exercício inexistente (-> F03), rotina sem exercícios

F02 Montar um plano de treino
    S02 -> S21 -> S02   |   S07: criar plano, adicionar rotinas, mover, reordenar, renomear
    web, a bater: 3 cliques para criar o plano (novo plano, campo, criar)
    edge: excluir plano com rotinas (viram avulsas)

F03 Criar exercício ausente no catálogo
    web: S04 -> S20 -> S04        iPhone: S09 (sem resultado) -> S11 -> S09
    volta com o exercício já selecionado [I]
    edge: duplicado, sem rede (criar local e sincronizar), idioma único preenchido

F04 Executar treino pela rotina
    S07 -> S12 -> S14
    meta: 1 toque para iniciar, 1 por série quando os valores se repetem
    edge: app encerrado, tela bloqueada, sem rede, série pulada,
          exercício trocado, segundo treino iniciado com um em andamento

F05 Treino livre
    S07 -> S12 -> S09 -> S12 -> S14
    edge: salvar como rotina ao final

F06 Finalizar com alterações
    S12 -> S14: atualizar rotina ou manter a original
    edge: rotina editada na web durante o treino, rotina excluída

F07 Ajustar preferências
    S06 ou S15: tema, idioma, unidades
    edge: trocar unidade durante um treino ativo

F08 Entrar no app
    S01 -> S02 ou S07
    edge: sessão expira durante o treino (não pode perder dados)
```

## Componentes

| Componente | Variantes | Estados | Telas |
| --- | --- | --- | --- |
| Button | primário, secundário, link com ícone | normal, desabilitado, carregando | todas |
| Sidebar (web) / TabBar (iPhone) | | item ativo | todas |
| SetRow | por tipo de medição | pendente, concluída, editando | S04, S08, S12 |
| ExerciseBlock | simples, superset | expandido, arrastando | S04, S08, S12 |
| ExerciseLibrary | painel fixo web, tela iPhone | vazio, carregando, com busca, sem resultado; seleção múltipla no iPhone | S04, S05, S09 |
| ExerciseListItem | com "+" no editor, selecionável no catálogo | normal, selecionado | S04, S05, S09 |
| PinnedNoteField | leitura, edição | vazia, preenchida | S03, S04, S08 |
| RoutineCard | com ou sem "iniciar" | normal, arrastando | S02, S07 |
| PlanSection | plano de treino, rotinas avulsas | aberta, recolhida, vazia | S02, S07 |
| RoutineSummary | compacto, completo | vazio, preenchido | S03, S04 |
| MuscleMap | frente, costas | sem dados, com intensidade | S03, S04 |
| NumericKeypad | peso, repetições, tempo, distância | | S08, S12 |
| MediaPlayer | animação, imagem, sem mídia | carregando, erro | S05, S10 |
| Select | equipamento, músculo, unidade, período | aberto, fechado, com valor | S04, S05, S06, S12, S15, S19, S20 |
| Tabs | | ativa | S05, S19 |
| BarChart / MonthCalendar | | vazio, preenchido | S19 |
| Modal / ActionMenu | modal e menu web, bottom sheet | | todas |
| Toast / ConfirmDialog | info, erro, destrutivo | | todas |

Os mesmos componentes atendem computador e iPhone, com layout responsivo.

### Contraste da paleta Nord

Medido nesta versão. O mínimo WCAG AA para texto normal é 4,5.

| Par | Contraste | Uso |
| --- | --- | --- |
| nord0 com nord6 (texto, nos dois temas) | 10,84 | ok |
| nord8 sobre nord0 (destaque no escuro) | 6,24 | ok |
| nord10 sobre nord6 (destaque no claro) | 3,50 | só texto grande ou ícones |
| nord11 sobre nord0 (erro no escuro) | 3,05 | só texto grande ou ícones |
| nord3 sobre nord0 (texto secundário no escuro) | 1,69 | não usar |
| nord8 sobre nord6 (destaque no claro) | 1,74 | não usar em texto |
| nord14 sobre nord6 (sucesso no claro) | 1,77 | não usar em texto |

Os temas precisam de tons derivados da paleta para destaque, erro e texto secundário. Fica para o `replica-design`. Assumi que "nord" é a paleta do nordtheme.com.

## Modelo de dados inferido

```
User              id, email, created_at
                  confidence: medium

UserSettings      user_id, locale, theme, weight_unit, distance_unit, body_measure_unit,
                  previous_values_scope, show_rpe
                  evidence: S06, 7, requisitos     confidence: high

Exercise          id, owner_user_id (null = catálogo), measurement_type, equipment,
                  primary_muscle, archived_at, updated_at
                  evidence: S05, S20, 9, 10        confidence: high

ExerciseTranslation   exercise_id, locale, name, instructions, aliases[]
                  evidence: requisito pt-BR/en-US  confidence: guess (proposta)

ExerciseMuscle    exercise_id, muscle (secundários)
                  evidence: S05, S20, 10           confidence: high

ExerciseMedia     exercise_id, kind, url, poster_url, source, license, attribution
                  evidence: S05, requisito         confidence: guess (proposta)

TrainingPlan      id, user_id, title, position      ("pasta" no Hevy)
                  evidence: S02, S21, 11           confidence: high

Routine           id, user_id, plan_id?, title, position, version, updated_at, deleted_at
                  evidence: S02, S03, S04, 11      confidence: high (version é proposta)

RoutineExercise   id, routine_id, exercise_id, position, superset_group?, notes
                  evidence: S03, S04, 4, 11        confidence: high

RoutineSet        id, routine_exercise_id, position, weight_kg?, reps?,
                  rep_min?, rep_max?, duration_seconds?, distance_meters?
                  evidence: S04, 11                confidence: high

Workout           id, user_id, routine_id?, title, notes, status, started_at, ended_at,
                  updated_at, deleted_at
                  evidence: S18, S19, 5, 11        confidence: high

WorkoutExercise   id, workout_id, exercise_id, exercise_name_snapshot, position,
                  superset_group?, notes
                  evidence: S18, 11                confidence: high (snapshot é proposta)

WorkoutSet        id, workout_exercise_id, position, weight_kg?, reps?,
                  duration_seconds?, distance_meters?, rpe?, input_unit, completed_at?
                  evidence: S18, 11                confidence: high (input_unit é proposta)

BodyMeasurement   id, user_id, measured_on, weight_kg     (etapa 2)
                  evidence: 3, 8                   confidence: medium
```

Relações: User 1-n Routine, Workout, TrainingPlan, Exercise personalizado. TrainingPlan 1-n Routine (opcional). Routine 1-n RoutineExercise 1-n RoutineSet. Workout 1-n WorkoutExercise 1-n WorkoutSet. Routine 1-n Workout (opcional).

Enums da API pública do Hevy, como referência de cobertura:

- **measurement_type:** weight_reps, reps_only, bodyweight_reps, bodyweight_assisted_reps, duration, weight_duration, distance_duration, short_distance_weight
- **equipment:** none, barbell, dumbbell, kettlebell, machine, plate, resistance_band, suspension, other
- **muscle:** abdominals, shoulders, biceps, triceps, forearms, quadriceps, hamstrings, calves, glutes, abductors, adductors, lats, upper_back, traps, lower_back, chest, cardio, neck, full_body, other

Para o seu foco, vale separar `cable`, `smith_machine` e `cardio_machine` em `equipment`. Suas rotinas já usam muito cabo e polia, que no Hevy só aparecem no nome.

### Decisões que o modelo já impõe

1. IDs gerados no cliente (UUIDv7), porque o treino nasce offline. O Hevy usa um id curto no link da rotina e um UUID na edição; sem compartilhamento, um só basta.
2. Peso e distância em unidade canônica, com a unidade digitada preservada. Evita 100 lb virar 99,9 lb.
3. Treino é snapshot da rotina, não referência viva.
4. Exercício com histórico é arquivado, nunca excluído.
5. Nome de exercício fica fora da entidade principal, em tabela de traduções.
6. Etapa 1 já grava tudo que os treinos e gráficos da etapa 2 consultam. Só medidas corporais pedem tabela nova.
7. Séries por músculo precisam de regra explícita. No print 9, tríceps mostra 19 séries, acima do que os exercícios de tríceps visíveis somam (15, com um sétimo exercício fora do print), o que sugere que músculos secundários também contam [I].

### Séries avançadas: decidido

Séries comuns são o padrão. Strip set, drop set e rest-pause são séries a mais no mesmo exercício, e aquecimento não é registrado. Só o superset é sinalizado, quando configurado na rotina, porque alterna exercícios diferentes na mesma rodada. O clone não terá `set_type`. Regras em `architecture.md`.

## Catálogo e animações

É o maior risco do projeto: o texto está resolvido, a mídia não.

| Opção | Conteúdo | Licença | Serve para |
| --- | --- | --- | --- |
| [free-exercise-db](https://github.com/yuhonas/free-exercise-db) | 800+ exercícios em JSON, inglês | dados Unlicense; o README avisa para **não** supor que as imagens são livres | dados-base, sem as imagens |
| [Tradução pt-BR](https://github.com/joao-gugel/exercicios-bd-ptbr) | 800+ em português, derivada da anterior | JSON em CC0; imagens não incluídas | nomes e instruções pt-BR, com revisão humana |
| [wger](https://github.com/wger-project/wger) | 989 exercícios, 178 vídeos MP4, com traduções em português | CC-BY-SA 4 nos registros conferidos; varia por registro | vídeos gratuitos, com crédito e compartilhamento pela mesma licença |
| [RepDB Free](https://github.com/RepDB/exercise-dataset) | 708 exercícios, ilustrações estáticas, sem português | uso em app, inclusive comercial, com crédito visível | começar com imagens |
| [RepDB Standard](https://repdb.co/license/) | animações em WebP, MP4 e GIF, sem português | US$ 499, pagamento único, uso comercial | opção mais direta para animações |
| [exercises-dataset](https://github.com/hasaneyldrm/exercises-dataset) | 1.324 GIFs de 180x180, sem português | GIFs são da Gym visual e exigem licença própria | só com licença da Gym visual (termos não lidos) |
| Mídia do Hevy | | protegida | não usar |

Antes de comprar a RepDB:

- **A cobertura é contraditória:** o README fala em 551 de 708 exercícios animados; a página de preços, em 857 exercícios e 668 clipes. Peça a lista e cruze com os seus 150 a 200.
- **A licença veta usar o material como entrada de IA generativa.** Traduza a partir da base CC0, não dos textos da RepDB.
- A origem do material é declarada pelo próprio fornecedor, sem verificação independente.
- Uso white-label ou em projeto de cliente exige outra licença.

**Sugestão:** curar 150 a 200 exercícios de academia, usar free-exercise-db e a tradução CC0 para o texto e RepDB Free para validar o app. Comprar a versão animada quando o fluxo principal estiver pronto. Servir MP4 ou WebP animado em vez de GIF, por tamanho e qualidade. Ligar as bases exige um mapeamento manual, porque os catálogos são independentes.

## Stack: direção inicial

Detalhamento cabe ao `replica-architect`.

- **Backend: .NET.** A carga é CRUD com sync, onde Go não traz ganho relevante. Um monólito modular com PostgreSQL basta; microsserviços só somariam custo.
- **Cliente: um SPA em React com TypeScript,** para computador e iPhone, instalado pela tela de início e com IndexedDB para o treino offline.
- **App nativo:** só se o SPA se mostrar insuficiente no uso real.

## Matriz de features

Ver `features.csv`. Must: 38, should: 21, could: 12, skip: 15.
Onde a presença no original não foi confirmada, a coluna `notes` diz isso.

## Fora do escopo

- Feed, seguidores, comentários, perfil público e links de compartilhamento: decisão sua.
- Mídia, textos, marca, ícones, mapa muscular ilustrado e identidade visual do Hevy: protegidos.
- Hevy Trainer e biblioteca de programas: algoritmo e conteúdo próprios.
- Assinatura, cadastro público, login social e exclusão de conta: desnecessários no uso próprio.
- Cronômetro e aviso de descanso: rever só se houver app nativo.
- Apple Watch, Live Activity e Apple Health: exigem app nativo, fora do plano inicial.
- Android: o SPA abre no navegador, mas não será testado.

## Tamanho

Etapa 1: 16 telas, 8 fluxos, 13 entidades. Etapa 2: mais 4 telas e BodyMeasurement. **Tamanho: L** na escala da skill (cerca de um trimestre). É ordem de grandeza, não prazo.

Partes difíceis:

1. **Execução offline e sync:** treino nunca se perde; conflito quando a rotina muda na web durante o treino.
2. **Catálogo bilíngue com animações licenciadas:** curadoria e custo, não código.
3. **SPA offline no iPhone:** guardar cada toque, enviar só com o app aberto e atualizar sem interromper um treino.

Primeira fatia vertical sugerida: login, 20 exercícios, uma rotina criada na web, executada no SPA do iPhone sem rede e sincronizada.

## Lacunas

Prints do iPhone que mais ajudam, em ordem:

1. Treino ativo, de preferência com um superset
2. Finalizar treino, incluindo a escolha de atualizar a rotina
3. Início do treino e editor de rotina
4. Configurações de treino

Da web faltam os menus "Mais" de rotina, pasta e exercício, o seletor em REPS, as abas Estatísticas e Instruções, as seções Tema e Exportar dados e os estados vazios.
