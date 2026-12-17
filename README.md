# FGP ANIMATIONS Engine

**Versão: v0.2.0 — FGP ANIM! Code Workspace**

A FGP ANIMATIONS Engine é o estúdio geral de criação de cenas e animações da Free Game Plant. A produção é orientada pela linguagem própria FGP ANIM!, escrita no Codespace integrado à prévia visual.

## Formatos de vídeo
- 16:9 — horizontal.
- 9:16 — vertical.

## Interface e recursos
- Biblioteca para importar sprites de personagens e imagens de cenário (PNG, JPG e WEBP).
- Palco Canvas com seleção, posicionamento, arraste e propriedades dos objetos.
- Projetos locais .fgpa, com assets incorporados no arquivo.
- Codespace FGP ANIM! com console de validação e execução.
- Execução sequencial em cascata: cada evento temporizado termina antes do próximo começar.
- Interpretação de regiões de cena, posicionamento, entradas, movimentos, fala/pausa, transições e Letterbox.
- Prévia visual em tempo real e interrupção de execução.

## Exemplo FGP ANIM!

```text
CEN.REGION

CHARACTER.POS.INSTANT: Ovynay.960.540;
Ovynay.normal.PAUSA: 1.5;
CHARACTER.MOV.SUAVE: Ovynay.1150.540.1;
Ovynay.normal.ASKING: 2;

CEN.ENDREGION
```

## Comandos reconhecidos
- [Character].[Expression].ASKING: Seconds;
- [Character].[Expression].PAUSA: Seconds;
- TRANSITION.REP.ESC/DIR/CIM/BAI: Seconds;
- TRANSITION.SUAVE: Seconds;
- TRANSITION.FADES: Seconds;
- CEN.LATTERBOX.INIT e CEN.LATTERBOX.EXIT;
- CHARACTER.MOV.SQUASHING/SUAVE: Character.x.y.seconds;
- CHARACTER.POS.INSTANT: Character.x.y[.DIR/.ESC];
- CHARACTER.POS.SUAVE/SQUASH.ESC/DIR: Character.x.y;
- CEN.REGION e CEN.ENDREGION.

## Regras e observações
- X/Y são coordenadas em pixels do palco atual.
- O personagem precisa ter um sprite importado na Biblioteca; o nome do asset deve corresponder ao nome usado no código.
- Para alternar quadros de fala específicos, importe assets nomeados Character.Expression.ASK e Character.Expression.PAUSE (ou Character_Expression_ask e Character_Expression_pause). Sem esses quadros, ASKING usa o sprite atual com Squash and Stretch e registra um aviso no console.
- POS.INSTANT cria o personagem se ainda não existir; a continuação opcional .DIR/.ESC é rejeitada quando o personagem já está criado.
- POS.SUAVE e POS.SQUASH fazem a entrada pela direção indicada quando o personagem ainda não existe; se já existir, animam do ponto atual até o destino.
- A execução é sequencial. Comandos de movimento/fala/pausa aguardam o fim da duração antes de avançar.
- As transições movimentam ou ocultam os objetos já existentes; a próxima região deve posicionar os elementos da cena seguinte.

## Limitações conhecidas
- Ainda não existe sistema formal de bibliotecas de expressões por personagem; ASK/PAUSE são encontrados pelo padrão de nome documentado acima.
- A transição opera sobre os objetos existentes no palco. Ainda não há comando dedicado para selecionar/carregar automaticamente outro cenário de fundo.
- Não há exportação MP4 nesta versão.
- A sintaxe ainda não inclui execução paralela; a cascata é estritamente sequencial.

## Executar
A engine é estática e pode ser executada pelo GitHub Pages ou por um servidor HTTP local. Use um servidor HTTP local para testar os recursos do navegador e importar arquivos.

## Estrutura
- index.html — interface do estúdio e Codespace.
- css/styles.css — identidade visual e layout responsivo.
- js/app.js — biblioteca de assets, composição, parser FGP ANIM!, executor e renderização.

A SIU2D Animations Engine e a TLOA Shorts Engine permanecem repositórios separados e não foram modificadas.