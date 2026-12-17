# FGP ANIMATIONS Engine

**Versão inicial: v0.1.0**

A FGP ANIMATIONS Engine é o estúdio geral de criação de cenas e animações da Free Game Plant. Diferentemente das engines especializadas, ela foi concebida para atender diferentes universos, estilos gráficos e formatos de produção.

## Estrutura inicial

- `index.html` — interface do estúdio.
- `css/styles.css` — identidade visual e layout responsivo.
- `js/app.js` — biblioteca de assets, composição de cenas, propriedades, timeline e projetos.

## Recursos desta primeira versão

- Importação de personagens e cenários em PNG, JPG e WEBP.
- Composição de cena em Canvas.
- Palcos 16:9, 9:16, 1:1 e 4:3.
- Posicionamento, escala, rotação, opacidade e organização por camadas.
- Seleção, duplicação e remoção de objetos.
- Timeline inicial com quadros-chave e interpolação de posição, tamanho, rotação e opacidade.
- Pré-visualização da animação.
- Exportação de imagem PNG.
- Salvar e abrir projetos no formato JSON com extensão `.fgpa`.

## Executar

A engine é estática e pode ser executada pelo GitHub Pages ou por um servidor HTTP local. Não requer dependências externas nesta etapa.

## Arquitetura planejada

1. **Scene System** — cenas, dimensões, cenários e composição.
2. **Asset System** — sprites, expressões, fundos e recursos.
3. **Character System** — personagens, estados visuais e expressões.
4. **Animation System** — propriedades animáveis, keyframes, curvas e interpolação.
5. **Timeline System** — trilhas, eventos, duração e sincronização.
6. **Render System** — prévia e exportação audiovisual.

A SIU2D Animations Engine permanece um projeto separado e não é modificada por este repositório.
