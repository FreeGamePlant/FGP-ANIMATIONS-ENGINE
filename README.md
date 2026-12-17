# FGP ANIMATIONS Engine

Estúdio geral de animação da Free Game Plant. O projeto é independente das engines especializadas SIU2D e TLOA.

## Estado atual

- Editor visual com palco 16:9 e 9:16.
- Importação de sprites e cenários em PNG, JPG e WEBP.
- CodeSpace para escrever, validar e executar comandos FGP ANIM!.
- Parser com validação de sintaxe, regiões de cena e sequência temporal em cascata.
- Prévia atualmente aplicada: criação/posicionamento instantâneo, entradas suaves e movimentos suaves com keyframes.
- Código FGP ANIM! salvo dentro do arquivo de projeto `.fgpa`.

## CodeSpace

O código é interpretado linha a linha. Comentários iniciados por `//` são ignorados.

Comandos reconhecidos pelo parser:

```text
CEN.REGION
CEN.ENDREGION
CEN.LATTERBOX.INIT
CEN.LATTERBOX.EXIT

[Character].[Expression].ASKING: Seconds;
[Character].[Expression].PAUSA: Seconds;

TRANSITION.REP.ESC: Seconds;
TRANSITION.REP.DIR: Seconds;
TRANSITION.REP.CIM: Seconds;
TRANSITION.REP.BAI: Seconds;
TRANSITION.SUAVE: Seconds;
TRANSITION.FADES: Seconds;

CHARACTER.POS.INSTANT: Character.X.Y;
CHARACTER.POS.INSTANT: Character.X.Y.DIR;
CHARACTER.POS.INSTANT: Character.X.Y.ESC;
CHARACTER.POS.SUAVE.ESC: Character.X.Y;
CHARACTER.POS.SUAVE.DIR: Character.X.Y;
CHARACTER.POS.SQUASH.ESC: Character.X.Y;
CHARACTER.POS.SQUASH.DIR: Character.X.Y;

CHARACTER.MOV.SUAVE: Character.X.Y.Seconds;
CHARACTER.MOV.SQUASHING: Character.X.Y.Seconds;
```

Para criar um personagem pelo código, importe primeiro um sprite para a biblioteca com o mesmo nome usado em `Character`. Exemplo: para `CHARACTER.POS.INSTANT: Ovynay.960.700;`, importe um sprite chamado `Ovynay`.

## Limitações conhecidas desta versão

O parser reconhece ASKING/PAUSA, transições e Letterbox, e inclui suas durações na sequência. A renderização visual desses efeitos ainda não está concluída. A prévia de movimentos suaves e posicionamento já é aplicada; o efeito visual de Squash and Stretch ainda precisa ser conectado ao renderer. Os formatos de exportação de vídeo e renderização MP4 também ainda não estão implementados.

## Executar

Abra `index.html` em um navegador moderno ou publique o repositório com GitHub Pages. O editor usa APIs locais do navegador para importar arquivos e salvar projetos.

## Estrutura

- `index.html` — interface do editor e CodeSpace.
- `css/styles.css` — interface e estilos.
- `js/app.js` — estado do projeto, palco, timeline e integração do editor.
- `js/fgp-anim.js` — parser da linguagem FGP ANIM!.
