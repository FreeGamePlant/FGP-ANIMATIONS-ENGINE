(() => {
  "use strict";
  const DIRECTIONS = ["ESC", "DIR", "CIM", "BAI"];
  const number = (v) => Number.isFinite(Number(v)) && v.trim() !== "";
  function parse(source) {
    const lines = source.replace(/\r/g, "").split("\n");
    const events = [], errors = [], warnings = [];
    let sceneDepth = 0, letterbox = false, cursor = 0;
    const push = (line, type, data = {}, duration = 0) => {
      events.push({ line, type, start: cursor, duration, end: cursor + duration, ...data });
      cursor += duration;
    };
    lines.forEach((raw, index) => {
      const lineNo = index + 1;
      const s = raw.replace(/\/\/.*$/, "").trim();
      if (!s) return;
      if (s === "CEN.REGION") { sceneDepth++; push(lineNo, "scene-start"); return; }
      if (s === "CEN.ENDREGION") {
        if (!sceneDepth) errors.push({line:lineNo,message:"CEN.ENDREGION sem CEN.REGION correspondente."});
        else sceneDepth--;
        push(lineNo, "scene-end"); return;
      }
      if (s === "CEN.LATTERBOX.INIT") {
        if (letterbox) errors.push({line:lineNo,message:"Letterbox já está ativo."});
        letterbox = true; push(lineNo, "letterbox-in"); return;
      }
      if (s === "CEN.LATTERBOX.EXIT") {
        if (!letterbox) errors.push({line:lineNo,message:"CEN.LATTERBOX.EXIT sem inicialização."});
        letterbox = false; push(lineNo, "letterbox-out"); return;
      }
      let m = s.match(/^TRANSITION\.REP\.(ESC|DIR|CIM|BAI)\s*:\s*([\d.]+)\s*;?$/i);
      if (m) { const d=Number(m[2]); if (!(d>0)) errors.push({line:lineNo,message:"A duração da transição precisa ser maior que zero."}); else push(lineNo,"transition-rep",{direction:m[1].toUpperCase()},d); return; }
      m = s.match(/^TRANSITION\.(SUAVE|FADES)\s*:\s*([\d.]+)\s*;?$/i);
      if (m) { const d=Number(m[2]); if (!(d>0)) errors.push({line:lineNo,message:"A duração da transição precisa ser maior que zero."}); else push(lineNo,"transition-"+m[1].toLowerCase(),{},d); return; }
      m = s.match(/^([A-Za-zÀ-ÿ0-9_ -]+)\.([A-Za-zÀ-ÿ0-9_ -]+)\.(ASKING|PAUSA)\s*:\s*([\d.]+)\s*;?$/i);
      if (m) { const d=Number(m[4]); if (!(d>0)) errors.push({line:lineNo,message:"A duração do evento precisa ser maior que zero."}); else push(lineNo,m[3].toLowerCase(),{character:m[1],expression:m[2]},d); return; }
      m = s.match(/^CHARACTER\.MOV\.(SQUASHING|SUAVE)\s*:\s*([A-Za-zÀ-ÿ0-9_ -]+)\.(-?[\d.]+)\.(-?[\d.]+)\.([\d.]+)\s*;?$/i);
      if (m) { const d=Number(m[5]); if (!(d>0)) errors.push({line:lineNo,message:"A duração do movimento precisa ser maior que zero."}); else push(lineNo,"move",{character:m[2],x:Number(m[3]),y:Number(m[4]),style:m[1].toLowerCase()},d); return; }
      m = s.match(/^CHARACTER\.POS\.INSTANT\s*:\s*([A-Za-zÀ-ÿ0-9_ -]+)\.(-?[\d.]+)\.(-?[\d.]+)(?:\.(DIR|ESC))?\s*;?$/i);
      if (m) { push(lineNo,"position",{character:m[1],x:Number(m[2]),y:Number(m[3]),direction:m[4]?.toUpperCase()||null,style:"instant"}); return; }
      m = s.match(/^CHARACTER\.POS\.(SUAVE|SQUASH)\.(ESC|DIR)\s*:\s*([A-Za-zÀ-ÿ0-9_ -]+)\.(-?[\d.]+)\.(-?[\d.]+)\s*;?$/i);
      if (m) { push(lineNo,"entrance",{style:m[1].toLowerCase(),direction:m[2].toUpperCase(),character:m[3],x:Number(m[4]),y:Number(m[5])},0.65); return; }
      errors.push({line:lineNo,message:"Comando não reconhecido ou sintaxe inválida."});
    });
    if (sceneDepth) errors.push({line:lines.length,message:"Falta CEN.ENDREGION para fechar a cena."});
    if (letterbox) warnings.push({line:lines.length,message:"Letterbox continua ativo no final do código."});
    return {events,errors,warnings,totalDuration:cursor};
  }
  window.FGPAnim = { parse, directions: DIRECTIONS };
})();