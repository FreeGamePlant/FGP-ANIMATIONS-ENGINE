(() => {
"use strict";
const $=id=>document.getElementById(id), state={title:"Projeto sem título",width:1920,height:1080,duration:5,assets:[],objects:[],selectedId:null,keyframes:[],playing:false,playStarted:0,playhead:0,raf:0},canvas=$("scene-canvas"),ctx=canvas.getContext("2d"),cache=new Map();let toastTimer=0;
const uid=()=>"obj-"+Math.random().toString(36).slice(2,10),notify=message=>{const el=$("toast");el.textContent=message;el.classList.add("visible");clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove("visible"),2300)},selected=()=>state.objects.find(o=>o.id===state.selectedId)||null;
function imageFor(asset){if(!cache.has(asset.id)){const img=new Image();img.src=asset.data;cache.set(asset.id,img)}return cache.get(asset.id)}
function addAsset(file,type){if(!file||!/^image\/(png|jpeg|webp)$/.test(file.type)){notify("Formato não suportado. Use PNG, JPG ou WEBP.");return}const reader=new FileReader();reader.onload=()=>{const img=new Image();img.onload=()=>{const name=file.name.replace(/\.[^.]+$/,""),sceneMatch=name.match(/(?:cena|scene)[ _-]?(\d+)/i),asset={id:uid(),name,fileName:file.name,type,data:reader.result,width:img.naturalWidth,height:img.naturalHeight,sceneIndex:type==="background"?(sceneMatch?Number(sceneMatch[1]):1):null};state.assets.push(asset);renderLibraries();if(type==="background")addObject(asset,"background");else notify("Personagem importado para a biblioteca.")};img.src=reader.result};reader.readAsDataURL(file)}
function addObject(asset,layer="character"){const maxW=state.width*(layer==="background"?1:.34),maxH=state.height*(layer==="background"?1:.72),scale=Math.min(maxW/asset.width,maxH/asset.height,1),w=Math.round(asset.width*scale),h=Math.round(asset.height*scale),o={id:uid(),assetId:asset.id,name:asset.name,x:Math.round((state.width-w)/2),y:Math.round((state.height-h)/2),width:w,height:h,rotation:0,opacity:100,layer,sceneIndex:asset.sceneIndex||1,visible:true};state.objects.push(o);state.selectedId=o.id;renderAll();notify("Objeto adicionado à cena.")}
function renderLibraries(){for(const type of ["character","background"]){const el=$(type==="character"?"character-assets":"background-assets"),items=state.assets.filter(a=>a.type===type);el.innerHTML="";if(!items.length){el.innerHTML='<div class="empty-state">Nenhum arquivo importado.</div>';continue}items.forEach(a=>{const row=document.createElement("div");row.className="asset-item";const img=document.createElement("img");img.className="asset-preview";img.src=a.data;img.alt="";const meta=document.createElement("div");meta.className="asset-meta";const strong=document.createElement("strong");strong.textContent=a.name;const small=document.createElement("small");small.textContent=a.width+" × "+a.height;meta.append(strong,small);const add=document.createElement("button");add.className="asset-add";add.type="button";add.textContent="+";add.title="Adicionar à cena";add.addEventListener("click",()=>addObject(a,type==="background"?"background":"character"));row.append(img,meta,add);el.append(row)})}}
function interpolate(o,frames,t){const base={x:o.x,y:o.y,width:o.width,height:o.height,rotation:o.rotation,opacity:o.opacity};if(t<=frames[0].time)return{...base,...frames[0].values};if(t>=frames.at(-1).time)return{...base,...frames.at(-1).values};let a=frames[0],b=frames[1];for(let i=0;i<frames.length-1;i++)if(t>=frames[i].time&&t<=frames[i+1].time){a=frames[i];b=frames[i+1];break}const p=(t-a.time)/Math.max(.001,b.time-a.time),out={};for(const k of Object.keys(base)){const av=a.values[k]??base[k],bv=b.values[k]??base[k];out[k]=av+(bv-av)*p}return out}
function drawObject(o,t){if(!o.visible)return;const a=state.assets.find(x=>x.id===o.assetId);if(!a)return;const img=imageFor(a);if(!img.complete||!img.naturalWidth)return;const frames=state.keyframes.filter(k=>k.objectId===o.id).sort((a,b)=>a.time-b.time),v={...(frames.length?interpolate(o,frames,t):o)};if(scriptRuntime){const live=scriptRuntime.objects.get(o.id);if(live)Object.assign(v,live);if(scriptRuntime.sceneEntry){const entry=scriptRuntime.sceneEntry,p=Math.min(1,(performance.now()-entry.start)/(entry.duration*1000)),q=ease(p),vec=entry.vector;v.x+=vec[0]*(1-q);v.y+=vec[1]*(1-q);v.opacity*=q;if(p>=1)scriptRuntime.sceneEntry=null;}const altId=scriptRuntime.assetOverrides.get(o.id);if(altId){const alt=state.assets.find(x=>x.id===altId);if(alt){const altImg=imageFor(alt);if(altImg.complete&&altImg.naturalWidth){ctx.save();ctx.globalAlpha=Math.max(0,Math.min(100,v.opacity))/100;ctx.translate(v.x+v.width/2,v.y+v.height/2);ctx.rotate(v.rotation*Math.PI/180);ctx.scale(o.facing==="ESC"?-1:1,1);ctx.drawImage(altImg,-v.width/2,-v.height/2,v.width,v.height);ctx.restore();return}}}}ctx.save();ctx.globalAlpha=Math.max(0,Math.min(100,v.opacity))/100;ctx.translate(v.x+v.width/2,v.y+v.height/2);ctx.rotate(v.rotation*Math.PI/180);ctx.scale(o.facing==="ESC"?-1:1,1);ctx.drawImage(img,-v.width/2,-v.height/2,v.width,v.height);if(o.id===state.selectedId&&!state.playing){ctx.strokeStyle="#a4e36b";ctx.lineWidth=Math.max(2,state.width/700);ctx.setLineDash([10,7]);ctx.strokeRect(-v.width/2,-v.height/2,v.width,v.height);ctx.setLineDash([])}ctx.restore()}
function renderScene(t=0){ctx.clearRect(0,0,canvas.width,canvas.height);ctx.fillStyle="#101722";ctx.fillRect(0,0,canvas.width,canvas.height);const order={background:0,character:1,foreground:2};[...state.objects].sort((a,b)=>order[a.layer]-order[b.layer]).forEach(o=>drawObject(o,t));$("stage-empty").classList.toggle("hidden",state.objects.length>0);$("stage-selection").textContent=selected()?.name||"Nenhum objeto selecionado"}
function renderInspector(){const o=selected();$("empty-inspector").classList.toggle("hidden",!!o);$("object-inspector").classList.toggle("hidden",!o);if(!o)return;$("selected-name").textContent=o.name;$("object-name").value=o.name;["x","y","width","height","rotation","opacity"].forEach(k=>$("object-"+k).value=Math.round(o[k]));$("object-layer").value=o.layer;const a=state.assets.find(x=>x.id===o.assetId);$("selected-thumb").style.backgroundImage=a?"url("+a.data+")":"";$("object-expression").innerHTML='<option value="">Sprite original</option>';state.assets.filter(a=>a.type==="character"&&a.id!==o.assetId).forEach(a=>{const opt=document.createElement("option");opt.value=a.id;opt.textContent=a.name;$("object-expression").append(opt)})}
const fmt=t=>String(Math.floor(t/60)).padStart(2,"0")+":"+((t%60).toFixed(1)).padStart(4,"0");
function renderTimeline(){$("scene-duration").value=state.duration;$("playhead-slider").max=state.duration;$("playhead-slider").value=state.playhead;$("time-display").textContent=fmt(state.playhead)+" / "+fmt(state.duration);const el=$("timeline-tracks");el.innerHTML="";if(!state.objects.length){el.innerHTML='<div class="timeline-empty">Adicione objetos à cena para criar trilhas.</div>';return}state.objects.forEach(o=>{const row=document.createElement("div");row.className="track-row";const name=document.createElement("div");name.className="track-name";const dot=document.createElement("span");dot.textContent="◆";dot.style.color=o.id===state.selectedId?"var(--green)":"#718196";const label=document.createElement("span");label.textContent=o.name;name.append(dot,label);const lane=document.createElement("div");lane.className="track-lane";state.keyframes.filter(k=>k.objectId===o.id).forEach(k=>{const marker=document.createElement("button");marker.className="keyframe";marker.type="button";marker.style.left=k.time/state.duration*100+"%";marker.title="Quadro-chave em "+k.time.toFixed(1)+"s";marker.addEventListener("click",()=>{state.playhead=k.time;renderScene(k.time);renderTimeline()});lane.append(marker)});row.append(name,lane);el.append(row)})}
function renderAll(){renderLibraries();renderInspector();renderTimeline();renderScene(state.playhead);$("project-title").textContent=state.title}
function setDimension(ratio){const[w,h]=ratio.split(":").map(Number);state.width=w>=h?1920:Math.round(1920*w/h);state.height=Math.round(state.width*h/w);canvas.width=state.width;canvas.height=state.height;$("stage-frame").className="stage-frame ratio-"+ratio.replace(":","-");$("stage-resolution").textContent=state.width+" × "+state.height;renderScene(state.playhead)}
function updateObject(field,value){const o=selected();if(!o)return;if(field==="name")o.name=value;else if(field==="layer")o.layer=value;else if(field==="assetId"){const a=state.assets.find(x=>x.id===value);if(!a)return;o.assetId=a.id;o.name=a.name}else o[field]=Number(value);renderInspector();renderTimeline();renderScene(state.playhead)}
function addKeyframe(){const o=selected();if(!o){notify("Selecione um personagem ou objeto primeiro.");return}const values={x:o.x,y:o.y,width:o.width,height:o.height,rotation:o.rotation,opacity:o.opacity},time=Math.max(0,Math.min(state.duration,state.playhead)),old=state.keyframes.find(k=>k.objectId===o.id&&Math.abs(k.time-time)<.01);if(old)old.values=values;else state.keyframes.push({id:uid(),objectId:o.id,time,values});renderTimeline();notify("Quadro-chave adicionado em "+time.toFixed(1)+"s.")}
function stop(){state.playing=false;cancelAnimationFrame(state.raf);$("play-button").textContent="▶";renderInspector();renderScene(state.playhead);renderTimeline()}
function tick(now){if(!state.playing)return;state.playhead=Math.min(state.duration,(now-state.playStarted)/1000);renderScene(state.playhead);$("time-display").textContent=fmt(state.playhead)+" / "+fmt(state.duration);if(state.playhead>=state.duration){stop();return}state.raf=requestAnimationFrame(tick)}
function play(){if(!state.objects.length){notify("Adicione pelo menos um objeto à cena.");return}stop();state.playhead=0;state.playing=true;state.playStarted=performance.now();$("play-button").textContent="Ⅱ";renderInspector();state.raf=requestAnimationFrame(tick)}
function projectData(){return{format:"FGP-ANIMATIONS-PROJECT",version:1,title:state.title,stage:{width:state.width,height:state.height,duration:state.duration},assets:state.assets,objects:state.objects,keyframes:state.keyframes,fgpAnimCode:$("fgp-code").value}}
function save(){const safe=state.title.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"")||"fgp-animation",blob=new Blob([JSON.stringify(projectData())],{type:"application/json"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=safe+".fgpa";a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);notify("Projeto exportado. Guarde seu arquivo .fgpa!")}
function open(file){const reader=new FileReader();reader.onload=()=>{try{const d=JSON.parse(reader.result);if(d.format!=="FGP-ANIMATIONS-PROJECT"||!Array.isArray(d.assets)||!Array.isArray(d.objects))throw Error("Arquivo de projeto inválido.");stop();state.title=d.title||"Projeto importado";state.assets=d.assets;state.objects=d.objects;state.keyframes=d.keyframes||[]; $("fgp-code").value=d.fgpAnimCode||"";state.selectedId=null;state.playhead=0;state.duration=d.stage?.duration||5;cache.clear();const ratio=(d.stage?.width||16)/(d.stage?.height||9);const preset=ratio>1.6?"16:9":ratio<.8?"9:16":ratio>1.1?"4:3":"1:1";$("aspect-ratio").value=preset;setDimension(preset);renderAll();notify("Projeto aberto com sucesso.")}catch(e){notify(e.message||"Não foi possível abrir o projeto.")}};reader.readAsText(file)}
function exportFrame(){renderScene(state.playhead);canvas.toBlob(blob=>{if(!blob){notify("Falha ao exportar a imagem.");return}const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="fgp-scene.png";a.click();URL.revokeObjectURL(url);notify("Imagem da cena exportada.")},"image/png")}
function duplicate(){const o=selected();if(!o)return;const copy={...o,id:uid(),name:o.name+" (cópia)",x:o.x+35,y:o.y+35};state.objects.push(copy);state.selectedId=copy.id;renderAll();notify("Objeto duplicado.")}
function remove(){const o=selected();if(!o)return;state.objects=state.objects.filter(x=>x.id!==o.id);state.keyframes=state.keyframes.filter(k=>k.objectId!==o.id);state.selectedId=null;renderAll();notify("Objeto removido da cena.")}
function selectAt(e){if(state.playing)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,hit=[...state.objects].reverse().find(o=>x>=o.x&&x<=o.x+o.width&&y>=o.y&&y<=o.y+o.height);state.selectedId=hit?.id||null;renderInspector();renderTimeline();renderScene(state.playhead)}

/* Inicialização dos controles existentes */
$("character-upload").addEventListener("change",e=>{[...e.target.files].forEach(f=>addAsset(f,"character"));e.target.value=""});
$("background-upload").addEventListener("change",e=>{[...e.target.files].forEach(f=>addAsset(f,"background"));e.target.value=""});
document.querySelectorAll(".asset-tab").forEach(b=>b.addEventListener("click",()=>{document.querySelectorAll(".asset-tab").forEach(x=>x.classList.toggle("active",x===b));$("characters-library").classList.toggle("hidden",b.dataset.library!=="characters");$("backgrounds-library").classList.toggle("hidden",b.dataset.library!=="backgrounds")}));
$("aspect-ratio").addEventListener("change",e=>setDimension(e.target.value));
$("fit-stage").addEventListener("click",()=>renderScene(state.playhead));
$("object-name").addEventListener("change",e=>updateObject("name",e.target.value));
["x","y","width","height","rotation","opacity"].forEach(k=>$("object-"+k).addEventListener("change",e=>updateObject(k,e.target.value)));
$("object-layer").addEventListener("change",e=>updateObject("layer",e.target.value));
$("object-expression").addEventListener("change",e=>updateObject("assetId",e.target.value));
$("duplicate-object").addEventListener("click",duplicate);
$("delete-object").addEventListener("click",remove);
$("add-keyframe").addEventListener("click",addKeyframe);
$("play-button").addEventListener("click",()=>state.playing?stop():play());
$("stop-button").addEventListener("click",()=>{stop();state.playhead=0;renderScene(0);renderTimeline()});
$("scene-duration").addEventListener("change",e=>{state.duration=Math.max(1,Math.min(300,Number(e.target.value)||5));state.playhead=Math.min(state.playhead,state.duration);renderTimeline()});
$("playhead-slider").addEventListener("input",e=>{if(state.playing)stop();state.playhead=Number(e.target.value);renderScene(state.playhead);renderTimeline()});
$("save-project").addEventListener("click",save);
$("open-project").addEventListener("change",e=>{if(e.target.files[0])open(e.target.files[0]);e.target.value=""});
$("export-frame").addEventListener("click",exportFrame);
$("new-project").addEventListener("click",()=>{if(!confirm("Criar um novo projeto? Salve o atual antes para não perder seu trabalho."))return;stopScript();stop();state.title="Projeto sem título";state.assets=[];state.objects=[];state.keyframes=[];state.selectedId=null;state.playhead=0;state.duration=5;cache.clear();$("aspect-ratio").value="16:9";setDimension("16:9");renderAll();notify("Novo projeto criado.")});

/* FGP ANIM! — linguagem, validação e execução em cascata */
let scriptRuntime=null;
const normName=s=>String(s).trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9]/g,"");
function consoleLine(message,type="info"){const el=$("script-console"),line=document.createElement("div");line.className="console-line "+type;line.textContent=message;el.append(line);el.scrollTop=el.scrollHeight}
function parseScript(source){
 const lines=source.split(/\r?\n/),commands=[];let inside=false,regions=0,letterbox=false;
 for(let i=0;i<lines.length;i++){
  const line=lines[i].replace(/\/\/.*$/,"").trim();if(!line)continue;
  const error=message=>{throw new Error("Linha "+(i+1)+": "+message+" ["+line+"]")};
  if(/^CEN\.REGION$/i.test(line)){if(inside)error("CEN.REGION não pode ser aninhado.");inside=true;regions++;commands.push({type:"region-start",line:i+1});continue}
  if(/^CEN\.ENDREGION$/i.test(line)){if(!inside)error("CEN.ENDREGION sem CEN.REGION correspondente.");inside=false;commands.push({type:"region-end",line:i+1});continue}
  if(/^CEN\.LATTERBOX\.INIT$/i.test(line)){if(letterbox)error("Letterbox já está ativo.");letterbox=true;commands.push({type:"letterbox-in",line:i+1});continue}
  if(/^CEN\.LATTERBOX\.EXIT$/i.test(line)){if(!letterbox)error("CEN.LATTERBOX.EXIT sem CEN.LATTERBOX.INIT.");letterbox=false;commands.push({type:"letterbox-out",line:i+1});continue}
  if(!inside)error("Comandos de animação devem estar dentro de CEN.REGION / CEN.ENDREGION.");
  let m=line.match(/^TRANSITION\.REP\.(ESC|DIR|CIM|BAI)\s*:\s*(\d+(?:\.\d+)?)\s*;?$/i);
  if(m){commands.push({type:"transition",mode:"rep",direction:m[1].toUpperCase(),duration:Number(m[2]),line:i+1});continue}
  m=line.match(/^TRANSITION\.(SUAVE|FADES)\s*:\s*(\d+(?:\.\d+)?)\s*;?$/i);
  if(m){commands.push({type:"transition",mode:m[1].toLowerCase(),duration:Number(m[2]),line:i+1});continue}
  m=line.match(/^CHARACTER\.MOV\.(SQUASHING|SUAVE)\s*:\s*([\wÀ-ÿ-]+)\.(-?\d+(?:\.\d+)?)\.(-?\d+(?:\.\d+)?)\.(\d+(?:\.\d+)?)\s*;?$/i);
  if(m){commands.push({type:"move",style:m[1].toLowerCase(),character:m[2],x:+m[3],y:+m[4],duration:+m[5],line:i+1});continue}
  m=line.match(/^CHARACTER\.POS\.INSTANT\s*:\s*([\wÀ-ÿ-]+)\.(-?\d+(?:\.\d+)?)\.(-?\d+(?:\.\d+)?)(?:\.(DIR|ESC))?\s*;?$/i);
  if(m){commands.push({type:"position",style:"instant",character:m[1],x:+m[2],y:+m[3],direction:m[4]?.toUpperCase()||null,line:i+1});continue}
  m=line.match(/^CHARACTER\.POS\.(SUAVE|SQUASH)\.(ESC|DIR)\s*:\s*([\wÀ-ÿ-]+)\.(-?\d+(?:\.\d+)?)\.(-?\d+(?:\.\d+)?)\s*;?$/i);
  if(m){commands.push({type:"position",style:m[1].toLowerCase(),direction:m[2].toUpperCase(),character:m[3],x:+m[4],y:+m[5],line:i+1});continue}
  m=line.match(/^([\wÀ-ÿ-]+)\.([\wÀ-ÿ-]+)\.(ASKING|PAUSA)\s*:\s*(\d+(?:\.\d+)?)\s*;?$/i);
  if(m){commands.push({type:"performance",character:m[1],expression:m[2],action:m[3].toUpperCase(),duration:+m[4],line:i+1});continue}
  error("Comando não reconhecido ou sintaxe inválida.");
 }
 if(inside)throw new Error("Linha "+lines.length+": CEN.REGION sem CEN.ENDREGION correspondente.");
 if(letterbox)throw new Error("Linha "+lines.length+": CEN.LATTERBOX.INIT sem CEN.LATTERBOX.EXIT correspondente.");
 if(!regions)throw new Error("Linha 0: Adicione pelo menos uma região CEN.REGION / CEN.ENDREGION.");
 commands.forEach(c=>{if(c.duration!==undefined&&(!Number.isFinite(c.duration)||c.duration<=0))throw new Error("Linha "+c.line+": duração deve ser maior que zero.")});
 return commands;
}
function getExistingCharacter(name){return state.objects.find(o=>o.layer==="character"&&normName(o.characterKey||o.name)===normName(name))}
function validateCharacterAssets(commands){
 const declared=new Set(state.objects.filter(o=>o.layer==="character").map(o=>normName(o.characterKey||o.name))),warnings=[];
 for(const c of commands){
  if(c.type==="region-start"){if(declared.size&&commands.indexOf(c)>0)declared.clear();continue;}
  if(c.type==="position"||c.type==="move"||c.type==="performance"){
   const key=normName(c.character);
   if(c.type==="position"){
    if(!findCharacterBase(c.character))throw new Error("Linha "+c.line+": sprite-base de '"+c.character+"' não encontrado. Importe o sprite antes de executar.");
    declared.add(key);
   }else if(!declared.has(key))throw new Error("Linha "+c.line+": personagem '"+c.character+"' ainda não foi criado. Use CHARACTER.POS primeiro.");
   if(c.type==="performance"){
    if(c.action==="ASKING"&&!findCharacterFrame(c.character,c.expression,"ASK"))warnings.push("Linha "+c.line+": frame ASK de "+c.character+"."+c.expression+" ausente; será usado o sprite-base.");
    if(!findCharacterFrame(c.character,c.expression,"PAUSE"))warnings.push("Linha "+c.line+": frame PAUSE de "+c.character+"."+c.expression+" ausente; será usado o sprite-base.");
   }
  }
 }
 return warnings;
}
function findCharacterBase(name,expression="normal"){const n=normName(name),e=normName(expression),candidates=[n,n+e];return state.assets.find(a=>a.type==="character"&&candidates.includes(normName(a.name)));}
function findCharacterFrame(name,expression,frame){const candidates=[normName(name+"."+expression+"."+frame),normName(name+"_"+expression+"_"+frame),normName(name+"."+frame),normName(name+"_"+frame)];return state.assets.find(a=>a.type==="character"&&candidates.includes(normName(a.name)));}
function spawnCharacter(name,x,y,direction,expression="normal",entrance=false){const asset=findCharacterBase(name,expression);if(!asset)throw new Error("Sprite-base de '"+name+"' não encontrado. Importe um arquivo chamado "+name+" ou "+name+"."+expression+".");const scale=Math.min(state.width*.34/asset.width,state.height*.72/asset.height,1),w=Math.round(asset.width*scale),h=Math.round(asset.height*scale);let sx=x;if(entrance&&direction==="ESC")sx=-w-8;else if(entrance&&direction==="DIR")sx=state.width+8;const o={id:uid(),assetId:asset.id,name,characterKey:name,expression,facing:entrance?(direction==="ESC"?"DIR":"ESC"):(direction||"DIR"),x:sx,y,width:w,height:h,rotation:0,opacity:100,layer:"character",visible:true};state.objects.push(o);return o}
function runtimeValues(o){return {...o,...(scriptRuntime?.objects.get(o.id)||{})}}
function drawRuntimeOverlay(){if(!scriptRuntime)return;if(scriptRuntime.fadeAlpha>0){ctx.save();ctx.fillStyle="rgba(0,0,0,"+scriptRuntime.fadeAlpha+")";ctx.fillRect(0,0,canvas.width,canvas.height);ctx.restore()}if(scriptRuntime.letterboxAmount>0){const h=canvas.height*.105*scriptRuntime.letterboxAmount;ctx.fillStyle="#000";ctx.fillRect(0,0,canvas.width,h);ctx.fillRect(0,canvas.height-h,canvas.width,h)}}
const baseRenderScene=renderScene;
renderScene=function(t=0){baseRenderScene(t);drawRuntimeOverlay()};
async function animateFrame(duration,callback){
 const runtime=scriptRuntime,start=performance.now(),ms=Math.max(1,duration*1000);
 await new Promise(resolve=>{function step(now){if(!runtime||runtime.cancelled){resolve();return}const p=Math.min(1,(now-start)/ms);callback(p);renderScene(state.playhead);if(p<1)requestAnimationFrame(step);else resolve()}requestAnimationFrame(step)});
}
const ease=t=>t<.5?2*t*t:1-Math.pow(-2*t+2,2)/2;
async function moveObject(o,target,duration,squash=false){
 const from=runtimeValues(o),keys=["x","y","width","height","opacity"];
 await animateFrame(duration,p=>{const q=ease(p),v={...from};keys.forEach(k=>{if(target[k]!==undefined)v[k]=from[k]+(target[k]-from[k])*q});if(squash){const pulse=Math.sin(p*Math.PI),sx=1+.13*pulse,sy=1-.10*pulse;v.width*=sx;v.height*=sy;v.x-=from.width*(sx-1)/2;v.y-=from.height*(sy-1)/2}scriptRuntime.objects.set(o.id,v)});
 scriptRuntime.objects.set(o.id,{...from,...target});renderScene(state.playhead);
}
async function performPause(c,o){
 const base=runtimeValues(o),start=performance.now(),pause=findCharacterFrame(c.character,c.expression,"PAUSE");
 if(pause)scriptRuntime.assetOverrides.set(o.id,pause.id);else consoleLine("Linha "+c.line+": frame PAUSE específico não encontrado; usando o sprite atual para a respiração.","warn");
 await animateFrame(c.duration,p=>{const t=(performance.now()-start)/1000,b=1+Math.sin(t*Math.PI*1.1)*.012;scriptRuntime.objects.set(o.id,{...base,y:base.y-base.height*(b-1),height:base.height*b})});
 scriptRuntime.assetOverrides.delete(o.id);scriptRuntime.objects.set(o.id,base);
}
async function performAsking(c,o){
 const base=runtimeValues(o),ask=findCharacterFrame(c.character,c.expression,"ASK"),pause=findCharacterFrame(c.character,c.expression,"PAUSE");
 if(!ask||!pause)consoleLine("Linha "+c.line+": frames ASK/PAUSE não encontrados; usando o sprite atual com Squash and Stretch.","warn");
 const start=performance.now();
 await animateFrame(c.duration,p=>{const t=(performance.now()-start)/1000,pulse=Math.sin(t*Math.PI*8),frame=(Math.floor(t*4)%2===0?ask:pause);if(frame)scriptRuntime.assetOverrides.set(o.id,frame.id);scriptRuntime.objects.set(o.id,{...base,width:base.width*(1+pulse*.025),height:base.height*(1-pulse*.018),y:base.y+base.height*pulse*.009})});
 scriptRuntime.assetOverrides.delete(o.id);scriptRuntime.objects.set(o.id,base);
}
function startSceneEntry(pending){if(!pending||pending.mode==="fades")return Promise.resolve();const vectors={ESC:[state.width,0],DIR:[-state.width,0],CIM:[0,state.height],BAI:[0,-state.height]},vector=pending.mode==="rep"?vectors[pending.direction]||[0,0]:[0,0],runtime=scriptRuntime,start=performance.now(),duration=Math.max(.12,pending.duration||.5);runtime.sceneEntry={start,duration,vector};return new Promise(resolve=>{const tick=()=>{if(scriptRuntime!==runtime||runtime.cancelled){runtime.sceneEntry=null;resolve();return}if(performance.now()-start>=duration*1000){runtime.sceneEntry=null;renderScene(state.playhead);resolve();return}renderScene(state.playhead);requestAnimationFrame(tick)};requestAnimationFrame(tick)});}
async function performTransition(c){
 const objects=state.objects.filter(o=>o.visible),bases=objects.map(o=>[o,runtimeValues(o)]);
 if(c.mode==="rep"){
  const vector={ESC:[-state.width,0],DIR:[state.width,0],CIM:[0,-state.height],BAI:[0,state.height]}[c.direction];
  await animateFrame(c.duration,p=>{const q=ease(p);bases.forEach(([o,v])=>scriptRuntime.objects.set(o.id,{...v,x:v.x+vector[0]*q,y:v.y+vector[1]*q}))});
  bases.forEach(([o,v])=>{scriptRuntime.objects.set(o.id,{...v,x:v.x+vector[0],y:v.y+vector[1]})});
  scriptRuntime.pendingSceneTransition={mode:"rep",direction:c.direction,duration:c.duration};
 }else if(c.mode==="suave"){
  await animateFrame(c.duration,p=>bases.forEach(([o,v])=>scriptRuntime.objects.set(o.id,{...v,opacity:v.opacity*(1-p)})));
  bases.forEach(([o])=>o.visible=false);
  scriptRuntime.pendingSceneTransition={mode:"suave",duration:c.duration};
 }else{
  await animateFrame(c.duration/2,p=>scriptRuntime.fadeAlpha=p);
  bases.forEach(([o])=>o.visible=false);
  scriptRuntime.pendingSceneTransition={mode:"fades",duration:c.duration};
 }
}
async function executeFGPCommand(c){
 if(c.type==="region-start"){
  scriptRuntime.sceneIndex++;
  const sceneNo=scriptRuntime.sceneIndex,templates=scriptRuntime.sceneTemplates||[];
  state.objects=templates.filter(o=>sceneNo===1?(o.layer!=="background"||Number(o.sceneIndex||1)===1):(o.layer==="background"&&Number(o.sceneIndex||1)===sceneNo)).map(o=>({...o}));
  state.selectedId=null;scriptRuntime.objects.clear();scriptRuntime.assetOverrides.clear();
  const pending=scriptRuntime.pendingSceneTransition;scriptRuntime.pendingSceneTransition=null;
  if(pending?.mode==="fades"){scriptRuntime.fadeAlpha=1;await animateFrame(Math.max(.12,pending.duration/2),p=>scriptRuntime.fadeAlpha=1-p);scriptRuntime.fadeAlpha=0;}
  else if(pending)scriptRuntime.sceneEntryPromise=startSceneEntry(pending);
  consoleLine("CENA "+sceneNo+" iniciada (linha "+c.line+").","info");renderScene(state.playhead);return;
 }
 if(c.type==="region-end"){if(scriptRuntime.sceneEntryPromise){await scriptRuntime.sceneEntryPromise;scriptRuntime.sceneEntryPromise=null;}consoleLine("CENA "+scriptRuntime.sceneIndex+" finalizada (linha "+c.line+").","info");return}
 if(c.type==="letterbox-in"){await animateFrame(.35,p=>scriptRuntime.letterboxAmount=p);return}
 if(c.type==="letterbox-out"){await animateFrame(.35,p=>scriptRuntime.letterboxAmount=1-p);scriptRuntime.letterboxAmount=0;return}
 if(c.type==="transition"){consoleLine("Transição "+c.mode.toUpperCase()+(c.direction?"."+c.direction:"")+" · "+c.duration+"s");await performTransition(c);return}
 if(c.type==="position"){
  let o=getExistingCharacter(c.character);
  if(c.style==="instant"){if(o&&c.direction)throw new Error("Personagem já criado: POS.INSTANT não aceita sufixo .DIR/.ESC nesta situação.");if(!o)o=spawnCharacter(c.character,c.x,c.y,c.direction);o.visible=true;scriptRuntime.objects.set(o.id,{...runtimeValues(o),x:c.x,y:c.y,opacity:100});renderAll();return}
  if(!o)o=spawnCharacter(c.character,c.x,c.y,c.direction,"normal",true);
  else if(o.visible===false)o.visible=true;
  await moveObject(o,{x:c.x,y:c.y,opacity:100},.75,c.style==="squash");return;
 }
 if(c.type==="move"){const o=getExistingCharacter(c.character);if(!o)throw new Error("Personagem '"+c.character+"' ainda não foi criado. Use CHARACTER.POS primeiro.");await moveObject(o,{x:c.x,y:c.y},c.duration,c.style==="squashing");return}
 if(c.type==="performance"){const o=getExistingCharacter(c.character);if(!o)throw new Error("Personagem '"+c.character+"' ainda não foi criado. Use CHARACTER.POS primeiro.");if(c.action==="PAUSA")await performPause(c,o);else await performAsking(c,o)}
}

