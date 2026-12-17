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
const {dayPlan,selectedQuestions}=require('./data');
test('План дня включает дорогу в обе стороны и запас',()=>assert.deepEqual(dayPlan('12:00',45,120,15),['11:00','14:00','14:45']));
test('Выезд накануне',()=>assert.equal(dayPlan('00:15',40,60,10)[0],'23:25 накануне'));
test('Возвращение после полуночи',()=>assert.equal(dayPlan('22:40',30,60,0)[2],'00:10 на следующий день'));
test('Ошибки ввода времени',()=>{
 for(const args of [['',1,10,5],['10:00',-1,10,5],['10:00',30,0,10],['25:30',1,10,5]])assert.equal(dayPlan(...args),null);
});
test('Вопросы инструктора не переносятся в подарок',()=>{
 const comment=selectedQuestions([0,2]);
 assert.match(rideText(pair,{comment}),/экипировки/);
 assert.doesNotMatch(giftText({comment}),/экипировки/);
 assert.equal(selectedQuestions([]),'');
});
test('Открытки в двух форматах',()=>{
 for(const f of ['quiet','trail','green'])for(const ext of ['jpg','webp'])assert.ok(require('node:fs').existsSync('assets/images/'+f+'.'+ext));
});
test('Вопрос из интерфейса попадает в диалог и не попадает в сертификат',()=>{
 const fs=require('node:fs'),vm=require('node:vm');
 const js=fs.readFileSync('app.js','utf8');
 const fields={unknown:{checked:true},date:{},period:{value:''},comment:{value:''},includeTopics:{checked:true},recipient:{},wish:{},consent:{},message:{},status:{}};
 const ctx={$:id=>fields[id],state:pair,selectedQuestions,rideText,giftText,today,gifting:false,pickedTopics:new Set([2])};
 vm.runInNewContext(js.slice(js.indexOf('function update()'),js.indexOf('function openDialog('))+'\nupdate()',ctx);
 assert.match(fields.message.value,/экипировки/);
 ctx.gifting=true;
 vm.runInNewContext('update()',ctx);
 assert.doesNotMatch(fields.message.value,/экипировки/);
});
