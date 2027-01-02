# 04: Criar e editar uma rotina avulsa

**What to build:** O usuário monta uma rotina no computador, com a biblioteca ao lado, ou no celular, e ela aparece na lista.

**Blocked by:** 03 (Consultar o catálogo de exercícios)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 37, 38, 39, 40, 41, 43, 44, 46, 49

- [ ] Cria e edita rotina com título, exercícios, séries e nota por exercício
- [ ] "Adicionar série" copia a anterior; a carga pode ficar vazia
- [ ] Os campos seguem o tipo de medição do exercício, nos 8 tipos
- [ ] Exercícios podem ser reordenados, trocados e removidos, também pelo teclado
- [ ] Sair sem salvar pede confirmação
- [ ] Reenviar a mesma gravação não cria nada novo; versão antiga responde 409
- [ ] Rotina de outro usuário responde 404
- [ ] Exercício que não é do catálogo nem do usuário é recusado
