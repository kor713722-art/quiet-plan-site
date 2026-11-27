// quiet-plan-v04
let analyticsCategory='__all__';
function eventCategoryMatch(e){const i=state.items.find(x=>x.id===e.item);const c=i?.category||'';return analyticsCategory==='__all__'||analyticsCategory==='__none__'&&!c||c===analyticsCategory}
function itemCategoryMatch(i){const c=i.category||'';return analyticsCategory==='__all__'||analyticsCategory==='__none__'&&!c||c===analyticsCategory}
function categoryControls04(){
 const sel=document.createElement('select');sel.id='analyticsCategory';sel.setAttribute('aria-label','Категория');
 const cats=[...new Set([...state.categories,...state.items.map(i=>i.category).filter(Boolean)])];
 sel.innerHTML='<option value="__all__">Все категории</option><option value="__none__">Без категории</option>'+cats.map(c=>`<option value="${esc(c)}">${esc(c)}</option>`).join('');
 sel.value=analyticsCategory;sel.onchange=()=>{analyticsCategory=sel.value;historyLimit=100;renderAnalytics()};$('#tools').append(sel);
}
function deletedEntries04(){
 const deleted=state.items.filter(i=>i.deleted&&itemCategoryMatch(i)&&(historyType==='all'||historyType==='manual'||i.type===historyType));
 if(!deleted.length)return '';
 return `<details class="deleted-list" open><summary>Удалённые записи · ${deleted.length}</summary><p class="muted">Список удалённых записей не ограничен периодом. Фильтры типа и категории применяются.</p>${deleted.map(i=>`<div class="row"><div class="body"><div>${esc(i.name)}</div><div class="meta">${esc(({task:'Задача',goal:'Цель',subgoal:'Подцель',subtask:'Подзадача',habit:'Привычка',reward:'Награда'})[i.type])} · ${esc(i.category||'Без категории')}</div><div class="actions"><button data-restore04="${i.id}">Восстановить</button><button class="danger-soft" data-purge04="${i.id}">Удалить навсегда</button></div></div></div>`).join('')}</details>`;
}
async function restoreEntry04(key){
 const i=state.items.find(x=>x.id===key);if(!i?.deleted)return;
 let chain=[],x=i;
 while(x.parent){x=state.items.find(y=>y.id===x.parent);if(!x)break;chain.push(x)}
 if(chain.some(x=>completed(x)))return alert('Родительская цель уже завершена. Сначала отмените её выполнение в истории, затем восстановите запись.');
 const ancestors=chain.filter(x=>x.deleted);
 if(!confirm('Восстановить «'+i.name+'»?'+(ancestors.length?' Также будут восстановлены удалённые родительские записи.':'')))return;
 await change(()=>{i.deleted=false;ancestors.forEach(x=>x.deleted=false)});
}
async function purgeEntry04(key){
 const i=state.items.find(x=>x.id===key);if(!i)return;
 if(!confirm('Удалить «'+i.name+'» навсегда вместе с дочерними записями и всей связанной историей? Баланс и статистика будут пересчитаны.'))return;
 if(prompt('Введите УДАЛИТЬ для окончательного удаления')!=='УДАЛИТЬ')return;
 auditSuppressed=true;
 try{await change(()=>{const ids=new Set([key]);let changed=true;while(changed){changed=false;for(const x of state.items)if(ids.has(x.parent)&&!ids.has(x.id)){ids.add(x.id);changed=true}}state.items=state.items.filter(x=>!ids.has(x.id));state.events=state.events.filter(e=>!ids.has(e.item))})}finally{auditSuppressed=false}
}
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.restore04)restoreEntry04(b.dataset.restore04);if(b.dataset.purge04)purgeEntry04(b.dataset.purge04)});
const analyticsBefore04=renderAnalytics;
renderAnalytics=function(){analyticsBefore04();categoryControls04();$('#content').insertAdjacentHTML('beforeend',deletedEntries04())};

