# Design: Duas Rendas IR Dados

Identidade de mesa de contador moderna: fundo marfim, tinta azul petroleo, acento laranja queimado, grade de dashboard densa estilo Power BI profissional com narrativa. Diferente do modelo.

Dor: Isencao ate R$ 5 mil aparece pela primeira vez na declaracao de 2027 e quem tem duas rendas descobre o imposto so no acerto anual.

Fonte e data: Lei 15.270/2025 e orientacao da Receita Federal: reducao mensal ate R$ 5.000 e parcial ate R$ 7.350 por fonte; no ajuste anual de 2027, reducao ate R$ 60.000 e parcial ate R$ 88.200, conferidos em 31/12/2026.

Limites: Simulacao educativa com recorte declarado: nao e declaracao, nao acessa dados da Receita e nao substitui contador. Deducoes e rendimentos especiais entram so como parametros informados.

## Jornada da tarefa principal
Blueprint de serviço, Percurso cognitivo, Divulgação progressiva e tree testing como praticas de UX da jornada. Estados vazio, erro, carregando e sucesso, foco visivel e movimento reduzido.


## Arsenal aplicado (referencia, decisao, evidencia)

- Referencia estudada: c3js/c3 e spiculedata/saiku (A104/A105). Decisao sustentada: dashboard com series, distribuicao e drill-down. Evidencia no produto: rendas.py com cenarios, faixas e reducao anual; dashboard nivel hard do modelo de dados.
- Referencia estudada: bruin-data/dac (A104). Decisao sustentada: pipeline de dados declarado com qualidade e frescor. Evidencia no produto: metodologia, fontes e frescor no relatorio.
