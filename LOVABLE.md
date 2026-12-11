# Prompt de implementação · Etapa 1

Crie o Rota Financeira, assistente de uma agência de viagens para consultar uma carteira de teste em português. Projeto rota-financeira-mcp da DIO. Cabeçalho verde profundo, monograma R, carteira com posição disponível, histórico, filtros e conversa em destaque. Layout adaptado a celular. Mostrar “Demonstração · Dados fictícios”, referência 25/09/2026 e USD.

Base exata em mcp_demo/amostra.json, transcrita pelo usuário do guia DIO páginas 20–21 e 26. Checking: atual 110, disponível 100. Saving: atual 210, disponível 200. Credit Card: dívida 410, disponível ausente. Business Credit Card: dívida 5.020, crédito disponível 4.980. Valores USD.

Cinco confirmadas: 24/09/2026 Checking Uber 072515 SF**POOL** +6,33 Transporte; 21/09/2026 Credit Card Tectra Inc +500 Sem classificação; 20/09/2026 Credit Card AUTOMATIC PAYMENT - THANK +2.078,50 Pagamento; 20/09/2026 Credit Card KFC +500 Alimentação; 20/09/2026 Credit Card Madison Bicycle Shop +500 Compras.

Somar em centavos inteiros, positivo saída e negativo entrada. Separar depósitos, dívida e crédito conhecido. Confirmadas nos totais e pendentes contadas à parte. Preservar campos ausentes e descrições exatas. Grupos didáticos.

Consultar contas, saldos, cinco mais recentes, alimentação e resumo por grupo. Cada sugestão envia a pergunta. Filtrar conta e intervalo inclusivo, mostrando período e contagem. Salvar conversas localmente, oferecer nova conversa e reabrir anteriores. Enter envia e Shift+Enter quebra linha. Mostrar carregamento, datas invertidas, filtro vazio e perguntas sem suporte. Respostas por regras locais, sem credenciais, transferências, investimento ou tempo real.

Verificar depósitos disponíveis 300, dívida 5.430, crédito conhecido 4.980. Cinco saídas 3.584,83. KFC 500 em alimentação. Checking 6,33; Saving sem transações. Testar filtro de um dia e histórico. README em português com fonte, caminhos, fluxo, MCPs externos Pluggy/Plaid, uvx mcp-server-plaid e ambiente privado, limites e filtro inclusivo; nunca afirmar consulta nova à Plaid.

Preservar os arquivos MCP Python opcionais fornecidos e a base. Exportar para dados.js na raiz e consumir o mesmo artefato na interface. Não exigir serviços pagos ou autenticação. Backend Plaid e qualquer chave fora da interface.