let recordingRequested=false;
$("export-mp4").addEventListener("click",()=>{recordingRequested=true;runFGPScript()});

async function runFGPScript(){
 if(scriptRuntime?.running){recordingRequested=false;consoleLine("Já existe uma execução em andamento.","warn");return}
 $("script-console").innerHTML="";
 let commands;try{commands=parseScript($("fgp-code").value);validateCharacterAssets(commands)}catch(e){recordingRequested=false;consoleLine(e.message,"error");markErrorLine(e.message);scriptStatus("ERRO DE SINTAXE");return}
 stop();scriptRuntime={running:true,cancelled:false,objects:new Map(),assetOverrides:new Map(),letterboxAmount:0,fadeAlpha:0,sceneIndex:0,pendingSceneTransition:null,sceneTemplates:state.objects.map(o=>({...o}))};
 state.objects.forEach(o=>{o.visible=true;scriptRuntime.objects.set(o.id,{...o})});
 scriptStatus("EXECUTANDO");consoleLine("Validação concluída: "+commands.length+" instruções reconhecidas.","success");
 const activeRuntime=scriptRuntime;let recorder=null,recordedChunks=[];
 if(recordingRequested){
  recordingRequested=false;
  if(!canvas.captureStream||!window.MediaRecorder||!MediaRecorder.isTypeSupported("video/mp4")){consoleLine("Este navegador não oferece gravação MP4 nativa. Use outro navegador compatível para exportar MP4.","error");}
  else{try{const stream=canvas.captureStream(30);recorder=new MediaRecorder(stream,{mimeType:"video/mp4",videoBitsPerSecond:Math.max(2500000,Math.round(canvas.width*canvas.height*4))});recorder.ondataavailable=e=>{if(e.data.size)recordedChunks.push(e.data)};recorder.onerror=()=>{activeRuntime.failed=true;consoleLine("Falha durante a gravação MP4.","error")};recorder.onstop=()=>{stream.getTracks().forEach(t=>t.stop());if(activeRuntime.cancelled||activeRuntime.failed){consoleLine("Arquivo MP4 descartado porque a execução foi interrompida ou falhou.","warn");return}const blob=new Blob(recordedChunks,{type:"video/mp4"}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download="fgp-animation.mp4";a.click();setTimeout(()=>URL.revokeObjectURL(url),1500);consoleLine("MP4 exportado.","success")};recorder.start()}catch(err){consoleLine("Falha ao iniciar MP4: "+err.message,"error");recorder=null}}
 }
 try{for(const c of commands){if(activeRuntime.cancelled)break;try{await executeFGPCommand(c)}catch(e){const message="Linha "+(c.line||"?")+": "+e.message;consoleLine(message,"error");markErrorLine(message);throw e}}if(!activeRuntime.cancelled){consoleLine("Execução concluída.","success");scriptStatus("CONCLUÍDO")}}
 catch(e){activeRuntime.failed=true;scriptStatus("ERRO DE EXECUÇÃO")}
 if(scriptRuntime){scriptRuntime.running=false;scriptRuntime.objects.clear();scriptRuntime.assetOverrides.clear();scriptRuntime=null;state.objects.forEach(o=>o.visible=true);renderAll()}if(recorder&&recorder.state!=="inactive")recorder.stop();
}
function stopScript(){if(!scriptRuntime)return;scriptRuntime.cancelled=true;scriptRuntime.objects.clear();scriptRuntime.assetOverrides.clear();scriptRuntime=null;state.objects.forEach(o=>o.visible=true);renderAll();consoleLine("Execução interrompida.","warn");scriptStatus("INTERROMPIDO")}
$("run-script").addEventListener("click",runFGPScript);
$("stop-script").addEventListener("click",stopScript);
$("clear-console").addEventListener("click",()=>{$("script-console").innerHTML=""});
$("load-example").addEventListener("click",()=>{$("fgp-code").value="CEN.REGION\n\n// Troque Ovynay pelo nome de um sprite importado\nCHARACTER.POS.INSTANT: Ovynay.960.540;\nOvynay.normal.PAUSA: 1.5;\nCHARACTER.MOV.SUAVE: Ovynay.1150.540.1;\nOvynay.normal.ASKING: 2;\n\nCEN.ENDREGION";consoleLine("Exemplo carregado. Ajuste o nome do personagem e as coordenadas.","success")});
$("fgp-code").addEventListener("keydown",e=>{if(e.key==="Tab"){e.preventDefault();const el=e.target,s=el.selectionStart,en=el.selectionEnd;el.setRangeText("  ",s,en,"end")}if((e.ctrlKey||e.metaKey)&&e.key==="Enter"){e.preventDefault();runFGPScript()}});

/* Editor: gutter 0..N, realce de linhas com //error e revisão. */
const codeInput=$("fgp-code"),codeGutter=$("code-gutter"),codeHighlight=$("code-highlight");
function renderCodeDecorations(){
 if(!codeInput||!codeGutter||!codeHighlight)return;
 const lines=codeInput.value.split(/\n/);
 codeGutter.textContent=lines.map((_,i)=>i).join("\n");
 codeHighlight.innerHTML=lines.map(line=>{
  const safe=(line||" ").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  return /\/\/error\b/i.test(line)?'<span class="error-line">'+safe+'</span>':'<span class="normal-line">'+safe+'</span>';
 }).join("\n");
 codeGutter.scrollTop=codeInput.scrollTop;codeHighlight.scrollTop=codeInput.scrollTop;codeHighlight.scrollLeft=codeInput.scrollLeft;
}
function markErrorLine(message){
 const match=String(message).match(/Linha\s+(\d+)/i);if(!match)return;
 const index=Number(match[1])-1,lines=codeInput.value.split(/\n/);
 if(index<0||index>=lines.length)return;
 if(!/\/\/error\b/i.test(lines[index]))lines[index]=lines[index].replace(/\s*$/,"")+" //error";
 codeInput.value=lines.join("\n");renderCodeDecorations();
}
codeInput.addEventListener("input",renderCodeDecorations);
codeInput.addEventListener("scroll",renderCodeDecorations);
renderCodeDecorations();
$("validate-code").addEventListener("click",()=>{
 $("script-console").innerHTML="";
 try{const commands=parseScript(codeInput.value),warnings=validateCharacterAssets(commands);consoleLine("Código válido · "+commands.length+" instruções.","success");warnings.forEach(w=>consoleLine(w,"warn"));scriptStatus(warnings.length?"VALIDADO COM AVISOS":"SEM ERROS")}
 catch(e){consoleLine(e.message,"error");markErrorLine(e.message);scriptStatus("ERRO DE SINTAXE")}
});

let dragState=null;
canvas.addEventListener("pointerdown",e=>{if(state.playing||scriptRuntime?.running)return;const r=canvas.getBoundingClientRect(),x=(e.clientX-r.left)*canvas.width/r.width,y=(e.clientY-r.top)*canvas.height/r.height,hit=[...state.objects].reverse().find(o=>x>=o.x&&x<=o.x+o.width&&y>=o.y&&y<=o.y+o.height);state.selectedId=hit?.id||null;renderInspector();renderTimeline();renderScene(state.playhead);if(hit){dragState={id:hit.id,dx:x-hit.x,dy:y-hit.y};canvas.setPointerCapture(e.pointerId)}});
canvas.addEventListener("pointermove",e=>{if(!dragState||state.playing||scriptRuntime?.running)return;const o=state.objects.find(x=>x.id===dragState.id);if(!o)return;const r=canvas.getBoundingClientRect();o.x=Math.round((e.clientX-r.left)*canvas.width/r.width-dragState.dx);o.y=Math.round((e.clientY-r.top)*canvas.height/r.height-dragState.dy);$("object-x").value=o.x;$("object-y").value=o.y;renderScene(state.playhead)});
canvas.addEventListener("pointerup",()=>{if(dragState){dragState=null;renderTimeline();renderScene(state.playhead)}});
canvas.addEventListener("pointercancel",()=>{dragState=null});
setDimension("16:9");renderAll();
})();