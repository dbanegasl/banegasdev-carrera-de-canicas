// Maneja un Chrome headless local por CDP: abre el juego, corre carreras, guarda capturas PNG e informa
// errores de consola y fps.   Uso: deno run -A tools/navegador.mjs <escenario A-F> [carpeta de salida]
//   A  carrera completa de 12 canicas (intro, salida, carrera, meta, resultados)
//   B  portales y cajas, seguimiento de una canica, móvil, 200 canicas a 3x, torneo de 3 mapas
//   C  salida centrada, criaturas y jefes uno por uno, vista general, 200 m completos, 500 m con 100 canicas
//   D  500 m con 100 canicas a 5x (detecta cuelgues)
//   E  mapas Arrecife y Caverna, estados de la música (medidos con AnalyserNode), fin de carrera, torneo de 8
//   F  HUD en móvil y pantalla de inicio (rápido, ~20 s)
// Requiere Google Chrome en /Applications (macOS). El audio va silenciado: la música se mide, no se oye.
const scenario=Deno.args[0]||'F', outDir=Deno.args[1]||new URL('./capturas',import.meta.url).pathname, url=new URL('../index.html',import.meta.url).href;
await Deno.mkdir(outDir,{recursive:true});
const port=9333;
const chrome=new Deno.Command('/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',{args:['--headless=new',`--remote-debugging-port=${port}`,`--user-data-dir=${outDir}/prof`,'--window-size=1280,800','--hide-scrollbars','--no-first-run','--autoplay-policy=no-user-gesture-required','--mute-audio','--allow-file-access-from-files','about:blank'],stdout:'null',stderr:'null'}).spawn();
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
let ws=null;
for(let i=0;i<50;i++){try{const l=await (await fetch(`http://127.0.0.1:${port}/json`)).json();const p=l.find(t=>t.type==='page');if(p){ws=new WebSocket(p.webSocketDebuggerUrl);break;}}catch(e){}await sleep(200);}
if(!ws){console.log('no se pudo conectar a Chrome');chrome.kill();Deno.exit(1);}
await new Promise(r=>ws.onopen=r);
let id=0;const pend=new Map(),errs=[];
ws.onmessage=e=>{const m=JSON.parse(e.data);if(m.id&&pend.has(m.id)){pend.get(m.id)(m);pend.delete(m.id);}
  else if(m.method==='Runtime.exceptionThrown')errs.push('EXC '+(m.params.exceptionDetails.exception?.description||m.params.exceptionDetails.text));
  else if(m.method==='Runtime.consoleAPICalled'&&(m.params.type==='error'||m.params.type==='warning'))errs.push('CON '+m.params.args.map(a=>a.value||a.description).join(' '));
  else if(m.method==='Log.entryAdded'&&m.params.entry.level==='error')errs.push('LOG '+m.params.entry.text+' '+(m.params.entry.url||''));};
