# setsnreps

Registro pessoal de musculação: montar rotinas, executá-las na academia e guardar o que foi feito.

## Language

### Planejamento

**Plano de treino**:
Conjunto de **Rotinas** com um nome dado pelo usuário, como "ABCDE". Na interface pode aparecer só como "Plano".
_Avoid_: Pasta, programa, ficha

**Plano em rascunho**:
**Plano de treino** ainda em montagem, que nunca foi usado.
_Avoid_: Plano novo, plano inativo

**Plano ativo**:
O único **Plano de treino** em uso no momento, de onde se iniciam os **Treinos**.
_Avoid_: Plano atual, plano principal

**Plano desativado**:
**Plano de treino** que já foi usado e saiu de uso, mantido para consulta com o período em que valeu. Dois planos podem ter o mesmo nome em períodos diferentes.
_Avoid_: Plano excluído, plano arquivado

**Rotina**:
Os **Exercícios** previstos para um dia, em ordem, com suas **Séries**. Pertence a no máximo um **Plano de treino**.
_Avoid_: Treino, ficha, template

**Rotina avulsa**:
**Rotina** que não pertence a nenhum **Plano de treino**.
_Avoid_: Minhas rotinas, sem pasta

### Execução

**Treino**:
Uma execução feita em uma data, com cargas e repetições reais. Pode partir de uma **Rotina**, mas não muda quando ela é editada depois, e lembra o **Plano de treino** e a **Rotina** do dia.
_Avoid_: Rotina, sessão, workout

**Treino livre**:
**Treino** que não partiu de nenhuma **Rotina**.
_Avoid_: Treino vazio, treino avulso

**Duração total**:
O tempo entre o início e o fim de um **Treino**, conhecido só ao salvar.
_Avoid_: Cronômetro, tempo de descanso

**Valor anterior**:
Carga e repetições feitas na mesma posição de **Série**, no último **Treino** da mesma **Rotina** ou, na falta dele, no último **Treino** com aquele **Exercício**.
_Avoid_: Última carga, carga prevista

**Só hoje**:
Escolha de não levar para a **Rotina** as mudanças feitas durante o **Treino**.
_Avoid_: Manter original

**Atualizar rotina**:
Escolha de aplicar à **Rotina** as mudanças feitas durante o **Treino**.
_Avoid_: Salvar como nova

### Exercícios e séries

**Vídeo de execução**:
Link que mostra como fazer um **Exercício**, escolhido e corrigido pelo usuário.
_Avoid_: Animação, demonstração

**Exercício próprio**:
**Exercício** criado pelo usuário por não existir no catálogo.
_Avoid_: Exercício personalizado, customizado

**Exercício**:
Um movimento do catálogo ou criado pelo usuário, como "Supino Inclinado (Halter)".
_Avoid_: Movimento, atividade

**Série**:
Uma sequência de esforço de um **Exercício**, como 40 kg x 12. Quedas de carga (strip set, drop set) são **Séries** comuns a mais, e aquecimento não é **Série**.
_Avoid_: Set, tipo de série

**Superset**:
Dois ou mais **Exercícios** vizinhos executados alternadamente, uma **Série** de cada por **Rodada**.
_Avoid_: Bi-set, giant set, série conjugada

**Rodada**:
Uma passagem por todos os **Exercícios** de um **Superset**.
_Avoid_: Volta, ciclo
