# FCU — Atendimento ao cliente, base de 24/12/2026

Site: https://gilmar655.github.io/FCU_Projetos_Execu-o/

## Dados publicados

- Fonte: planilha `FCU - atendimento ao cliente`, extração de 24/12/2026: 66 projetos, 41 notas e 51 colunas.
- `KPI Projeto`: 39 em Carteira, 26 em Elaboração e 1 Cancelado.
- 60 projetos têm coordenadas na planilha; 6 não têm. Nenhuma coordenada foi estimada.
- 31 projetos estão sem `Ups_Plan`. O total de UPS planejada soma apenas os 35 informados.
- Datas `01/01/1900` são o preenchimento da planilha para data não informada. Nenhum projeto tem data em `Data_Max_Prog`, embora `Qtde_Programacoes` traga 1 em todas as linhas; os valores originais foram mantidos.
- `custo_total_cto` e `custo_total_clientes` se repetem em todos os projetos da mesma nota. Não some por linha; a aba Notas mostra o valor uma só vez.
- Em 6 linhas, o nome do cliente aparenta ser de pessoa física e foi substituído por “Nome não publicado”, porque este repositório é público. Os demais valores são idênticos aos da planilha.
- Colunas acrescentadas: Google Maps, Waze e Situação da Localização.

## Arquivos

- `index.html`, `app.js`, `data.js`, `styles.css`: painel atual. Todos os números são calculados a partir de `data.js`.
- `FCU_Atendimento_ao_Cliente_24_12_2026.xlsx`: planilha publicada.
- `programacoes_31_10_2026.html` (com `app_programacoes_31_10_2026.js` e `data_programacoes_31_10_2026.js`): arquivo do painel anterior, com 27.690 programações. Não alimenta o painel atual.

## Atualização

Substitua `data.js` e o Excel pela nova base e aumente a versão (`?v=`) dos arquivos no `index.html`. O botão “Importar base” do site serve só para consulta no próprio navegador, até recarregar a página.
