// Moteur du jeu : gemmes, ondes, règles de pose, tirage. Aucun accès à la page, donc réutilisable sur un serveur.
// Quarts d'une case : 0 haut, 1 droite, 2 bas, 3 gauche
const W=10,H=8,S=30,M=30;
const PIECES=[
 {c:'R',n:'rouge',p:[[1,0],[3,0],[2,1],[0,1]]},
 {c:'J',n:'jaune',p:[[0,0],[2,2],[0,2]]},
 {c:'B',n:'bleue',p:[[0,2],[2,0],[4,2]]},
 {c:'W',n:'grand triangle blanc',p:[[0,2],[2,0],[4,2]]},
 {c:'W',n:'losange blanc',p:[[1,0],[2,1],[1,2],[0,1]]}];
const FILL={R:'#e23b3b',J:'#f2c811',B:'#2f6fe0',W:'#fafafa'};
const COL={'':['aucune couleur','transparent'],R:['rouge','#e23b3b'],J:['jaune','#f2c811'],B:['bleu','#2f6fe0'],W:['blanc','#fafafa'],
RW:['rose','#f79ac0'],JW:['jaune clair','#fbeb94'],BW:['bleu ciel','#8fd0f7'],BR:['violet','#8a3fc0'],JR:['orange','#f28a1e'],BJ:['vert','#2fa352'],
BRW:['violet clair','#c59be6'],JRW:['orange clair','#f9c58a'],BJW:['vert clair','#9fdc9a'],BJR:['noir','#111'],BJRW:['gris','#888']};
const DIR=[[0,-1],[1,0],[0,1],[-1,0]];

function points(i,rot,flip){
 let p=PIECES[i].p.map(([x,y])=>[flip?-x:x,y]);
 for(let r=0;r<rot;r++)p=p.map(([x,y])=>[-y,x]);
 const mx=Math.min(...p.map(a=>a[0])),my=Math.min(...p.map(a=>a[1]));
 return p.map(([x,y])=>[x-mx,y-my]);
}
function inside(p,x,y){let r=false;for(let i=0,j=p.length-1;i<p.length;j=i++){const[a,b]=p[i],[c,d]=p[j];if((b>y)!=(d>y)&&x<(c-a)*(y-b)/(d-b)+a)r=!r}return r}
function placed(i,o){return points(i,o.rot,o.flip).map(([x,y])=>[x+o.x,y+o.y])}
// liste des quarts occupés : [x,y,q], ou null si hors grille
function quarters(i,o){
 const p=placed(i,o);if(p.some(([x,y])=>x<0||y<0||x>W||y>H))return null;
 const out=[];for(let x=0;x<W;x++)for(let y=0;y<H;y++)
  [[.5,.17],[.83,.5],[.5,.83],[.17,.5]].forEach(([a,b],q)=>{if(inside(p,x+a,y+b))out.push([x,y,q])});
 return out;
}
function makeGrid(list){
 const g={};list.forEach((o,i)=>{if(o)(quarters(i,o)||[]).forEach(([x,y,q])=>{(g[x+','+y]??=[])[q]=i})});return g;
}
function legal(list){
 const own={};
 for(let i=0;i<list.length;i++){
  if(!list[i])continue;
  const qs=quarters(i,list[i]);if(!qs)return false;
  for(const[x,y,q]of qs){const k=x+','+y;if(own[k]&&own[k].i!==i)return false;(own[k]??={i,q:[]}).q[q]=true}
 }
 for(const k in own){const[x,y]=k.split(',').map(Number),a=own[k];
  for(let q=0;q<4;q++){if(!a.q[q])continue;const b=own[(x+DIR[q][0])+','+(y+DIR[q][1])];if(b&&b.i!==a.i&&b.q[(q+2)%4])return false}}
 return true;
}
// position de départ sur le bord : n = 0..35
function start(n){
 if(n<10)return[n,-1,2];            // 1-10 haut
 if(n<18)return[W,n-10,3];          // 11-18 droite
 if(n<26)return[-1,n-18,1];         // A-H gauche
 return[n-26,H,0];                  // I-R bas
}
const label=n=>n<18?String(n+1):String.fromCharCode(65+n-18);
function exitOf(x,y){return y<0?x:x>=W?10+y:x<0?18+y:26+x}
function shoot(g,n){
 let[x,y,d]=start(n);const hit=new Set(),path=[],mark=(a,b)=>path.push([a+.5,b+.5,[...hit].sort().join('')]);
 mark(x,y);
 x+=DIR[d][0];y+=DIR[d][1];let from=(d+2)%4;
 for(let k=0;k<500;k++){
  if(x<0||y<0||x>=W||y>=H){mark(x,y);return{out:exitOf(x,y),col:[...hit].sort().join(''),hit,path}}
  const c=g[x+','+y];let to=(from+2)%4;
  if(c){
   const filled=[0,1,2,3].filter(q=>c[q]!==undefined);
   filled.forEach(q=>{if(q===from)hit.add(PIECES[c[q]].c)});
   if(c[from]!==undefined)to=from;
   else{hit.add(PIECES[c[filled[0]]].c);to=[0,1,2,3].find(q=>q!==from&&c[q]===undefined)}
  }
  // rebond à plat au bord de la case, rebond en biais en son centre
  if(to===from)mark(x+DIR[from][0]/2,y+DIR[from][1]/2);else if(c)mark(x,y);
  x+=DIR[to][0];y+=DIR[to][1];from=(to+2)%4;
 }
 return{out:n,col:[...hit].sort().join(''),hit,path};
}
// chaque gemme doit être visible depuis au moins un bord
function visible(list){
 const g=makeGrid(list),seen=new Set();
 for(let n=0;n<36;n++){let[x,y,d]=start(n);
  for(;;){x+=DIR[d][0];y+=DIR[d][1];if(x<0||y<0||x>=W||y>=H)break;const c=g[x+','+y];
   if(c){const f=(d+2)%4;if(c[f]!==undefined)seen.add(c[f]);else c.forEach(i=>seen.add(i));break}}}
 return seen.size===list.length;
}
// rnd est remplacé par un tirage fixe pour le défi du jour. Modifier generate() change les mines du jour.
let rnd=Math.random;
function seeded(s){let a=2166136261;for(const c of s)a=Math.imul(a^c.charCodeAt(0),16777619);
 return()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function generate(){
 for(;;){
  const list=[];
  for(let i=0;i<PIECES.length;i++){
   for(let t=0;t<300;t++){
    const o={x:rnd()*W|0,y:rnd()*H|0,rot:rnd()*4|0,flip:rnd()<.5};
    if(legal([...list,o])){list.push(o);break}
   }
   if(list.length!==i+1)break;
  }
  if(list.length===PIECES.length&&visible(list))return list;
 }
}
// mine du jour : identique partout pour une même date AAAA-MM-JJ
function dailyMine(k){rnd=seeded('sonar-'+k);const l=generate();rnd=Math.random;return l}
export{W,H,S,M,PIECES,FILL,COL,points,placed,quarters,makeGrid,legal,start,label,shoot,visible,generate,dailyMine};
