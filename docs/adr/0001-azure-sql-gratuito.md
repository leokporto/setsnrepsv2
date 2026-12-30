# Azure SQL gratuito como banco único

O app roda no Azure Container Apps e precisava de um banco sem custo e sem prazo. Escolhemos o Azure SQL na camada gratuita, configurado para pausar quando a cota do mês acabar, porque fica na mesma nuvem, tem 32 GB, restaura qualquer ponto dos últimos 7 dias e nunca gera cobrança.

## Considered Options

- **PostgreSQL no Neon:** era o plano anterior. Também gratuito e sem prazo, mas com 1 GB, restauração de 6 horas e um segundo fornecedor.
- **NoSQL para o histórico e relacional para o cadastro:** descartado. Dez anos de treinos somam cerca de 80 mil séries, e os gráficos por exercício e período são consultas relacionais.
- **PC de casa com Tailscale:** descartado, porque o app precisa estar disponível na web.

## Consequences

- O banco dorme após 15 minutos e leva cerca de 1 minuto para acordar. O app sempre mostra primeiro a cópia local, e a checagem de saúde não consulta o banco.
- Se a cota acabar, dá para treinar, mas nada sincroniza até o mês seguinte.
