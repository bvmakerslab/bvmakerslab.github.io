"use strict";
/* Componente das pilhas, usado no início e no jogo */
const PHI=(1+Math.sqrt(5))/2;
const isCold=(a,b)=>Math.floor(Math.abs(a-b)*PHI)===Math.min(a,b);
const pedras=k=>k+(k===1?' pedra':' pedras');
function pileMoves(a,b){
  const out=[];
  for(let k=1;k<=a;k++)out.push([0,k,a-k,b]);
  for(let k=1;k<=b;k++)out.push([1,k,a,b-k]);
  for(let k=1;k<=Math.min(a,b);k++)out.push([2,k,a-k,b-k]);
  return out;
}
const goodMove=(a,b)=>pileMoves(a,b).find(m=>isCold(m[2],m[3]));
const describe=(which,k)=>which===2?pedras(k)+' de cada pilha':pedras(k)+' da pilha '+'AB'[which];

function Piles(root,prefix,onTake){
  const names=['Pilha A','Pilha B','As duas'];
  root.innerHTML='<div class="piles">'+[0,1].map(p=>'<div class="pile"><p>Pilha '+'AB'[p]+': <span data-n></span></p><div class="stones" data-p="'+p+'"></div></div>').join('')+'</div>'
    +'<div class="row pick" role="group" aria-label="De onde tirar">'+names.map((t,i)=>'<button id="'+prefix+'-from'+i+'" data-from="'+i+'">'+t+'</button>').join('')+'</div>'
    +'<div class="row pick"><button id="'+prefix+'-less" aria-label="Tirar uma a menos">−</button><output aria-live="polite"></output><button id="'+prefix+'-more" aria-label="Tirar uma a mais">+</button><button class="go" id="'+prefix+'-take"></button></div>';
  const q=x=>root.querySelector(x),all=x=>[...root.querySelectorAll(x)];
  let v=[0,0],ghost=[0,0],from=0,k=1;
  const max=w=>w===2?Math.min(...v):v[w];
  function draw(){
    if(!max(from)){const w=[0,1].find(i=>v[i]);if(w!==undefined)from=w;}
    k=Math.max(1,Math.min(k,max(from)));
    all('.stones').forEach((box,p)=>{
      const cut=v[p]-((from===2||from===p)?k:0);
      box.innerHTML=Array.from({length:v[p]+ghost[p]},(_,i)=>'<i data-i="'+i+'" class="'+(i>=v[p]?'gone':i>=cut?'sel':'')+'"></i>').join('');
    });
    all('[data-n]').forEach((e,p)=>e.textContent=pedras(v[p]));
    all('[data-from]').forEach((e,i)=>e.setAttribute('aria-pressed',i===from));
    q('output').textContent=max(from)?k:0;
    q('.go').textContent=max(from)?'Tirar '+describe(from,k):'Sem pedras';
  }
  root.addEventListener('click',e=>{
    const st=e.target.closest('i[data-i]'),b=e.target.closest('[data-from]');
    if(st&&!st.classList.contains('gone')){
      const p=+st.parentNode.dataset.p;
      if(from!==2)from=p;
      k=Math.min(v[p]-(+st.dataset.i),max(from));draw();
    }else if(b){if(max(+b.dataset.from)){from=+b.dataset.from;draw();}}
  });
  q('#'+prefix+'-less').onclick=()=>{k--;draw();};
  q('#'+prefix+'-more').onclick=()=>{k++;draw();};
  q('.go').onclick=()=>{if(max(from))onTake(from,k);};
  return {set(a,b,g){v=[a,b];ghost=g||[0,0];k=1;draw();},select(w,n){from=w;k=n;draw();}};
}

