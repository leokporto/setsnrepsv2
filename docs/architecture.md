# Arquitetura do setsnreps

Telas e fluxos: `screens-and-flows.md`. Prioridades: `features.csv`. Schema: `schema.sql`. Termos: `GLOSSARY.md`, na raiz. Porquês: `adr/`. Data: 2026-12-30.

**Premissa:** um usuário, sem cobrança, sem cadastro público e sem App Store. As tabelas mantêm `user_id` porque custa pouco agora e muito depois.

**Objetivo:** ser o único app de treino em uso. A primeira entrega está pronta quando uma semana inteira do ABCDE for feita só no app.

## Decisões

1. **Um único SPA** atende computador e iPhone. No iPhone ele é instalado pela tela de início (PWA).
2. **Treino só no celular.** O computador cria e edita planos, rotinas e exercícios e, na segunda entrega, mostra o histórico.
3. **Online por padrão, com proteção contra queda de rede.** Ver "Rede e sync".
4. **Um plano ativo por vez.** O anterior é desativado, nunca apagado.
5. **Séries comuns são o padrão.** Só o superset é sinalizado. Aquecimento não é registrado.
6. **Sem cronômetro nem aviso de descanso.** O app mostra só a duração total, na hora de salvar.
7. **Sem importação de histórico.** As primeiras semanas usam as cargas digitadas na rotina.

## Stack

| Camada | Escolha | Por quê |
| --- | --- | --- |
| API | ASP.NET Core Minimal APIs em .NET 10 | é LTS e já está instalado |
| Acesso a dados | EF Core + SQL Server | migrations versionadas; `rowversion` tem suporte nativo |
| Banco | Azure SQL Database, camada gratuita | mesma nuvem do app; ver ADR 0001 |
| Cliente | React + TypeScript + Vite, layout responsivo | um código para computador e iPhone; a própria API serve os arquivos |
| Rede instável | service worker (vite-plugin-pwa) + IndexedDB (Dexie) | reabrir o app e continuar o treino sem sinal |
| Tipos da API | gerados do OpenAPI | cliente e servidor não divergem |
| Login | e-mail e senha, sessão opaca em cookie | um usuário não justifica provedor de identidade |
| Hospedagem | Azure Container Apps, plano de consumo | HTTPS e endereço incluídos, sem domínio próprio |
| Publicação | GitHub Actions, a cada mudança na `master` com testes aprovados | sem passo manual |
| Desenvolvimento | Docker Compose com SQL Server | mesmo motor do Azure |

```
src/Api            uma API, organizada por feature (Exercises, Plans, Routines, Workouts, Sync)
src/Api.Tests      testes contra SQL Server em contêiner
src/web            o SPA
docs               este material; design system em docs/design
private            fora do Git: links dos vídeos de execução e referências locais
```

### Camada gratuita do Azure

