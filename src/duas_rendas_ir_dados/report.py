"""Relatorio estatico sem JavaScript e dados do painel de duas rendas."""

from __future__ import annotations

import json
from pathlib import Path

from .build import RAIZ
from .rendas import cenario


def _reais(centavos: int) -> str:
    return f"R$ {centavos / 100:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")


def _cenarios() -> list[dict]:
    lista = []
    for a in range(200_000, 800_001, 100_000):
        for b in range(200_000, 800_001, 100_000):
            lista.append(cenario(a, b))
    return lista


def renderizar_relatorio(metricas: dict, raiz: Path = RAIZ) -> Path:
    linhas = "".join(
        "<tr>"
        f"<td>{_reais(c['renda_a_mensal_centavos'])}</td>"
        f"<td>{_reais(c['renda_b_mensal_centavos'])}</td>"
        f"<td>{_reais(c['anual_centavos'])}</td>"
        f"<td>{_reais(c['reducao_anual_centavos'])}</td>"
        f"<td>{'sem reducao' if c['perde_reducao_no_ajuste'] else 'com reducao'}</td>"
        "</tr>"
        for c in _cenarios()
    )
    pagina = f"""<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'">
<title>Duas Rendas IR em Dados: relatorio</title>
<style>
body{{font-family:Verdana,Geneva,sans-serif;background:#f6f1e7;color:#173a3a;margin:0;padding:2rem 1rem}}
main{{max-width:62rem;margin:0 auto}}h1{{color:#0f4c5c;font-size:2.2rem}}
table{{border-collapse:collapse;width:100%;background:#ffffff;margin:1rem 0}}
th,td{{border:1px solid #d8cbb2;padding:.5rem;text-align:left}}
.aviso{{border-left:.4rem solid #c75109;padding:.5rem 1rem;background:#ffffff}}
</style>
</head>
<body>
<main>
<h1>Duas rendas, um ajuste anual</h1>
<p>Isencao ate <strong>R$ 5.000</strong> por fonte e reducao parcial ate
<strong>R$ 7.350</strong> na retencao mensal. No ajuste anual, reducao cheia ate
<strong>R$ 60.000</strong>, parcial ate <strong>R$ 88.200</strong> e nenhuma acima.
Duas rendas de R$ 4.000 somam R$ 96.000 no ano e perdem a reducao.
Fonte: Lei 15.270/2025 e Receita Federal, conferidos em 31/12/2026.</p>
<p class="aviso">Grade de cenarios de demonstracao rotulada, calculada pela
formula da lei. Simulacao educativa da reducao, sem tabela progressiva completa
e sem deducoes: nao e declaracao e nao substitui contador.</p>
<h2>Cenarios de duas rendas</h2>
<table><thead><tr><th>Renda A</th><th>Renda B</th><th>Anual</th><th>Reducao anual</th><th>Faixa</th></tr></thead>
<tbody>{linhas}</tbody></table>
<p>Frescor: fatos conferidos em 31/12/2026, validade ate 31/03/2027.
Pipeline reproduzivel com DuckDB e Polars conferindo os mesmos agregados
da base de demonstracao.</p>
</main>
</body>
</html>
"""
    destino = raiz / "report" / "index.html"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(pagina, encoding="utf-8")
    return destino


def renderizar_dados_painel(metricas: dict, ranking: list[dict], raiz: Path = RAIZ) -> Path:
    dados = {
        "cenarios": _cenarios(),
        "validade_ate": "2027-03-31",
        "fonte": "Lei 15.270/2025 e Receita Federal, conferidos em 31/12/2026",
    }
    destino = raiz / "docs" / "data.js"
    destino.parent.mkdir(parents=True, exist_ok=True)
    destino.write_text(
        "window.DADOS_RENDAS = "
        + json.dumps(dados, ensure_ascii=False, sort_keys=True)
        + ";\n",
        encoding="utf-8",
    )
    return destino
