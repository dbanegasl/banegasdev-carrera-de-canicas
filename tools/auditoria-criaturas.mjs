// Recorre 40 s del trayecto real de cada criatura errante (incluido el rayo del ovni) y avisa si se acerca
// a menos de 5 cm de cualquier obstáculo fijo o móvil o si se sale de la pista.
// Uso: deno run -A tools/auditoria-criaturas.mjs      Debe terminar en "sin hallazgos".
import {load} from './load.mjs';
const T=load();const tot={},ex={};
const add=(k,msg)=>{tot[k]=(tot[k]||0)+1;(ex[k]=ex[k]||[]).length<4&&ex[k].push(msg);};
const dps=(px,py,s)=>{const ex=s.bx-s.ax,ey=s.by-s.ay;let t=((px-s.ax)*ex+(py-s.ay)*ey)/(ex*ex+ey*ey||1);t=t<0?0:t>1?1:t;return Math.hypot(px-s.ax-ex*t,py-s.ay-ey*t);};
let nm=0;
for(let mi=0;mi<T.MAPS.length;mi++)for(let si=0;si<15;si++){const seed='A'+si;T.buildWorld(mi,seed+'#0',12,{items:true,mobs:true,len:300});const w=T.world;
  const secOf=y=>{for(const s of w.sections)if(y>=s.y-0.01&&y<s.y+s.h+0.01)return s.t;return '-';};
  for(const c of w.mobs){nm++;const near={segs:w.segs.filter(s=>{const y=s.kin!=null?w.bodies[s.kin].cy:(s.ay+s.by)/2;return !s.gate&&Math.abs(y-c.cy)<9;}),pegs:w.pegs.filter(p=>{const y=p.kin!=null?w.bodies[p.kin].cy:p.y;return !p.boss&&Math.abs(y-c.cy)<9;})};
    const fx=T.CR[c.kind].fx; if(c.boss)continue; const vr=c.r+0.1; let worst=9,what='';
    for(let t=0;t<40;t+=0.04){for(const b of w.bodies)T.updateBody(b,t);T.placeKin();T.updateMob(c,t);
      const pts=[[c.x,c.y,vr]]; if(fx==='beam')pts.push([c.x,c.y+0.9,0.5],[c.x,c.y+1.3,0.6]);
      for(const [x,y,r] of pts){for(const s of near.segs){const g=dps(x,y,s)-s.t-r;if(g<worst){worst=g;what='seg '+(s.kin!=null?'móvil ':'')+secOf(s.kin!=null?w.bodies[s.kin].cy:Math.max(s.ay,s.by));}}
        for(const p of near.pegs){const g=Math.hypot(p.x-x,p.y-y)-p.r-r;if(g<worst){worst=g;what='clavo '+(p.kin!=null?'móvil ':'')+secOf(p.kin!=null?w.bodies[p.kin].cy:p.y);}}}}
    if(worst<0.05)add(c.kind+' toca '+what,`${T.MAPS[mi].name} ${seed} y=${(c.cy-w.y0).toFixed(1)} holgura ${worst.toFixed(2)}`);
    if(c.x-vr<0||c.x+vr>12)add(c.kind+' fuera de pista','');
  }}
console.log('criaturas revisadas:',nm);if(!Object.keys(tot).length)console.log('sin hallazgos');
for(const k of Object.keys(tot).sort((a,b)=>tot[b]-tot[a]))console.log(String(tot[k]).padStart(5),k,'\n       ej:',ex[k].join(' | '));
