"""Servidor MCP de leitura sobre a amostra do guia DIO. Valores em centavos de USD."""
import json
from pathlib import Path
from mcp.server.fastmcp import FastMCP

amostra = json.loads(Path(__file__).with_name("amostra.json").read_text(encoding="utf-8"))
servidor = FastMCP("Rota Financeira · demonstração")


@servidor.tool()
def listar_contas() -> dict:
    """Lista os saldos e o disponível das quatro contas na data de referência."""
    return {chave: amostra[chave] for chave in ["referencia", "moeda", "contas"]}


@servidor.tool()
def listar_transacoes() -> dict:
    """Retorna as cinco movimentações da amostra, seus grupos didáticos e o período."""
    return {chave: amostra[chave] for chave in ["inicio", "referencia", "moeda", "transacoes"]}


if __name__ == "__main__":
    servidor.run(transport="stdio")
