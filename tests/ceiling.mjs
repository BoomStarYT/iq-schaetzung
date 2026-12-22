// How far does the test still tell people apart? Artificial people with a known true value
// take the test; HIGHEST in norms.js follows from where the estimate falls 3 points short.
import { sections, ORDER } from '../public/js/battery.js';
import { estimate, p3, domainOf, compositeSd } from '../public/js/scoring.js';
import { DOMAINS } from '../public/js/norms.js';
import { seeded } from '../public/js/items/draw.js';
const rnd=seeded(5),N=()=>Math.sqrt(-2*Math.log(1-rnd()))*Math.cos(2*Math.PI*rnd());
for(const mode of ['short','full']){const items=sections(mode,'de').flatMap(s=>s.items);
 console.log(mode,items.length,'hard b>=1.5:',items.filter(i=>i.b>=1.5).length,'b>=2:',items.filter(i=>i.b>=2).length);
 for(const type of ORDER)console.log('  ',type,items.filter(i=>i.type===type).map(i=>i.b).sort((a,b)=>a-b).join(' '), 'a',[...new Set(items.filter(i=>i.type===type).map(i=>i.a))].join(','));
 for(const age of [16,25,65]){const all=estimate(items.map(i=>({...i,ok:true})),{age,mode});console.log(' age',age,'all right',all.total.raw,'sem',all.total.sem.toFixed(1),DOMAINS.map(d=>all.domains[d].raw).join(' '));
  const none=estimate(items.map(i=>({...i,ok:false})),{age,mode});console.log('   all wrong',none.total.raw)}
 const pop=compositeSd(DOMAINS);
 for(const T of [55,60,65,70,75,85,100,115,125,130,135,140,145,150,155,160]){const r=[];const z=(T-100)/15*pop;
  for(let k=0;k<500;k++){ // conditional on composite: draw g and e then shift to composite
   let g=N(),e=DOMAINS.map(()=>0.8*g+0.6*N());const m=e.reduce((a,b)=>a+b)/4;const t=Object.fromEntries(DOMAINS.map((d,i)=>[d,e[i]-m+z]));
   r.push(estimate(items.map(it=>({...it,ok:rnd()<p3(t[domainOf(it.type)],it)})),{age:25,mode}).total);}
  const v=r.map(x=>x.raw),m=v.reduce((a,b)=>a+b)/v.length,s=Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/v.length);
  const cover=r.filter(x=>x.lo<=T&&x.hi>=T).length/r.length;
  console.log(`  true ${T} est ${m.toFixed(1)} sd ${s.toFixed(1)} cover90 ${(100*cover).toFixed(0)}% half ${((r.reduce((a,x)=>a+x.hi-x.lo,0))/2/r.length).toFixed(1)}`)}
}
// single areas, and the total when only the picture tasks count
for (const mode of ['full','short']) {
const items=sections(mode,'de').flatMap(s=>s.items),D={},NV={};
// people drawn from a wide ability range, then grouped by true value of an area / of the picture areas
for(let k=0;k<2600;k++){const g=N()*0.6+1.7,t=Object.fromEntries(DOMAINS.map(d=>[d,.8*g+.6*N()]));
 const r=estimate(items.map(it=>({...it,ok:rnd()<p3(t[domainOf(it.type)],it)})),{age:25,mode,use:['fluid','spatial']});
 const put=(o,T,x)=>{const b=Math.round(T/5)*5;(o[b]??=[]).push([T,x])};
 for(const d of DOMAINS)put(D,100+15*t[d],r.domains[d]);put(NV,100+15*(t.fluid+t.spatial)/2/compositeSd(['fluid','spatial']),r.total)}
for(const [n,o] of [['area',D],['pictures only',NV]])for(const b of Object.keys(o).map(Number).sort((a,b)=>a-b).filter(b=>b>=115&&b<=155)){const v=o[b],m=v.reduce((a,x)=>a+x[1].raw,0)/v.length;console.log(mode,n,b,'n',v.length,'est',m.toFixed(1),'cover',(100*v.filter(([T,x])=>x.lo<=T&&x.hi>=T).length/v.length).toFixed(0)+'%','rms',Math.sqrt(v.reduce((a,[T,x])=>a+(x.raw-T)**2,0)/v.length).toFixed(1))}

}
