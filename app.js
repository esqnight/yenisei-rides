'use strict';
const $=id=>document.getElementById(id);
const dialog=document.querySelector('dialog');
let state=initial(),step=0,gifting=false;
const keys=['n','time','transport','experience'];
function glue(el){
 const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(!node.parentElement.closest('textarea,script,style,#wishPreview,#namePreview'))node.data=node.data.replace(/(^|\s)(в|с|к|у|о|и|а|на|по|от|из|за|до|со|во|об|но|не) (?=\S)/giu,'$1$2\u00a0');
 }
}
function info(r,reason=''){
 return `<h3>${r.name}</h3><p>${r.description}</p><div class="time">${r.duration||'Варианты прогулки — '+r.hours.join(' / ')+' ч'}</div><p>${r.road||'Проезд уточните у организатора.'}</p><p>${reason||'Уточните число мест, время с учётом подготовки и точку встречи.'}</p><button class="primary" data-ride="${routes.indexOf(r)}">Уточнить дату и стоимость</button>`;
}
function render(move=true){
 const box=$('quiz');
 $('back').hidden=step===0;
 if(step===4){
  const {good,maybe}=match(state);
  const cards=a=>'<div class="results">'+a.map(({r,reason})=>'<article>'+info(r,reason)+'</article>').join('')+'</div>';
  box.innerHTML='<h2 tabindex="-1">'+(good.length?'Под ваш запрос':'Точного совпадения пока нет')+'</h2><p>'+[state.n+' чел.',...keys.slice(1).map((k,i)=>questions[i+1][state[k]+1])].join(' · ')+'</p><p>Возможность участия и маршрут подтверждает инструктор. Время в пути до старта учитывайте отдельно.</p>'+(good.length?cards(good):'<button class="primary" data-ride="">Спросить с моими пожеланиями</button>')+(maybe.length?'<h3>Нужно уточнить</h3>'+cards(maybe):'');
 }else{
  const [title,...options]=questions[step];
  box.innerHTML=`<div class="row"><div class="question"><span class="count">0${step+1} / 04</span><h2 tabindex="-1">${title}</h2></div><div class="choices">${options.map((v,i)=>`<button class="option" aria-pressed="${step?state[keys[step]]===i:(i===2?state.n>=3:state.n===i+1)}" data-index="${i}">${v}</button>`).join('')}</div></div>`+(step===1?'<p class="hint">Включите время на инструктаж и подготовку. Дорогу считайте отдельно.</p>':'')+'<form id="company" hidden><label>Число участников<input id="size" type="number" min="3" step="1" required value="'+(state.n>=3?state.n:3)+'"></label><button class="primary">Далее →</button></form>';
  $('company').onsubmit=e=>{e.preventDefault();if(Number.isSafeInteger($('size').valueAsNumber))answer($('size').valueAsNumber)};
 }
 glue(box);
 if(move){box.querySelector('h2').focus({preventScroll:true});$('pick').scrollIntoView()}
}
function answer(value){
 state[keys[step]]=value;state.route=null;step++;render();
}
$('quiz').onclick=e=>{
 const b=e.target.closest('[data-index]');if(!b)return;
 const i=+b.dataset.index;
 if(!step&&i===2){$('company').hidden=false;$('size').focus();$('size').select();return}
 answer(step?i:i+1);
};
$('back').onclick=()=>{step=Math.max(0,step-1);render()};
$('reset').onclick=()=>{state=initial();step=0;$('preferences').reset();$('date').disabled=true;choose(0);render()};
function choose(i){
 [...$('list').children].forEach((el,j)=>el.setAttribute('aria-pressed',j===i));
 $('detail').innerHTML=info(routes[i]);glue($('detail'));
 $('lines').innerHTML=routes.map(({name,x,y},j)=>`<g class="${i===j?'on':''}"><path stroke-dasharray="${i===j?'none':'4 4'}" d="M225 155 L${x} ${y}"/><circle cx="${x}" cy="${y}" r="5"/><text x="${x}" y="${y-12}" text-anchor="middle">${name}</text></g>`).join('')+'<circle cx="225" cy="155" r="7" fill="#102f28"/><text x="235" y="146" fill="#102f28">Красноярск</text>';
}
routes.forEach(({name},i)=>{
 const btn=document.createElement('button');btn.textContent=name;btn.dataset.no='0'+(i+1);btn.onclick=()=>choose(i);$('list').append(btn);
});
$('answers').innerHTML=faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p><a data-chat>Спросить в ВК ↗</a></details>`).join('');
for(const [key,url] of Object.entries(contacts))document.querySelectorAll('[data-'+key+']').forEach(a=>{a.href=url;a.target='_blank';a.rel='noopener noreferrer'});
$('terms').textContent=terms;
function preview(){
 $('namePreview').textContent=$('recipient').value.trim()||'Прогулка у Енисея';
 $('wishPreview').textContent=$('wish').value.trim()||'Жизнь в другом ракурсе';
}
$('recipient').oninput=$('wish').oninput=preview;
function update(){
 $('date').min=today();$('date').disabled=$('unknown').checked;
 const date=$('unknown').checked?'':$('date').value;
 const invalid=!gifting&&!$('unknown').checked&&!validDate(date);
 $('status').textContent=invalid?'Выберите сегодняшнюю или будущую дату по Красноярску.':'';
 $('message').value=gifting?giftText({consent:$('consent').checked,name:$('recipient').value,wish:$('wish').value}):rideText(state,{date:invalid?'':date,period:$('period').value,comment:$('comment').value});
}
function openDialog(gift){
 gifting=gift;$('preferences').hidden=gift;$('heading').textContent=gift?'Запрос о сертификате':routes[state.route]?.name||'Подбор прогулки';
 update();dialog.showModal();dialog.scrollTop=0;
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-ride]');
 if(b){state=selectRoute(state,b.dataset.ride===''?null:+b.dataset.ride);openDialog(false)}
 if(!e.target.closest('#menu'))toggleMenu(false);
});
$('askGift').onclick=()=>openDialog(true);
$('close').onclick=()=>dialog.close();
$('preferences').oninput=update;
$('preferences').onsubmit=e=>e.preventDefault();
$('message').oninput=()=>{$('status').textContent=''};
function check(){
 $('date').min=today();
 if(!gifting&&!$('unknown').checked&&!validDate($('date').value)){$('date').reportValidity();return false}
 if(!$('message').value.trim()){$('status').textContent='Введите сообщение.';return false}
 return true;
}
dialog.querySelector('[data-chat]').onclick=e=>{if(!check())e.preventDefault()};
$('copy').onclick=async()=>{
 if(!check())return;
 try{await navigator.clipboard.writeText($('message').value);$('status').textContent='Текст скопирован. Вставьте его в ВК.'}
 catch{$('message').focus();$('message').select();$('status').textContent='Текст выделен. Выберите «Копировать» или нажмите Ctrl+C.'}
};
function toggleMenu(show){$('links').classList.toggle('open',show);$('menu').setAttribute('aria-expanded',show)}
$('menu').onclick=()=>toggleMenu(!$('links').classList.contains('open'));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('links').classList.contains('open')){toggleMenu(false);$('menu').focus()}});
$('top').onpointermove=e=>{if(matchMedia('(min-width:761px) and (prefers-reduced-motion:no-preference)').matches)$('scene').style.setProperty('--dx',(e.clientX/innerWidth-.5)*12+'px')};
render(false);choose(0);preview();glue(document.body);
