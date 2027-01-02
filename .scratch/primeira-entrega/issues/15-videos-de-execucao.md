# 15: Ver e corrigir vídeos de execução

**What to build:** O usuário abre o vídeo de um exercício e corrige o link no computador ou no celular.

**Blocked by:** 03 (Consultar o catálogo de exercícios)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 19, 20, 21, 22, 23

- [ ] "Ver execução" abre o vídeo fora do app; sem link, oferece incluir
- [ ] O link pode ser incluído, trocado e removido; só `https` é aceito
- [ ] Um comando carrega a lista inicial de um arquivo fora do repositório e informa nomes não encontrados
- [ ] Carregar de novo a lista ou o catálogo não desfaz link corrigido ou removido pelo usuário
- [ ] Testes usam links fictícios; nenhum link do curso entra no Git
