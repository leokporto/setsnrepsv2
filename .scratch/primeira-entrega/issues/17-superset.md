# 17: Fazer superset

**What to build:** O usuário agrupa exercícios vizinhos no editor e alterna entre eles no treino.

**Blocked by:** 05 (Registrar séries no celular)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 42, 56

- [ ] Agrupar e desagrupar no editor; mover um exercício para fora desfaz o grupo partido
- [ ] No treino, concluir uma série leva ao próximo exercício da mesma rodada
- [ ] Com quantidades diferentes de séries, as rodadas finais seguem com os que restam
- [ ] Sem superset, nada muda na tela
- [ ] A API recusa grupo não contíguo ou com um só exercício
