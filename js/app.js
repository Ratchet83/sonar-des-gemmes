// Interface : écrans, glisser-déposer, solo, duel, défi du jour, records, animations.
import{W,H,S,M,PIECES,FILL,COL,points,placed,makeGrid,legal,start,label,shoot,visible,generate,dailyMine}from'./engine.js';

let st,mode='Wave',sel=0;
const $=id=>document.getElementById(id);
// G : partie en cours ; st : vue du joueur actif (st.sol = la mine qu'il cherche)
let G=null;
const player=sol=>({sol,mine:[null,null,null,null,null],crosses:{},probes:{},log:[],q:0,tries:2,over:false});
const who=i=>'Joueur '+(i+1);
function cover(html,btns){$('cover').innerHTML=html+btns.map((b,i)=>`<button class="${i?'':'go'}">${b[0]}${b[3]?`<small>${b[3]}</small>`:''}</button>`).join('');$('cover').hidden=false;
 $('cover').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{if(!btns[i][2])$('cover').hidden=true;btns[i][1](b)});scrollTo(0,0)}
// illustration d'accueil : une mine au hasard et la plus belle de ses ondes
function art(){
 let best=null;for(let t=0;t<12;t++){const l=generate(),g=makeGrid(l);for(let n=0;n<36;n++){const w=shoot(g,n),v=w.col.length*4+w.path.length;if(!best||v>best.v)best={v,l,w}}}
 const p=best.w.path.map(([x,y,c])=>[M+x*S,M+y*S,c]);let s='';
 for(let k=1;k<p.length;k++){const q=`x1="${p[k-1][0]}" y1="${p[k-1][1]}" x2="${p[k][0]}" y2="${p[k][1]}" stroke-linecap="round"`;s+=`<line ${q} stroke="#fff" stroke-opacity=".25" stroke-width="11"/><line ${q} stroke="#fff" stroke-width="5.5"/><line ${q} stroke="${glow(p[k-1][2])}" stroke-width="3.5"/>`}
 return`<svg viewBox="0 0 360 300" aria-hidden="true">${best.l.map((o,i)=>poly(i,o,'')).join('')}${s}</svg>`}
function menu(){cover(art()+'<h2>Sonar des gemmes</h2><p>Retrouvez les gemmes cachées en envoyant des ondes dans la mine.</p>',[
 ['Solo',fresh,,'Une mine au hasard, à votre rythme.'],
 [dailyLabel(),daily,,'La même mine pour tous, une fois par jour.'],
 ['Duel',duel,,'À deux sur cet appareil, chacun cache sa mine.'],
 ['Records',records]])}
function begin(text){peek=false;hl=-1;st=G.pl[G.turn];mode='Wave';setMode('Wave');if(text)say(text)}
// --- records et défi du jour (gardés sur cet appareil) ---
const load=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}};
const store=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const day=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const fr=k=>k.split('-').reverse().join('/');
const stats=()=>load('sonar-stats',{played:0,won:0,sum:0,best:0,streak:0,top:0,daily:{}});
// enregistre une partie seul ; renvoie vrai si c'est un nouveau record en partie libre
function record(won){
 const s=stats(),q=st.q;let rec=false;
 if(G.daily){s.daily[G.daily]??={won,q,waves:st.log.filter(l=>l.a!==undefined).length,errors:2-st.tries}}
 else{s.played++;if(won){s.won++;s.sum+=q;s.streak++;s.top=Math.max(s.top,s.streak);if(!s.best||q<s.best){rec=s.won>1;s.best=q}}else s.streak=0}
 store('sonar-stats',s);return rec}
function dayStreak(d){const t=new Date();t.setHours(12,0,0,0);if(!d[day(t)])t.setDate(t.getDate()-1);let n=0;while(d[day(t)]){n++;t.setDate(t.getDate()-1)}return n}
const dailyLabel=()=>{const x=stats().daily[day()];return x?'Défi du jour ✔':load('sonar-defi',{}).daily===day()?'Reprendre le défi du jour':'Défi du jour'};
const nq=n=>n+' question'+(n>1?'s':'');
function shareText(k){const x=stats().daily[k];return`Sonar des gemmes · Défi du ${fr(k)}\n${x.won?'💎 Trouvé en '+nq(x.q):'⛏️ Pas trouvé après '+nq(x.q)}\nOndes : ${x.waves} · Sondages : ${x.q-x.waves} · Erreurs : ${x.errors}`}
function copy(b,k){const t=shareText(k);(navigator.clipboard?navigator.clipboard.writeText(t):Promise.reject()).then(()=>{b.textContent='Copié !';setTimeout(()=>b.textContent='Copier mon résultat',1800)},
 ()=>{if(b.nextSibling?.tagName!=='PRE'){const p=document.createElement('pre');p.textContent=t;b.after(p)}})}
