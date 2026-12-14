// Simulaciones a máxima velocidad: ritmo, atascos y emoción por mapa y por tipo de tramo.
// Uso: deno run -A tools/sim.mjs [largo=100] [semillas=6] [canicas=24]
// Columnas por mapa: tiempo del ganador (media y min-máx), s/m, diferencia 1°-2°, tiempo entre el 1° y el cierre,
// cambios de líder por carrera y patadas anti-atasco por cada 100 canicas·segundo.
// Tabla por tramo: s/m que tarda una canica en cruzarlo y patadas por cada 100 pasadas.
import {load} from './load.mjs';
const T=load(); const LEN=+(Deno.args[0]||100), NS=+(Deno.args[1]||6), NP=+(Deno.args[2]||24);
const sec={}, S=t=>sec[t]||(sec[t]={ms:0,m:0,kicks:0,n:0,maps:new Set()}); let bad=0; const t0=Date.now();
console.log(`largo ${LEN} m · ${NS} semillas · ${NP} canicas`);
console.log('mapa                 1°(s) min-máx   s/m   dif1-2  cierre  cambios-líder  patadas/100cs  eventos');
for(let mi=0;mi<T.MAPS.length;mi++){const first=[],gap=[],spread=[];let leads=0,kicks=0,ms=0,ev={};
  for(let si=0;si<NS;si++){const seed='S'+si; let k=0; const lk=new Array(NP).fill(0);
    const a=T.race(mi,seed,NP,{len:LEN},w=>{ if(++k%48)return;
      for(const m of T.marbles){if(m.finished)continue; let t='hueco';
        for(const s of w.sections)if(m.y>=s.y&&m.y<s.y+s.h){t=s.t;break;}
        const o=S(t);o.ms+=0.1;o.maps.add(mi); if(m.kicks>lk[m.id])o.kicks++; lk[m.id]=m.kicks;}});
    if(a.nan||a.fin<NP){bad++;console.log('   <<<< PROBLEMA',T.MAPS[mi].name,seed,'nan',a.nan,'llegaron',a.fin+'/'+NP);}
    for(const s of a.w.sections){const o=S(s.t);o.m+=s.h*NP;o.n++;}
    const fo=T.finishOrder;first.push(a.first);gap.push(fo[1]?fo[1].finishT-fo[0].finishT:0);spread.push(a.last-a.first);
    leads+=a.ev.lead||0;kicks+=a.kicks;ms+=T.marbles.reduce((s,m)=>s+(m.finished?m.finishT:a.last),0);
    for(const e in a.ev)if(e!=='lead')ev[e]=(ev[e]||0)+a.ev[e];}
  const av=x=>x.reduce((a,b)=>a+b,0)/x.length;
  console.log(`${T.MAPS[mi].name.padEnd(20)} ${av(first).toFixed(0).padStart(4)}  ${Math.min(...first).toFixed(0)}-${Math.max(...first).toFixed(0)}`.padEnd(36)+` ${(av(first)/LEN).toFixed(2)}  ${av(gap).toFixed(2).padStart(5)}  ${av(spread).toFixed(0).padStart(5)}  ${(leads/NS).toFixed(1).padStart(8)}       ${(kicks/ms*100).toFixed(2).padStart(6)}       ${Object.entries(ev).map(([k,v])=>k+':'+v).join(' ')}`);}
console.log('\ntramo        veces  s/m    patadas por 100 pasadas');
for(const [t,o] of Object.entries(sec).sort((a,b)=>b[1].ms/b[1].m-a[1].ms/a[1].m)){if(!o.m)continue;console.log(`${t.padEnd(12)} ${String(o.n).padStart(4)}  ${(o.ms/o.m).toFixed(2)}   ${(o.kicks/(o.n*NP)*100).toFixed(1)}`);}
console.log('\nproblemas:',bad,'· tiempo',((Date.now()-t0)/1000).toFixed(0)+' s');
