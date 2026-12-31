"use strict";
const APP={};
/* Tom e Jerry */
(()=>{

const $=id=>document.getElementById(id),M=22,cache={};
const NAME=['','Tom','Jerry'];
let R=20,C=20,N=400,S=20,mode='vsJ',quads=[],qof=[],s,hist=[],cur=0,keys=false,tip=null,timer=null,shown=false;

const pos=i=>'('+(Math.floor(i/C)+1)+', '+(i%C+1)+')';
const cnt=q=>q.filter(i=>s.B[i]).length;
const three=()=>quads.find(q=>cnt(q)===3);
const symRole=()=>R%2===0&&C%2===0?2:R%2&&C%2?1:0;
const ai=()=>mode==='vsJ'?2:mode==='vsT'?1:0;
const pick=a=>a[Math.floor(Math.random()*a.length)];
const safeCells=()=>[...Array(N).keys()].filter(i=>!s.B[i]&&qof[i].every(q=>cnt(q)<2));

function solver(){
  const key=R+'x'+C;
  if(cache[key])return cache[key];
  const masks=qof.map(list=>list.map(q=>q.reduce((a,j)=>a|1<<j,0)));
  const bits=x=>{let n=0;for(;x;x&=x-1)n++;return n;};
  const memo=new Int8Array(2**N),n=N;
  function win(t){
    if(memo[t])return memo[t]>0;
    let res=false;
    for(let x=0;x<n;x++){
      if(t>>x&1)continue;
      const u=t|1<<x;
      if(masks[x].some(m=>bits(u&m)>2))continue;
      if(!win(u)){res=true;break;}
    }
    memo[t]=res?1:-1;
    return res;
  }
  return cache[key]=win;
}
function bestCell(){
  const win=solver(),m=s.B.reduce((a,v,i)=>v?a|1<<i:a,0);
  return safeCells().find(i=>!win(m|1<<i));
}
function mirrorCell(p){
  const lo=s.last[2-p],center=(N-1)/2;
  if(p===1&&!s.B[center])return s.B.every(v=>!v)?center:null;
  if(lo===null)return null;
  const occ=i=>!!s.B[i]&&i!==lo;
  for(let i=0;i<N;i++)if(occ(i)!==occ(N-1-i))return null;
  return s.B[N-1-lo]?null:N-1-lo;
}
function choose(p){
  const w=three();
  if(w)return w.find(i=>!s.B[i]);
  if(symRole()===p){const m=mirrorCell(p);if(m!==null)return m;}
  if(N<=25){const b=bestCell();if(b!==undefined)return b;}
  const safe=safeCells(),list=safe.length?safe:[...Array(N).keys()].filter(i=>!s.B[i]);
  const near=list.filter(i=>qof[i].some(q=>cnt(q)>0));
  return pick(near.length&&Math.random()<.6?near:list);
}
function place(i){
  const p=s.turn;
  s.B[i]=p;s.last[p-1]=i;
  const q=qof[i].find(q=>cnt(q)===4);
  if(q){
    s.over=true;s.win=q;
    const who=ai()===p?'O computador ('+NAME[p]+')':ai()?'Você ('+NAME[p]+')':NAME[p];
    s.msg=who+' completou um quadrado em '+pos(i)+' e venceu.';
  }else{
    s.turn=3-p;
    s.msg=NAME[p]+' jogou em '+pos(i)+'. Vez de '+NAME[s.turn]+'.';
  }
}

function frame(svg,rows,cols,size){
  const w=M+cols*size+4,h=M+rows*size+4;
  svg.setAttribute('viewBox','0 0 '+w+' '+h);
  svg.style.maxWidth=Math.max(w*1.3,220)+'px';
  let out='';
  for(let r=0;r<=rows;r++)out+='<line class="gl" x1="'+M+'" y1="'+(M+r*size)+'" x2="'+(M+cols*size)+'" y2="'+(M+r*size)+'"/>';
  for(let c=0;c<=cols;c++)out+='<line class="gl" x1="'+(M+c*size)+'" y1="'+M+'" x2="'+(M+c*size)+'" y2="'+(M+rows*size)+'"/>';
  for(let r=0;r<rows;r++)out+='<text text-anchor="middle" x="11" y="'+(M+(r+.5)*size+4)+'">'+(r+1)+'</text>';
  for(let c=0;c<cols;c++)out+='<text text-anchor="middle" x="'+(M+(c+.5)*size)+'" y="14">'+(c+1)+'</text>';
  return out;
}
const circle=(cls,i,cols,size,r)=>'<circle class="'+cls+'" cx="'+(M+(i%cols+.5)*size)+'" cy="'+(M+(Math.floor(i/cols)+.5)*size)+'" r="'+r+'"/>';
const box=(cls,i,cols,size,span)=>'<rect class="'+cls+'" x="'+(M+i%cols*size)+'" y="'+(M+Math.floor(i/cols)*size)+'" width="'+span*size+'" height="'+span*size+'"/>';

function draw(){
  let out=frame($('board'),R,C,S);
  if(s.win)out+=box('win',s.win[0],C,S,2);
  s.B.forEach((v,i)=>{if(v)out+=circle('p'+v,i,C,S,S*.36);});
  s.last.forEach(i=>{if(i!==null)out+=circle('ring',i,C,S,S*.45);});
  out+='<circle class="dot" cx="'+(M+C*S/2)+'" cy="'+(M+R*S/2)+'" r="3"/>';
  if(tip!==null)out+=circle('tip',tip,C,S,S*.38);
  if(keys)out+=box('tip',cur,C,S,1);
  $('board').innerHTML=out;
  $('status').textContent=s.msg;
}
function stopAuto(){clearInterval(timer);timer=null;$('auto').textContent='Assistir';}
function play(i){
  if(s.over)return;
  stopAuto();
  if(s.B[i]){$('status').textContent='Essa casa já tem um pino. Escolha outra.';return;}
  hist.push(JSON.stringify(s));tip=null;
  place(i);
  if(!s.over&&s.turn===ai())place(choose(s.turn));
  draw();
}
function newGame(){
  stopAuto();
  s={B:Array(N).fill(0),turn:1,last:[null,null],over:false,win:null,msg:''};
  hist=[];tip=null;cur=0;
  if(ai()===1){place(choose(1));}
  else s.msg=ai()===2?'Sua vez. Você é Tom.':'Vez de Tom.';
  draw();
}
function setSize(r,c){
  R=r;C=c;N=r*c;S=Math.min(40,Math.floor(400/Math.max(r,c)));
  quads=[];qof=[...Array(N)].map(()=>[]);
  for(let i=0;i<r-1;i++)for(let j=0;j<c-1;j++){
    const a=i*c+j,q=[a,a+1,a+c,a+c+1];
    quads.push(q);q.forEach(k=>qof[k].push(q));
  }
  $('nr').value=r;$('nc').value=c;
  document.querySelectorAll('#tj [data-size]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.size===r+'x'+c));
  shown=false;theory();
}
function theory(){
  $('reveal').setAttribute('aria-expanded',shown);
  if(!shown){$('theory').textContent='';return;}
  const role=symRole();
  let t;
  if(role===2)t='Jerry. Basta copiar cada jogada de Tom do outro lado do centro e completar um quadrado quando puder.';
  else if(role===1)t='Tom. Ele começa na casa central e depois copia Jerry do outro lado.';
  else if(N<=25)t=(solver()(0)?'Tom':'Jerry')+'. O computador testou todas as possibilidades. A cópia simples não basta neste tamanho.';
  else t='Esta página não calcula esse tamanho, e a cópia simples não basta quando só um lado é par.';
  $('theory').textContent=t;
}
function makeFromInputs(){
  const r=Number($('nr').value),c=Number($('nc').value);
  if(![r,c].every(v=>Number.isInteger(v)&&v>=2&&v<=20)){$('err').textContent='Use números inteiros de 2 a 20.';return;}
  $('err').textContent='';setSize(r,c);newGame();
}
function setMode(m){
  mode=m;
  document.querySelectorAll('#tj [data-mode]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.mode===m));
}

function cellAt(e,svg,rows,cols,size){
  const b=svg.getBoundingClientRect(),vw=M+cols*size+4,vh=M+rows*size+4;
  const k=Math.min(b.width/vw,b.height/vh),ox=(b.width-vw*k)/2,oy=(b.height-vh*k)/2;
  const c=Math.floor(((e.clientX-b.left-ox)/k-M)/size),r=Math.floor(((e.clientY-b.top-oy)/k-M)/size);
  return r>=0&&r<rows&&c>=0&&c<cols?r*cols+c:null;
}
function moved(key,i,rows,cols){
  const d={ArrowUp:[-1,0],ArrowDown:[1,0],ArrowLeft:[0,-1],ArrowRight:[0,1]}[key];
  if(!d)return null;
  return Math.min(rows-1,Math.max(0,Math.floor(i/cols)+d[0]))*cols+Math.min(cols-1,Math.max(0,i%cols+d[1]));
}

$('board').addEventListener('click',e=>{const i=cellAt(e,$('board'),R,C,S);if(i!==null){keys=false;cur=i;play(i);}});
$('board').addEventListener('keydown',e=>{
  const n=moved(e.key,cur,R,C);
  if(n!==null){e.preventDefault();keys=true;cur=n;draw();}
  else if(e.key==='Enter'||e.key===' '){e.preventDefault();keys=true;play(cur);}
});
document.querySelectorAll('#tj [data-size]').forEach(b=>b.onclick=()=>{const [r,c]=b.dataset.size.split('x').map(Number);$('err').textContent='';setSize(r,c);newGame();});
document.querySelectorAll('#tj [data-mode]').forEach(b=>b.onclick=()=>{setMode(b.dataset.mode);newGame();});
$('make').onclick=makeFromInputs;
['nr','nc'].forEach(id=>{$(id).oninput=()=>{$('err').textContent='';};$(id).onkeydown=e=>{if(e.key==='Enter')makeFromInputs();};});
$('reset').onclick=newGame;
$('undo').onclick=()=>{
  stopAuto();
  if(!hist.length){$('status').textContent='Não há jogada para desfazer.';return;}
  s=JSON.parse(hist.pop());tip=null;draw();
};
$('hint').onclick=()=>{
  stopAuto();
  if(s.over){$('status').textContent='A partida acabou. Desfaça ou recomece.';return;}
  const w=three(),p=s.turn;
  let t;
  if(w)t=w.find(i=>!s.B[i]);
  else{
    if(symRole()===p){const m=mirrorCell(p);if(m!==null)t=m;}
    if(t===undefined&&N<=25)t=bestCell();
  }
  if(t===undefined){$('status').textContent=N<=25?'Não há jogada vencedora agora: o adversário vence se jogar certo.':'Não tenho dica para esta posição.';return;}
  tip=t;draw();
  $('status').textContent='Dica para '+NAME[p]+': '+pos(t)+'.';
};
$('auto').onclick=()=>{
  if(timer){stopAuto();return;}
  if(s.over)newGame();
  $('auto').textContent='Pausar';
  timer=setInterval(()=>{
    hist.push(JSON.stringify(s));tip=null;
    place(choose(s.turn));draw();
    if(s.over)stopAuto();
  },N>100?120:500);
};
$('reveal').onclick=()=>{shown=!shown;theory();};

let demo=46;
function drawMirror(){
  const size=20,other=399-demo,xy=i=>[M+(i%20+.5)*size,M+(Math.floor(i/20)+.5)*size];
  const [a,b]=xy(demo),[c,d]=xy(other);
  const where=i=>'('+(Math.floor(i/20)+1)+', '+(i%20+1)+')';
  $('mirror').innerHTML=frame($('mirror'),20,20,size)+'<line class="link" x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'"/><circle class="dot" cx="'+(M+200)+'" cy="'+(M+200)+'" r="4"/>'+circle('p1',demo,20,size,8)+circle('p2',other,20,size,8);
  $('mirror').style.maxWidth='440px';$('mirror').style.margin='0';
  $('pair').textContent='Tom em '+where(demo)+', Jerry em '+where(other)+'.';
}
$('mirror').addEventListener('click',e=>{const i=cellAt(e,$('mirror'),20,20,20);if(i!==null){demo=i;drawMirror();}});
$('mirror').addEventListener('keydown',e=>{const n=moved(e.key,demo,20,20);if(n!==null){e.preventDefault();demo=n;drawMirror();}});

function start(data){
  if(data.s){
    setMode(data.mode);setSize(data.R,data.C);s=data.s;hist=data.hist;draw();
  }else{setSize(20,20);newGame();}
  drawMirror();
}
APP.tj={save:()=>({R,C,mode,s,hist}),start};
})();

APP.tj.start({});