function daily(){
 const k=day(),x=stats().daily[k],g=load('sonar-defi',null),same=g&&g.daily===k;
 if(x)return cover(`<h2>Défi du ${fr(k)}</h2><p>${x.won?'Trouvé en '+nq(x.q)+'.':'Pas trouvé cette fois.'} Une nouvelle mine arrive demain.</p>`,
  [['Copier mon résultat',b=>copy(b,k),true],...(same?[['Revoir la mine',()=>{G=g;begin('Défi terminé. Touchez un numéro ou une lettre pour voir une onde.')}]]:[]),['Retour',menu]]);
 if(same){G=g;return begin('Défi du jour repris.')}
 const sol=dailyMine(k);
 G={duel:false,daily:k,phase:'play',turn:0,pl:[player(sol)]};begin('Défi du jour : la même mine pour tout le monde. Une seule tentative !')}
function records(){
 const s=stats(),row=(a,b)=>`<tr><td>${a}</td><td>${b}</td></tr>`,d=s.daily,ks=Object.keys(d).sort(),w=ks.filter(k=>d[k].won),best=w.length?Math.min(...w.map(k=>d[k].q)):0;
 cover(`<h2>Records</h2><h3>Partie libre</h3><table>${row('Parties gagnées',s.won+' / '+s.played)+row('Meilleur score',s.best?nq(s.best):'–')+row('Moyenne des victoires',s.won?(s.sum/s.won).toFixed(1).replace('.',',')+' questions':'–')+row("Victoires d'affilée",s.streak)+row('Meilleure série',s.top)}</table>
<h3>Défi du jour</h3><table>${row('Défis réussis',w.length+' / '+ks.length)+row('Meilleur score',best?nq(best):'–')+row('Jours joués de suite',dayStreak(d))+ks.slice(-5).reverse().map(k=>row(fr(k),d[k].won?nq(d[k].q):'raté')).join('')}</table>`,[['Retour',menu]])}
function fresh(){G={duel:false,phase:'play',turn:0,pl:[player(generate())]};begin('Nouvelle mine ! Touchez un numéro ou une lettre.')}
function duel(){G={duel:true,phase:'hide',turn:0,pl:[player([]),player([])],acted:false,fin:false,news:''};askHide()}
function save(){const k=G.daily?'sonar-defi':'sonar-gemmes';store(k,G);store('sonar-last',k)}
function askHide(){save();cover(`<h2>${who(G.turn)}, cachez vos gemmes</h2><p>${who(1-G.turn)} ne doit pas regarder l'écran.</p>`,[['Je suis prêt',()=>begin('Faites glisser les 5 gemmes sur la grille, ou laissez faire le hasard.')]])}
function askTurn(){save();cover(`<h2>Au tour de ${who(G.turn).toLowerCase()}</h2>${G.news?`<p>${G.news}</p>`:''}<p>Passez l'appareil.</p>`,[['Je suis prêt',()=>begin(G.fin?'Dernier tour : proposez votre solution ou renoncez.':'À vous : une onde, une case à sonder ou une solution.')]])}
// vrai (avec un message) si le joueur ne peut plus poser de question ce tour-ci
function blocked(){
 if(G.phase!=='play')return true;
 if(G.acted){say('Vous avez déjà joué ce tour. Touchez « Finir mon tour ».');return true}
 if(G.fin){say('Dernier tour : vous pouvez seulement proposer une solution.');return true}
 return false}
