// quiet-plan-v03
let auditSuppressed=false,historyLimit=100;
const changeBefore03=change;
change=async function(fn){
 await changeBefore03(()=>{
  const original=state,old=structuredClone(state);
  fn();
  if(auditSuppressed||state!==original)return;
  function log(item,name,detail){state.events.push({id:id(),item,type:'audit',kind:'audit',name,detail,points:0,day:dateKey(),at:Date.now(),cancelled:false})}
  const labels={name:'название',desc:'описание',points:'стоимость',date:'дата',time:'время',category:'категория',deleted:'удаление',current:'прогресс',target:'цель прогресса',mode:'тип прогресса',image:'картинка',parent:'родитель',repeat:'повтор',start:'начало'};
  for(const i of state.items){const prev=old.items.find(x=>x.id===i.id);if(!prev)continue;const fields=Object.keys(labels).filter(k=>JSON.stringify(prev[k])!==JSON.stringify(i[k]));if(fields.length)log(i.id,i.name,(i.deleted&&!prev.deleted?'Удалена запись. ':!i.deleted&&prev.deleted?'Восстановлена запись. ':'Изменена запись. ')+fields.map(k=>labels[k]).join(', '))}
  for(const e of state.events.slice()){const prev=old.events.find(x=>x.id===e.id);if(prev&&!prev.cancelled&&e.cancelled&&e.kind!=='audit')log(e.item,e.name,'Отменено: '+({complete:'выполнение',purchase:'покупка',manual:'ручная корректировка'}[e.kind]||e.kind))}
 });
};
function scopedBonus(habits,start=null){
 const saved=state.events;
 try{const total=habits.reduce((s,i)=>s+series(i).bonus,0);if(!start)return total;state.events=saved.filter(e=>e.day<start);return total-habits.reduce((s,i)=>s+series(i).bonus,0)}finally{state.events=saved}
}
function scopedBest(habits,start=null){const saved=state.events;try{if(start)state.events=saved.filter(e=>e.day>=start);return Math.max(0,...habits.map(i=>series(i).best))}finally{state.events=saved}}
renderAnalytics=function(){
 const today=dateKey(),start=period==='all'?'0000-01-01':period==='year'?today.slice(0,4)+'-01-01':period==='month'?today.slice(0,7)+'-01':shift(today,-6);
 const matches=e=>((historyType==='all'||historyType==='manual')?(historyType==='all'||['manual','audit'].includes(e.kind)):e.type===historyType)&&eventCategoryMatch(e);
 const eligible=live().filter(matches),filtered=eligible.filter(e=>e.day>=start);
 const hs=state.items.filter(i=>i.type==='habit'&&(historyType==='all'||historyType==='habit')&&itemCategoryMatch(i));
 const money=(es,positive)=>es.filter(e=>positive?e.points>0:e.points<0).reduce((s,e)=>s+(positive?e.points:-e.points),0);
 const cards=[['Начисления, б.',money(eligible,true)+scopedBonus(hs),money(filtered,true)+scopedBonus(hs,start)],['Списания, б.',money(eligible,false),money(filtered,false)],['Задач выполнено',eligible.filter(e=>e.type==='task'&&e.kind==='complete').length,filtered.filter(e=>e.type==='task'&&e.kind==='complete').length],['Рекорд серии',scopedBest(hs),scopedBest(hs,start)],['Бонусы серий, б.',scopedBonus(hs),scopedBonus(hs,start)]];
 $('#tools').innerHTML=`<select id="period">${Object.entries({week:'Последние 7 дней',month:'С начала месяца',year:'С начала года',all:'Всё время'}).map(([k,v])=>`<option value="${k}" ${period===k?'selected':''}>${v}</option>`).join('')}</select><select id="historyType">${Object.entries({all:'Вся история',task:'Задачи',habit:'Привычки',goal:'Цели',subgoal:'Подцели',subtask:'Подзадачи',reward:'Покупки',manual:'Корректировки'}).map(([k,v])=>`<option value="${k}" ${historyType===k?'selected':''}>${v}</option>`).join('')}</select>`;
 const entries=state.events.filter(e=>e.day>=start&&matches(e)).sort((a,b)=>b.at-a.at);
 $('#content').innerHTML=`<div class="stats">${cards.map(([label,total,part])=>`<div class="stat"><div>${label}</div><strong title="За всё время">${total}</strong><div class="period-stat"><strong title="За выбранный период">${part}</strong></div></div>`).join('')}</div><h2>История · ${entries.length}</h2>`+entries.slice(0,historyLimit).map(e=>`<div class="row"><div class="body"><div>${esc(e.name)}</div>${e.detail?`<div class="desc">${esc(e.detail)}</div>`:''}<div class="meta">${esc(e.day)} · <b>${e.points>0?'+':''}${e.points} б.</b> ${e.cancelled?'· Отменено':''}</div><small>Записано: ${esc(new Date(e.at).toLocaleString('ru'))}</small></div>${!e.cancelled&&e.kind!=='audit'?`<button data-action="undo" data-id="${e.id}">Отменить</button>`:''}</div>`).join('')+(entries.length>historyLimit?'<button id="moreHistory">Показать ещё 100</button>':'');
 const more=$('#moreHistory');if(more)more.onclick=()=>{historyLimit+=100;renderAnalytics()};
};
period='week';
const settingsBefore03=$('#settings').onclick;
$('#settings').onclick=()=>{
 settingsBefore03();
 const area=document.createElement('section');area.className='danger-area';area.innerHTML='<h2>Удаление данных</h2><p class="muted">Необратимые действия. Сначала сохраните резервную копию. Сохранённые ранее файлы копий не изменяются.</p><p><button type="button" id="forgetOne">Удалить запись без следа</button></p><button type="button" id="resetAll">Сбросить всё приложение</button>';
 $('#form').append(area);
 $('#forgetOne').onclick=()=>{
  const form=$('#form');form.innerHTML='<h2>Удалить запись без следа</h2><p class="muted">Удаляются сама запись, все её дочерние пункты, выполнения, покупки и журнал изменений. Баланс и статистика пересчитываются. В списке есть и ранее удалённые записи.</p><label>Запись</label><select id="forgetSelect">'+state.items.map(i=>`<option value="${esc(i.id)}">${esc(({task:'Задача',goal:'Цель',subgoal:'Подцель',subtask:'Подзадача',habit:'Привычка',reward:'Награда'})[i.type])}: ${esc(i.name)}${i.deleted?' (удалена)':''} · ${esc(i.id.slice(0,6))}</option>`).join('')+'</select><div class="formactions"><button type="button" id="cancelForget">Назад</button><button type="button" id="confirmForget">Удалить навсегда</button></div>';
  $('#cancelForget').onclick=()=>$('#settings').click();
  $('#confirmForget').onclick=async()=>{
   const key=$('#forgetSelect').value,i=state.items.find(x=>x.id===key);if(!i)return;
   if(!confirm('Удалить «'+i.name+'» вместе с дочерними записями и всей связанной историей? Баланс изменится.'))return;
   if(prompt('Для подтверждения введите УДАЛИТЬ')!=='УДАЛИТЬ')return;
   auditSuppressed=true;
   try{await change(()=>{const ids=new Set([key]);let changed=true;while(changed){changed=false;for(const x of state.items)if(ids.has(x.parent)&&!ids.has(x.id)){ids.add(x.id);changed=true}}state.items=state.items.filter(x=>!ids.has(x.id));state.events=state.events.filter(e=>!ids.has(e.item))})}finally{auditSuppressed=false}
   $('#modal').close();notify('Удаление обработано. Проверьте список и баланс.');
  };
 };
 $('#resetAll').onclick=async()=>{
  if(!confirm('Будут удалены все задачи, цели, привычки, награды, картинки, история и настройки. Баланс станет 0. Резервные копии на диске не удаляются. Продолжить?'))return;
  if(prompt('Для полного сброса введите СБРОСИТЬ ВСЁ')!=='СБРОСИТЬ ВСЁ')return;
  auditSuppressed=true;try{await change(()=>state=empty())}finally{auditSuppressed=false}
  if(typeof expandedGoals!=='undefined')expandedGoals.clear();$('#modal').close();notify('Сброс обработан. Проверьте результат.');
 };
};

