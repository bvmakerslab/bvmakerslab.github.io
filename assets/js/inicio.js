"use strict";
/* Desafio da página inicial */
(()=>{
  const say=document.getElementById('hero-say');
  const piles=Piles(document.getElementById('hero-piles'),'hero',(w,k)=>{
    const a=4-(w!==1?k:0),b=6-(w!==0?k:0);
    if(a===3&&b===5)say.innerHTML='Isso! Com 3 e 5, qualquer resposta do adversário deixa você vencer. <a href="/jogos/duas-pilhas/">Jogue a partida inteira</a>.';
    else say.textContent='Você deixaria '+a+' e '+b+', e o adversário ainda poderia vencer. Tente outra.';
  });
  piles.set(4,6);
  say.textContent='Toque nas pedras ou use os botões.';
})();

