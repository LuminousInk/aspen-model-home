import fs from 'node:fs';
const p = process.argv[2];
const maxDepth = Number(process.argv[3] ?? 3);
const buf = fs.readFileSync(p);
const jsonLen = buf.readUInt32LE(12);
const json = JSON.parse(buf.slice(20, 20 + jsonLen).toString('utf8'));
console.log('nodes', json.nodes.length, 'meshes', json.meshes?.length, 'materials', json.materials?.length, 'scenes', json.scenes.length);
const sc = json.scenes[json.scene ?? 0];
function bbox(nodeIdx, M, acc) {
  const n = json.nodes[nodeIdx];
  // local matrix
  let m = n.matrix ? n.matrix.slice() : trs(n);
  const W = mul(M, m);
  if (n.mesh !== undefined) {
    for (const pr of json.meshes[n.mesh].primitives) {
      const a = json.accessors[pr.attributes.POSITION];
      if (!a.min || !a.max) continue;
      for (const cx of [a.min[0], a.max[0]]) for (const cy of [a.min[1], a.max[1]]) for (const cz of [a.min[2], a.max[2]]) {
        const v = apply(W, [cx, cy, cz]);
        for (let i = 0; i < 3; i++) { acc.min[i] = Math.min(acc.min[i], v[i]); acc.max[i] = Math.max(acc.max[i], v[i]); }
      }
    }
  }
  for (const c of n.children ?? []) bbox(c, W, acc);
}
function trs(n) {
  const t = n.translation ?? [0,0,0], q = n.rotation ?? [0,0,0,1], s = n.scale ?? [1,1,1];
  const [x,y,z,w] = q;
  const xx=x*x,yy=y*y,zz=z*z,xy=x*y,xz=x*z,yz=y*z,wx=w*x,wy=w*y,wz=w*z;
  return [ (1-2*(yy+zz))*s[0], (2*(xy+wz))*s[0], (2*(xz-wy))*s[0], 0,
           (2*(xy-wz))*s[1], (1-2*(xx+zz))*s[1], (2*(yz+wx))*s[1], 0,
           (2*(xz+wy))*s[2], (2*(yz-wx))*s[2], (1-2*(xx+yy))*s[2], 0,
           t[0],t[1],t[2],1 ];
}
function mul(a,b){const o=new Array(16).fill(0);for(let c=0;c<4;c++)for(let r=0;r<4;r++)for(let k=0;k<4;k++)o[c*4+r]+=a[k*4+r]*b[c*4+k];return o;}
function apply(m,v){return [m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12], m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13], m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14]];}
const I = [1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
function walk(idx, depth, M) {
  const n = json.nodes[idx];
  const acc = {min:[1e9,1e9,1e9], max:[-1e9,-1e9,-1e9]};
  bbox(idx, M, acc);
  const f = (v)=>v.map(x=>Math.abs(x)>1e8?'-':x.toFixed(1)).join(',');
  let count = 0; (function c(i){count++; for(const k of json.nodes[i].children??[]) c(k);})(idx);
  console.log('  '.repeat(depth) + `[${idx}] ${n.name ?? '(unnamed)'} sub=${count} mesh=${n.mesh!==undefined} bb=(${f(acc.min)})..(${f(acc.max)})`);
  if (depth < maxDepth) {
    const W = mul(M, n.matrix ? n.matrix : trs(n));
    for (const c of n.children ?? []) walk(c, depth + 1, W);
  }
}
for (const r of sc.nodes) walk(r, 0, I);
