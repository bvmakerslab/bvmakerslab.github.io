"use strict";
const APP={};
/* Reversi */
(()=>{

const $=id=>document.getElementById(id);
const DIRS=[[-1,-1],[-1,0],[-1,1],[0,-1],[0,1],[1,-1],[1,0],[1,1]];
const NAME=['','Pretas','Brancas'];
let n=8,mode=1,level=4,hints=true,s,hist=[],cur=0,keys=false,timer=null;

function flips(b,i,p){
  if(b[i])return [];
  const r=Math.floor(i/n),c=i%n,out=[];
  for(const [dr,dc] of DIRS){
    const line=[];let y=r+dr,x=c+dc;
    while(y>=0&&y<n&&x>=0&&x<n&&b[y*n+x]===3-p){line.push(y*n+x);y+=dr;x+=dc;}
    if(line.length&&y>=0&&y<n&&x>=0&&x<n&&b[y*n+x]===p)out.push(...line);
  }
  return out;
}
function moves(b,p){
  const out=[];
  for(let i=0;i<b.length;i++){const f=flips(b,i,p);if(f.length)out.push({i,f});}
  return out;
}
function apply(b,m,p){const nb=b.slice();nb[m.i]=p;for(const j of m.f)nb[j]=p;return nb;}
const count=(b,p)=>b.filter(v=>v===p).length;

function weight(b,i){
  const r=Math.floor(i/n),c=i%n,e=n-1;
  const dr=Math.min(r,e-r),dc=Math.min(c,e-c);
  if(dr===0&&dc===0)return 100;
  if(dr<2&&dc<2){
    const corner=(r<n/2?0:e)*n+(c<n/2?0:e);
    if(!b[corner])return dr===1&&dc===1?-40:-15;
  }
  return dr===0||dc===0?8:1;
}
function search(b,p,depth,alpha,beta,exact){
  const list=moves(b,p);
  if(!list.length){
    if(!moves(b,3-p).length)return 10000*(count(b,p)-count(b,3-p));
    return -search(b,3-p,depth,-beta,-alpha,exact);
  }
  if(depth<=0&&!exact){
    let v=8*(list.length-moves(b,3-p).length);
    for(let i=0;i<b.length;i++)if(b[i])v+=(b[i]===p?1:-1)*weight(b,i);
    return v;
  }
  list.sort((x,y)=>weight(b,y.i)-weight(b,x.i));
  for(const m of list){
    const v=-search(apply(b,m,p),3-p,depth-1,-beta,-alpha,exact);
    if(v>alpha)alpha=v;
    if(alpha>=beta)break;
  }
  return alpha;
}
function choose(b,p){
  const list=moves(b,p);
  if(level===1&&Math.random()<.5)return list[Math.floor(Math.random()*list.length)];
  const exact=level>1&&b.filter(v=>!v).length<=10;
  let best=-Infinity,pick=[];
  for(const m of list){
    const v=-search(apply(b,m,p),3-p,level-1,-Infinity,-best+1,exact);
    if(v>best){best=v;pick=[m];}else if(v===best)pick.push(m);
  }
  return pick[Math.floor(Math.random()*pick.length)];
}
const isComputer=p=>mode!==0&&p!==mode;
const coord=i=>'abcdefgh'[i%n]+(Math.floor(i/n)+1);

function play(m){
  const p=s.turn;
  s.b=apply(s.b,m,p);s.last=m.i;s.flipped=m.f;
  let note=NAME[p]+' jogaram em '+coord(m.i)+'. ';
  if(moves(s.b,3-p).length){s.turn=3-p;note+='Vez das '+NAME[s.turn].toLowerCase()+'.';}
  else if(moves(s.b,p).length){note+=NAME[3-p]+' não têm jogada e passam a vez.';}
  else{
    s.turn=0;
    const a=count(s.b,1),w=count(s.b,2);
    note+=a===w?'Fim de jogo: empate.':'Fim de jogo: vitória das '+NAME[a>w?1:2].toLowerCase()+'.';
  }
  s.msg=note;
}
function step(){
  clearTimeout(timer);
  draw();
  if(s.turn&&isComputer(s.turn))timer=setTimeout(()=>{play(choose(s.b,s.turn));step();},600);
}
function human(i){
  if(!s.turn||isComputer(s.turn))return;
  const f=flips(s.b,i,s.turn);
  if(!f.length){$('rv-status').textContent='Essa casa não cerca nenhuma peça. Escolha outra.';return;}
  hist.push(JSON.stringify(s));
  play({i,f});step();
}
function draw(){
  const S=50,M=20,W=M+n*S+2;
  $('rv-board').setAttribute('viewBox','0 0 '+W+' '+W);
  let out='<rect x="'+M+'" y="'+M+'" width="'+n*S+'" height="'+n*S+'" style="fill:var(--felt)"/>';
  for(let k=0;k<=n;k++)out+='<path d="M'+M+' '+(M+k*S)+'h'+n*S+'M'+(M+k*S)+' '+M+'v'+n*S+'" stroke="#2a1d78" stroke-width="1" fill="none"/>';
  for(let k=0;k<n;k++)out+='<text text-anchor="middle" x="'+(M+(k+.5)*S)+'" y="13">'+'abcdefgh'[k]+'</text><text text-anchor="middle" x="9" y="'+(M+(k+.5)*S+4)+'">'+(k+1)+'</text>';
  const X=i=>M+(i%n+.5)*S,Y=i=>M+(Math.floor(i/n)+.5)*S;
  s.b.forEach((v,i)=>{if(v)out+='<circle class="'+(v===1?'b':'w')+(s.flipped.includes(i)?' flip':'')+'" cx="'+X(i)+'" cy="'+Y(i)+'" r="20"/>';});
  if(s.last!==null)out+='<circle cx="'+X(s.last)+'" cy="'+Y(s.last)+'" r="5" style="fill:var(--mark)"/>';
  if(hints&&s.turn&&!isComputer(s.turn))for(const m of moves(s.b,s.turn))out+='<circle cx="'+X(m.i)+'" cy="'+Y(m.i)+'" r="7" fill="'+(s.turn===1?'#111':'#fff')+'" opacity=".45"/>';
  if(keys)out+='<rect x="'+(X(cur)-25)+'" y="'+(Y(cur)-25)+'" width="50" height="50" fill="none" stroke="#f9dc1c" stroke-width="3"/>';
  $('rv-board').innerHTML=out;
  $('rv-score').innerHTML='<span><span class="chip" style="background:#1b1440"></span>Pretas: '+count(s.b,1)+'</span><span><span class="chip" style="background:#fff"></span>Brancas: '+count(s.b,2)+'</span>';
  $('rv-status').textContent=s.msg;
}
function fresh(){
  const b=Array(n*n).fill(0),h=n/2-1;
  b[h*n+h]=b[(h+1)*n+h+1]=2;
  b[h*n+h+1]=b[(h+1)*n+h]=1;
  return {b,turn:1,last:null,flipped:[],msg:'As pretas começam.'};
}
function buttons(){
  document.querySelectorAll('#rv [data-mode]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.mode===mode));
  document.querySelectorAll('#rv [data-level]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.level===level));
  document.querySelectorAll('#rv [data-size]').forEach(e=>e.setAttribute('aria-pressed',+e.dataset.size===n));
  $('rv-show').setAttribute('aria-pressed',hints);
}
function reset(){s=fresh();hist=[];cur=0;buttons();step();}
document.querySelectorAll('#rv [data-mode]').forEach(e=>e.onclick=()=>{mode=+e.dataset.mode;reset();});
document.querySelectorAll('#rv [data-level]').forEach(e=>e.onclick=()=>{level=+e.dataset.level;buttons();});
document.querySelectorAll('#rv [data-size]').forEach(e=>e.onclick=()=>{n=+e.dataset.size;reset();});
$('rv-reset').onclick=reset;
$('rv-show').onclick=()=>{hints=!hints;buttons();draw();};
$('rv-undo').onclick=()=>{
  if(!hist.length){$('rv-status').textContent='Não há jogada para desfazer.';return;}
  clearTimeout(timer);s=JSON.parse(hist.pop());s.flipped=[];step();
};
$('rv-board').addEventListener('click',e=>{
  const box=$('rv-board').getBoundingClientRect(),k=(20+n*50+2)/box.width;
  const c=Math.floor(((e.clientX-box.left)*k-20)/50),r=Math.floor(((e.clientY-box.top)*k-20)/50);
  if(r>=0&&r<n&&c>=0&&c<n){keys=false;cur=r*n+c;human(cur);}
});
$('rv-board').addEventListener('keydown',e=>{
  const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[e.key];
  if(d){e.preventDefault();keys=true;const r=Math.min(n-1,Math.max(0,Math.floor(cur/n)+d[0])),c=Math.min(n-1,Math.max(0,cur%n+d[1]));cur=r*n+c;s.flipped=[];draw();}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();keys=true;human(cur);}
});
function start(d){
  if(d.s){({n,mode,level,hints,s,hist}=d);buttons();step();}
  else reset();
}
APP.rv={save:()=>({n,mode,level,hints,s,hist}),start};
})();

APP.rv.start({});
