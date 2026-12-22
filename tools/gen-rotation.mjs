// Development tool: searches for valid rotation items and writes rotation-data.js.
import { faces, view, matMul } from '../public/js/items/cubes.js';
import { seeded, shuffle } from '../public/js/items/draw.js';
import fs from 'fs';
const R24 = (() => { const out = []; const P = [[0,1,2],[0,2,1],[1,0,2],[1,2,0],[2,0,1],[2,1,0]];
  for (const p of P) for (let s = 0; s < 8; s++) { const m = [0,1,2].map(i => [0,1,2].map(j => p[i] === j ? ((s >> i) & 1 ? -1 : 1) : 0));
    const d = m[0][0]*(m[1][1]*m[2][2]-m[1][2]*m[2][1])-m[0][1]*(m[1][0]*m[2][2]-m[1][2]*m[2][0])+m[0][2]*(m[1][0]*m[2][1]-m[1][1]*m[2][0]);
    if (d === 1) out.push(m); } return out; })();
const norm = (v) => { const m = [0,1,2].map(k => Math.min(...v.map(p => p[k]))); return v.map(p => p.map((x,k) => x-m[k]).join()).sort().join('|'); };
export const canon = (v) => R24.map(M => norm(v.map(p => M.map(r => r[0]*p[0]+r[1]*p[1]+r[2]*p[2])))).sort()[0];
const mirror = (v) => v.map(([x,y,z]) => [-x,y,z]);
const walk = (arms) => { const v = [[0,0,0]]; let p = [0,0,0]; for (const [d,n] of arms) for (let i=0;i<n;i++) { p = p.map((x,k)=>x+d[k]); v.push(p.slice()); } return v; };
const D = {X:[1,0,0],x:[-1,0,0],Y:[0,1,0],y:[0,-1,0],Z:[0,0,1],z:[0,0,-1]};
const fig = (s) => walk(s.match(/.\d/g).map(t => [D[t[0]], +t[1]]));
const visible = (vox, ang) => { // every cube must show at least 22% of a full face
  const fsx = faces(vox, view(ang)); const N=140, S=16; const buf = new Int16Array(N*N).fill(-1);
  for (const f of fsx) { const q=f.pts.map(p=>[p[0]*S+N/2,p[1]*S+N/2]); const x0=Math.floor(Math.min(...q.map(p=>p[0]))),x1=Math.ceil(Math.max(...q.map(p=>p[0]))),y0=Math.floor(Math.min(...q.map(p=>p[1]))),y1=Math.ceil(Math.max(...q.map(p=>p[1])));
    for(let y=y0;y<=y1;y++)for(let x=x0;x<=x1;x++){ if(x<0||y<0||x>=N||y>=N)return 0; let pos=0,neg=0; for(let i=0;i<4;i++){const a=q[i],b=q[(i+1)%4];const c=(b[0]-a[0])*(y-a[1])-(b[1]-a[1])*(x-a[0]);if(c>0)pos++;else if(c<0)neg++;} if(!(pos&&neg))buf[y*N+x]=f.id; } }
  const cnt=new Array(vox.length).fill(0); for(const b of buf)if(b>=0)cnt[b]++; return Math.min(...cnt)/(S*S); };
