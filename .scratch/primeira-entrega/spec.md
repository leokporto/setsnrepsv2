# Primeira entrega: uma semana do ABCDE só no app

Status: ready-for-agent

## Problem Statement

Quem treina com um plano dividido em várias rotinas precisa montar esse plano com conforto, no computador, e registrar cada série na academia com o mínimo de toques, vendo o que fez da última vez. Hoje isso depende de um aplicativo de terceiros. Além disso, trocar de plano apagando os exercícios das rotinas antigas faz perder o registro do plano anterior, e uma queda de sinal na academia não pode custar um treino.

## Solution

Um app próprio, de um só usuário, aberto no navegador do computador e instalado na tela de início do iPhone. No computador, o usuário cria planos, rotinas e exercícios. No celular, inicia o treino a partir do plano ativo, conclui séries com um toque e finaliza, mesmo que a rede caia no meio.

A entrega está pronta quando uma semana inteira do ABCDE for feita só no app.

## User Stories

### Acesso

1. Como usuário, quero entrar com e-mail e senha, para que só eu veja meus dados.
2. Como usuário, quero continuar conectado por 90 dias em cada aparelho, renovados pelo uso, para não digitar a senha na academia.
3. Como usuário, quero que o login seja bloqueado por um tempo após falhas seguidas, para que ninguém adivinhe minha senha.
4. Como usuário, quero sair de um aparelho, para encerrar o acesso nele.
5. Como usuário, quero ser avisado se houver treino não enviado ao sair, para não perdê-lo.
6. Como dono do servidor, quero criar o usuário e redefinir a senha por comando, para não existir cadastro público.
7. Como usuário, quero que uma sessão vencida durante o treino não me interrompa, para só entrar de novo na hora de enviar.

### Catálogo e exercícios próprios

8. Como usuário, quero um catálogo pronto com os exercícios comuns de academia, para montar rotinas sem cadastrar tudo.
9. Como usuário, quero buscar por parte do nome, sem acento e por apelidos, para achar o exercício do jeito que eu o chamo.
10. Como usuário, quero filtrar por equipamento e por grupo muscular, para escolher entre as opções da academia.
11. Como usuário, quero ver equipamento e músculos de um exercício, para saber o que ele trabalha.
12. Como usuário, quero criar um exercício próprio com nome, tipo de medição, equipamento e músculo principal, para registrar o que falta no catálogo.
13. Como usuário, quero informar músculos secundários só se quiser, para cadastrar rápido.
14. Como usuário, quero ser avisado quando já existir um nome parecido, sem ser impedido, para evitar duplicados por engano.
15. Como usuário, quero criar o exercício próprio dentro do editor de rotina e no meio do treino, para não perder o que estou fazendo.
16. Como usuário, quero que o exercício recém-criado já venha selecionado, para continuar de onde parei.
17. Como usuário, quero editar um exercício próprio, para corrigir nome ou músculos.
18. Como usuário, quero arquivar um exercício próprio, para tirá-lo da busca sem afetar rotinas e treinos que o usam.

### Vídeo de execução

19. Como usuário, quero abrir o vídeo de execução de um exercício, para conferir a técnica ao montar a rotina ou durante o treino.
20. Como usuário, quero corrigir o link do vídeo no computador ou no celular, porque alguns estão errados.
21. Como usuário, quero incluir ou remover o link de qualquer exercício, do catálogo ou próprio.
22. Como usuário, quero que atualizar o catálogo não desfaça meus links corrigidos.
23. Como dono do servidor, quero carregar a lista inicial de links por comando, para que ela não fique no repositório público.

### Planos de treino

24. Como usuário, quero criar um plano com nome, para reunir as rotinas da semana.
25. Como usuário, quero montar um plano novo em rascunho enquanto treino com o ativo, para trocar só quando estiver pronto.
26. Como usuário, quero ativar um plano, para que suas rotinas apareçam no celular.
27. Como usuário, quero que ativar um plano desative o anterior e guarde as datas, para saber quando cada um valeu.
28. Como usuário, quero desativar um plano sem ativar outro, para uma pausa.
29. Como usuário, quero desfazer uma desativação enquanto nenhum outro plano tiver sido ativado, para corrigir um engano.
30. Como usuário, quero copiar um plano em qualquer estado, para partir dele ao montar o próximo.
31. Como usuário, quero que a cópia traga rotinas, exercícios, séries, supersets e notas, para ajustar só o que muda.
32. Como usuário, quero que a cópia mantenha os valores anteriores, para não recomeçar as cargas.
33. Como usuário, quero usar o mesmo nome em planos de períodos diferentes, vendo o período ao lado, porque repito a divisão ABCDE.
34. Como usuário, quero consultar um plano desativado sem poder alterá-lo, para confiar no registro.
35. Como usuário, quero excluir um rascunho com suas rotinas, para descartar uma ideia.
36. Como usuário, quero renomear e reordenar planos em uso ou em rascunho.

