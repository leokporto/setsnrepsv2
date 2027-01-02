# 11: Ativar e desativar um plano

**What to build:** O usuário ativa o plano, treina com ele no celular e, ao trocar, o anterior fica guardado com o período.

**Blocked by:** 07 (Treinar sem rede); 10 (Montar um plano de treino)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 26, 27, 28, 29, 33, 34, 50

- [ ] Ativar desativa o anterior e grava as duas datas; nunca há dois ativos, mesmo com pedidos simultâneos
- [ ] Plano sem rotinas não pode ser ativado
- [ ] Desativar funciona sem ativar outro e pode ser desfeito até que outro seja ativado
- [ ] Plano desativado é só consulta, também pela API, inclusive para receber ou perder rotinas
- [ ] Plano já ativado não pode ser excluído
- [ ] A lista mostra o período ao lado do nome, como "ABCDE, fev-mar 2027"
- [ ] O celular mostra as rotinas do plano ativo e as avulsas
