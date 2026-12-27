# FCU Projetos Execução — base de 27/12/2026

Site: https://gilmar655.github.io/FCU_Projetos_Execu-o/

## Páginas

- `index.html`: projetos e execução, base FCU de 27/12/2026.
- `atendimento.html`: carteira de atendimento ao cliente, planilha de 24/12/2026.

## Execução — 27/12/2026

- Fonte: `FCU - Execução 27_12_2026`, uma aba, 40 colunas.
- 30.795 programações de 12.118 projetos, com datas de 01/01/2026 a 27/12/2026.
- Situação: 13.948 Executado, 3.548 ExecutadoParcial, 9.610 Cancelado e 3.689 LiberadoExecucao.
- 4.753 projetos com localização e 7.365 sem dados suficientes.
- 13.566 registros com link de mapa: 11.564 pelas coordenadas da própria FCU e 2.002 pelo código exato do equipamento, com a mesma correspondência já usada na base de 31/10/2026. Nenhuma coordenada foi estimada.
- Esta base substitui a de 31/10/2026; as duas não foram somadas.

### Critérios

- Cada linha da planilha é uma programação. A chave projeto + ordem + data + horários + intervenção não tem duplicatas.
- As abas `Resumo Projetos` e `Historico Programacoes` são calculadas a partir das linhas da base. O histórico segue data, horário e ordem.
- O “último status” é o da programação com a maior data. `LiberadoExecucao` aparece em “Demais situações”.
- `01/01/1900` é o preenchimento da planilha para data não informada.
- Telefones de responsáveis em 475 comentários foram trocados por “[telefone não publicado]”, porque este repositório é público. Os demais valores são idênticos aos da planilha.

### Arquivos

- `data.js` e `app.js`: dados compactados e painel.
- `FCU_Projetos_Atualizado_27_12_2026.xlsx`: base, resumo e histórico, com fórmulas e links. É o botão “Excel completo”.
- `FCU_Base_Original.xlsx`: planilha recebida, com os telefones ocultos.

## Atendimento ao cliente — 24/12/2026

- 66 projetos, 41 notas e 51 colunas. Nenhum desses projetos ou notas aparece na base de execução de 27/12/2026.
- `KPI Projeto`: 39 em Carteira, 26 em Elaboração e 1 Cancelado.
- 6 projetos sem coordenadas e 31 sem `Ups_Plan`. Nenhum tem data em `Data_Max_Prog`.
- Os custos se repetem em todos os projetos da mesma nota. Não some por linha; a aba Notas mostra o valor uma só vez.
- Em 6 linhas, o nome do cliente aparenta ser de pessoa física e foi substituído por “Nome não publicado”.
- Arquivos: `atendimento.js`, `atendimento_dados.js` e `FCU_Atendimento_ao_Cliente_24_12_2026.xlsx`.

## Atualização

Substitua os dados e o Excel da mesma extração e aumente a versão (`?v=`) nos arquivos `.html`. A importação feita no site vale só para o navegador de quem importou.

`FCU_Projetos_Atualizado_31_10_2026.xlsx` e o CSV de 30/09/2026 são históricos e não alimentam o site.