function acted(news){if(G.duel){G.acted=true;G.news=who(G.turn)+' : '+news}}
function finish(w,t){G.phase='over';G.pl.forEach(p=>p.over=true);say((w<0?'🤝 Égalité ! ':`🎉 ${who(w)} gagne ! `)+t+' Les vraies gemmes brillent, vos hypothèses sont en pointillés.');draw()}
function say(t){$('msg').innerHTML=t}
const NAME={R:'rouge',J:'jaune',B:'bleu',W:'blanc'};
const ink=c=>{const v=COL[c][1];if(v[0]!=='#')return'var(--fg)';const x=v.length<5?[...v.slice(1)].map(a=>a+a):v.slice(1).match(/../g);const[a,b,d]=x.map(q=>parseInt(q,16));return a*.3+b*.59+d*.11>140?'#111':'#fff'};
const chip=c=>c?`<span class="chip" style="background:${COL[c][1]};color:${ink(c)}">${COL[c][0]}</span>`:'<span class="chip none">aucune couleur</span>';
const mix=c=>`<span class="mix">${[...c].map(k=>dot(k)+NAME[k]).join(' + ')}</span>`;
const waveText=l=>`<b>${label(l.a)} → ${label(l.b)}</b> ${chip(l.col)} ${l.col.length>1?'= '+mix(l.col):l.col?'':'(aucune gemme touchée)'}`;
let hl=-1;
const dot=c=>c?`<span class="dot" style="background:${COL[c][1]}"></span>`:'';
function el(x,y,w,h,extra){return`<rect x="${x}" y="${y}" width="${w}" height="${h}" ${extra}/>`}
// facettes d'un cristal : une table centrale et un biseau par côté, éclairés d'en haut à gauche
function facets(p){
 const cx=p.reduce((a,q)=>a+q[0],0)/p.length,cy=p.reduce((a,q)=>a+q[1],0)/p.length,inn=p.map(([x,y])=>[cx+(x-cx)*.5,cy+(y-cy)*.5]);
 return p.map((a,k)=>{const l=(k+1)%p.length,b=p[l];let nx=b[1]-a[1],ny=a[0]-b[0];const n=Math.hypot(nx,ny)||1;nx/=n;ny/=n;
  if(nx*((a[0]+b[0])/2-cx)+ny*((a[1]+b[1])/2-cy)<0){nx=-nx;ny=-ny}
  const v=-nx*.5-ny*.85;return`<polygon points="${[a,b,inn[l],inn[k]].join(' ')}" fill="${v>0?'#fff':'#000'}" fill-opacity="${(Math.abs(v)*.42).toFixed(2)}" stroke="none"/>`}).join('')+
  `<polygon points="${inn.join(' ')}" fill="#fff" fill-opacity=".16" stroke="none"/>`}
const pix=(i,o)=>placed(i,o).map(([x,y])=>[M+x*S,M+y*S]);
function poly(i,o,extra){const p=pix(i,o),c=FILL[PIECES[i].c],t=p.join(' ');
 return`<g ${extra}><polygon points="${t}" fill="none" stroke="${c}" stroke-width="13" stroke-opacity=".12" stroke-linejoin="round" pointer-events="none"/><polygon points="${t}" fill="none" stroke="${c}" stroke-width="6" stroke-opacity=".22" stroke-linejoin="round" pointer-events="none"/><polygon points="${t}" fill="${c}" stroke-linejoin="round"/>${facets(p)}</g>`}
// « Voir ma mine » : mes gemmes et les coups de l'adversaire, en lecture seule (ses gemmes posées restent secrètes)
let peek=false,before='';
function draw(){
 const me=st,foe=G.pl[1-G.turn];
 if(peek)st={...foe,mine:foe.sol,sol:[],crosses:{},over:true};
 render();
 st=me;
 document.body.classList.toggle('peek',peek);
 $('peek').hidden=!(G.duel&&G.phase==='play');
 $('peek').textContent=peek?'← Revenir à ma recherche':'👁 Voir ma mine';
 $('peek').classList.toggle('on',peek);
 if(peek)$('score').textContent=`Votre mine · ${who(1-G.turn)} : ${foe.q} question${foe.q>1?'s':''}, ${foe.tries} essai${foe.tries>1?'s':''} restant${foe.tries>1?'s':''}`;
}
$('peek').onclick=()=>{peek=!peek;hl=-1;if(peek){before=$('msg').innerHTML;say(`Vos gemmes et les coups de ${who(1-G.turn).toLowerCase()}. Touchez un coup de l'historique pour le revoir.`)}else say(before);draw()};
// --- ondes lumineuses ---
let fxTok=0;
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
const glow=c=>c?COL[c][1]:'#a9f5ff';
function layer(){let g=$('board').querySelector('#fx');if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.id='fx';$('board').append(g)}return g}
// anneau sur une borne : ne montre que l'entrée ou la sortie
function pulse(n,c,delay){
 if(calm())return;const[x,y]=start(n),e=document.createElementNS('http://www.w3.org/2000/svg','circle');
 e.setAttribute('cx',M+x*S+15);e.setAttribute('cy',M+y*S+15);e.setAttribute('r',13);e.setAttribute('fill','none');e.setAttribute('stroke',c);e.setAttribute('stroke-width',4);
 e.style.cssText='transform-box:fill-box;transform-origin:center;opacity:0';layer().append(e);
 e.animate([{transform:'scale(.6)',opacity:1},{transform:'scale(2)',opacity:0}],{duration:650,delay,easing:'ease-out'})}
