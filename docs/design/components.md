# Design system: setsnreps

- **Valores:** [tokens.json](tokens.json) é a fonte única. `npm run tokens`, em `src/web`, gera `src/styles/tokens.css` com os temas e o mapeamento do Tailwind.
- **Código:** `src/web/src/ui`. **Página de demonstração:** `npm run dev`, em `src/web`.
- **Do Hevy** vêm só padrões de uso. Marca, ícones, ilustrações, fonte, textos e o azul de destaque não foram usados.

## Fundamentos

**Cor.** Papéis, nunca hex no componente. Os 56 pares de texto e fundo passam em WCAG AA, 28 por tema. Os neutros e o destaque do tema escuro são Nord; onde a paleta não tinha contraste, o tom foi derivado dela.

| Papel | Uso |
| --- | --- |
| `bg`, `surface`, `surface-2` | página, cartão, área de apoio |
| `text`, `text-muted` | texto; no Tailwind, `text-fg` e `text-muted` |
| `accent`, `accent-soft` | ação principal; item atual e próxima série |
| `success`, `done` | série concluída: botão e fundo da linha |
| `superset`, `superset-soft` | só para superset |
| `danger`, `warning` | erro e exclusão; sem conexão |
| `border`, `border-input` | divisória; contorno de campo (3:1) |

**Temas.** `data-theme` no `<html>`: `system`, `nord-light`, `nord-dark`. Mesmos valores de `user_settings.theme`.

**Tipo.** Archivo (licença OFL), com algarismos de largura fixa. Escala 12, 14, 16, 20, 28. Campo nunca abaixo de 16 px, senão o iPhone dá zoom.

**Medidas.** Base 4. Alvo de toque mínimo 44 px. Linha de série 52 px.

**Layout.** Muda em 1024 px.

| | Celular | Computador |
| --- | --- | --- |
| Navegação | barra inferior, 4 itens | lateral, 240 px |
| Conteúdo | uma coluna | até 720 px |
| Biblioteca | tela própria (S09) | coluna de até 360 px ao lado do editor |
| Janela | painel preso à base | centro, 480 px |

**Ícones.** Lucide (ISC). Sem mídia licenciada, a miniatura mostra um haltere neutro.

## Componentes

Todos têm foco visível de 2 px em `accent` e respeitam "reduzir movimento".

```
Button, IconButton                                                ui/Button.tsx
  variantes  primary, secondary, ghost, danger; IconButton só ícone
  tamanhos   md 44, lg 52
  estados    normal, hover, pressionado, foco, desabilitado, carregando
  a11y       carregando mantém o texto e usa aria-busy; IconButton exige label
  usado em   todas

TextField, Select, SearchField                                    ui/Field.tsx
  estados    vazio, preenchido, foco, erro, desabilitado; busca com botão limpar
  a11y       label sempre presente; erro ligado por aria-describedby
  nota       select nativo: no iPhone abre o seletor do sistema
  usado em   S01, S04, S05, S06, S09, S14, S20, S21

SetTable                                                          ui/SetTable.tsx
  modos      edit (remover série), workout (anterior e concluir)
  colunas    por tipo de medição: kg x reps, tempo, distância x tempo etc.
  estados    pendente, próxima (accent-soft), concluída (done)
  regras     concluir com campo vazio assume o valor anterior da mesma posição
             "Adicionar série" copia a última
             desmarcar mantém os valores
  a11y       teclado decimal ou numérico; cada campo diz unidade, série e exercício
             próxima série com aria-current="step"; concluir com aria-pressed
  usado em   S04, S08, S12

ExerciseBlock, ExerciseCard                                       ui/Exercise.tsx
  variantes  sozinho; superset, com trilho lateral, faixa e letras A, B...
  regras     superset só existe se configurado; sem ele, nada muda na tela
             a próxima série alterna A e B dentro da rodada
             mover ou remover desfaz superset que ficou com um só
  a11y       superset é role="group"; mover também pelo menu, sem arrastar
  usado em   S04, S08, S12

ExerciseListItem, ExerciseThumb, PinnedNote                       ui/Exercise.tsx
  estados    normal, hover, selecionado; com ou sem mídia; nota vazia ou preenchida
  usado em   S03, S04, S05, S09, S10

RoutineCard, PlanSection, RoutineSummary                          ui/Routine.tsx
  estados    com ou sem "Iniciar"; plano aberto, recolhido, vazio (EmptyState)
  regras     PlanSection é o plano de treino (ex.: ABCDE), com "Adicionar rotina" no fim
  a11y       plano usa aria-expanded; "Iniciar" diz o nome da rotina
  usado em   S02, S03, S04, S07

Modal, ActionMenu                                                 ui/Overlay.tsx
  base       Radix: prende o foco, fecha com Esc, devolve o foco ao gatilho
  usado em   S14, S20, S21, confirmações e todos os menus

Notice, EmptyState, Skeleton                                      ui/Feedback.tsx
  variantes  info, success, error, offline
  a11y       erro é role="alert"; os demais, role="status"

AppNav, Tabs                                                      ui/Navigation.tsx
  a11y       item atual com aria-current="page"; abas do Radix, com setas
  usado em   todas; S05
```

## Tela de salvar (S14)

Título e **duração total**, contada do início ao fim do treino e corrigível. O tempo não aparece durante o treino. Digitar `10500` vira `1:05:00`, porque o teclado numérico do iPhone não tem dois-pontos.

## Fica para a construção das telas

- Arrastar para reordenar. A alça já aparece; hoje só o menu move.
- Unidade lb e mi nos cabeçalhos das séries.
- Faixa de repetições e RPE na linha da série.
- Região fixa de avisos (toast), usando `Notice`.
- MediaPlayer com animação, imagem e erro.
- Gráfico e calendário (S19) e mapa muscular: etapa 2 ou depois.
- Remover `DesignPage` da raiz e servi-la em `/design`.
