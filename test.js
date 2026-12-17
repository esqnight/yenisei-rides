const test=require('node:test');
const assert=require('node:assert/strict');
const {match,initial,validDate,today,selectRoute,rideText,giftText,routes}=require('./data');
const pair={...initial(),n:2,time:1,transport:1,experience:0};
test('Сосны первыми для пары',()=>{
 assert.equal(match(pair).good[0].r,routes[0]);
 assert.match(rideText(selectRoute(pair,0)),/вдвоём на прогулку в Соснах/);
});
test('Общественный транспорт исключает Октябрьский район',()=>{
 const {good,maybe}=match(pair);
 assert.ok(!good.concat(maybe).some(x=>x.r===routes[1]));
});
test('Пять участников без обещания мест',()=>{
 const s={...pair,n:5};
 assert.equal(match(s).good.length,0);assert.ok(match(s).maybe.length);
 assert.match(rideText(s),/Нас 5 человек/);
});
test('Один и неизвестный проезд',()=>{
 assert.equal(match({...pair,n:1}).good.length,0);
 assert.equal(match({...pair,transport:2}).good.length,0);
});
test('Один час исключает Сосны',()=>assert.ok(!match({...pair,time:0}).maybe.some(x=>x.r===routes[0])));
test('Полночь Красноярска и прошедшая дата',()=>{
 const t=new Date('2026-12-17T17:00:00Z');
 assert.equal(today(t),'2026-12-18');
 assert.equal(validDate('2026-12-17',t),false);
 assert.equal(validDate('2026-12-18',t),true);
 assert.equal(validDate('2027-02-29',t),false);
});
test('Пустой результат сохраняет пожелания',()=>{
 assert.deepEqual(match(pair,[]),{good:[],maybe:[]});
 assert.match(rideText(pair),/общественным транспортом/);
});
test('Смена маршрута',()=>{
 const s=selectRoute(selectRoute(pair,0),2);
 assert.match(rideText(s),/Дивногорске/);assert.doesNotMatch(rideText(s),/Соснах/);
});
test('Сброс',()=>assert.ok(Object.values(initial()).every(v=>v===null)));
test('Сертификат без даты и параметров поездки',()=>{
 const x={...pair,date:'2027-01-02',wish:'Ура!',name:'Анна'};
 assert.doesNotMatch(giftText(x),/2027|Анна|Ура|авто|вдвоём/);
 assert.match(giftText({...x,consent:true}),/Ура!/);
});
test('Файлы, якоря и селекторы',()=>{
 const fs=require('node:fs'),html=fs.readFileSync('index.html','utf8'),js=fs.readFileSync('app.js','utf8');
 for(const [,u] of html.matchAll(/(?:href|src|srcset)="([^"]+)"/g)){
  if(u.startsWith('#'))assert.ok(html.includes('id="'+u.slice(1)+'"'),u);
  else if(!u.startsWith('https:'))assert.ok(fs.existsSync(u),u);
 }
 for(const [,id] of js.matchAll(/\$\('([^']+)'\)/g))assert.ok((html+js).includes('id="'+id+'"'),id);
 for(const file of ['style.css','assets/fonts.css'])for(const [,u] of fs.readFileSync(file,'utf8').matchAll(/url\(["']?([^"')]+)/g))assert.ok(fs.existsSync(require('node:path').join(require('node:path').dirname(file),u)),u);
});
test('Подбор проходит на месте, включая возврат и ввод числа участников',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const js=fs.readFileSync('app.js','utf8');
 const focus=opts=>assert.equal(opts.preventScroll,true);
 const fields={pick:{classList:{toggle(){}}},quiz:{querySelector:()=>({focus})},counter:{},back:{},reset:{},company:{},size:{focus,valueAsNumber:5}};
 const ctx={document:{querySelectorAll:()=>[]},$:key=>fields[key],glue(){},initial,match,routes};
 vm.runInNewContext(fs.readFileSync('data.js','utf8')+'\n'+js.slice(js.indexOf('let state='),js.indexOf('function glue'))+js.slice(js.indexOf('function info'),js.indexOf('function choose'))+'\nrender(false)',ctx);
 const click=index=>fields.quiz.onclick({target:{closest:()=>({dataset:{index},parentElement:{}})}});
 assert.equal(fields.counter.textContent,'Шаг 1 из 4');
 click(2);
 assert.equal(fields.company.hidden,false);
 fields.company.onsubmit({preventDefault(){}});
 assert.equal(fields.counter.textContent,'Шаг 2 из 4');
 fields.back.onclick();
 [1,1,1,0].forEach(click);
 assert.equal(fields.counter.textContent,'Итоги');
 assert.match(fields.quiz.innerHTML,/Посёлок Сосны/);
 assert.doesNotMatch(fields.quiz.innerHTML,/Октябрьский район/);
});