// dessine le trajet de l'onde n ; ne sert qu'une fois la partie finie
function ray(n){
 const tok=fxTok,p=shoot(makeGrid(st.sol),n).path.map(([x,y,c])=>[M+x*S,M+y*S,c]),segs=[];let len=0;
 for(let k=1;k<p.length;k++){const l=Math.hypot(p[k][0]-p[k-1][0],p[k][1]-p[k-1][1]);if(l){segs.push({a:p[k-1],b:p[k],l,at:len});len+=l}}
 const g=layer();
 g.innerHTML=segs.map(s=>{const c=glow(s.a[2]),q=`x1="${s.a[0]}" y1="${s.a[1]}" x2="${s.a[0]}" y2="${s.a[1]}" stroke-linecap="round" visibility="hidden"`;
  return`<g><line ${q} stroke="#fff" stroke-opacity=".28" stroke-width="11"/><line ${q} stroke="#fff" stroke-width="5.5"/><line ${q} stroke="${c}" stroke-width="3.5"/></g>`}).join('')+'<circle r="5" fill="#fff"/>';
 const show=d=>{segs.forEach((s,k)=>{const t=Math.max(0,Math.min(1,(d-s.at)/s.l));if(t>0)for(const e of g.children[k].children){e.setAttribute('visibility','visible');e.setAttribute('x2',s.a[0]+(s.b[0]-s.a[0])*t);e.setAttribute('y2',s.a[1]+(s.b[1]-s.a[1])*t)}
   if(d>=s.at&&d<=s.at+s.l){g.lastChild.setAttribute('cx',s.a[0]+(s.b[0]-s.a[0])*t);g.lastChild.setAttribute('cy',s.a[1]+(s.b[1]-s.a[1])*t)}})};
 if(calm()){show(len);return new Promise(k=>setTimeout(()=>k(tok===fxTok),900))}
 const ms=Math.max(500,Math.min(1700,len*2.6));let t0;
 return new Promise(k=>{const step=t=>{if(tok!==fxTok)return k(false);t0??=t;const q=Math.min(1,(t-t0)/ms);show(len*q);q<1?requestAnimationFrame(step):k(true)};requestAnimationFrame(step)})}
async function replay(){
 for(let i=0;i<st.log.length;i++){if(st.log[i].a===undefined)continue;
  hl=i;draw();const tok=fxTok;if(!await ray(st.log[i].a))return;
  await new Promise(k=>setTimeout(k,450));if(tok!==fxTok)return}}
