// Equidad: ¿influye el lado o la fila de salida en el puesto final? (480 carreras de 50 m con 24 canicas)
// También repite 24 carreras para confirmar el determinismo y que el trazado no cambia sin cajas/criaturas.
// Uso: deno run -A tools/equidad.mjs      Izquierda y derecha deben quedar a ±0,3 de 12,5.
import {load} from './load.mjs';
const T=load(); const NP=24; let L=0,Rr=0,nl=0,nr=0,front=0,back=0,nf=0,nb=0,det=0,tot=0;
for(let mi=0;mi<T.MAPS.length;mi++)for(let si=0;si<60;si++){const seed='F'+si;
  T.buildWorld(mi,seed+'#0',NP,{items:true,mobs:true,len:50});T.createMarbles(Array.from({length:NP},(_,i)=>({name:'J'+i,color:'',hue:0})),seed+'|race0|0');
  const sx=T.marbles.map(m=>m.x), sy=T.marbles.map(m=>m.y), my=sy.reduce((a,b)=>a+b)/NP;
  const a=T.race(mi,seed,NP,{len:50}); const pos={};T.finishOrder.forEach((m,i)=>pos[m.id]=i+1);
  for(let i=0;i<NP;i++){const p=pos[i]||NP; if(sx[i]<6){L+=p;nl++;}else{Rr+=p;nr++;} if(sy[i]>my){front+=p;nf++;}else{back+=p;nb++;}}
  if(si<3){tot++;const b=T.race(mi,seed,NP,{len:50});if(a.sig===b.sig)det++;}}
console.log(`puesto medio saliendo por la izquierda ${(L/nl).toFixed(2)} · derecha ${(Rr/nr).toFixed(2)} · fila de abajo ${(front/nf).toFixed(2)} · fila de arriba ${(back/nb).toFixed(2)} (neutro = ${(NP+1)/2})`);
console.log(`repeticiones idénticas: ${det}/${tot}`);
const sg=o=>{T.buildWorld(6,'AAA#0',12,o);const w=T.world;return w.segs.filter(s=>s.kin==null).length+'/'+w.pegs.filter(p=>!p.boss).length+'/'+w.sections.map(s=>s.t+s.y.toFixed(2)).join('')};
console.log('trazado igual con/sin cajas y criaturas:',sg({items:true,mobs:true,len:200})===sg({items:false,mobs:false,len:200}));
