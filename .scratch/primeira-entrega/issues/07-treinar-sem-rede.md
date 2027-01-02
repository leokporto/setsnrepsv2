# 07: Treinar sem rede

**What to build:** O app abre sem conexão com a última cópia, deixa treinar e finalizar, e envia sozinho quando a rede volta.

**Blocked by:** 06 (Finalizar e salvar o treino)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 5, 7, 51, 71, 72, 73, 77

- [ ] O app pode ser instalado e abre sem rede, com o aviso "sem conexão"
- [ ] Finalizar sem rede guarda o treino, mostra que há envio pendente e envia quando a rede volta com o app aberto ou na próxima abertura
- [ ] Com rede, busca mudanças ao abrir e antes de iniciar; se demorar, permite começar com a cópia
- [ ] O app mostra a cópia enquanto o banco acorda, e a API tenta de novo nesse intervalo
- [ ] Sessão vencida não interrompe o treino; o login é pedido na hora de enviar, sem perder nada
- [ ] Sair com envio pendente avisa antes
- [ ] Sem rede, criar e editar rotinas fica desabilitado, com o motivo
- [ ] Gravações simultâneas não fazem o aparelho pular mudanças; banco restaurado força sincronização completa
- [ ] Duas abas abertas não enviam a mesma pendência duas vezes