### Rotinas

37. Como usuário, quero criar e editar uma rotina no computador com a biblioteca ao lado, para adicionar vários exercícios em sequência.
38. Como usuário, quero criar e editar rotinas também no celular.
39. Como usuário, quero definir as séries de cada exercício com carga e repetições, deixando a carga vazia se ainda não souber.
40. Como usuário, quero que "Adicionar série" copie a anterior, para digitar menos.
41. Como usuário, quero reordenar, trocar e remover exercícios da rotina.
42. Como usuário, quero agrupar exercícios vizinhos em superset, para alterná-los no treino.
43. Como usuário, quero escrever uma nota por exercício, para lembrar ajustes de banco e pegada.
44. Como usuário, quero campos de tempo e distância nos exercícios que pedem isso, para registrar esteira e prancha.
45. Como usuário, quero "Salvar como nova rotina" no editor, para criar uma variação sem mudar a original.
46. Como usuário, quero rotinas avulsas, fora de qualquer plano e sempre disponíveis.
47. Como usuário, quero mover uma rotina entre planos e reordená-las.
48. Como usuário, quero remover uma rotina sem perder os treinos já feitos com ela.
49. Como usuário, quero ser avisado antes de sair do editor sem salvar.

### Treino

50. Como usuário, quero abrir o app no celular e ver as rotinas do plano ativo, para começar com um toque.
51. Como usuário, quero que o app busque as últimas mudanças antes de iniciar, para treinar com a rotina que acabei de editar.
52. Como usuário, quero ver a carga e as repetições da última vez em cada série.
53. Como usuário, quero concluir com um toque uma série igual à anterior, sem digitar.
54. Como usuário, quero alterar carga e repetições antes ou depois de concluir a série.
55. Como usuário, quero desmarcar uma série concluída por engano.
56. Como usuário, quero que o destaque passe à próxima série, e no superset ao próximo exercício da rodada.
57. Como usuário, quero adicionar e remover séries durante o treino, para fazer um strip set que não planejei.
58. Como usuário, quero adicionar, trocar, remover e reordenar exercícios durante o treino, porque o aparelho pode estar ocupado.
59. Como usuário, quero fazer um treino livre, sem rotina.
60. Como usuário, quero que cada toque fique guardado, para continuar de onde parei se o iPhone fechar o app.
61. Como usuário, quero ouvir podcast e bloquear a tela sem afetar o treino.
62. Como usuário, quero saber que já há um treino em andamento, para não começar outro por engano.
63. Como usuário, quero descartar um treino, com confirmação.

### Finalizar

64. Como usuário, quero ser avisado das séries não marcadas, para não esquecer de registrar.
65. Como usuário, quero que só as séries feitas sejam salvas.
66. Como usuário, quero ver a duração total só ao finalizar e poder corrigi-la, para o caso de ter esquecido o treino aberto.
67. Como usuário, quero escrever uma nota do treino.
68. Como usuário, quero escolher entre "Só hoje" e "Atualizar rotina" quando mudei a estrutura, com "Só hoje" como padrão.
69. Como usuário, quero não ver essa pergunta quando só mudei cargas ou pulei séries.
70. Como usuário, quero que o treino guarde o nome do plano e da rotina daquele dia.

### Rede e aparelhos

71. Como usuário, quero abrir o app sem rede e ver a última cópia, com o aviso "sem conexão".
72. Como usuário, quero treinar e finalizar sem rede, e que o envio aconteça sozinho quando ela voltar.
73. Como usuário, quero ver se há algo ainda não enviado.
74. Como usuário, quero que um envio repetido não duplique o treino.
75. Como usuário, quero escolher entre as duas versões, com data e aparelho, quando a mesma rotina mudou em dois lugares.
76. Como usuário, quero que o treino seja salvo mesmo que a rotina tenha sido arquivada ou o plano desativado, com aviso de que a rotina não foi atualizada.
77. Como usuário, quero entender por que não posso editar planos sem rede.
78. Como usuário, quero que o app atualize sua versão sozinho, nunca durante um treino.
79. Como usuário, quero que o tema acompanhe o aparelho, claro ou escuro.

