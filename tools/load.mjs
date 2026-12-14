// Carga el <script> de index.html en node:vm con un DOM falso, para simular carreras sin navegador.
// Uso desde otro script:  import {load} from './load.mjs';  const T=load();
//   T.race(mapIdx, semilla, nJugadores, {len,items,mobs}, onStep?)  → corre una carrera completa a máxima velocidad
//   T.buildWorld / T.createMarbles / T.step / T.world / T.marbles / T.finishOrder … acceso directo al juego
// Los ganchos ev* del juego se envuelven para contar eventos (cajas, portales, criaturas, cambios de líder) en a.ev.
import fs from 'node:fs';import vm from 'node:vm';
const POR_DEFECTO=new URL('../index.html',import.meta.url).pathname;
export function load(path=POR_DEFECTO){
const html=fs.readFileSync(path,'utf8');
const src=html.match(/<script>([\s\S]*?)<\/script>/)[1];
const stub=()=>{const f=function(){};return new Proxy(f,{get:(t,k)=>{if(k===Symbol.toPrimitive)return()=>0;if(k==='length')return 0;if(k==='value')return '';if(k==='children')return new Proxy([],{get:(a,i)=>i==='length'?0:stub()});if(k==='classList')return{add(){},remove(){},toggle(){},contains(){return false}};if(k==='style')return{setProperty(){}};if(k==='dataset')return{};if(k==='forEach')return()=>{};return stub();},set:()=>true,apply:()=>stub()});};
const ctx={console,Math,performance:{now:()=>0},requestAnimationFrame(){},setTimeout(){},addEventListener(){},innerWidth:1280,innerHeight:800,localStorage:{getItem:()=>null,setItem(){}},navigator:{},
  document:{getElementById:()=>stub(),createElement:()=>stub(),querySelectorAll:()=>({forEach(){}}),documentElement:stub()}};
ctx.window=ctx;vm.createContext(ctx);
vm.runInContext(src+`;globalThis.T={CR,SECT_LEN,updateBody,placeKin,updateMob,buildWorld,createMarbles,step,MAPS,hueFor,colorFor,get marbles(){return marbles},get world(){return world},get raceT(){return raceT},get simT(){return simT},get finishOrder(){return finishOrder},H,evLog:[]};
const _ei=evItem;evItem=function(k,m,o){T.evLog.push(k);_ei(k,m,o);};const _ep=evPortal;evPortal=function(m,a,b,z){T.evLog.push('portal');_ep(m,a,b,z);};const _em=evMob;evMob=function(m,c,a,b){T.evLog.push(c.kind);_em(m,c,a,b);};const _el=evLeader;evLeader=function(L){T.evLog.push('lead');_el(L);};const _es=evStomp;evStomp=function(c,n){if(n)T.evLog.push('stomp');_es(c,n);};`,ctx);
const T=ctx.T;
T.race=(mapIdx,seed,n,opt={},onStep)=>{opt=Object.assign({items:true,mobs:true,len:50},opt);
  const players=Array.from({length:n},(_,i)=>({name:'J'+i,color:T.colorFor(i),hue:T.hueFor(i)}));
  T.evLog.length=0;T.buildWorld(mapIdx,seed+'#0',n,opt);T.createMarbles(players,seed+'|race0|0');
  const w=T.world;while(T.simT<3)T.step(T.H,false);for(const g of w.gates)g.active=false;
  let kicks=0,nan=false;const lk=T.marbles.map(()=>0);
  while(T.finishOrder.length<n-1&&T.raceT<w.maxT){T.step(T.H,true);for(const m of T.marbles){if(m.kicks>lk[m.id])kicks++;lk[m.id]=m.kicks;if(!(m.x===m.x&&m.y===m.y))nan=true;}if(nan)break;if(onStep)onStep(w);}
  const ev={};for(const k of T.evLog)ev[k]=(ev[k]||0)+1;
  return {sig:T.finishOrder.map(m=>m.id+':'+m.finishT.toFixed(4)).join(','),fin:T.finishOrder.length+1,first:T.finishOrder[0]?.finishT,last:T.raceT,kicks,nan,ev,w};};
return T;}
