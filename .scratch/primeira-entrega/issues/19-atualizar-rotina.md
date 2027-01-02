# 19: Só hoje ou Atualizar rotina

**What to build:** Ao finalizar um treino com mudanças, o usuário escolhe se elas valem para as próximas vezes.

**Blocked by:** 13 (Salvar como nova e remover rotina); 17 (Fazer superset); 18 (Mudar exercícios no treino e treino livre)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 68, 69, 76

- [ ] A pergunta aparece só quando mudam exercícios, ordem, superset ou quantidade de séries
- [ ] Série pulada e mudança de carga ou repetições não geram a pergunta
- [ ] "Só hoje" é o padrão e não altera a rotina
- [ ] "Atualizar rotina" muda só a estrutura: o que é novo entra com os valores feitos, e as cargas existentes ficam como estavam
- [ ] Funciona sem rede, e a rotina é enviada antes do treino
- [ ] Com rotina arquivada, excluída ou de plano desativado, o treino é salvo e um aviso diz que a rotina não foi atualizada
- [ ] Treino livre não faz a pergunta
