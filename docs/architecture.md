# Architecture: setsnreps (funcionalidades centrais do Hevy, para uso próprio)

Base: `recon.md` e `features.csv`. Schema: `schema.sql`. Data: 2026-12-28, terceira versão.

**Premissa:** um usuário, sem cobrança, sem cadastro público e sem App Store. As tabelas mantêm `user_id` porque custa pouco agora e muito depois.

## Decisões desta versão

1. **Um único SPA** atende computador e iPhone. No iPhone ele é instalado pela tela de início (PWA). O app nativo deixa de fazer parte do plano inicial.
2. **Séries comuns são o padrão.** Só o superset é sinalizado, e apenas quando configurado na rotina. Aquecimento não é registrado.
3. **Sem cronômetro nem aviso de descanso.** Voltam à discussão se houver app nativo.
4. **O app conta só a duração total do treino,** mostrada na hora de salvar.
5. **Plano de treino agrupa rotinas.** É a "pasta" do Hevy com nome melhor.

## Stack

| Camada | Escolha | Por quê |
| --- | --- | --- |
| API | ASP.NET Core Minimal APIs em .NET 10 | é LTS e já está instalado; o 11 tem suporte mais curto |
| Acesso a dados | EF Core + Npgsql | migrations versionadas; triggers e colunas geradas entram como SQL na migration |
| Banco | PostgreSQL 18 (o schema exige 15+) | um banco só |
| Cliente | React + TypeScript + Vite, layout responsivo | um código para computador e iPhone; a própria API serve os arquivos |
| Offline | service worker (vite-plugin-pwa) + IndexedDB (Dexie) | o app abre e registra treino sem rede |
| Tipos da API | gerados do OpenAPI | cliente e servidor não divergem |
| Login | e-mail e senha, sessão opaca em cookie | um usuário não justifica provedor de identidade |
| Mídia | pasta em disco servida em `/media` | poucos arquivos; storage externo só somaria peças |
| Hospedagem | Docker Compose (API + Postgres) com HTTPS do Tailscale | sem domínio, sem certificado pago e sem expor a API |
| Pagamento, e-mail, fila | nenhum | não há cobrança, convite nem job que exija fila |

```
src/Api            uma API, organizada por feature (Exercises, Routines, Workouts, Sync)
src/Api.Tests      testes contra Postgres real
src/web            o SPA
docs               este material; design system em docs/design
```

### O que o SPA consegue no iPhone

Seu aparelho: iPhone 15 Pro Max com iOS 27.0.1. O app precisa ser adicionado à tela de início.

| Necessidade | No SPA instalado | Consequência |
| --- | --- | --- |
| Abrir e treinar sem rede | sim | nenhuma |
| Ouvir podcast durante o treino | sim | o app não toca som, então não interrompe o áudio |
| Bloquear a tela entre séries | sim | cada toque já está gravado; a duração sai dos horários de início e fim |
| Não perder o treino | sim, em IndexedDB; pedir `navigator.storage.persist()` | sem instalar, o Safari pode apagar dados após 7 dias sem uso |
| Enviar treino em segundo plano | não | envia ao finalizar, ao recuperar a rede com o app aberto ou na próxima abertura |
| Aviso de descanso, Live Activity, Apple Watch, Apple Health | não | ficam para um eventual app nativo, com a mesma API e o mesmo banco |