const send=(method,params={})=>new Promise(r=>{const i=++id;pend.set(i,r);ws.send(JSON.stringify({id:i,method,params}));});
const ev=async x=>{const r=await Promise.race([send('Runtime.evaluate',{expression:x,returnByValue:true,awaitPromise:true}),new Promise(r=>setTimeout(()=>r('EVTIMEOUT'),15000))]);if(r==='EVTIMEOUT'){console.log('PÁGINA CONGELADA en:',x.slice(0,80));ws.close();chrome.kill();Deno.exit(2);}if(r.result?.exceptionDetails){errs.push('EVAL '+x.slice(0,60)+' → '+(r.result.exceptionDetails.exception?.description||r.result.exceptionDetails.text));return undefined;}return r.result?.result?.value;};
const shot=async name=>{const r=await send('Page.captureScreenshot',{format:'png'});const b=Uint8Array.from(atob(r.result.data),c=>c.charCodeAt(0));await Deno.writeFile(`${outDir}/${name}.png`,b);console.log('captura',name,await ev("phase+' t='+raceT.toFixed(1)+' cam='+cam.mode+' parts='+FX.parts.length"));};
const until=async(cond,ms=60000)=>{const t0=Date.now();while(Date.now()-t0<ms){if(await ev(cond))return true;await sleep(60);}console.log('TIMEOUT',cond);return false;};
await send('Page.enable');await send('Runtime.enable');await send('Log.enable');
const size=async(w,h,m=false)=>send('Emulation.setDeviceMetricsOverride',{width:w,height:h,deviceScaleFactor:m?2:1,mobile:m});
await size(1280,800);
await send('Page.navigate',{url});await sleep(1500);
const start=async(map,seed,n,mode='single',len=50)=>{await ev(`goHome();$('names').value=Array.from({length:${n}},(_,i)=>['Ana','Luis','Sofía','Mateo','Valentina','Diego','Camila','Andrés','Paula','Santiago','Daniela','Felipe'][i%12]+(i>=12?' '+(i/12|0):'')).join('\\n');refreshCount();ST.mode='${mode}';ST.mapChoice=${map};setLen(${len});ST.items=true;ST.mobs=true;$('seed').value='${seed}';$('bStart').click();`);};
// fps medido con rAF real
const fps=async()=>ev(`new Promise(r=>{let n=0,t0=performance.now();const f=()=>{n++;if(performance.now()-t0>1500)r((n/1.5).toFixed(0));else requestAnimationFrame(f);};requestAnimationFrame(f);})`);
if(scenario==='A'){
  await shot('01-setup');
  await start(4,'DEMO1',14);await sleep(900);await shot('02-intro');
  await until("phase==='countdown'");await sleep(1300);await shot('03-cuenta');
  await until("phase==='race'&&raceT>1.2");await shot('04-salida');
  await until("raceT>4");await shot('05-carrera');
  await until("raceT>7");await shot('06-carrera');
  await ev("$('bCam').click();$('bCam').click()");await sleep(500);await shot('07-general');
  await ev("$('bCam').click()");
  await until("fin.on||firstFinishT!==null",90000);await sleep(700);await shot('08-recta-final');
  await until("firstFinishT!==null",30000);await sleep(350);await shot('09-ganador');
  await ev("speed=3");await until("phase==='results'",120000);await sleep(2200);await shot('10-resultados');
  console.log('premios:',await ev("document.querySelector('.awards')?.innerText.replace(/\\n/g,' | ')"));
}else if(scenario==='B'){ // portales + cajas, seguimiento, móvil, 200 canicas, torneo
  await start(5,'B7K2Q',40);await until("phase==='race'&&raceT>3");
  // esperar un evento de caja o portal visible
  await until("FX.floats.length>0||raceT>14",60000);await sleep(120);await shot('11-evento');
  await ev("followMarble(rank[3].id)");await sleep(900);await shot('12-seguir');
  console.log('fps 40 canicas:',await fps());
  await size(390,844,true);await sleep(600);await shot('13-movil');
  await ev("goHome()");await sleep(300);await shot('14-movil-setup');
  await size(1280,800);
  await start(3,'BIG',200);await until("phase==='race'&&raceT>2.5");await shot('15-200-canicas');
  console.log('fps 200 canicas:',await fps());
  await ev("speed=3");await until("raceT>12");await shot('16-200-canicas');console.log('fps 200 a 3x:',await fps());
  await ev("finishRound()");await sleep(1500);await shot('17-200-resultados');
  await start(-1,'TOUR9',10,'tour');await ev("speed=3;endIntro()");
  for(let k=0;k<3;k++){await until("phase==='results'",200000);console.log('torneo ronda',k+1,await ev("document.querySelector('#resPanel h2').innerText"));await sleep(300);if(k<2){await ev("document.querySelector('[data-act=next]').click();endIntro()");}}
  await ev("document.querySelector('[data-act=final]').click()");await sleep(2200);await shot('18-final-torneo');
}
if(scenario==='C'){
  await ev("goHome()");await sleep(200);await ev("document.getElementById('setup').scrollTop=330");await sleep(300);await shot('20-setup-opciones');
  await start(0,'CENTRO',12);await until("phase==='countdown'");await sleep(1400);await shot('21-salida-centrada');
  await start(0,'CENTRO',60);await until("phase==='countdown'");await sleep(1400);await shot('22-salida-60');
  await until("phase==='race'&&raceT>0.7");await shot('23-salida-60-abre');
  // buscar una criatura de cada tipo y fotografiarla con la cámara libre
  await start(4,'L1',24,'single',200);await ev("endIntro();speed=2");await until("phase==='race'&&raceT>1");
  console.log('criaturas en el mapa:',await ev("world.mobs.map(c=>c.kind+'@'+(c.cy-world.y0).toFixed(0)).join(' ')"));
  for(const k of ['ufo','fairy','goblin','dragon','ogre']){const has=await ev(`!!world.mobs.find(c=>c.kind==='${k}')`);if(!has){console.log('sin',k,'en este mapa');continue;}
    await ev(`cam.mode='free';cam.y=world.mobs.find(c=>c.kind==='${k}').cy-view.vh/view.S*0.45`);await sleep(500);await shot('24-'+k);}
  await ev("cam.mode='leader'");await until("FX.floats.length>0&&raceT>8",60000);await sleep(150);await shot('25-evento');
  await ev("$('bCam').click();$('bCam').click()");await sleep(600);await shot('26-general-200m');
  await ev("cam.mode='leader';speed=5");await until("phase==='results'",400000);await sleep(1500);await shot('27-resultados-200m');
  console.log('fps:',await fps());
  await start(2,'LARGO',100,'single',500);await ev("endIntro();speed=5");await until("phase==='race'&&raceT>20",60000);await shot('28-500m-100-canicas');console.log('fps 500 m, 100 canicas, 5x:',await fps());
}
if(scenario==='D'){
  await start(2,'LARGO',100,'single',500);console.log('iniciada',await ev("phase+' '+world.len"));
  await ev("endIntro();speed=5");
  for(let i=0;i<8;i++){await sleep(1500);console.log('estado',await ev("phase+' simT='+simT.toFixed(1)+' raceT='+raceT.toFixed(1)+' camY='+cam.y.toFixed(1)+' líder='+(rank[0]?(rank[0].y-world.y0).toFixed(1):'-')"));}
  await shot('28-500m-100-canicas');console.log('fps 500 m, 100 canicas, 5x:',await fps());
}
if(scenario==='E'){
  const tour=async(map,seed,kinds)=>{
    await start(map,seed,24,'single',100);await ev("endIntro()");await until("phase==='race'&&raceT>0.5");
    console.log('tramos:',await ev("world.sections.map(s=>s.t).join(' ')"));console.log('criaturas:',await ev("world.mobs.map(c=>c.kind).join(' ')"));
    for(const k of kinds){const y=await ev(`(()=>{const s=world.sections.find(s=>s.t==='${k}');if(s)return s.y+s.h/2;const c=world.mobs.find(c=>c.kind==='${k}');return c?c.cy:null})()`);
      if(y==null){console.log('  sin',k);continue;} await ev(`cam.mode='free';cam.y=${y}-view.vh/view.S*0.5`);await sleep(450);await shot(`3${map}-${k}`);}
    await ev("cam.mode='leader'");};
  await ev("goHome()");await sleep(200);await ev("document.getElementById('setup').scrollTop=250");await sleep(300);await shot('30-setup');
  await tour(6,'MAR2',['currents','kelp','jets','kraken','shark','whale','dolphin','puffer']);
  await until("raceT>9");await shot('36-carrera-arrecife');
  await tour(7,'CUEVA',['cavern','flippers','kelp','jets','spider','bat','gem','golem','scorpion']);
  await until("raceT>9");await shot('37-carrera-caverna');
  // música: nivel de salida por estado
  await ev("window.__an=actx.createAnalyser();__an.fftSize=2048;MUS.g.connect(__an);window.__rms=()=>{const d=new Float32Array(2048);let m=0;for(let k=0;k<6;k++){__an.getFloatTimeDomainData(d);for(const v of d)m=Math.max(m,Math.abs(v));}return m.toFixed(3)}");
  const mus=async tag=>{let pk=0;for(let i=0;i<12;i++){pk=Math.max(pk,+(await ev("__rms()")));await sleep(90);}console.log('música',tag,await ev("'ctx='+actx.state+' paso='+MUS.step+' bpm='+MUS.bpm.toFixed(0)+' nivel='+MUS.lvl+' jefe='+MUS.boss+' final='+MUS.fin+' gan='+MUS.g.gain.value.toFixed(2)"),'pico',pk.toFixed(3));};
  await start(0,'MUS',12,'single',100);await sleep(1200);await mus('intro');
  await ev("endIntro()");await until("phase==='race'&&raceT>4");await mus('carrera');
  await ev("speed=3");if(await until("MUS.boss===1",60000)){await ev("speed=1");await sleep(1500);await mus('jefe');}
  await ev("speed=3");if(await until("MUS.fin===1",90000)){await ev("speed=1");await sleep(1500);await mus('recta final');}
  await ev("$('bMusic').click()");await sleep(900);await mus('apagada');await ev("$('bMusic').click()");await sleep(900);await mus('encendida');
  await ev("speed=5");await until("phase==='results'",120000);await sleep(800);await mus('resultados');
  console.log('fin de carrera:',await ev("finishOrder.length+'/'+marbles.length+' en meta · '+document.querySelector('#resPanel').innerText.match(/Último[^\\n]*/)"));await shot('38-resultados');
  // dos jugadores: termina al llegar el primero
  await start(3,'DOS',2);await ev("endIntro();speed=5");await until("phase==='results'",60000);console.log('2 jugadores:',await ev("finishOrder.length+' en meta, t='+raceT.toFixed(1)"));
  // torneo de 8 y HUD en móvil
  await ev("goHome();document.querySelector('[data-mode=tour]').click();document.querySelector('[data-r=\"8\"]').click();$('bStart').click()");await sleep(300);console.log('torneo:',await ev("ST.maps.length+' mapas: '+ST.maps.join(',')"));
  await size(390,780,true);await sleep(300);await ev("endIntro()");await until("phase==='race'&&raceT>3");await shot('39-movil');await size(1280,800);
}
if(scenario==='F'){
  await size(390,780,true);await start(6,'MOVIL',12);await ev("endIntro()");await until("phase==='race'&&raceT>4");await shot('40-movil');
  console.log('botones HUD en una fila:',await ev("new Set([...document.querySelectorAll('.hud-btns .hb')].filter(b=>b.offsetParent).map(b=>b.offsetTop)).size===1"));await size(1280,800);
  await ev("goHome()");await sleep(200);await ev("document.getElementById('setup').scrollTop=99999");await sleep(300);await shot('41-setup-fin');
}
console.log('errores:',errs.length?errs.join('\n'):'ninguno');
ws.close();chrome.kill();await chrome.status;