| Recurso | Limite mensal | Ao atingir |
| --- | --- | --- |
| [Container Apps](https://learn.microsoft.com/en-us/azure/container-apps/billing) | 180 mil vCPU-segundos, 360 mil GiB-segundos, 2 milhões de acessos | passa a cobrar: criar alerta de custo e limitar a uma réplica |
| [Azure SQL](https://learn.microsoft.com/en-us/azure/azure-sql/database/free-offer?view=azuresql) | 100 mil vCore-segundos, 32 GB | **pausa até o mês seguinte**, opção escolhida na criação |

- Com o mínimo de 0,5 vCore, são cerca de 55 horas de banco ligado por mês. Ele pausa após 15 minutos sem conexão.
- O banco leva cerca de 1 minuto para acordar e responde com erro 40613 enquanto isso. A API tenta de novo e o app mostra a cópia local nesse intervalo.
- **`GET /health` não consulta o banco.** Uma checagem periódica o manteria acordado e gastaria a cota.
- O app também desliga sem uso (zero réplicas), então nada importante pode ficar só na memória. Por isso o bloqueio de login fica no banco.
- **Backup:** restauração a qualquer ponto dos últimos 7 dias. Isso não limita o histórico, que é permanente. A exportação em arquivo entra na segunda entrega.
- **Região:** Brazil South. Se ela não aceitar a camada gratuita do Azure SQL, o que só se descobre na criação, tudo vai para East US. API e banco ficam sempre na mesma região, porque cada consulta atravessaria a distância.

### O que o SPA consegue no iPhone

Aparelho: iPhone 15 Pro Max com iOS 27.0.1. O app precisa ser adicionado à tela de início.

| Necessidade | No SPA instalado | Consequência |
| --- | --- | --- |
| Reabrir e treinar sem rede | sim | usa a última cópia e avisa "sem conexão" |
| Ouvir podcast durante o treino | sim | o app não toca som, então não interrompe o áudio |
| Bloquear a tela entre séries | sim | cada toque já está gravado; a duração sai dos horários de início e fim |
| Não perder o treino | sim, em IndexedDB; pedir `navigator.storage.persist()` | sem instalar, o Safari pode apagar dados após 7 dias sem uso |
| Enviar treino em segundo plano | não | envia ao finalizar, ao recuperar a rede com o app aberto ou na próxima abertura |
| Aviso de descanso, Live Activity, Apple Watch, Apple Health | não | ficam para um eventual app nativo, com a mesma API e o mesmo banco |

Fontes: [política de armazenamento do WebKit](https://webkit.org/?p=14403) e [limites de PWA no iOS](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide). A isenção dos 7 dias para apps instalados é relatada em [bug do WebKit](https://bugs.webkit.org/show_bug.cgi?id=209501), não em documentação formal.

O endereço do app deve ser definitivo: mudar de endereço significa reinstalar no iPhone e perder o que não foi enviado.

## Planos, rotinas e treinos

### Ciclo de vida do plano

```
rascunho  -- ativar -->  ativo  -- desativar, ou ativar outro -->  desativado
   ^                                                                    |
   +---------------------------- copiar --------------------------------+
```

| Estado | Editar | Iniciar treino | Excluir |
| --- | --- | --- | --- |
| Rascunho | sim | não | sim, com suas rotinas |
| Ativo | sim | sim | não |
| Desativado | não | não | não |

- Só existe um plano ativo. O banco garante isso. Plano sem rotinas não pode ser ativado.
- Ativar um plano desativa o anterior e grava as duas datas. A tela mostra "ABCDE, fev-mar 2027".
- Nomes podem se repetir. A chave é o id, não o nome com a data.
- Uma desativação pode ser desfeita enquanto nenhum outro plano for ativado.
- **Copiar** funciona em qualquer estado e cria um rascunho com rotinas, exercícios, séries, supersets e notas.
- Cada cópia de rotina herda o `lineage_id` da original. É isso que mantém os valores anteriores.

**Rotinas:** a que já teve treino é arquivada, nunca excluída. A avulsa fica sempre disponível. "Salvar como nova rotina" existe só no editor, no computador ou no celular, e começa uma linhagem nova.

### Durante o treino

- **Com rede, o app busca atualizações antes de iniciar um treino.**
- **Valor que aparece:** o do último treino da mesma linhagem de rotina, na mesma posição de série. Sem ele, o do último treino com aquele exercício. Sem nenhum, a carga da rotina.
- Dá para adicionar, trocar, remover e reordenar exercícios, e criar um exercício próprio na hora.
- Só um treino em andamento por aparelho. Ele não passa de um aparelho para outro.
- Só aparelho de toque inicia treino, qualquer que seja a largura da tela. No computador não há esse botão.

### Ao finalizar

1. Se houver séries não marcadas, o app avisa quantas são. Confirmando, salva só as feitas; exercício sem nenhuma série feita não entra.
2. Mostra a duração total, corrigível.
3. Se mudaram exercícios, ordem, superset ou quantidade de séries, pergunta: **Só hoje** (padrão) ou **Atualizar rotina**. Série pulada e mudança de carga ou repetições não contam. "Atualizar rotina" muda só a estrutura: séries e exercícios novos entram com os valores feitos, e as cargas que já estavam na rotina ficam como estavam.

Treino sem nenhuma série feita não é salvo; o app oferece descartar.

O treino guarda o nome do plano e da rotina daquele dia, então mudanças posteriores não alteram o passado.

## Séries e supersets

**Séries avançadas não têm marcação.** Seu strip set fica assim, com três séries normais e a última em queda de carga:

| Série | Carga | Reps |
| --- | --- | --- |
| 1 | 40 | 12 |
| 2 | 40 | 12 |
| 3 | 40 | 12 |
| 4 | 40 | 12 |
| 5 | 30 | 12 |
| 6 | 20 | 12 |

As séries 4 a 6 são a última série com as duas quedas de carga. A carga anterior é buscada pela posição, então na semana seguinte a série 5 já sugere 30. "Adicionar série" copia a última linha.

**Superset** existe só se a rotina, ou o treino em andamento, tiver exercícios agrupados. Sem grupo, nada muda na tela. São dois ou mais exercícios vizinhos com o mesmo `superset_group`. Exemplo com antebraço:

```
rodada 1:  extensão 15  ->  flexão 15
rodada 2:  extensão 15  ->  flexão 15
```

- Ao concluir uma série, o destaque passa ao próximo exercício do grupo, na mesma rodada.
- Se um exercício tem menos séries, as rodadas finais seguem só com os demais.
- A API exige que o grupo seja contíguo e tenha ao menos dois exercícios.

**Duração total:** vai de `started_at` a `ended_at`. Não há relógio na tela do treino. Ao salvar, o app mostra a duração e permite corrigi-la, para o caso de você esquecer de finalizar.

## Exercícios

- **Catálogo:** [catalog.csv](catalog.csv), com 235 exercícios em português e inglês. É a fonte do seed.
- **Exercício próprio:** exige nome, tipo de medição, equipamento e músculo principal; os músculos secundários são opcionais. Nome parecido gera aviso, sem impedir. É arquivado, nunca excluído.
- **Vídeo de execução:** cada exercício pode ter um link `https`, do catálogo ou próprio, editável no computador e no celular. O botão "Ver execução" abre o vídeo fora do app e exige rede.
- A lista inicial tem 195 links, em `private/exercise-videos.csv`. São vídeos de um curso e o repositório é público, por isso o arquivo fica fora do Git e entra no banco por um comando.
- Os links ficam em `exercise_videos`, separados do catálogo. Atualizar o catálogo nunca desfaz um link corrigido.

## Schema

Tabelas: 14, em [schema.sql](schema.sql), testadas em SQL Server 2025 (LocalDB).

- **Acesso:** `users`, `sessions`, `user_settings`
- **Exercícios:** `exercises`, `exercise_translations`, `exercise_muscles`, `exercise_videos`
- **Planejamento:** `training_plans`, `routines`, `routine_exercises`, `routine_sets`
- **Treinos:** `workouts`, `workout_exercises`, `workout_sets`

Entram depois, em migration própria: imagem e animação, RPE, faixa de repetições, medidas corporais.

**Regra de acesso:** checagem na camada de dados. Um filtro global do EF Core restringe toda consulta ao `user_id` da sessão. Chaves compostas impedem que rotina ou treino aponte para plano de outro usuário. A API ainda valida que todo `exercise_id` recebido é do catálogo ou do próprio usuário.

### Escolhas de modelagem

- **Peso e distância** guardam o valor e a unidade digitados; kg e metros são colunas geradas. Assim, 100 lb continua exatamente 100 lb.
- **Não há `status` no treino,** porque o servidor só recebe treino finalizado.
- **O nome do exercício não é copiado para o treino.** Exercício nunca é apagado, então o nome atual sempre resolve.
- **Plano e rotina têm o nome copiado para o treino,** porque podem mudar depois.
- **`workouts.time_zone`** define em que dia o treino cai no calendário.

## Rede e sync

| Ação | Sem rede |
| --- | --- |
| Abrir o app, ver plano ativo e rotinas | funciona, com a última cópia |
| Treinar, trocar exercícios, finalizar | funciona; envia quando a rede voltar |
| Criar exercício próprio no meio do treino | funciona; envia antes do treino |
| "Atualizar rotina" ao finalizar | funciona; envia antes do treino |
| Criar e editar planos e rotinas, corrigir vídeo | **exige rede** |
| Primeiro acesso e login | **exige rede** |

O app guarda no aparelho o catálogo, o plano ativo, as rotinas e os últimos treinos necessários aos valores anteriores. Ao abrir, mostra essa cópia e busca o que mudou.

1. **Treino em andamento** existe só no aparelho, gravado a cada toque.
2. **Pendências** ficam na tabela local `outbox`, com `mutation_id`, `base_version` e o agregado inteiro. O envio segue a ordem exercícios, rotinas, treinos. Uma trava (Web Locks) impede duas abas de enviarem juntas.
3. **Leitura:** `GET /api/sync?cursor=N` traz o que mudou, inclusive exclusões. Agregado com pendência local não é sobrescrito.

| Situação | Resposta |
| --- | --- |
| Reenvio da mesma gravação (`mutation_id` igual ao último) | 200 com o estado atual, sem gravar de novo |
| `base_version` igual à do servidor | grava, sobe `version` |
| `base_version` antiga | 409 com a versão atual; o app mostra as duas, com data e aparelho, e você escolhe uma |
| Treino novo | nunca conflita, porque o id nasce no aparelho |
| Rotina arquivada, excluída ou de plano desativado antes do envio | o treino é salvo normalmente; a atualização da rotina é descartada, com aviso |
| Preferências e ordem das listas | vale a última gravação |

Reordenar não sobe `version`, então não gera conflito.

## API

Todas exigem sessão, exceto login e health. "Dono" significa o usuário da sessão; id de outro usuário responde 404. Gravação de exercício, plano, rotina e treino leva `mutationId` e `baseVersion` (0 na criação).

### Primeira entrega: 18 rotas

| Rota | O que faz | Entrada | Saída | Fluxo |
| --- | --- | --- | --- | --- |
| `POST /api/auth/login` | abre sessão; bloqueia após tentativas repetidas | e-mail, senha, aparelho | cookie | F08 |
| `POST /api/auth/logout` | encerra a sessão | | 204 | F08 |
| `GET /api/me` | usuário e preferências | | usuário, preferências | F08 |
| `GET /api/catalog` | catálogo completo | `If-None-Match` | exercícios ou 304 | F01, F04 |
| `PUT /api/exercises/{id}` | cria ou edita exercício próprio | exercício, nome, músculos | agregado ou 409 | F03 |
| `DELETE /api/exercises/{id}` | arquiva exercício próprio | `baseVersion` | 204 | F03 |
| `PUT /api/exercises/{id}/video` | define ou remove o link de execução | link ou vazio | link | F03 |
| `PUT /api/plans/{id}` | cria ou renomeia plano | título | agregado ou 409 | F02 |
| `POST /api/plans/{id}/copy` | copia para um rascunho | id e título do novo | plano e rotinas | F02 |
| `POST /api/plans/{id}/activate` | ativa e desativa o anterior; também desfaz desativação | `baseVersion` | planos alterados ou 409 | F02 |
| `POST /api/plans/{id}/deactivate` | desativa | `baseVersion` | agregado ou 409 | F02 |
| `DELETE /api/plans/{id}` | exclui rascunho e suas rotinas | `baseVersion` | 204 ou 409 | F02 |
| `PUT /api/routines/{id}` | cria, edita ou salva como nova | rotina completa | agregado ou 409 | F01, F06 |
| `DELETE /api/routines/{id}` | exclui, ou arquiva se já teve treino | `baseVersion` | 204 | F02 |
| `PUT /api/order` | ordem de planos e rotinas | lista de id, plano, posição | 204 | F02 |
| `PUT /api/workouts/{id}` | grava treino finalizado | treino completo | agregado | F04, F05, F06 |
| `GET /api/sync` | mudanças desde o cursor | `cursor`, `limit` | agregados, próximo cursor, `hasMore` | todos |
| `GET /health` | processo no ar, sem consultar o banco | | 200 | |

Busca e filtros rodam no cliente, sem acento e com aliases, porque o catálogo cabe na memória.

### Segunda entrega em diante

| Rota | O que faz | Tela |
| --- | --- | --- |
| `PUT /api/settings` | idioma, tema e unidades | S06 |
| `GET /api/workouts` | histórico paginado | S16 a S18 |
| `DELETE /api/workouts/{id}` | exclui; corrigir reaproveita o `PUT` | S17 |
| `GET /api/export` | todos os dados em arquivo | S06 |
| `GET /api/stats` | duração, repetições, volume, séries por músculo | S19 |

**Jobs:** nenhum. Sessões vencidas são apagadas no login. **Comandos no servidor:** criar usuário, redefinir senha, carregar vídeos.

## The parts that bite

- **Teste no iPhone exige HTTPS:** o service worker não roda em `http://` pela rede local. Todo o resto é testado antes em Docker; o teste no aparelho é feito na versão publicada no Azure.
- **Atualização do app durante o treino:** a versão nova só é aplicada sem treino em andamento.
- **Safari e app instalado são separados:** login e dados não são compartilhados entre eles. Instalar antes do primeiro treino.
- **Fuso horário:** instantes em UTC. O dia do treino vem de `workouts.time_zone`, senão um treino às 22h cai no dia seguinte.
- **Reenvio:** a resposta pode se perder no caminho. O `mutation_id` distingue reenvio de conflito.
- **Corrida no cursor:** uma gravação lenta pode confirmar depois de outra com número maior. A leitura vai só até `min_active_rowversion()`, então o aparelho não pula nenhuma.
- **Banco restaurado de backup:** o cursor do aparelho fica à frente do banco. A API percebe e pede sync completo.
- **Sessão vencida no meio do treino:** não bloqueia nada. O app só pede login na hora de enviar. A sessão dura 90 dias e se renova com o uso.
- **App público na internet:** sem rota de cadastro; senha de no mínimo 15 caracteres; 5 falhas seguidas bloqueiam por 15 minutos. Cookie `HttpOnly`, `Secure`, `SameSite=Strict`. Senhas e conexões ficam nos segredos do Azure e do GitHub, nunca no repositório.
- **Licença de mídia:** uso próprio não dispensa licença. Mídia e bases da RepDB **não entram no Git**, porque a licença veta redistribuição.
- **Séries por músculo:** definir se músculo secundário conta inteiro, meio ou nada antes de construir o S19.

## Build order

As telas do celular são o mesmo SPA em largura menor: S08 é o S04, S10 é o S05, S11 é o S20 e S15 é o S06.

1. **Fatia vertical.** Login, criar rotina no computador, treinar no iPhone, ver o treino no banco. Aceita em Docker e, em seguida, publicada no Azure.
   - Telas: S01, S02, S04, S07, S12, S14, em versão simples
   - **Pronto quando:** fechar o app no meio do treino não perde série; reenviar o treino não duplica; o app reabre no iPhone em modo avião
2. **Resto da primeira entrega.** Copiar, ativar e desativar planos; superset; valores anteriores; trocar exercícios no treino; "Só hoje" e "Atualizar rotina"; treino livre; exercício próprio; vídeos. Português, kg e km, tema conforme o aparelho.
   - **Pronto quando:** uma semana inteira do ABCDE for feita só no app
3. **Segunda entrega.** Histórico, correção de treinos salvos, exportação, tela de configurações com idioma e unidades.
4. **Depois.** Gráficos e calendário (S19), faixa de repetições, RPE, resumo da rotina, imagem própria e animações.
5. **Talvez.** Anilhas, mapa muscular, medidas corporais.
6. **Só se fizer falta:** app nativo, que abre descanso com aviso (S13), Live Activity, Apple Watch e Apple Health.

## Em aberto

- Telas de execução: S07, S12 e S14 seguem sem prints. Não muda o schema, mas pode mudar o layout.
