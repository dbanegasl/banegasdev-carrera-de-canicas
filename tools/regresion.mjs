// Regresión completa: cada mapa en los 4 largos. Comprueba que todas terminan, que no hay NaN,
// que repetir una carrera da el mismo resultado (determinismo), que el trazado no cambia al
// apagar cajas/criaturas y que la parrilla de salida queda centrada.   Uso: deno run -A tools/regresion.mjs   (~90 s)
import {load} from './load.mjs';
const T=load();let bad=0;const t0=Date.now();
// 1) determinismo + termina, por mapa y largo
for(const len of [50,100,200,500])for(let mi=0;mi<T.MAPS.length;mi++){const seeds=len>=200?['L1']:['L1','L2','L3'];const n=len===500?12:24;
  const f=[],l=[];let k=0,ev={},mobs=0,boss=0;
  for(const s of seeds){const a=T.race(mi,s,n,{len});let det=true;if(len<=100){const b=T.race(mi,s,n,{len});det=a.sig===b.sig;}
    if(!det||a.nan||a.fin<n){bad++;console.log('  <<<< PROBLEMA',T.MAPS[mi].name,len,s,'det',det,'nan',a.nan,'fin',a.fin+'/'+n);}
    f.push(a.first);l.push(a.last);k+=a.kicks;for(const e in a.ev)ev[e]=(ev[e]||0)+a.ev[e];mobs+=a.w.mobs.filter(c=>!c.boss).length;boss+=a.w.mobs.filter(c=>c.boss).length;}
  console.log(`${String(len).padStart(3)} m ${T.MAPS[mi].name.padEnd(18)} 1°=${f.map(x=>x.toFixed(0)).join('/')} s  último=${l.map(x=>x.toFixed(0)).join('/')} s  kicks=${k} criaturas=${mobs} jefes=${boss} ev=${JSON.stringify(ev)}`);}
// 2) trazado igual con/sin opciones
const sg=o=>{T.buildWorld(2,'AAA#0',12,o);const w=T.world;return w.segs.filter(s=>!s.kin).length+'/'+w.pegs.filter(p=>!p.boss).length+'/'+w.sections.map(s=>s.t+s.y.toFixed(2)).join('')};
console.log('trazado igual con/sin cajas y criaturas:',sg({items:true,mobs:true,len:100})===sg({items:false,mobs:false,len:100}));
// 3) salida centrada
for(const n of [2,5,12,40,200]){const players=Array.from({length:n},(_,i)=>({name:'J'+i,color:'',hue:0}));T.buildWorld(0,'C#0',n,{len:50});T.createMarbles(players,'C|r');const xs=T.marbles.map(m=>m.x);console.log(`salida n=${n}: cols=${T.world.cols} filas=${T.world.rows} x∈[${Math.min(...xs).toFixed(2)},${Math.max(...xs).toFixed(2)}] media=${(xs.reduce((a,b)=>a+b)/n).toFixed(2)}`);}
console.log('problemas:',bad,'tiempo',((Date.now()-t0)/1000).toFixed(0)+'s');