$('replay').onclick=()=>replay();
$('share').onclick=()=>copy($('share'),G.daily);
function render(){
 fxTok++;
 if(G.phase==='over'&&!G.shown){G.shown=true;if(!G.duel&&record(!!G.won))$('msg').innerHTML+=' <b>Nouveau record !</b>';scrollTo({top:0,behavior:calm()?'auto':'smooth'});const tok=fxTok;setTimeout(()=>{if(tok===fxTok)replay()},900)}
 const hide=G.phase==='hide',play=G.phase==='play',show=(id,v)=>$(id).hidden=!v;
 show('modes',!hide);show('hist',!hide);show('rand',hide);show('hid',hide);show('ok',!hide);show('give',!hide);show('rSolo',!G.duel);show('rDuel',G.duel);
 show('replay',G.phase==='over'&&st.log.some(l=>l.a!==undefined));show('hint',G.phase==='over');show('share',G.phase==='over'&&!!G.daily);
 show('end',G.duel&&(G.phase==='over'||play&&(G.acted||G.fin)));
 $('end').textContent=G.phase==='over'?"Voir l'autre grille":G.fin&&G.turn===1?'Renoncer':'Finir mon tour';
 let s=`<defs><radialGradient id="rock" cx=".5" cy=".4" r=".75"><stop offset="0" stop-color="#252f42"/><stop offset="1" stop-color="#111827"/></radialGradient></defs>`+el(M,M,W*S,H*S,'fill="url(#rock)"');
 for(let k=0;k<70;k++)s+=`<circle cx="${M+(k*83.7)%(W*S)}" cy="${M+(k*47.3+k*k*3.1)%(H*S)}" r="${.6+k%4*.4}" fill="#fff" opacity=".07"/>`;
 for(let x=0;x<=W;x++)s+=`<path d="M${M+x*S} ${M}v${H*S}" stroke="var(--line)"/>`;
 for(let y=0;y<=H;y++)s+=`<path d="M${M} ${M+y*S}h${W*S}" stroke="var(--line)"/>`;
 if(st.over)st.sol.forEach((o,i)=>s+=poly(i,o,'stroke="#fff" stroke-width="1"'));
 // zone de toucher élargie autour des gemmes, dessinée dessous pour ne pas empiéter sur les voisines
 if(!st.over)st.mine.forEach((o,i)=>{if(o)s+=`<polygon data-h="${i}" points="${pix(i,o).join(' ')}" fill="none" stroke="none" stroke-width="22" stroke-linejoin="round" pointer-events="all"/>`});
 st.mine.forEach((o,i)=>{if(!o)return;if(st.over&&st.sol.length){s+=`<polygon class="nohit" points="${pix(i,o).join(' ')}" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="5 4"/>`;return}
  const bad=!st.over&&clash(i,o),on=i===sel&&!st.over;
  s+=poly(i,o,`data-g="${i}" opacity=".92" stroke="${bad?'#ff4d4d':on?'var(--acc)':'#0a0e16'}" stroke-width="${bad||on?3:1}"`)});
 for(const k in st.crosses){const[x,y]=k.split(',').map(Number);s+=`<text x="${M+x*S+15}" y="${M+y*S+21}" text-anchor="middle" font-size="18" fill="var(--fg)" opacity=".6" class="nohit">✕</text>`}
 for(const k in st.probes){const[x,y]=k.split(',').map(Number),c=st.probes[k];s+=c?`<circle class="nohit" cx="${M+x*S+15}" cy="${M+y*S+15}" r="7" fill="${COL[c][1]}" stroke="#000"/>`:`<circle class="nohit" cx="${M+x*S+15}" cy="${M+y*S+15}" r="3" fill="var(--fg)"/>`}
 for(let n=0;n<36;n++){const[x,y]=start(n),cx=M+x*S+15,cy=M+y*S+15;
  const used=st.log.find(l=>l.a===n||l.b===n),on=hl>=0&&st.log[hl]&&(st.log[hl].a===n||st.log[hl].b===n);
  const bg=used&&used.col?COL[used.col][1]:used?'var(--card)':'var(--btn)';
  s+=`<g data-n="${n}">${el(cx-13,cy-13,26,26,`rx="6" fill="${bg}" stroke="${on?'var(--acc)':used?'var(--fg)':'var(--line)'}" stroke-width="${on?4:1}" ${used&&!used.col?'stroke-dasharray="3 2"':''}`)}<text x="${cx}" y="${cy+5}" text-anchor="middle" font-size="13" font-weight="${used?700:400}" fill="${used&&used.col?ink(used.col):'var(--fg)'}">${label(n)}</text></g>`}
 $('board').innerHTML=s;
 $('flip').disabled=!st.mine[0]||st.over;
 $('score').textContent=(G.duel?who(G.turn)+' · ':G.daily?'Défi du '+fr(G.daily)+' · ':'')+(hide?'cachez vos gemmes':`Questions : ${st.q} · Essais restants : ${st.tries}`);
 save()
 $('log').innerHTML=st.log.map((l,i)=>`<li data-l="${i}" class="${i===hl?'hl':''}"><span class="n">${i+1}.</span>${l.a===undefined?l.t:waveText(l)}</li>`).reverse().join('')||'<li>Aucun coup pour l\'instant.</li>';
 $('tray').innerHTML=PIECES.map((p,i)=>{const pts=points(i,0,false);return`<button data-p="${i}" class="${i===sel&&st.mine[i]?'on':''} ${st.mine[i]?'used':''}" aria-label="Gemme ${p.n}"><svg width="56" height="36" viewBox="-.2 -.2 4.4 2.4"><polygon points="${pts.join(' ')}" fill="${FILL[p.c]}" />${facets(pts)}</svg></button>`}).join('');
}
function setMode(m){mode=m;['Wave','Cell','Cross'].forEach(k=>$('m'+k).classList.toggle('on',k===m));
 say({Wave:'Touchez un numéro ou une lettre pour envoyer une onde, ou une gemme posée pour la tourner.',Cell:'Touchez une case pour la sonder.',Cross:'Marquez les cases que vous pensez vides.'}[m]);draw()}
