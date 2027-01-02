# 01: Ambiente em Docker com testes automáticos

**What to build:** Um comando sobe banco, API e app no computador. Outro roda os três tipos de teste, os mesmos que o GitHub Actions roda a cada envio.

**Blocked by:** None (can start immediately)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), história 83

- [ ] Um comando sobe SQL Server, API e app em Docker, e a página abre no navegador
- [ ] As 14 tabelas do schema são criadas por migration
- [ ] A checagem de saúde responde sem consultar o banco
- [ ] Há um teste de unidade, um de API com SQL Server em contêiner e um de ponta a ponta no navegador, todos passando
- [ ] O GitHub Actions roda os três em branches e na `master`
- [ ] Os tipos do cliente são gerados do OpenAPI, e diferença entre eles quebra o build
- [ ] Nenhuma senha fica no repositório; há um exemplo de configuração sem valores