const angle = (a,b) => { const A=view(a),B=view(b); let t=0; for(let i=0;i<3;i++)for(let j=0;j<3;j++)t+=A[i][j]*B[i][j]; return Math.acos(Math.max(-1,Math.min(1,(t-1)/2)))*180/Math.PI; };
const good = (vox, ang) => { const M=view(ang); if ([0,1,2].some(k=>Math.abs(M[2][k])<0.3)) return false; return visible(vox,ang)>=(vox.length>8?0.36:0.42); };
const rnd = seeded(20261221);
const pick = (vox, test, tries=60000) => { for(let i=0;i<tries;i++){ const a=[Math.round(rnd()*360-180),Math.round(rnd()*360-180),Math.round(rnd()*360-180)]; if(good(vox,a)&&test(a)) return a; } throw new Error('no view'); };
// [id, difficulty, target, structural variants, mirrors, angle range, base view, planeOnly]
const SPEC = [
  ['R01',-1.3,'X2Y1',            ['X3Y1','X2Y2','X3','X2Y1Z1','X1Y1'],0,[35,70]],
  ['R02',-0.8,'X3Y2',            ['X3Y1','X2Y2','X3Y3','X3Y2Z1','X4Y1'],0,[60,100]],
  ['R03',-0.2,'X2Y2Z1',          ['X2Y1Z2','X2Y2','X3Y2Z1'],2,[40,70]],
  ['R04', 0.2,'X3Y2Z2',          ['X2Y2Z2','X3Y1Z2','X3Y2Y1'],2,[60,95]],
  ['R05', 0.5,'X2Y2Z2X1',        ['X2Y2Z2','X2Y2Z2Y1'],3,[60,95]],
  ['R06', 0.8,'X3Y2Z1x1',        ['X3Y2Z1X1','X3Y1Z2x1'],3,[90,130]],
  ['R07', 1.1,'X3Y2X1Z2',        ['X3Y2X1Z1','X2Y2X2Z2'],3,[90,130]],
  ['R08', 1.4,'X2Y3Z2x2',        ['X2Y3Z2X2','X2Y2Z2x2'],3,[110,150]],
  ['R09', 1.7,'X3Y2Z2y1X1',      ['X3Y2Z2Y1X1','X3Y2Z2y1x1'],3,[120,165]],
  ['R10', 2.0,'X2Y2Z2X2y1',      ['X2Y2Z2X2Y1','X2Y2Z2x2y1'],3,[130,178]],
  ['RW1', 0,'X3Y1',              ['X2Y1','X3Y2','X3','X2Y2','X3Y1Z1'],0,[40,70]],
  ['RW2', 0,'X2Y2Z2',            ['X2Y2','X2Y1Z2','X3Y2Z2'],2,[50,90]],
];
const make = ([id,b,t,vars,nm,[lo,hi]],k) => {
  const T = fig(t), cT = canon(T); const base = pick(T, ()=>true);
  const opts=[]; opts.push({v:T,a:pick(T,(a)=>{const d=angle(a,base);return d>=lo&&d<=hi;})});
  const m = mirror(T); if (nm && canon(m)===cT) throw new Error(id+' not chiral');
  const views=[]; for(let i=0;i<nm;i++){ const a=pick(m,(a)=>views.every(w=>angle(w,a)>45)); views.push(a); opts.push({v:m,a}); }
  for(const s of vars){ let V=fig(s); if(canon(V)===cT) throw new Error(id+' variant equal '+s); if (nm && canon(V)===canon(m)) throw new Error(id+' variant=mirror '+s);
    opts.push({v:V,a:pick(V,()=>true)}); }
  if(opts.length!==6) throw new Error(id+' options '+opts.length);
  const order=shuffle([0,1,2,3,4,5],seeded(77*(k+5)));
  return {id,b,target:{v:T,a:base},options:order.map(i=>opts[i]),key:order.indexOf(0),angle:Math.round(angle(base,opts[0].a))};
};
const items = SPEC.map(make);
// Three more versions of every task: same number of arms, same kind of bends, same number of
// mirror images and the same range of rotation, but other arm lengths.
const seenFig = new Set(SPEC.map(([, , t]) => canon(fig(t))));
const arms = (t) => t.match(/.\d/g).map((x) => [x[0], +x[1]]), text = (l) => l.map(([d, n]) => d + n).join('');
const self = (v) => new Set(v.map((p) => p.join())).size === v.length;      // the figure must not run through itself
const size = (t) => arms(t).reduce((n, [, l]) => n + l, 0);
function sibling(t, nm) {
  for (let i = 0; i < 4000; i++) {
    const s = text(arms(t).map(([d, n]) => [d, Math.max(1, Math.min(4, n + Math.floor(rnd() * 3) - 1))])), v = fig(s), c = canon(v);
    if (!self(v) || Math.abs(size(s) - size(t)) > 1 || seenFig.has(c) || seenFig.has(canon(mirror(v)))) continue;
    if (nm && canon(mirror(v)) === c) continue;
    seenFig.add(c); return s;
  }
  // short figures have few relatives: allow one that was used before, seen from another side
  for (let i = 0; i < 4000; i++) { const s = text(arms(t).map(([d, n]) => [d, Math.max(1, Math.min(4, n + Math.floor(rnd() * 3) - 1))])), v = fig(s); if (self(v) && s !== t && !(nm && canon(mirror(v)) === canon(v))) return s; }
  throw new Error('no sibling ' + t);
}
function wrongs(t, nm) {
  const out = [], used = new Set([canon(fig(t)), canon(mirror(fig(t)))]);
  for (let i = 0; i < 9000 && out.length < 5 - nm; i++) {
    const l = arms(t).map((x) => x.slice()), k = Math.floor(rnd() * l.length), how = rnd();
    if (how > 0.9 && l.length === 2) l.push(['Z', 1]); else if (how < 0.7) l[k][1] += rnd() < 0.5 ? 1 : -1; else if (how < 0.85 && l.length > 2) l[k][0] = l[k][0] === l[k][0].toUpperCase() ? l[k][0].toLowerCase() : l[k][0].toUpperCase(); else { const j = (k + 1) % l.length; [l[k][1], l[j][1]] = [l[j][1], l[k][1]]; }
    if (l.some(([, n]) => n < 1 || n > 4)) continue;
    const v = fig(text(l)), c = canon(v); if (!self(v) || used.has(c)) continue;
    used.add(c); out.push(text(l));
  }
  if (out.length < 5 - nm) throw new Error('too few wrong answers ' + t);
  return out;
}
SPEC.filter(([id]) => !id.startsWith('RW')).forEach(([id, b, t, , nm, range], k) => ['b', 'c', 'd'].forEach((tag, j) => {
  for (let n = 0; ; n++) { try { const s = sibling(t, nm); items.push(make([id + tag, b, s, wrongs(s, nm), nm, range], 200 + 10 * k + j)); break; } catch (e) { if (n > 20) throw e; } }
}));
fs.writeFileSync(new URL('../public/js/items/rotation-data.js',import.meta.url),'// generated by src/gen-rotation.mjs\nexport default '+JSON.stringify(items)+';\n');
for(const i of items)console.log(i.id,i.b,'key',i.key+1,'angle',i.angle,'cubes',i.target.v.length);