['Wave','Cell','Cross'].forEach(k=>$('m'+k).onclick=()=>setMode(k));
function wave(n){
 if(G.phase==='hide')return;
 if(st.over){hl=st.log.findIndex(l=>l.a===n||l.b===n);draw();ray(n);return}
 const old=st.log.find(l=>l.a===n||l.b===n);if(old)return (hl=st.log.indexOf(old),draw(),say('Déjà tirée : '+waveText(old)));
 if(blocked())return;
 const r=shoot(makeGrid(st.sol),n);st.q++;
 const l={a:n,b:r.out,col:r.col};st.log.push(l);hl=st.log.length-1;$('log').scrollTop=0;say(waveText(l));acted(waveText(l));draw();pulse(n,'#a9f5ff',0);pulse(r.out,glow(r.col),380);
}
// placement : recale la pièce dans la grille
function fit(i,o){const p=points(i,o.rot,o.flip);o.x=Math.max(0,Math.min(o.x,W-Math.max(...p.map(a=>a[0]))));o.y=Math.max(0,Math.min(o.y,H-Math.max(...p.map(a=>a[1]))));return o}
$('board').onclick=e=>{
 if(moved||peek)return;
 const g=e.target.closest('[data-n]');if(g)return wave(+g.dataset.n);
 cell(e);
};
// toucher une case : sonder ou marquer vide, selon le mode
function cell(e){
 const r=$('board').getBoundingClientRect(),k=360/r.width;
 const x=Math.floor(((e.clientX-r.left)*k-M)/S),y=Math.floor(((e.clientY-r.top)*k-M)/S);
 if(x<0||y<0||x>=W||y>=H||st.over)return;const key=x+','+y;
 if(mode==='Cell'){
  if(key in st.probes)return say('Case déjà sondée.');
  if(blocked())return;
  const c=makeGrid(st.sol)[key],col=c?PIECES[c.find(v=>v!==undefined)].c:'';
  st.probes[key]=col;st.q++;const name=`ligne ${String.fromCharCode(65+y)}, colonne ${x+1}`;
  const t=`Case ${name} : ${col?chip(col):'<span class="chip none">vide</span>'}`;st.log.push({t});hl=-1;$('log').scrollTop=0;say(t);acted(t);
 }else if(mode==='Cross'){st.crosses[key]?delete st.crosses[key]:st.crosses[key]=1}
 else return;
 draw();
}
$('log').onclick=e=>{const b=e.target.closest('[data-l]');if(!b)return;hl=hl===+b.dataset.l?-1:+b.dataset.l;draw();if(G.phase==='over'&&hl>=0&&st.log[hl].a!==undefined)ray(st.log[hl].a)};
$('key').innerHTML=Object.keys(COL).filter(c=>c).map(c=>`<tr><td><span class="sw" style="background:${COL[c][1]}"></span>${chip(c)}</td><td>${mix(c)}</td></tr>`).join('')+`<tr><td><span class="sw"></span>${chip('')}</td><td>aucune gemme touchée</td></tr>`;
$('tray').onclick=e=>{const b=e.target.closest('[data-p]');if(!b||moved)return;sel=+b.dataset.p;draw();say(st.mine[sel]?'Gemme sélectionnée.':'Faites glisser la gemme sur la grille.')};
function change(f){const o=st.mine[sel];if(!o||st.over)return say('Faites d\'abord glisser la gemme sur la grille.');f(o);fit(sel,o);draw()}
// tourne autour du centre pour que la gemme reste sous le doigt
function turn(){change(o=>{const[a,b]=dims(sel,o);o.rot=(o.rot+1)%4;const[c,d]=dims(sel,o);o.x+=Math.trunc((a-c)/2);o.y+=Math.trunc((b-d)/2)})}
$('rot').onclick=turn;