### Operação

80. Como dono do servidor, quero que a `master` seja publicada sozinha quando os testes passarem.
81. Como dono do servidor, quero que o banco pause em vez de cobrar quando a cota gratuita acabar.
82. Como dono do servidor, quero um alerta de custo.
83. Como desenvolvedor, quero subir tudo em Docker no meu computador, para testar sem gastar a cota.

## Implementation Decisions

### Partes

- **API:** uma aplicação ASP.NET Core com Minimal APIs, organizada por funcionalidade, que também entrega os arquivos do app. Usa EF Core com SQL Server.
- **App:** um SPA React para computador e celular, feito com os componentes e tokens que já existem.
- **Comandos do servidor:** criar usuário, redefinir senha, carregar catálogo e carregar vídeos.
- **Lógica pura de treino:** o módulo de séries que já existe no app cresce com valor anterior, detecção de mudança na estrutura e montagem do treino final. Não conhece tela, rede nem armazenamento.

### Contrato e dados

- As 18 rotas da primeira entrega e o schema de 14 tabelas são os da arquitetura. Os tipos do cliente são gerados do OpenAPI.
- Ids nascem no cliente (UUIDv7). Exercício, plano, rotina e treino são gravados inteiros, com `mutationId` e `baseVersion`.
- Mesmo `mutationId` do último envio responde sucesso sem gravar de novo. `baseVersion` antiga responde 409 com a versão atual.
- Vídeo, ordem das listas e preferências não têm conflito: vale a última gravação.
- Toda consulta é restrita ao usuário da sessão. Id de outro usuário responde 404.
- A API recusa superset que não seja contíguo ou tenha menos de dois exercícios, e exercício que não seja do catálogo nem do usuário.

### Planos e rotinas

- O estado do plano deriva das datas de ativação e desativação, e o banco impede dois ativos.
- Alterar, reordenar ou receber rotinas é recusado em plano desativado. Excluir só vale para rascunho.
- Reativar só é aceito se o plano foi o último ativo e nenhum outro foi ativado depois.
- A cópia de rotina herda a linhagem. "Salvar como nova rotina" começa outra.
- Remover rotina exclui se ela nunca teve treino e arquiva se já teve. O usuário vê a mesma ação.

### Treino

- O treino em andamento existe só no aparelho, um por vez, gravado a cada toque. O servidor só recebe treino finalizado.
- **Valor anterior,** nesta ordem: último treino da mesma linhagem com aquele exercício, na mesma posição de série; último treino com aquele exercício, na mesma posição; valor da rotina.
- O valor anterior aparece como sugestão. Concluir sem digitar grava a sugestão.
- Trocar um exercício mantém a quantidade de séries e busca os valores anteriores do novo.
- A posição da série é preservada ao salvar, mesmo com séries puladas.
- **Mudança de estrutura** é diferença em exercícios, ordem, superset ou quantidade de séries. Série não marcada continua contando como existente.
- O computador não oferece iniciar treino.

### Rede

- Ao abrir, o app mostra a cópia local e busca o que mudou. Antes de iniciar um treino com rede, busca de novo; se demorar, por exemplo com o banco acordando, permite começar com a cópia.
- Pendências vão para uma fila local e saem na ordem exercícios, rotinas, treinos. Só uma aba envia por vez.
- A leitura incremental usa o `rowversion` como cursor, até o menor número ainda não confirmado. Cursor à frente do banco força sincronização completa.
- A atualização da rotina pode ser recusada sem impedir o envio do treino.

### Operação

- Azure Container Apps no plano de consumo, até uma réplica, zero sem uso. Azure SQL gratuito, configurado para pausar ao fim da cota.
- A API repete a tentativa enquanto o banco acorda. A checagem de saúde não consulta o banco.
- Região: Brazil South; se ela não aceitar o Azure SQL gratuito, East US. API e banco ficam sempre na mesma região.
- Os segredos ficam no Azure e no GitHub. O alerta de custo é criado antes da primeira publicação.
- A publicação aplica as migrations antes de trocar a versão da API.

### Ordem de construção

Cada etapa é aceita primeiro em Docker e depois publicada no Azure.

