"use strict";
if (window.top !== window.self) { window.top.location = window.self.location; }

function reducaoAnual(anualCentavos) {
  if (anualCentavos <= 6000000) return 269415;
  if (anualCentavos <= 8820000) return Math.max(0, 842973 - Math.round(0.095575 * anualCentavos));
  return 0;
}
function faixaMensal(centavos) {
  if (centavos <= 500000) return "zero por fonte";
  if (centavos <= 735000) return "reducao parcial";
  return "sem reducao";
}
function faixaAnual(anualCentavos) {
  if (anualCentavos <= 6000000) return "cheia";
  if (anualCentavos <= 8820000) return "parcial";
  return "sem";
}
function reais(centavos) {
  return (centavos / 100).toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
}
const ROTULO_FAIXA = { cheia: "Reducao cheia", parcial: "Reducao parcial", sem: "Sem reducao" };

function cenarios() {
  const lista = [];
  for (let a = 2000; a <= 8000; a += 1000) {
    for (let b = 2000; b <= 8000; b += 1000) {
      const anual = (a + b) * 12 * 100;
      lista.push({ a: a * 100, b: b * 100, anual, reducao: reducaoAnual(anual), faixa: faixaAnual(anual) });
    }
  }
  return lista;
}

function iniciar() {
  const estado = document.getElementById("estado");
  if (!document.getElementById("kpis")) {
    estado.className = "erro";
    estado.removeAttribute("aria-busy");
    estado.textContent = "Erro: os dados da demonstração não carregaram. Recarregue a página para tentar de novo.";
    return;
  }
  const kpis = document.getElementById("kpis");
  const distribuicao = document.getElementById("distribuicao");
  const serie = document.getElementById("serie");
  const corpo = document.getElementById("corpo-tabela");
  const vazio = document.getElementById("vazio");
  const detalhe = document.getElementById("detalhe");
  const entradaA = document.getElementById("renda-a");
  const entradaB = document.getElementById("renda-b");
  const entradaMeses = document.getElementById("meses");
  const filtroFaixa = document.getElementById("filtro-faixa");
  const busca = document.getElementById("busca");
  const todos = cenarios();
  let ordenacao = { coluna: "anual", crescente: true };

  document.querySelectorAll(".aba").forEach((aba) => {
    aba.addEventListener("click", () => {
      document.querySelectorAll(".aba").forEach((x) => x.classList.toggle("ativa", x === aba));
      ["geral", "mensal", "cenarios", "metodologia"].forEach((nome) => {
        document.getElementById("visao-" + nome).hidden = nome !== aba.dataset.aba;
      });
    });
  });
  document.querySelectorAll(".ordenar").forEach((botao) => {
    botao.addEventListener("click", () => {
      if (ordenacao.coluna === botao.dataset.coluna) ordenacao.crescente = !ordenacao.crescente;
      else ordenacao = { coluna: botao.dataset.coluna, crescente: true };
      renderizar();
    });
  });

  function mostrarDetalhe(texto) {
    detalhe.hidden = false;
    detalhe.textContent = texto;
  }

  function renderizar() {
    const a = Math.max(0, Number(entradaA.value) || 0) * 100;
    const b = Math.max(0, Number(entradaB.value) || 0) * 100;
    const meses = Math.min(12, Math.max(1, Number(entradaMeses.value) || 12));
    const anual = (a + b) * meses;
    const reducao = reducaoAnual((a + b) * 12);
    const distanciaTeto = 8820000 - (a + b) * 12;
    const variacao = (a + b) * 12 - 6000000;
    const cartoes = [
      ["Renda anual somada", reais((a + b) * 12), (variacao >= 0 ? "+" : "") + reais(variacao) + " contra o teto da reducao cheia"],
      ["Reducao no ajuste anual", reais(reducao), ROTULO_FAIXA[faixaAnual((a + b) * 12)]],
      ["Distancia do fim da reducao", reais(distanciaTeto), distanciaTeto >= 0 ? "ainda dentro da faixa" : "acima de R$ 88.200: reducao zero"],
      ["Faixa na retencao", faixaMensal(a) + " / " + faixaMensal(b), "fonte A / fonte B, mes a mes"],
      ["Acumulado em " + meses + " meses", reais(anual), "soma das duas fontes no periodo"],
    ];
    kpis.textContent = "";
    cartoes.forEach(([titulo, valor, nota]) => {
      const cartao = document.createElement("article");
      cartao.className = "kpi";
      const h = document.createElement("h3"); h.textContent = titulo;
      const v = document.createElement("p"); v.className = "kpi-valor"; v.textContent = valor;
      const n = document.createElement("p"); n.className = "kpi-nota"; n.textContent = nota;
      cartao.append(h, v, n);
      kpis.appendChild(cartao);
    });

    distribuicao.textContent = "";
    ["cheia", "parcial", "sem"].forEach((faixa) => {
      const total = todos.filter((c) => c.faixa === faixa).length;
      const linha = document.createElement("div");
      linha.className = "dist-linha";
      const rotulo = document.createElement("span"); rotulo.textContent = ROTULO_FAIXA[faixa] + ": " + total + " cenarios";
      const barra = document.createElement("span");
      barra.className = "barra barra-" + faixa;
      barra.style.width = (total / todos.length * 100) + "%";
      linha.append(rotulo, barra);
      distribuicao.appendChild(linha);
    });

    serie.textContent = "";
    const maximo = Math.max((a + b) * 12, 8820000);
    for (let mes = 1; mes <= 12; mes += 1) {
      const acumulado = (a + b) * mes;
      const coluna = document.createElement("button");
      coluna.type = "button";
      coluna.className = "mes" + (acumulado > 8820000 ? " mes-estouro" : acumulado > 6000000 ? " mes-parcial" : "");
      coluna.style.height = Math.max(4, acumulado / maximo * 100) + "%";
      coluna.setAttribute("aria-label", "Mes " + mes + ": acumulado de " + reais(acumulado));
      const rotulo = document.createElement("span"); rotulo.textContent = String(mes);
      coluna.appendChild(rotulo);
      coluna.addEventListener("click", () => mostrarDetalhe(
        "Mes " + mes + ": acumulado de " + reais(acumulado) + " somando as duas fontes. " +
        (acumulado > 8820000 ? "Ja passou de R$ 88.200: a reducao anual zera no ajuste."
          : acumulado > 6000000 ? "Entre R$ 60.000 e R$ 88.200: reducao parcial no ajuste."
          : "Ate R$ 60.000: reducao cheia no ajuste.")));
      serie.appendChild(coluna);
    }

    const termo = busca.value.trim();
    const linhas = todos
      .filter((c) => !filtroFaixa.value || c.faixa === filtroFaixa.value)
      .filter((c) => !termo || String(c.a / 100).includes(termo) || String(c.b / 100).includes(termo))
      .sort((x, y) => (x[ordenacao.coluna] - y[ordenacao.coluna]) * (ordenacao.crescente ? 1 : -1));
    corpo.textContent = "";
    linhas.forEach((c) => {
      const tr = document.createElement("tr");
      tr.tabIndex = 0;
      [reais(c.a), reais(c.b), reais(c.anual), reais(c.reducao), ROTULO_FAIXA[c.faixa]].forEach((texto) => {
        const td = document.createElement("td"); td.textContent = texto; tr.appendChild(td);
      });
      const abrir = () => mostrarDetalhe(
        "Cenario " + reais(c.a) + " + " + reais(c.b) + " por mes: " + reais(c.anual) +
        " no ano, reducao de " + reais(c.reducao) + " no ajuste (" + ROTULO_FAIXA[c.faixa] +
        "). Na retencao, fonte A fica em " + faixaMensal(c.a) + " e fonte B em " + faixaMensal(c.b) + ".");
      tr.addEventListener("click", abrir);
      tr.addEventListener("keydown", (evento) => {
        if (evento.key === "Enter" || evento.key === " ") { evento.preventDefault(); abrir(); }
      });
      corpo.appendChild(tr);
    });
    vazio.hidden = linhas.length > 0;
    estado.className = "";
    estado.textContent = linhas.length ? "Painel atualizado: " + linhas.length + " cenarios na tabela, " +
      "reducao do seu caso de " + reais(reducao) + " no ajuste anual." : "Nenhum resultado para esse filtro.";
    estado.removeAttribute("aria-busy");
    return linhas;
  }

  document.getElementById("exportar-csv").addEventListener("click", () => {
    const linhas = renderizar();
    const csv = "renda_a;renda_b;anual;reducao_anual;faixa\n" + linhas.map((c) =>
      [c.a / 100, c.b / 100, c.anual / 100, c.reducao / 100, ROTULO_FAIXA[c.faixa]].join(";")).join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url; link.download = "duas-rendas-cenarios.csv"; link.click();
    URL.revokeObjectURL(url);
  });

  [entradaA, entradaB, entradaMeses, filtroFaixa, busca].forEach((el) =>
    el.addEventListener("input", renderizar));
  renderizar();
}

document.addEventListener("DOMContentLoaded", iniciar);