Fontes: [política de armazenamento do WebKit](https://webkit.org/?p=14403) e [limites de PWA no iOS](https://www.magicbell.com/blog/pwa-ios-limitations-safari-support-complete-guide). A isenção dos 7 dias para apps instalados é relatada em [bug do WebKit](https://bugs.webkit.org/show_bug.cgi?id=209501), não em documentação formal.

### HTTPS sem comprar certificado

O modo offline exige HTTPS, mas o certificado é gratuito (Let's Encrypt).

| Caminho | Custo | Como funciona | Limite |
| --- | --- | --- | --- |
| **Tailscale (recomendado)** | certificado grátis, sem domínio | rede privada entre seu PC ou servidor e o iPhone, com endereço `https://maquina.rede.ts.net` | o iPhone precisa do app Tailscale ligado para sincronizar |
| Domínio próprio + Caddy | só o domínio | o Caddy emite e renova o certificado sozinho | a API fica exposta na internet |

Recomendo o Tailscale: a API não fica pública, e serve também para testar no iPhone enquanto o código roda no seu Windows. **O treino não depende dele**, porque roda offline; ele só é necessário para instalar, atualizar e sincronizar.

- O nome da máquina e o da rede vão para um [registro público de certificados](https://tailscale.com/docs/how-to/set-up-https-certificates). Use nomes neutros.
- Confirmar ao criar a conta que o plano gratuito inclui HTTPS; a documentação lida não menciona planos.
- O endereço deve ser definitivo: mudar de endereço significa reinstalar o app e perder o que não foi sincronizado.

## Plano, rotina e treino

| Termo no app | O que é | Exemplo | Tabela |
| --- | --- | --- | --- |
| Plano de treino | conjunto de rotinas, com nome dado por você | ABCDE | `training_plans` |
| Rotina | os exercícios de um dia | A - Peito + Tríceps | `routines` |
| Treino | uma execução, com data e cargas | A, em 28/12 | `workouts` |

Criar um plano leva direto a adicionar a primeira rotina nele. Uma rotina pode ficar fora de qualquer plano, em "Rotinas avulsas", e mudar de plano depois.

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

## Schema

Tabelas: 14, em [schema.sql](schema.sql).

- **Acesso:** `users`, `sessions`, `user_settings`
- **Exercícios:** `exercises`, `exercise_translations`, `exercise_muscles`, `exercise_media`
- **Rotinas:** `training_plans`, `routines`, `routine_exercises`, `routine_sets`
- **Treinos:** `workouts`, `workout_exercises`, `workout_sets`

`body_measurements` entra em migration própria, na etapa 2.

**Regra de acesso:** checagem na camada de dados, sem RLS. Um filtro global do EF Core restringe toda consulta ao `user_id` da sessão. Chaves compostas impedem que rotina aponte para plano de outro usuário. A API ainda precisa validar que todo `exercise_id` recebido é do catálogo ou do próprio usuário.

### Diferenças em relação ao recon

| Recon | Aqui | Motivo |
| --- | --- | --- |
| peso em kg + unidade digitada | valor e unidade digitados; kg é coluna gerada | 100 lb continua exatamente 100 lb |
| `set_type` | não existe | só o superset é sinalizado |
| `Workout.status` | não existe | o servidor só recebe treino finalizado |
| `exercise_name_snapshot` | não existe | exercício nunca é apagado, então o nome atual sempre resolve |
| unidade de peso por exercício | sem tabela | o app sugere a unidade da última série daquele exercício |
| `rest_seconds`, `default_rest_seconds`, `keep_awake` | não existem | descanso fora do plano; entram por migration se voltarem |
| | `workouts.time_zone` | define em que dia o treino cai no calendário |

## Sync

O SPA **sempre** lê do IndexedDB e grava nele primeiro, no computador e no iPhone. Existe um só caminho de dados. O sync trabalha com agregados inteiros: uma rotina viaja com seus exercícios e séries; um treino também.

1. **Tudo fica local:** catálogo, rotinas e treinos. Valores anteriores não dependem de rede.
2. **Treino em andamento** existe só no aparelho, gravado a cada toque. Há no máximo um ativo.
3. **Gravação:** cada alteração entra na tabela local `outbox`, com `mutation_id`, `base_version` e o agregado. Há no máximo uma pendência por agregado; nova edição substitui a anterior, salvo se ela já estiver em envio.
4. **Envio:** em ordem (exercícios, planos, rotinas, treinos), por causa das referências. Uma trava (Web Locks) impede duas abas de enviarem juntas.
5. **Leitura:** depois do envio, `GET /api/sync?cursor=N` traz o que mudou, inclusive exclusões. Agregado com pendência local não é sobrescrito.

| Situação | Resposta |
| --- | --- |
| Reenvio da mesma gravação (`mutation_id` igual ao último) | 200 com o estado atual, sem gravar de novo |
| `base_version` igual à do servidor | grava, sobe `version` |
| `base_version` antiga | 409 com a versão atual; o app oferece manter a do servidor, sobrescrever ou salvar como cópia |
| Treino novo | nunca conflita, porque o id nasce no aparelho |
| Preferências e ordem das listas | vale a última gravação |

Reordenar não sobe `version`, então mover uma rotina no computador não gera conflito com a edição dela no iPhone.

## API

Todas exigem sessão, exceto login e health. "Dono" significa o usuário da sessão; id de outro usuário responde 404. Toda gravação de agregado leva `mutationId` e `baseVersion` (0 na criação).

### Etapa 1: 16 rotas

| Rota | O que faz | Quem | Entrada | Saída | Fluxo |
| --- | --- | --- | --- | --- | --- |
| `POST /api/auth/login` | abre sessão | público, com limite de tentativas | e-mail, senha | cookie | F08 |
| `POST /api/auth/logout` | encerra a sessão | dono | | 204 | F08 |
| `GET /api/me` | usuário e preferências | dono | | usuário, preferências | F08 |
| `PUT /api/settings` | grava preferências | dono | preferências | preferências | F07 |
| `GET /api/catalog` | catálogo completo nos dois idiomas | dono | `If-None-Match` | exercícios ou 304 | F01, F04 |
| `PUT /api/exercises/{id}` | cria, edita ou duplica exercício próprio | dono | exercício, traduções, músculos | agregado | F03 |
| `DELETE /api/exercises/{id}` | arquiva | dono | `baseVersion` | 204 | F03 |
| `PUT /api/exercises/{id}/image` | troca a imagem | dono | arquivo até 5 MB | mídia | F03 |
| `PUT /api/plans/{id}` | cria ou renomeia plano de treino | dono | título | agregado | F02 |
| `DELETE /api/plans/{id}` | exclui o plano; as rotinas viram avulsas | dono | `baseVersion` | 204 | F02 |
| `PUT /api/routines/{id}` | cria, edita ou duplica | dono | rotina completa | agregado ou 409 | F01, F06 |
| `DELETE /api/routines/{id}` | exclui; o histórico fica | dono | `baseVersion` | 204 | F02 |
| `PUT /api/order` | ordem de planos e rotinas | dono | lista de id, plano, posição | 204 | F02 |
| `PUT /api/workouts/{id}` | grava treino finalizado | dono | treino completo | agregado | F04, F05, F06 |
| `GET /api/sync` | mudanças desde o cursor | dono | `cursor`, `limit` | agregados, próximo cursor, `hasMore` | todos |
| `GET /health` | API e banco no ar | público | | 200 ou 503 | |

Busca e filtros rodam no cliente, sem acento e com aliases, porque 200 exercícios cabem na memória.

### Etapa 2: mais 4 rotas

| Rota | O que faz | Entrada | Saída | Tela |
| --- | --- | --- | --- | --- |
| `DELETE /api/workouts/{id}` | exclui | `baseVersion` | 204 | S17 |
| `GET /api/stats` | duração, repetições, volume, séries por músculo | período, agrupamento | série temporal | S19 |
| `GET /api/export` | CSV ou JSON | formato | arquivo | S06 |
| `POST /api/import/hevy` | importa o CSV exportado por você no Hevy | arquivo, mapa de exercícios | criados, ignorados, sem correspondência | S06 |

Lista, detalhe e histórico por exercício (S16 a S18) leem o IndexedDB, sem rota própria. Editar treino passado reaproveita `PUT /api/workouts/{id}`.

**Webhooks:** nenhum. **Jobs:** backup diário do banco e da pasta de mídia; limpeza diária de sessões vencidas.

## The parts that bite

- **Teste no iPhone exige HTTPS desde o começo:** o service worker não roda em `http://` pela rede local. O Tailscale entra na primeira fatia.
- **Atualização do app durante o treino:** a versão nova só é aplicada sem treino ativo.
- **Safari e app instalado são separados:** login e dados não são compartilhados entre eles. Instalar antes do primeiro treino.
- **Fuso horário:** instantes em UTC. O dia do treino vem de `workouts.time_zone`, senão um treino às 22h cai no dia seguinte.
- **Reenvio:** a resposta pode se perder no caminho. O `mutation_id` distingue reenvio de conflito.
- **Corrida no cursor:** o contador fica na linha do usuário, não em uma sequence. Assim as gravações confirmam na ordem do número e o aparelho não pula nenhuma.
- **Sessão vencida no meio do treino:** não bloqueia nada. O app só pede login na hora de enviar. A sessão dura 90 dias e se renova com o uso.
- **Troca de unidade durante o treino:** séries digitadas mantêm a unidade; só as novas usam a nova.
- **Limite de arquivo:** imagem até 5 MB, validada pelo conteúdo e regravada em WebP, o que remove a localização da foto.
- **Mídia offline:** guardar no aparelho só a mídia dos exercícios que estão em rotinas.
- **Licença de mídia:** uso próprio não dispensa licença. O banco recusa mídia de terceiros sem o campo `license`. Mídia e bases da RepDB **não entram no Git**, porque a licença veta redistribuição.
- **Exposição na internet:** sem rota de cadastro; o usuário é criado por comando no servidor. Cookie `HttpOnly`, `Secure`, `SameSite=Strict`.
- **Importação repetida:** o id do treino importado deriva de título e início, então importar duas vezes não duplica.
- **Séries por músculo:** definir se músculo secundário conta inteiro, meio ou nada antes de construir o S19.

## Build order

As telas do celular do recon são o mesmo SPA em largura menor: S08 é o S04, S10 é o S05, S11 é o S20 e S15 é o S06.

1. **Fatia vertical.** Criar rotina no computador, treinar no iPhone em modo avião, ver o treino no banco.
   - Telas: S01, S02, S04, S07, S12, S14, em versão simples
   - Tabelas: todas, já que a primeira migration cria o schema; seed com 20 exercícios sem mídia
   - Rotas: login, catálogo, `PUT` de rotina, `PUT` de treino, sync, health
   - Infra: Tailscale no Windows e no iPhone
   - **Pronto quando:** fechar o app no meio do treino não perde série; reenviar o treino não duplica; o app abre no iPhone em modo avião
2. **Must-haves, por área.**
   - Rotinas: S03, S08, S21; superset, planos de treino, notas
   - Execução: superset em rodadas, valores anteriores, alterar exercícios, treino livre, descartar, atualizar rotina
   - Exercícios: S05, S09, S10, S11, S20; catálogo de 150 a 200 nos dois idiomas; mídia
   - Configurações: S06, S15; Nord claro e escuro, idioma, unidades
3. **Should-haves da etapa 1.** Faixa de repetições, RPE, reordenar, duplicar, resumo da rotina, aliases, imagem própria.
4. **Etapa 2.** Importação do Hevy primeiro, para o dashboard nascer com seus 209 treinos. Depois S16, S17, S18, S19 e exportação.
5. **Could-haves.** Anilhas, tela ligada, mapa muscular, medidas corporais.
6. **Só se fizer falta:** app nativo, que abre descanso com aviso (S13), Live Activity, Apple Watch e Apple Health.

## Em aberto

- Onde a API vai morar depois do desenvolvimento: VPS ou máquina em casa. Para sincronizar, ela precisa estar ligada.
- Telas de execução: S07, S12 e S14 seguem sem prints. Não muda o schema, mas pode mudar o layout.
