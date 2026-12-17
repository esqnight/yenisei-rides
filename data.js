'use strict';
const contacts={chat:'https://vk.me/konnye_progulki_krsk',group:'https://vk.ru/konnye_progulki_krsk'};
const routes=[
 {name:'Посёлок Сосны',place:'в Соснах',pair:true,hours:[2],travel:'bus',road:'Упоминается автобус. Уточните рейс, остановку и время в пути.',description:'Шаговая прогулка для двоих с инструктором. Сосновый лес и виды на Енисей.',duration:'Около 2 ч на программу, из них примерно 1,5 ч верхом.',x:106,y:159},
 {name:'Октябрьский район',place:'в Октябрьском районе',hours:[1,2,3],travel:'car',road:'До точки старта нужен автомобиль.',description:'Можно обсудить короткий выезд или более длинную прогулку.',x:193,y:65},
 {name:'Дивногорск',place:'в Дивногорске',hours:[1,2,3,5],description:'Лесные участки и берег Енисея.',x:72,y:269},
 {name:'Кузнецово',place:'в Кузнецово',pair:true,hours:[1,2],description:'Прогулка для двоих в районе Кузнецово.',x:317,y:244}
];
const terms='Индивидуальную прогулку можно обсудить без выбора даты. Узнайте у организатора стоимость, способ получения и срок действия сертификата.';
const faq=[
 ['Можно ли поехать впервые?','Расскажите, что раньше не ездили верхом. Инструктор подтвердит возможность участия и поможет выбрать маршрут.'],
 ['Как добраться без машины?',routes[0].name+' — вариант для обсуждения. '+routes[0].road],
 ['Сколько времени заложить?','В Соснах ориентир такой. '+routes[0].duration+' По другим направлениям уточните время подготовки. Дорогу рассчитайте отдельно.'],
 ['Что делать, если изменится погода?','Перед выездом уточните, состоится ли прогулка и на каких условиях её можно перенести.'],
 ['Как подарить прогулку?',terms]
];
const questions=[
 ['Сколько человек едет?','Один','Двое','Компания'],
 ['Сколько времени есть на программу?','До часа','До двух часов','До трёх часов','Полдня','Пока не знаю'],
 ['Как доберётесь?','На авто','Общественным транспортом','Пока не решили'],
 ['Какой у вас опыт?','Впервые','Пробовали','Регулярно ездим','Разный опыт у участников']
];
const initial=()=>({n:null,time:null,transport:null,experience:null,route:null});
function selectRoute(s,id){return {...s,route:id}}
function match(s,pool=routes){
 const limit=[1,2,3,Infinity,Infinity][s.time]??Infinity;
 const good=[],maybe=[];
 for(const r of pool){
  if(s.transport===1&&r.travel==='car'||r.hours[0]>limit)continue;
  const doubts=[];
  if(!r.pair||s.n!==2)doubts.push(r.pair?'Формат описан для двоих. Спросите, возможен ли другой состав.':s.n===1?'Уточните, возможна ли прогулка для одного.':'Уточните число мест для вашей группы.');
  if(!r.travel||s.transport===2||s.transport==null)doubts.push('Согласуйте способ проезда.');
  if(!r.duration)doubts.push('Узнайте, сколько займёт вся программа с подготовкой.');
  if(s.time===4||s.time==null)doubts.push('Обсудите длительность.');
  (doubts.length?maybe:good).push({r,reason:doubts.join(' ')||'Программа рассчитана на двоих и укладывается в ваш ориентир по времени. Уточните точное время окончания.'});
 }
 return {good,maybe};
}
function today(now=new Date()){
 return new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Krasnoyarsk',year:'numeric',month:'2-digit',day:'2-digit'}).format(now);
}
function validDate(d,now){
 return /^\d{4}-\d\d-\d\d$/.test(d)&&d>=today(now)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().startsWith(d);
}
function rideText(s,{date,period,comment}={}){
 const n=s.n,one=n===1,r=routes[s.route];
 const who=one?'Хочу поехать без компании':n===2?'Хотим вдвоём':n?'Нас '+n+' человек, хотим поехать вместе':'Интересует прогулка';
 const start=r?(n?' на прогулку ':' ')+r.place:n===1?' на прогулку':'';
 const exp=(one?['Верхом впервые.','Есть небольшой опыт.','Езжу регулярно.','Опыт разный.']:[n===2?'Оба впервые.':'Все впервые.','Уже пробовали ездить верхом.','Ездим регулярно.','У участников разный опыт.'])[s.experience];
 const car=one?'Доберусь':'Доберёмся';
 return ['Здравствуйте!',who+start+'.',exp,[car+' на авто.',car+' общественным транспортом.',one?'Пока не знаю, как добраться.':'Пока не решили, как добраться.'][s.transport],
 ['На программу есть до часа.','На программу есть до двух часов.','На программу есть до трёх часов.','Есть полдня.','По длительности нужна подсказка.'][s.time],
 date?'Желаемая дата — '+date.split('-').reverse().join('.')+'.':'Дата пока не определена.',period?'Желательно '+period.toLowerCase()+'.':'',comment?.trim(),
 'Подскажите, пожалуйста, '+(r?'подойдёт ли этот маршрут':'какой маршрут подойдёт')+', сколько стоит прогулка'+(n===2?' на двоих':one?' для одного':n?' для всей группы':'')+', какое время свободно и где встречаемся?'].filter(Boolean).join(' ');
}
function giftText({consent,name,wish}={}){
 return ['Здравствуйте! Хочу подарить сертификат на индивидуальную конную прогулку без выбора даты. Подскажите, пожалуйста, стоимость, срок действия, как получить сертификат и как потом записаться?',consent&&name?.trim()?'Получатель — '+name.trim()+'.':'',consent&&wish?.trim()?'Поздравление — '+wish.trim():''].filter(Boolean).join(' ');
}
if(typeof module!=='undefined')module.exports={routes,match,initial,validDate,today,selectRoute,rideText,giftText};


const packing=[
 'Подтвердить время и точку встречи',
 'Проверить дорогу туда и обратно',
 'Посмотреть прогноз на день поездки',
 'Согласовать одежду и обувь с инструктором',
 'Взять воду и одежду по погоде',
 'Зарядить телефон и сохранить адрес встречи'
];
const topics=[
 ['Первый раз','Как проходит обучение перед первым выездом?'],
 ['Одежда','Какую одежду и обувь выбрать?'],
 ['Экипировка','Что из экипировки вы предоставляете?'],
 ['Дорога','Как добраться до места встречи и уехать обратно?'],
 ['Погода','Можно ли перенести выезд из-за погоды?'],
 ['Фотографии','Можно ли сделать фотографии во время прогулки?']
];
function dayPlan(time,road,duration,extra){
 if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||![road,duration,extra].every(Number.isInteger)||road<0||duration<1||extra<0||road>720||duration>720||extra>240)return null;
 const [h,m]=time.split(':').map(Number),start=h*60+m;
 function display(t){
  const day=Math.floor(t/1440),v=(t+1440)%1440;
  return [Math.floor(v/60),v%60].map(n=>String(n).padStart(2,'0')).join(':')+(day<0?' накануне':day?' на следующий день':'');
 }
 return [display(start-road-extra),display(start+duration),display(start+duration+road)];
}
function selectedQuestions(ids){return topics.filter((_,i)=>ids.includes(i)).map(t=>t[1]).join(' ')}
if(typeof module!=='undefined')Object.assign(module.exports,{dayPlan,selectedQuestions});
