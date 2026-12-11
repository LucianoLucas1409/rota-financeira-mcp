# Rota Financeira · DIO

Etapa 1 de `rota-financeira-mcp`: assistente local de consulta para uma agência de viagens. Interface em português, dados fictícios, sem autenticação ou serviços pagos. Referência **25/09/2026**, moeda **USD**. Não houve consulta nova à Plaid.

[Abrir o Rota Financeira publicado no Lovable](https://rota-financeira-mcp.lovable.app)

[Acessar a especificação enviada ao Lovable](LOVABLE.md)

## Executar

```sh
bun install
bun run dev
bun run test -- --maxWorkers=2
```

Aplicação em TanStack Start, React e TypeScript. Os filtros são preservados na URL. As conversas são salvas apenas no navegador; nova conversa não apaga as anteriores e Histórico permite reabri-las. Enter envia, Shift+Enter quebra linha. Respostas por regras, sem modelo de IA.

## Fonte de cada dado

As contas e as movimentações foram transcritas das páginas 20–21 e 26 do guia prático da DIO. Os grupos são didáticos. [Consultar o guia usado no desafio](https://hermes.dio.me/files/assets/0e56ff91-f2bd-4f37-bd37-a330f5a844f2.pdf).

| Conta | Saldo atual / dívida (USD) | Disponível (USD) |
|---|---:|---:|
| Checking · Corrente | 110,00 | 100,00 |
| Saving · Poupança | 210,00 | 200,00 |
| Credit Card · Cartão | 410,00 de dívida | Não informado |
| Business Credit Card · Cartão | 5.020,00 de dívida | 4.980,00 de crédito |

| Data | Conta | Descrição exata | Saída USD | Grupo didático |
|---|---|---|---:|---|
|24/09/2026|Checking|Uber 072515 SF**POOL**|6,33|Transporte|
|21/09/2026|Credit Card|Tectra Inc|500,00|Sem classificação|
|20/09/2026|Credit Card|AUTOMATIC PAYMENT - THANK|2.078,50|Pagamento|
|20/09/2026|Credit Card|KFC|500,00|Alimentação|
|20/09/2026|Credit Card|Madison Bicycle Shop|500,00|Compras|

Todas são confirmadas. Depósitos disponíveis: US$ 300,00; saldo atual de depósitos: US$ 320,00; dívida de cartões: US$ 5.430,00; crédito conhecido no empresarial: US$ 4.980,00. Saídas confirmadas: US$ 3.584,83. Alimentação: US$ 500,00, somente KFC. Saving não possui transações na amostra.

## Como os dados chegam

```text
mcp_demo/amostra.json → mcp_demo/servidor.py (stdio)
                     → mcp_demo/exportar.py → dados.js
                                            → src/lib/finance.ts → interface
```

Os arquivos Python fornecidos foram preservados. `mcp_demo/requirements.txt` fixa `mcp==1.29.0`. O exportador mantém o destino correto: **dados.js na raiz**, independentemente da pasta de execução. A interface importa esse mesmo arquivo como texto e interpreta a declaração `const amostra`, sem executar código arbitrário e sem outra base para a carteira.

### MCP local opcional da referência

```sh
python3 -m venv .venv
. .venv/bin/activate
python -m pip install -r mcp_demo/requirements.txt
python mcp_demo/exportar.py
```

O exportador chama `listar_contas` e `listar_transacoes` via MCP local e escreve a base estática. Isso é leitura da amostra, **não consulta à Plaid**. Para um cliente MCP stdio, configure `command` como o caminho absoluto do Python dessa instalação e `args` como o caminho absoluto de `mcp_demo/servidor.py`. Não há endpoint MCP remoto hospedado nesta Etapa 1.

## MCPs Pluggy e Plaid — configuração externa opcional

Não são necessários para executar a demonstração. MCPs de um cliente externo não se tornam automaticamente chamadas do navegador.

### Plaid

Instale `uv` e configure no cliente MCP: `command: "uvx"`, `args: ["mcp-server-plaid"]`. Forneça **PLAID_CLIENT_ID** e **PLAID_SECRET** do Sandbox pelo ambiente privado do processo, nunca no repositório ou na interface. Confirme o suporte a variáveis na versão instalada; algumas configurações usam argumentos, que podem expor segredos na lista de processos, portanto prefira ambiente privado. O servidor é voltado ao desenvolvimento Sandbox; não confundir suas ferramentas com o servidor local que retorna nossa amostra. Fonte: [README oficial Plaid](https://github.com/plaid/ai-coding-toolkit/blob/main/sandbox/README.md).

### Pluggy

No Codex, adicione um servidor MCP do tipo Streamable HTTP chamado `pluggy` com a URL `https://mcp.pluggy.ai/mcp`. A consulta pública de documentação funciona sem chave. Em uma nova sessão, confira `/mcp` e pergunte o que é um Item. Neste projeto, a ferramenta `search_docs` retornou as páginas de visão geral e de Item. A Pluggy forneceu a documentação. Os valores da carteira vêm da amostra do guia. [Documentação oficial do MCP da Pluggy](https://docs.pluggy.ai/pt/docs/developer-tools/mcp).

## Filtro inclusivo e cálculos

Filtro por conta e datas ISO: `data >= inicio && data <= fim`. Melhoria inclusiva: uma consulta de 20/09/2026 a 20/09/2026 retorna **3 movimentações**, sem excluir as bordas. As respostas mostram período, conta e contagem. Datas invertidas e filtro vazio recebem mensagens próprias. Saldos são posições da carteira e não variam com o filtro de movimentações.

Cálculos usam centavos inteiros. Na convenção Plaid, positivo é saída e negativo é entrada, inclusive a descrição AUTOMATIC PAYMENT - THANK. Confirmadas entram nos totais; pendentes são contadas separadamente. `null` permanece ausente, não vira crédito zero conhecido.

## Limites

Amostra de quatro contas e cinco movimentações. Sem tempo real, credenciais, transferências ou aconselhamento de investimento. Ausência de movimentações significa ausência nesta amostra, não inexistência de atividade bancária. Não sincroniza histórico entre aparelhos. Perguntas sem suporte não geram valores inventados.

## Testes

`src/test/finance.test.ts` cobre identidade das bases, posições, soma, KFC, Checking, Saving, datas inclusivas, pendentes, entradas e mensagens de exceção. `src/test/app-routing.test.tsx` cobre a página inicial. O exportador Python foi executado e retornou quatro contas e cinco transações via MCP local.