// --- glisser-déposer ---
function dims(i,o){const p=points(i,o.rot,o.flip);return[Math.max(...p.map(a=>a[0])),Math.max(...p.map(a=>a[1]))]}
// la gemme i, posée en o, gêne-t-elle une autre gemme ?
function clash(i,o){return st.mine.some((m,j)=>{if(!m||j===i)return false;const l=[];l[i]=o;l[j]=m;return!legal(l)})}
let drag=null,moved=false;
function gridPos(e){const r=$('board').getBoundingClientRect(),k=r.width/360;return[((e.clientX-r.left)/k-M)/S,((e.clientY-r.top)/k-M)/S]}
function dragDown(e){
 moved=false;if(peek||st.over||drag||e.button>0)return;
 const g=e.target.closest('[data-g],[data-h]'),b=e.target.closest('[data-p]');if(!g&&!b)return;
 const i=+(g?g.dataset.g??g.dataset.h:b.dataset.p),m=st.mine[i],o=m?{...m}:{x:0,y:0,rot:0,flip:false},[w,h]=dims(i,o),[px,py]=gridPos(e);
 // depuis la réserve au doigt, la gemme flotte un peu au-dessus pour rester visible
 drag={i,o,w,h,id:e.pointerId,sx:e.clientX,sy:e.clientY,on:false,
  // un doigt tremble plus qu'une souris : il faut bouger davantage pour que ce soit un glissement
  slop:e.pointerType==='touch'?12:6,grid:!!g,near:!!g&&g.dataset.h!==undefined,off:g?[px-o.x,py-o.y]:[w/2,h/2+(e.pointerType==='touch'?1.5:0)]};
}
function dragMove(e){
 if(!drag||e.pointerId!==drag.id)return;
 const NS='http://www.w3.org/2000/svg',d=drag;
 if(!d.on){
  if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<d.slop)return;
  d.on=moved=true;sel=d.i;
  const pts=points(d.i,d.o.rot,d.o.flip).join(' '),k=$('board').getBoundingClientRect().width/360;
  d.ghost=document.createElementNS(NS,'svg');d.ghost.id='ghost';
  d.ghost.setAttribute('viewBox',`0 0 ${d.w} ${d.h}`);d.ghost.setAttribute('width',d.w*S*k);d.ghost.setAttribute('height',d.h*S*k);
  d.ghost.innerHTML=`<polygon points="${pts}" fill="${FILL[PIECES[d.i].c]}" />${facets(points(d.i,d.o.rot,d.o.flip))}`;
  document.body.append(d.ghost);
  const old=document.querySelector(`#board [data-g="${d.i}"]`);if(old)old.style.opacity=.15;
  d.pv=document.createElementNS(NS,'polygon');d.pv.setAttribute('class','nohit');d.pv.setAttribute('stroke-width',3);d.pv.setAttribute('fill-opacity',.35);
  $('board').append(d.pv);
 }
 const r=$('board').getBoundingClientRect(),k=r.width/360,[px,py]=gridPos(e),x=px-d.off[0],y=py-d.off[1];
 d.ghost.style.left=r.left+(M+x*S)*k+'px';d.ghost.style.top=r.top+(M+y*S)*k+'px';
 d.out=x<-1.2||y<-1.2||x+d.w>W+1.2||y+d.h>H+1.2;
 d.o.x=Math.round(x);d.o.y=Math.round(y);fit(d.i,d.o);
 d.pv.style.display=d.out?'none':'';
 d.pv.setAttribute('points',placed(d.i,d.o).map(([a,b])=>(M+a*S)+','+(M+b*S)).join(' '));
 const c=clash(d.i,d.o)?'#ff4d4d':'var(--acc)';d.pv.style.fill=c;d.pv.style.stroke=c;
}
function dragEnd(e){
 if(!drag||e.pointerId!==drag.id)return;
 const d=drag;drag=null;
 // toucher simple, traité ici car le navigateur n'envoie pas toujours de clic quand le doigt a un peu bougé
 if(!d.on){if(!d.grid||e.type!=='pointerup')return;moved=true;
  if(G.phase==='hide'||mode==='Wave'||mode==='Cross'&&!d.near){sel=d.i;return turn()}
  return cell(e)}
 d.ghost.remove();
 if(e.type==='pointerup'){
  st.mine[d.i]=d.out?null:d.o;
  say(d.out?'Gemme retirée de la grille.':clash(d.i,d.o)?'Attention : cette gemme en chevauche une autre ou la touche par un côté.':'Gemme posée. '+(mode==='Cell'&&G.phase!=='hide'?'« Tourner » la fait pivoter.':'Touchez-la pour la tourner.'));
 }
 draw();
}
for(const id of['tray','board']){$(id).addEventListener('pointerdown',dragDown);$(id).addEventListener('touchmove',e=>{if(drag&&e.cancelable)e.preventDefault()},{passive:false})}
addEventListener('pointermove',dragMove);addEventListener('pointerup',dragEnd);addEventListener('pointercancel',dragEnd);
// seule la rouge (0) n'est pas symétrique : pour les autres, retourner revient à tourner
$('flip').onclick=()=>{sel=0;change(o=>o.flip=!o.flip)};
$('del').onclick=()=>{st.mine[sel]=null;draw()};
const sig=l=>{const g=makeGrid(l);return Object.keys(g).sort().map(k=>k+':'+g[k].map(i=>i===undefined?'-':PIECES[i].c).join('')).join('|')};
const TOUCH='Disposition impossible : des gemmes se chevauchent ou se touchent par un côté.';
$('ok').onclick=()=>{
 if(st.over)return;
 if(G.acted)return say('Vous avez déjà joué ce tour. Touchez « Finir mon tour ».');
 if(st.mine.some(o=>!o))return say('Placez les 5 gemmes avant de proposer.');
 if(!legal(st.mine))return say(TOUCH);
 const good=sig(st.mine)===sig(st.sol);
 if(!good){st.tries--;st.log.push({t:'Solution proposée : fausse'})}
 if(G.duel){
  if(good&&G.turn===1)return finish(G.fin?-1:1,G.fin?'Les deux mines ont été trouvées.':'La mine adverse est trouvée.');
  if(good){G.fin=true;acted('mine trouvée ! Dernier tour pour vous.');say('🎉 Juste ! Le joueur 2 a droit à un dernier tour.');return draw()}
  if(G.fin)return finish(0,'La dernière proposition était fausse.');
  if(!st.tries)return finish(1-G.turn,`${who(G.turn)} a proposé deux solutions fausses.`);
  acted('solution fausse, il lui reste 1 essai.');say('Ce n\'est pas ça. Il vous reste 1 essai.');return draw();
 }
 if(good){st.over=G.won=true;G.phase='over';say(`🎉 Bravo ! Mine trouvée en ${nq(st.q)}.`)}
 else if(st.tries)say('Ce n\'est pas ça. Il vous reste 1 essai.');
 else{st.over=true;G.phase='over';say('Perdu ! Les vraies gemmes brillent, vos hypothèses sont en pointillés.')}
 draw();
};
$('rand').onclick=()=>{st.mine=generate();say('Gemmes placées au hasard. Vous pouvez encore les déplacer.');draw()};
$('hid').onclick=()=>{
 if(st.mine.some(o=>!o))return say('Placez vos 5 gemmes.');
 if(!legal(st.mine))return say(TOUCH);
 if(!visible(st.mine))return say('Une gemme est entièrement masquée par les autres : elle doit être visible depuis un bord.');
 if(G.turn===0){G.turn=1;return askHide()}
 G.pl=[player(G.pl[1].mine),player(G.pl[0].mine)];G.phase='play';G.turn=0;askTurn();
};
$('end').onclick=()=>{
 if(G.phase==='over'){G.turn=1-G.turn;st=G.pl[G.turn];hl=-1;draw();return replay()}
 if(G.fin&&G.turn===1)return finish(0,'La mine adverse est trouvée.');
 G.turn=1-G.turn;G.acted=false;askTurn();
};
let armed=null;
function confirmTap(id,f,ask=()=>'Touchez à nouveau pour confirmer.'){$(id).onclick=()=>{if(armed===id||st.over){armed=null;f()}else{armed=id;say(ask());setTimeout(()=>armed=null,3000)}}}
const leaving=()=>!G.duel&&!G.daily&&!st.over&&st.q>0;
confirmTap('new',()=>{if(leaving()){record(false);G.phase='over';G.shown=true;save()}menu()},
 ()=>leaving()?'Touchez à nouveau pour quitter : la partie comptera comme perdue.':G.daily?'Touchez à nouveau pour quitter. Le défi reste enregistré pour aujourd\'hui.':'Touchez à nouveau pour confirmer.');
confirmTap('give',()=>{if(st.over)return;if(G.duel)return finish(1-G.turn,who(G.turn)+' abandonne.');st.over=true;G.phase='over';say('Les vraies gemmes brillent, vos hypothèses sont en pointillés.');draw()});
// reprise : en duel, on repasse toujours par l'écran de passage pour ne rien dévoiler
function boot(){
 let g=load(load('sonar-last','sonar-gemmes'),null);
 if(g&&g.daily&&g.daily!==day())g=null;
 if(!g||!g.pl||g.phase==='over')return menu();
 G=g;
 if(!G.duel){$('cover').hidden=true;return begin('Partie reprise.')}
 G.phase==='hide'?askHide():askTurn();
}
boot();
if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
