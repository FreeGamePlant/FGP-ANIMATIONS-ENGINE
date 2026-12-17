# FGP ANIMATIONS ENGINE

**v0.3.0 — Minimal Code Workspace**

Editor FGP ANIM! com prévia visual ao lado.

## Interface
- Editor de código com numeração de linhas iniciada em 0.
- Revisão de sintaxe e console.
- Linhas marcadas com //error recebem destaque vermelho.
- Erros detectados pelo motor adicionam //error à linha correspondente.
- Prévia da animação no Canvas.
- Importação de sprites, salvar/abrir projeto e formatos 16:9 / 9:16.
- Botão de exportação MP4 usando MediaRecorder quando o navegador oferece suporte nativo a video/mp4. Navegadores sem esse suporte exibem um aviso; nenhum arquivo WebM é renomeado como MP4.

## FGP ANIM!

    CEN.REGION
    CHARACTER.POS.INSTANT: Ovynay.960.540;
    Ovynay.normal.PAUSA: 2;
    CEN.ENDREGION

Comandos reconhecidos: ASKING, PAUSA, TRANSITION.REP, TRANSITION.SUAVE, TRANSITION.FADES, CEN.LATTERBOX, CHARACTER.POS e CHARACTER.MOV.

## Sistemas em evolução
1. Character System — associação de personagens e sprites ASK/PAUSE.
2. Animation Renderer — respiração, Squash and Stretch e entradas.
3. Scene System — cenas e transições.
4. Cinematic Effects — Letterbox e Fades.
5. Video Renderer — exportação de vídeo.

Os motores SIU2D e TLOA permanecem em repositórios separados e não são modificados por este projeto.
