"""Consulta as ferramentas via MCP e gera a base estática utilizada pelo chat."""
import asyncio
import json
import sys
from pathlib import Path
from mcp import ClientSession, StdioServerParameters
from mcp.client.stdio import stdio_client

pasta = Path(__file__).resolve().parent


async def exportar():
    params = StdioServerParameters(command=sys.executable, args=[str(pasta / "servidor.py")])
    async with stdio_client(params) as (leitura, escrita), ClientSession(leitura, escrita) as sessao:
        await sessao.initialize()
        dados = {}
        for nome in ("listar_contas", "listar_transacoes"):
            resposta = await sessao.call_tool(nome, {})
            if resposta.isError:
                raise RuntimeError(f"Falha na consulta {nome}")
            dados.update(json.loads(resposta.content[0].text))
    arquivo = pasta.parent / "dados.js"
    arquivo.write_text("const amostra = " + json.dumps(dados, ensure_ascii=False, indent=2)
                       + ";\n", encoding="utf-8")
    print(f"{len(dados['contas'])} contas e {len(dados['transacoes'])} transações recebidas via MCP.")


if __name__ == "__main__":
    asyncio.run(exportar())
