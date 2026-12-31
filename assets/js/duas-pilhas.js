"use strict";
const APP={};
/* Página do jogo das duas pilhas */
(()=>{
  const $=id=>document.getElementById(id);
  let mode=1,level=1,size=[8,12],g,hist=[],timer=null;
  const piles=Piles($('w-piles'),'w',(w,k)=>human(w,k));
  const who=t=>mode===0?'Jogador '+t:t===mode?'Você':'O computador';
  const isPc=t=>mode!==0&&t!==mode;
  const turnText=()=>mode===0?'Vez do jogador '+g.turn+'.':isPc(g.turn)?'O computador está pensando…':'Sua vez.';
  function take(w,k){
    const t=g.turn;
    if(w!==1)g.v[0]-=k;
    if(w!==0)g.v[1]-=k;
    g.ghost=[w!==1?k:0,w!==0?k:0];
    g.msg=who(t)+' tirou '+describe(w,k)+'. ';
    if(g.v[0]+g.v[1]===0){g.over=true;g.msg+=who(t)+' venceu!';}
    else g.turn=3-t;
  }
  function pcMove(){
    const m=pileMoves(...g.v),end=m.find(x=>x[2]+x[3]===0);
    if(end)return end;
    if(level||Math.random()<.35){const x=goodMove(...g.v);if(x)return x;}
    const small=m.filter(x=>x[1]<=3&&x[2]&&x[3]&&x[2]!==x[3]);
    const list=small.length?small:m;
    return list[Math.floor(Math.random()*list.length)];
  }
  function draw(){
    piles.set(g.v[0],g.v[1],g.ghost);
    $('w-say').textContent=g.msg+(g.over?'':turnText());
    document.querySelectorAll('[data-wmode]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wmode===mode));
    document.querySelectorAll('[data-wlevel]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.wlevel===level));
  }
  function step(){
    clearTimeout(timer);draw();
    if(!g.over&&isPc(g.turn))timer=setTimeout(()=>{const m=pcMove();take(m[0],m[1]);step();},900);
  }
  function human(w,k){
    if(g.over){$('w-say').textContent='A partida acabou. Recomece ou desfaça.';return;}
    if(isPc(g.turn))return;
    hist.push(JSON.stringify(g));take(w,k);step();
  }
  function reset(){g={v:[...size],ghost:[0,0],turn:1,over:false,msg:''};hist=[];step();}
  function create(a,b){
    if(![a,b].every(x=>Number.isInteger(x)&&x>=1&&x<=20)){$('w-err').textContent='Use números inteiros de 1 a 20.';return;}
    $('w-err').textContent='';$('w-a').value=a;$('w-b').value=b;size=[a,b];reset();
  }
  document.querySelectorAll('[data-wmode]').forEach(b=>b.onclick=()=>{mode=+b.dataset.wmode;reset();});
  document.querySelectorAll('[data-wlevel]').forEach(b=>b.onclick=()=>{level=+b.dataset.wlevel;step();});
  const fromInputs=()=>create(Number($('w-a').value),Number($('w-b').value));
  $('w-make').onclick=fromInputs;
  ['w-a','w-b'].forEach(i=>{$(i).oninput=()=>{$('w-err').textContent='';};$(i).onkeydown=e=>{if(e.key==='Enter')fromInputs();};});
  $('w-rand').onclick=()=>{const r=()=>3+Math.floor(Math.random()*18);create(r(),r());};
  $('w-reset').onclick=reset;
  $('w-undo').onclick=()=>{if(!hist.length){$('w-say').textContent='Não há jogada para desfazer.';return;}g=JSON.parse(hist.pop());step();};
  $('w-hint').onclick=()=>{
    if(g.over){$('w-say').textContent='A partida acabou. Recomece ou desfaça.';return;}
    if(isPc(g.turn))return;
    const m=goodMove(...g.v);
    if(!m){$('w-say').textContent='Esta posição é perdedora: nenhuma jogada garante a vitória. Tire poucas e torça por um erro.';return;}
    piles.select(m[0],m[1]);
    $('w-say').textContent='Dica: tire '+describe(m[0],m[1])+' e deixe '+m[2]+' e '+m[3]+'.';
  };

  /* tabelas, faixa e mapa */
  const pair=n=>[Math.floor(n*PHI),Math.floor(n*PHI)+n];
  const ns=[...Array(9).keys()];
  const tr=(h,f,l)=>'<tr><th>'+h+'</th>'+l.map(n=>'<td>'+f(n)+'</td>').join('')+'</tr>';
  $('w-table').innerHTML=tr('n',n=>n,ns)+tr('a<sub>n</sub>',n=>pair(n)[0],ns)+tr('b<sub>n</sub>',n=>pair(n)[1],ns);
  const Z=21,S=20,M=22,H=Z*S;let at=[8,12];
  function map(){
    let o='';
    const X=a=>M+a*S,Y=b=>H-(b+1)*S+2;
    for(let a=0;a<Z;a++)for(let b=0;b<Z;b++)o+='<rect class="c'+(isCold(a,b)?' cold':'')+'" x="'+X(a)+'" y="'+Y(b)+'" width="'+S+'" height="'+S+'"/>';
    for(let i=0;i<Z;i++)o+='<text text-anchor="middle" x="'+(X(i)+10)+'" y="'+(H+16)+'">'+i+'</text><text text-anchor="middle" x="11" y="'+(Y(i)+14)+'">'+i+'</text>';
    const e=20.4;
    [[e/PHI,e],[e,e/PHI]].forEach(([a,b])=>{o+='<line class="ray" x1="'+(X(0)+10)+'" y1="'+(Y(0)+10)+'" x2="'+(X(a)+10)+'" y2="'+(Y(b)+10)+'"/>';});
    o+='<rect class="at" x="'+X(at[0])+'" y="'+Y(at[1])+'" width="'+S+'" height="'+S+'"/>';
    $('w-map').setAttribute('viewBox','0 0 '+(M+H+2)+' '+(H+22));
    $('w-map').innerHTML=o;
    const m=goodMove(...at),p='('+at.join(', ')+')';
    $('w-mapsay').textContent=m?p+' é vencedora: tire '+describe(m[0],m[1])+' e deixe ('+m[2]+', '+m[3]+').':p+' é perdedora.';
  }
  $('w-map').addEventListener('click',e=>{
    const r=$('w-map').getBoundingClientRect(),k=(M+H+2)/r.width;
    const a=Math.floor(((e.clientX-r.left)*k-M)/S),b=Z-1-Math.floor(((e.clientY-r.top)*k-2)/S);
    if(a>=0&&a<Z&&b>=0&&b<Z){at=[a,b];map();}
  });
  $('w-map').addEventListener('keydown',e=>{
    const d={ArrowUp:[0,1],ArrowDown:[0,-1],ArrowLeft:[-1,0],ArrowRight:[1,0]}[e.key];
    if(d){e.preventDefault();at=at.map((x,i)=>Math.min(Z-1,Math.max(0,x+d[i])));map();}
  });
  APP.w={save:()=>({mode,level,size,g,hist}),start(d){
    map();
    if(d.g){({mode,level,size,g,hist}=d);$('w-a').value=size[0];$('w-b').value=size[1];step();}else reset();
  }};
})();

APP.w.start({});