1. **Fatia vertical:** login, criar rotina no computador, treinar no celular, ver o treino no banco. Vai ao Azure logo que for aceita, para descobrir cedo qualquer problema no iPhone.
2. **Planos completos e biblioteca:** estados, cópia, exercícios próprios, vídeos.
3. **Treino completo:** superset, valores anteriores, trocas, treino livre, finalizar com "Só hoje" ou "Atualizar rotina".
4. **Acabamento de rede:** conflitos, pendências visíveis, atualização de versão.

## Testing Decisions

Um bom teste verifica o que o usuário ou o cliente da API percebe, e continua passando se o interior for refeito. Nada de verificar chamadas internas ou simular o banco.

**Docker primeiro.** Todo teste roda em Docker, no computador e no GitHub Actions. O Azure entra só na aceitação final de cada etapa, para o que o Docker não reproduz.

### Automáticos, em Docker, antes de cada publicação

1. **Unidade:** lógica pura de séries e formatação, que já tem testes e é a referência de estilo, com nomes em português que descrevem a regra. Valor anterior e mudança de estrutura entram aqui, porque têm muitas combinações. Não precisam de contêiner.
2. **API:** chamadas HTTP contra a API, com SQL Server em contêiner, sem simular o banco. Cobrem estados do plano, um só ativo, cópia com linhagem, 409, reenvio sem duplicar, isolamento por usuário, bloqueio de login, treino aceito com a rotina arquivada, cursor com gravações simultâneas e banco restaurado.
3. **Ponta a ponta:** o app no navegador, em tamanho de celular e de computador, contra a API e o banco em contêiner. Cobrem criar rotina e treinar, fechar e reabrir no meio, finalizar sem rede e enviar depois, "Atualizar rotina", conflito e um toque por série.

### Aceitação, feita pelo usuário

1. **Em Docker, no navegador do computador,** ao fim de cada etapa: percorrer as histórias da etapa, com o navegador simulando celular e falta de rede.
2. **No Azure, com o iPhone,** só depois de a etapa ser aceita em Docker. Verifica apenas o que depende do ambiente real:
   - instalar pela tela de início e abrir em modo avião, porque o iPhone exige HTTPS para isso
   - bloquear a tela com podcast tocando e fechar o app no meio do treino
   - banco acordando depois da pausa
   - publicação automática e segredos

A semana do ABCDE é a aceitação final da entrega, no Azure, com treinos de verdade.

## Out of Scope

- Histórico, correção de treino salvo, exportação, tela de configurações, inglês, libras e milhas: segunda entrega.
- Gráficos, calendário, resumo da rotina, faixa de repetições, RPE, imagens e animações: depois.
- Cronômetro e aviso de descanso, tipos de série, aquecimento.
- Importação de histórico, rede social, cadastro público, cobrança.
- Passar um treino em andamento para outro aparelho.
- App nativo, Apple Watch, Apple Health e teste em Android.

## Further Notes

### Regras confirmadas em 2027-01-02

1. **"Atualizar rotina" e cargas:** muda só a estrutura. Séries e exercícios novos entram com os valores feitos; as cargas que já estavam na rotina não mudam, porque o valor anterior já as substitui na tela.
2. **Treino sem nenhuma série feita:** não pode ser salvo; o app oferece descartar.
3. **Plano sem rotinas:** pode ser criado, mas não ativado.
4. **Bloqueio de login:** 5 falhas seguidas bloqueiam por 15 minutos. A senha tem no mínimo 15 caracteres.
5. **Botão "Sair":** fica em um menu na tela inicial, porque a tela de configurações é da segunda entrega. A aba Ajustes não aparece até lá.
6. **Celular ou computador:** o que decide se dá para iniciar treino é ser um aparelho de toque, não a largura da janela. Um iPhone deitado continua podendo treinar.
7. **Nome do treino livre:** "Treino livre", editável ao finalizar.

### Riscos

- Com o banco pausado, a primeira abertura do dia pode levar cerca de 1 minuto para atualizar. A cópia local cobre a espera, menos no primeiro acesso de cada aparelho.
- As telas de treino ainda não foram desenhadas por inteiro. Os componentes existem, mas a montagem de S07, S12 e S14 deve ser vista no iPhone cedo.
- O endereço do app precisa ser definitivo antes do primeiro treino real, porque mudar exige reinstalar no iPhone.
