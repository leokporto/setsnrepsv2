# 14: Criar um exercício próprio

**What to build:** O usuário cadastra um exercício que falta, pela biblioteca ou dentro do editor, e continua de onde parou.

**Blocked by:** 04 (Criar e editar uma rotina avulsa)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 12, 13, 14, 16, 17, 18

- [ ] Exige nome, tipo de medição, equipamento e músculo principal; secundários são opcionais
- [ ] Nome parecido com um existente gera aviso e permite continuar
- [ ] Criado no editor, já entra na rotina; busca sem resultado oferece criar
- [ ] Pode ser editado e arquivado; o arquivado some da busca, mas continua nas rotinas e treinos
- [ ] Exercício do catálogo não pode ser editado nem arquivado
