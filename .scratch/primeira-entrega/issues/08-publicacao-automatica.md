# 08: Preparar a publicação automática

**What to build:** Cada mudança na `master` com testes aprovados é publicada no Azure, sem passo manual.

**Blocked by:** 01 (Ambiente em Docker com testes automáticos)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), história 80

- [ ] Com testes falhando, nada é publicado
- [ ] As migrations rodam antes da troca de versão; se falharem, a versão atual continua no ar
- [ ] Um roteiro descreve como criar os recursos e onde guardar cada segredo
- [ ] Os recursos usam plano de consumo, de zero a uma réplica, e Azure SQL gratuito que pausa ao fim da cota
- [ ] A região é um parâmetro único para API e banco
- [ ] O trabalho é feito em branch e só vai para a `master` depois de aceito em Docker
