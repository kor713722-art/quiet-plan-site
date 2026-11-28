// quiet-plan-v092
let compactViews05={tasks:false,goals:false};
let moveMode05=false;
let alignTaskFilters05=()=>{};
const collapsedSections05=new Set();
const reorderableTypes05=new Set(['task','goal','subgoal','subtask','habit','reward']);
window.addEventListener('resize',()=>alignTaskFilters05());

function compactButton05(){
 const button=document.createElement('button');
 button.type='button';button.className='compact-toggle';button.dataset.compactToggle=tab;
 button.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 6h16M4 12h10M4 18h16M17 10l3 2-3 2"/></svg>';
 button.title=compactViews05[tab]?'Развернуть вид':'Свернуть вид';
 button.setAttribute('aria-label',button.title);
 button.setAttribute('aria-pressed',String(compactViews05[tab]));
 if(tab==='tasks'){
  const filters=[...$('#tools').querySelectorAll('button[data-filter]')];
  if(filters.length===5){
   const addHabit=$('#tools').querySelector('button[data-new="habit"]');
   const firstRow=document.createElement('div'),secondRow=document.createElement('div');
   firstRow.className='task-filter-row';secondRow.className='task-filter-row';
   filters.slice(0,4).forEach(item=>firstRow.append(item));secondRow.append(filters[4]);if(addHabit)secondRow.append(addHabit);secondRow.append(button);
   $('#tools').replaceChildren(firstRow,secondRow);
   alignTaskFilters05=()=>{
    if(!firstRow.isConnected)return;
    const allLeft=filters[3].getBoundingClientRect().left-firstRow.getBoundingClientRect().left;
    const beforeCompact=[filters[4],...(addHabit?[addHabit]:[])];
    const controlsWidth=beforeCompact.reduce((sum,item)=>sum+item.getBoundingClientRect().width,0);
    const gap=parseFloat(getComputedStyle(secondRow).columnGap)||6;
    secondRow.style.setProperty('--compact-offset',`${Math.max(0,allLeft-controlsWidth-gap*beforeCompact.length)}px`);
   };
   requestAnimationFrame(alignTaskFilters05);return;
  }
 }
 $('#tools').append(button);
}
function syncMoveButton05(){
 const button=$('#move-mode');if(!button)return;
 const visible=tab==='tasks'||tab==='goals'||tab==='rewards';
 button.hidden=!visible;button.classList.toggle('active',moveMode05&&visible);
 button.setAttribute('aria-pressed',String(moveMode05&&visible));
 button.title=moveMode05?'Выключить перемещение':'Включить перемещение';
 button.setAttribute('aria-label',button.title);
}
function applyCompact05(){
 $('#content').classList.toggle('compact-view',!!compactViews05[tab]);
}
function ordered05(items){
 return [...items].sort((a,b)=>{
  const ao=Number.isFinite(a.order)?a.order:null,bo=Number.isFinite(b.order)?b.order:null;
  if(ao!==null&&bo!==null)return ao-bo;
  if(ao!==null)return -1;
  if(bo!==null)return 1;
  return items.indexOf(a)-items.indexOf(b);
 });
}
function row(i,options={}){
 const completedEvent=i.type==='habit'?options.completedEvent:null;
 const ev=completedEvent||(i.type==='reward'?live().find(e=>e.item===i.id&&e.kind==='purchase'):i.type==='habit'?itemEvents(i).find(e=>e.day===dateKey()):itemEvents(i)[0]);
 const done=!!ev,parent=state.items.find(x=>x.id===i.parent);let progress='';
 if(['goal','subgoal'].includes(i.type)){
  const children=state.items.filter(x=>x.parent===i.id&&!x.deleted);
  progress=i.mode==='number'?`${i.current||0} / ${i.target||1}`:children.length?`${Math.round(children.filter(completed).length/children.length*100)}% · ${children.filter(completed).length}/${children.length}`:'Нет шагов';
 }
 const goalControl=options.goalControl||'';
 const orderGroup=options.orderGroup||'';
 const orderControls=moveMode05&&orderGroup&&reorderableTypes05.has(i.type)?`<span class="move-actions"><button type="button" data-order-move="up" data-order-group="${esc(orderGroup)}" data-id="${i.id}" aria-label="Переместить выше">↑</button><button type="button" data-order-move="down" data-order-group="${esc(orderGroup)}" data-id="${i.id}" aria-label="Переместить ниже">↓</button></span>`:'';
 const undoAction=completedEvent?'undo':done?'undoitem':'complete',undoId=completedEvent?completedEvent.id:i.id;
 return `<article class="row ${done?'done':''}" data-item-type="${i.type}">${i.type!=='reward'?`<button class="check ${done?'checked':''}" data-action="${undoAction}" data-id="${undoId}" aria-label="${done?'Отменить выполнение':'Выполнить'}">${done?'✓':''}</button>`:''}<div class="body">${i.image?`<img class="rewardimg" alt="" src="${esc(i.image)}">`:''}<div class="name">${esc(i.name)}</div>${i.desc?`<div class="desc">${esc(i.desc.slice(0,130))}</div>`:''}<div class="meta"><span class="points">${i.points} б.</span>${i.date?`<span>${esc(i.date)} ${esc(i.time)}</span>`:''}${i.category?`<span>${esc(i.category)}</span>`:''}${parent?`<span>↳ ${esc(parent.name)}</span>`:''}${progress?`<span>${progress}</span>`:''}${i.type==='habit'?`<span>Серия: ${series(i).current} · рекорд ${series(i).best}</span>`:''}</div><div class="actions">${orderControls}<button data-action="edit" data-id="${i.id}">Изменить</button>${tab==='tasks'&&filter==='today'&&!done&&(i.type==='task'||i.type==='subtask')?`<button data-action="tomorrow" data-id="${i.id}">На завтра</button>`:''}${i.type==='habit'?`<button data-action="backdate" data-id="${i.id}">За другой день</button>`:''}${['goal','subgoal'].includes(i.type)?`<button data-action="child" data-id="${i.id}">Добавить шаг</button>`:''}${i.type==='reward'?done?`<button data-action="undoitem" data-id="${i.id}">Вернуть покупку</button>`:`<button data-action="buy" data-id="${i.id}" ${balance()<i.points?'disabled':''}>Купить</button>`:''}<button data-action="delete" data-id="${i.id}">Удалить</button></div></div>${goalControl}</article>`;
}
function section05(title,items,options={}){
 if(!items.length)return '';
 const key=options.key||title,group=options.orderGroup||'',collapsed=collapsedSections05.has(key);
 const values=ordered05(items);
 return `<section class="item-section"><div class="section-heading"><h2>${esc(title)}</h2><span class="section-count">${values.length}</span><button type="button" class="section-toggle" data-toggle-section="${esc(key)}" aria-expanded="${!collapsed}" aria-label="${collapsed?'Развернуть':'Свернуть'} блок ${esc(title)}">${collapsed?'▸':'▾'}</button></div>${collapsed?'':values.map(i=>row(i,{orderGroup:options.allowOrder===false?'':group,completedEvent:options.completedEvent?.(i)})).join('')}</section>`;
}
function renderGoals(){
 const visible=state.items.filter(i=>!i.deleted&&!blocked(i));
 const active=visible.filter(i=>['goal','subgoal','subtask'].includes(i.type)&&!completed(i));
 const types={goal:'goal',subgoal:'subgoal',subtask:'subtask'};
 $('#tools').innerHTML=Object.entries({roots:'Цели',tree:'Всё дерево',tasks:'Только задачи'}).map(([k,v])=>`<button data-goal-mode="${k}" class="${goalMode===k?'active':''}">${v}</button>`).join('');
 function node(i){
  const children=ordered05(active.filter(x=>x.parent===i.id)),open=expandedGoals.has(i.id);
  const count=children.length?`<span class="goal-child-count">${children.length}</span><button type="button" class="goal-collapse" data-toggle-goal="${i.id}" aria-expanded="${open}" aria-label="${open?'Свернуть':'Развернуть'} ${esc(i.name)}">${open?'▾':'▸'}</button>`:'';
  const group=i.type==='goal'?'goal-roots':'goal-parent:'+i.parent;
  return `<div class="goal-node ${types[i.type]}">${row(i,{orderGroup:group,goalControl:count})}${children.length&&open?`<div class="tree-children">${children.map(node).join('')}</div>`:''}</div>`;
 }
 let html;
 if(goalMode==='tasks'){
  const tasks=active.filter(i=>i.type==='subtask'),parents=[...new Set(tasks.map(i=>i.parent||''))];
  html=parents.map(parent=>{const siblings=tasks.filter(i=>(i.parent||'')===parent),owner=state.items.find(i=>i.id===parent);return section05(owner?`Подзадачи · ${owner.name}`:'Подзадачи',siblings,{key:'goal-tasks-'+parent,orderGroup:'goal-parent:'+parent})}).join('');
 }else html=ordered05(active.filter(i=>i.type==='goal'&&!i.parent)).map(node).join('');
 if(!html)html='<p class="muted">'+(goalMode==='tasks'?'Активных подзадач пока нет. Добавьте шаг внутри цели.':'Пока нет активных целей. Добавьте первую кнопкой +.')+'</p>';
 const recent=visible.filter(i=>['goal','subgoal','subtask'].includes(i.type)&&itemEvents(i).some(e=>Date.now()-e.at<DAY));
 if(recent.length)html+=`<details class="recent-goals"><summary>Выполнено за 24 часа · ${recent.length}</summary>${recent.map(i=>row(i)).join('')}</details>`;
 $('#content').innerHTML=html;
}
function renderTasks05(){
 const out=$('#content'),items=state.items.filter(i=>!i.deleted&&!blocked(i)),today=dateKey();
 if(filter==='habits'){
  const habits=items.filter(i=>i.type==='habit');
  const done=habits.filter(i=>itemEvents(i).some(e=>e.day===today));
  const active=habits.filter(i=>!done.includes(i));
  out.innerHTML=section05('Привычки',active,{key:'habits',orderGroup:'habits'})+section05('Выполнено за 24 часа',done,{key:'completed',allowOrder:false});
 }else{
  let tasks=items.filter(i=>i.type==='task'&&!completed(i));
  const show=i=>filter==='all'||filter==='week'&&(!i.date||i.date<=shift(today,6))||filter==='month'&&(!i.date||i.date<=monthEnd(today))||filter==='today'&&(!i.date||i.date<=today);
  tasks=tasks.filter(show).sort((a,b)=>(a.date||'').localeCompare(b.date||'')||(a.time||'').localeCompare(b.time||''));
  const doneTasks=items.filter(i=>i.type==='task'&&itemEvents(i).some(e=>Date.now()-e.at<DAY));
  const doneHabits=items.filter(i=>i.type==='habit'&&itemEvents(i).some(e=>Date.now()-e.at<DAY));
  out.innerHTML=section05('Сегодня',tasks.filter(i=>i.date===today),{key:'tasks-today',orderGroup:'tasks-today'})+
   section05('Просрочено',tasks.filter(i=>i.date&&i.date<today),{key:'tasks-overdue',orderGroup:'tasks-overdue'})+
   section05('Без даты',tasks.filter(i=>!i.date),{key:'tasks-undated',orderGroup:'tasks-undated'})+
   section05('Ближайшие',tasks.filter(i=>i.date>today),{key:'tasks-upcoming',orderGroup:'tasks-upcoming'})+
   section05('Привычки на сегодня',items.filter(i=>i.type==='habit'&&scheduled(i,today)&&!itemEvents(i).some(e=>e.day===today)),{key:'tasks-habits',orderGroup:'habits'})+
   section05('Выполнено за 24 часа',[...doneTasks,...doneHabits],{key:'completed',allowOrder:false,completedEvent:i=>i.type==='habit'?itemEvents(i).filter(e=>Date.now()-e.at<DAY).sort((a,b)=>b.at-a.at)[0]:null});
 }
 if(!out.innerHTML)out.innerHTML='<p class="muted">Пока пусто. Добавьте первую запись кнопкой +.</p>';
}
function renderRewards05(){
 const items=state.items.filter(i=>!i.deleted&&!blocked(i)),available=items.filter(i=>i.type==='reward'&&!bought(i));
 const purchases=live().filter(e=>e.kind==='purchase').sort((a,b)=>b.at-a.at).map(e=>({event:e,item:items.find(i=>i.id===e.item)})).filter(x=>x.item);
 $('#content').innerHTML=section05('Доступные награды',available,{key:'rewards-available',orderGroup:'rewards'})+(purchases.length?`<details class="purchased-list"><summary>Куплено · ${purchases.length}</summary>${purchases.map(({event,item})=>`<div class="purchase-entry"><small class="muted">${esc(event.day)} · ${new Date(event.at).toLocaleTimeString('ru',{hour:'2-digit',minute:'2-digit'})}</small>${row(item)}</div>`).join('')}</details>`:'');
 if(!$('#content').innerHTML)$('#content').innerHTML='<p class="muted">Пока нет наград. Добавьте первую кнопкой +.</p>';
}
function renderAnalytics(){
 const today=dateKey(),start=period==='all'?'0000-01-01':period==='year'?today.slice(0,4)+'-01-01':period==='month'?today.slice(0,7)+'-01':shift(today,-6);
 const matches=e=>e.kind!=='audit'&&(historyType==='all'||historyType==='manual'?historyType==='all'||e.kind==='manual':e.type===historyType)&&eventCategoryMatch(e);
 const eligible=live().filter(matches),filtered=eligible.filter(e=>e.day>=start);
 const habits=state.items.filter(i=>i.type==='habit'&&(historyType==='all'||historyType==='habit')&&itemCategoryMatch(i));
 const money=(events,positive)=>events.filter(e=>positive?e.points>0:e.points<0).reduce((s,e)=>s+(positive?e.points:-e.points),0);
 const netScore=(events,bonus)=>{const value=money(events,true)+bonus-money(events,false);return value>0?'+'+value:String(value)};
 const completedCount=events=>events.filter(e=>e.kind==='complete'&&['task','subtask','goal','subgoal','habit'].includes(e.type)).length;
 const cards=[
  ['Баллы получены',money(filtered,true)+scopedBonus(habits,start),money(eligible,true)+scopedBonus(habits)],
  ['Баллы списаны',money(filtered,false),money(eligible,false)],
  ['Выполнено',completedCount(filtered),completedCount(eligible)],
  ['Разница баллов',netScore(filtered,scopedBonus(habits,start)),netScore(eligible,scopedBonus(habits))]
 ];
 $('#tools').innerHTML=`<select id="period" aria-label="Период">${Object.entries({week:'7 дней',month:'С нач. месяца',year:'С начала года',all:'Всё время'}).map(([k,v])=>`<option value="${k}" ${period===k?'selected':''}>${v}</option>`).join('')}</select><select id="historyType" aria-label="Тип истории">${Object.entries({all:'Вся история',task:'Задачи',habit:'Привычки',goal:'Цели',subgoal:'Подцели',subtask:'Подзадачи',manual:'Корректировки'}).map(([k,v])=>`<option value="${k}" ${historyType===k?'selected':''}>${v}</option>`).join('')}</select>`;
 categoryControls04();
 const entries=state.events.filter(e=>!e.cancelled&&e.kind!=='purchase'&&e.day>=start&&matches(e)).sort((a,b)=>b.at-a.at);
 $('#content').innerHTML=`<div class="stats">${cards.map(([label,part,total])=>`<div class="stat"><div class="stat-label">${label}</div><strong class="period-value">${part}</strong><div class="period-stat"><strong>${total}</strong></div></div>`).join('')}</div><h2 class="history-heading">История · ${entries.length}</h2>`+entries.slice(0,historyLimit).map(e=>`<div class="row history-row"><div class="body"><div class="name">${esc(e.name)}</div>${e.detail?`<div class="desc">${esc(e.detail)}</div>`:''}<div class="meta">${esc(e.day)} · <b>${e.points>0?'+':''}${e.points} б.</b></div><small>Записано: ${esc(new Date(e.at).toLocaleString('ru'))}</small></div>${e.kind!=='audit'?`<button data-action="undo" data-id="${e.id}">Отменить</button>`:''}</div>`).join('')+(entries.length>historyLimit?'<button id="moreHistory">Показать ещё 100</button>':'');
 const more=$('#moreHistory');if(more)more.onclick=()=>{historyLimit+=100;renderAnalytics()};
 $('#content').insertAdjacentHTML('beforeend',deletedEntries04());
}
const renderBefore05=render;
render=function(){
 renderBefore05();
 if(tab==='tasks')renderTasks05();
 if(tab==='goals')renderGoals();
 if(tab==='rewards')renderRewards05();
 if(tab==='analytics')renderAnalytics();
 if(tab==='tasks'||tab==='goals')compactButton05();
 syncMoveButton05();
 applyCompact05();
};
async function undo(e){
 if(!e||e.cancelled)return;
 const form=$('#form');
 form.innerHTML=`<h2>Отменить действие?</h2><p>Вы действительно хотите отменить «${esc(e.name)}»? Баланс и бонусы серий будут пересчитаны.</p><div class="formactions"><button type="button" id="cancelUndo">Нет</button><button type="button" class="primary" id="confirmUndo">Да</button></div>`;
 form.onsubmit=event=>event.preventDefault();$('#modal').showModal();
 let settle;const confirmation=new Promise(resolve=>{settle=resolve});
 const closed=()=>{if(settle){const done=settle;settle=null;done(false)}};
 $('#modal').addEventListener('close',closed,{once:true});
 $('#cancelUndo').onclick=()=>{const done=settle;settle=null;done(false);$('#modal').close()};
 $('#confirmUndo').onclick=()=>{const done=settle;settle=null;done(true);$('#modal').close()};
 const confirmed=await confirmation;
 if(confirmed)await change(()=>e.cancelled=true);
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.id==='move-mode'){moveMode05=!moveMode05;syncMoveButton05();render();return}
 if(b.dataset.compactToggle){const target=b.dataset.compactToggle;compactViews05[target]=!compactViews05[target];render();return}
 if(b.dataset.toggleSection){const key=b.dataset.toggleSection;if(collapsedSections05.has(key))collapsedSections05.delete(key);else collapsedSections05.add(key);render();return}
 if(b.dataset.orderMove){
  const item=state.items.find(i=>i.id===b.dataset.id);if(!item)return;
  const group=b.dataset.orderGroup,pool=state.items.filter(i=>!i.deleted&&!blocked(i)&&!completed(i));let siblings=[];
  if(group==='goal-roots')siblings=pool.filter(i=>i.type==='goal'&&!i.parent);
  else if(group.startsWith('goal-parent:'))siblings=pool.filter(i=>i.parent===group.slice('goal-parent:'.length)&&i.type===item.type);
  else if(group==='habits')siblings=pool.filter(i=>i.type==='habit');
  else if(group==='rewards')siblings=pool.filter(i=>i.type==='reward'&&!bought(i));
  else if(group.startsWith('tasks-')){
   const today=dateKey(),active=pool.filter(i=>i.type==='task');
   siblings=active.filter(i=>group==='tasks-today'?i.date===today:group==='tasks-overdue'?!!i.date&&i.date<today:group==='tasks-undated'?!i.date:group==='tasks-upcoming'?i.date>today:false);
  }
  siblings=ordered05(siblings);const index=siblings.findIndex(i=>i.id===item.id),next=index+(b.dataset.orderMove==='up'?-1:1);if(index<0||next<0||next>=siblings.length)return;
  await change(()=>{siblings.forEach((x,n)=>{x.order=n});const value=siblings[index].order;siblings[index].order=siblings[next].order;siblings[next].order=value});return;
 }
});
function resizeDescription05(area){area.style.height='auto';area.style.height=Math.min(area.scrollHeight,window.innerHeight*.6)+'px'}
document.addEventListener('input',e=>{if(e.target.matches('#form textarea[name="desc"]'))resizeDescription05(e.target)});
new MutationObserver(()=>document.querySelectorAll('#form textarea[name="desc"]').forEach(resizeDescription05)).observe($('#form'),{childList:true,subtree:true});
const settingsBefore05=$('#settings').onclick;
$('#settings').onclick=()=>{
 settingsBefore05();
 const form=$('#form'),heading=form.querySelector('h2'),close=form.querySelector('#close');
 if(heading&&close){const line=document.createElement('div');line.className='settings-heading';heading.replaceWith(line);line.append(heading,close);close.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg>';close.className='icon-close';close.setAttribute('aria-label','Закрыть настройки')}
};
