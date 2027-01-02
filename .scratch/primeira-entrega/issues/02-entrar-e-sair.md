# 02: Entrar e sair

**What to build:** O dono cria o usuário por comando. O usuário entra com e-mail e senha, continua conectado e pode sair.

**Blocked by:** 01 (Ambiente em Docker com testes automáticos)

**Status:** ready-for-agent

**Spec:** [spec.md](../spec.md), histórias 1, 2, 3, 4, 6

- [ ] Comandos criam o usuário e redefinem a senha; senha com menos de 15 caracteres é recusada
- [ ] Não existe rota de cadastro
- [ ] A sessão dura 90 dias e se renova com o uso, separada por aparelho
- [ ] 5 falhas seguidas bloqueiam por 15 minutos, mesmo que a API reinicie
- [ ] A mensagem de erro não revela se o e-mail existe
- [ ] Redefinir a senha encerra as sessões abertas
- [ ] "Sair" fica em um menu na tela inicial; a aba Ajustes não aparece
- [ ] Sem sessão, toda rota responde 401, menos login e saúde
