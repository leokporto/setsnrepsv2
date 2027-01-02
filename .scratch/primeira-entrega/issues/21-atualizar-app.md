# 21: Atualizar o app sem interromper o treino

**What to build:** Uma versão nova entra sozinha, mas nunca durante um treino.

**Blocked by:** 07 (Treinar sem rede)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), história 78

- [ ] Sem treino em andamento, a versão nova é aplicada na abertura seguinte
- [ ] Com treino em andamento, a troca espera o treino terminar
- [ ] Dados locais e envios pendentes sobrevivem à atualização, inclusive quando a estrutura local muda
