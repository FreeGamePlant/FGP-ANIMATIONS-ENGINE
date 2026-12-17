# FGP ANIMATIONS ENGINE

**v0.5.0 — Internal Asset Library**

Editor FGP ANIM! com prévia, execução de cenas e biblioteca de imagens versionada diretamente no repositório.

## Interface
- Editor de código com numeração de linhas iniciada em 0.
- Revisão de sintaxe, validação de assets e console.
- Prévia em Canvas nos formatos 16:9 e 9:16.
- Salvar/abrir projetos `.fgpa`, que guardam referências aos assets internos.
- Exportação MP4 quando o navegador oferece suporte nativo a `video/mp4`.

A interface não oferece importação de imagens, sprites ou cenários. Os assets são adicionados diretamente ao repositório, dentro de `Assets/`.

## Biblioteca interna

### Personagens
```text
Assets/Characters/NomeDoPersonagem/
├── character.png
└── expressions/
    └── normal/
        ├── ASK.png
        └── PAUSE.png
```
- `character.png`: sprite-base.
- Cada subpasta de `expressions/` representa uma expressão.
- `ASK.png` e `PAUSE.png` são os frames de fala e pausa.
- Novas expressões podem ser adicionadas criando novas subpastas.
- O cadastro e os caminhos são declarados em `Assets/asset-manifest.json`.

### Cenários
```text
Assets/Scenes/NomeDaCena/
└── background.png
```
A ordem das cenas no `asset-manifest.json` corresponde à ordem dos blocos `CEN.REGION`.

## Catálogo
O arquivo `Assets/asset-manifest.json` registra personagens, expressões e cenários. Os caminhos começam como `null` até que os arquivos reais sejam adicionados.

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

A exportação MP4 depende do suporte do navegador e atualmente captura apenas o Canvas, sem áudio.
