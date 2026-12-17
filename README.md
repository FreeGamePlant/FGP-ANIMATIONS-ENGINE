# FGP ANIMATIONS ENGINE

**v0.4.0 — Multi-Scene Animation Workspace**

Editor FGP ANIM! com prévia visual, biblioteca de sprites e execução de cenas em sequência.

## Interface
- Editor de código com numeração de linhas iniciada em 0.
- Revisão de sintaxe, validação de assets e console.
- Linhas marcadas com `//error` recebem destaque vermelho.
- Prévia em Canvas nos formatos 16:9 e 9:16.
- Importação de sprites e cenários, salvar/abrir projeto (.fgpa).
- Exportação MP4 com MediaRecorder quando o navegador oferece suporte nativo a `video/mp4`. A disponibilidade depende do navegador e dos codecs do dispositivo; nenhum WebM é renomeado como MP4.

## Character System
- Associa o sprite-base pelo nome do personagem ou pelo padrão `Personagem.expressao`.
- Associa frames de fala e pausa por `Personagem.expressao.ASK` e `Personagem.expressao.PAUSE`.
- Também aceita nomes com sublinhados, como `Personagem_expressao_ASK`.
- A revisão detecta sprites-base ausentes e avisa quando faltam frames ASK/PAUSE.
- Personagens são identificados pela chave declarada no código, não pelo nome do arquivo.

## Animation Renderer
- `ASKING`: alternância temporal entre ASK/PAUSE com Squash and Stretch.
- `PAUSA`: respiração suave e frame PAUSE quando disponível.
- `CHARACTER.MOV.SUAVE`: deslocamento interpolado.
- `CHARACTER.MOV.SQUASHING`: deslocamento com deformação elástica centralizada.
- Entradas `CHARACTER.POS.SUAVE` e `CHARACTER.POS.SQUASH`.

## Scene System
- Cada bloco `CEN.REGION` / `CEN.ENDREGION` forma uma cena independente.
- Personagens e objetos da cena anterior são removidos ao iniciar a próxima.
- Transições REP movem a cena anterior para fora e trazem a próxima do lado oposto.
- Cenários importados são associados à cena pelo nome do arquivo: `Cena 1.png`, `Cena 2.png`, `Cena 3.png` (também aceita `Scene 1`, etc.). Arquivos sem número são tratados como Cena 1.

## Cinematic Effects
- `TRANSITION.SUAVE`: dissolve a cena anterior e revela a próxima com entrada suave.
- `TRANSITION.FADES`: escurece até preto e revela a próxima cena.
- `CEN.LATTERBOX.INIT` / `CEN.LATTERBOX.EXIT`: anima as barras cinematográficas.
- A validação verifica inicialização e encerramento do Letterbox.

## FGP ANIM! — exemplo

```
CEN.REGION
CHARACTER.POS.INSTANT: Ovynay.960.540;
Ovynay.normal.PAUSA: 2;
TRANSITION.REP.ESC: 0.8;
CEN.ENDREGION

CEN.REGION
CHARACTER.POS.SUAVE.DIR: Bawrloty.960.540;
Bawrloty.normal.ASKING: 2;
CEN.ENDREGION
```

## Limites atuais do vídeo
A exportação depende do suporte real a `video/mp4` no navegador. O vídeo exportado contém a imagem do Canvas; áudio ainda não é incluído. A engine não simula suporte quando o navegador não oferece o formato.

Os motores SIU2D e TLOA permanecem em repositórios separados e não são modificados por este projeto.
