"""Duas rendas no IR 2027 (ano-calendario 2026), Lei 15.270/2025.

Imposto zero ate R$ 5 mil mensais por fonte e reducao parcial ate
R$ 7.350. Cada fonte calcula isolado na retencao; no ajuste anual
soma tudo. Reducao anual: ate R$ 60.000, reducao de ate
R$ 2.694,15 para zerar; de R$ 60.000,01 a R$ 88.200, reducao de
R$ 8.429,73 menos 0,095575 vezes a renda anual; acima de
R$ 88.200, sem reducao. Exemplo: duas rendas de R$ 4 mil somam
R$ 96 mil por ano e perdem a reducao.
"""
from __future__ import annotations


def reducao_anual(renda_anual_centavos: int) -> int:
    if renda_anual_centavos < 0:
        raise ValueError("renda negativa")
    if renda_anual_centavos <= 6_000_000:
        return 269_415
    if renda_anual_centavos <= 8_820_000:
        valor = 842_973 - round(0.095575 * renda_anual_centavos)
        return max(0, valor)
    return 0


def faixa(renda_mensal_centavos: int) -> str:
    if renda_mensal_centavos <= 500_000:
        return "zero por fonte"
    if renda_mensal_centavos <= 735_000:
        return "reducao parcial"
    return "sem reducao"


def cenario(renda_a_mensal: int, renda_b_mensal: int) -> dict:
    anual = (renda_a_mensal + renda_b_mensal) * 12
    return {
        "renda_a_mensal_centavos": renda_a_mensal,
        "renda_b_mensal_centavos": renda_b_mensal,
        "anual_centavos": anual,
        "faixa_a": faixa(renda_a_mensal),
        "faixa_b": faixa(renda_b_mensal),
        "reducao_anual_centavos": reducao_anual(anual),
        "perde_reducao_no_ajuste": anual > 8_820_000,
    }
