// Each ring reads the same journal as the corresponding page.
function dailyData(d){
 const g=db.goals
 return [
 ['Steps',stepsFor(d),g.steps,'','#d2ff75','metrics()'],
 ['Water',get(d).water,g.water,'ml','#6cdbff','water()'],
 ['Protein',total('p',d),g.p,'g','#ffad7e','go(1)'],
 ['Study focus',studyMinutes(d),study().goal,'min','#c1afff',d===today()?'go(6)':'studyHistory()']
 ]
}
function dailyPanel(){
 const data=dailyData(day),habits=db.habits||[],live=day===today()&&study().run
 const circles=data.map(([,n,g,,color],i)=>{
  const r=53-i*10,ratio=Math.min(1,n/Math.max(g,1))
  return '<g fill="none" stroke-width="7"><circle cx="60" cy="60" r="'+r+'" stroke="#343952"/>'+(ratio?'<circle cx="60" cy="60" r="'+r+'" stroke="'+color+'" pathLength="100" stroke-dasharray="'+ratio*100+' 100" stroke-linecap="round" transform="rotate(-90 60 60)"/>':'')+'</g>'
 }).join('')
 return '<section class="card dayPanel"><div class="between"><h2>Daily goals</h2>'+link('View week '+I('chevron-right'),'goalWeek()')+'</div><div class="goalGrid"><button class="ringButton" onclick="goalWeek()" aria-label="Weekly goals"><svg viewBox="0 0 120 120">'+circles+'<text x="60" y="65" fill="white" font-size="14" text-anchor="middle">'+Math.floor(data.reduce((sum,[,n,g])=>sum+Math.min(1,n/Math.max(1,g)),0)*25)+'%</text></svg></button><div>'+
 data.map(([label,n,g,u,c,action],i)=>btn('<span class="fill"><b><i style="background:'+c+'"></i>'+label+'</b><small>'+(i===3&&live?((live.rest?'Break ':'Study ')+'<span id="miniTime">'+clockText(live.end-Date.now())+'</span>'):fmt(n)+' / '+fmt(g)+' '+u)+'</small></span>'+I(i===1?'plus':'chevron-right'),action,'ringRow')).join('')+
 '</div></div><div class="habitStrip">'+habits.map((h,i)=>btn(I(h.done.includes(day)?'check':'plus')+esc(h.name),'markHabit('+i+')',h.done.includes(day)?'habitOn':'')).join('')+btn(I('plus')+' New habit','habitForm()')+'</div></section>'
}
function markHabit(i){
 if(day>today())return toast('Choose today or a past date')
 const h=db.habits[i],j=h.done.indexOf(day)
 if(j<0)h.done.push(day);else h.done.splice(j,1)
 save();render();paceMotion.pop(main.querySelectorAll('.habitStrip button')[i])
}
function habitForm(i=-1){
 sheet(i<0?'New daily habit':'Edit habit',input('habitName','Habit',db.habits?.[i]?.name||'','text','maxlength="36" placeholder="Read 10 pages"')+
 '<small>Tap the habit on Today to check it off. Tap again to undo.</small>'+btn('Save habit','saveHabit('+i+')','primary')+(i<0?'':btn('Delete habit','removeHabit('+i+')','warn')))
}
function saveHabit(i){
 const name=val('habitName'),h=db.habits??=[]
 if(!name||h.some((x,j)=>j!==i&&x.name.toLowerCase()===name.toLowerCase()))return alert('Choose a unique habit name.')
 if(i<0)h.push({name,done:[]});else h[i].name=name
 commit('Habit saved')
}
function removeHabit(i){
 if(confirm('Delete this habit and its check-ins?')){db.habits.splice(i,1);commit('Habit deleted')}
}
function goalWeek(end=day){
 const dates=Array.from({length:7},(_,i)=>shift(end,i-6)),data=dates.map(d=>dailyData(d))
 const grid=(name,states,action,info='')=>'<div class="weekLine">'+btn('<span class="fill">'+esc(name)+(info?'<small>'+info+'</small>':'')+'</span>',action,'clear left')+states.map((state,i)=>'<button class="weekDot '+(state?'hit':'')+'" aria-label="'+esc(name)+' '+nice(dates[i])+(state?' complete':' incomplete')+'" onclick="page=0;choose(\''+dates[i]+'\')">'+(state?'✓':dates[i]>today()?'':'·')+'</button>').join('')+'</div>'
 sheet('Goals & habits','<div class="between">'+round('chevron-left',"goalWeek('"+shift(end,-7)+"')")+'<b>'+nice(dates[0],{month:'short',day:'numeric'})+' – '+nice(end,{month:'short',day:'numeric'})+'</b>'+round('chevron-right',"goalWeek('"+shift(end,7)+"')")+'</div><div class="weekLine"><small>Goal</small>'+dates.map(d=>'<small>'+date(d).getDate()+'</small>').join('')+'</div>'+
 data[0].map(([name],i)=>grid(name,data.map(r=>r[i][1]>=r[i][2]),['metrics()','settings()','settings()','go(6)'][i])).join('')+
 (db.habits||[]).map((h,i)=>{
  const done=new Set(h.done)
  let n=0,d=end>today()?today():end
  if(d===today()&&!done.has(d))d=shift(d,-1)
  while(done.has(d)){n++;d=shift(d,-1)}
  return grid(h.name,dates.map(v=>done.has(v)),'habitForm('+i+')',n+' day streak')
 }).join('')+
 '<small>The rings show average progress toward four current goals, each capped at 100%. Tap a day to open it or a habit name to edit. An unfinished day keeps yesterday’s streak until midnight.</small>'+btn('Add habit','habitForm()','soft')+btn('Weekly review','weekSummary()','primary'))
}
function pastEntries(kind){
 return Object.keys(db.days).filter(d=>d<day&&get(d)[kind]?.length).sort().reverse()
}
function repeatLastMeal(){
 const source=[day,...pastEntries('food')].find(date=>get(date).food.some(row=>meals.includes(row.meal)))
 if(!source)return copyMenu()
 const last=get(source).food.findLast(row=>meals.includes(row.meal))
 copyMenu(source,last.meal)
}
function copyMenu(source=pastEntries('food')[0],preselect=null){
 if(!source)return sheet('Copy a meal','<p>Log food on an earlier day to copy it here.</p>'+btn('Log food','addFood()','primary'))
 const rows=get(source).food
 const dates=source===day?[day,...pastEntries('food')]:pastEntries('food')
 sheet('Copy a meal',select('fromMealDay','From',dates,source)+'<small>Adding to '+nice(day)+'. Select the items to copy.</small>'+
 meals.map((m,j)=>rows.some(x=>x.meal===m)?'<div class="between"><h3>'+m+'</h3>'+link('Select meal','pickMeal('+j+')')+'</div>'+rows.map((x,i)=>x.meal===m?'<label class="mealPick"><input type="checkbox" value="'+i+'" data-meal="'+j+'"><b class="fill">'+esc(x.name)+'</b>'+fmt(x.kcal)+' kcal · '+fmt(x.p)+'P / '+fmt(x.c)+'C / '+fmt(x.f)+'F g</label>':'').join(''):'').join('')+
 select('mealTarget','Destination',['Original meals',...meals],'Original meals')+btn('Copy selected','copySelected()','primary'))
 if(preselect)pickMeal(meals.indexOf(preselect))
 $('#fromMealDay').onchange=()=>copyMenu(val('fromMealDay'))
}
function pickMeal(j){
 const boxes=[...dlg.querySelectorAll('[data-meal="'+j+'"]')],on=boxes.some(x=>!x.checked)
 boxes.forEach(x=>x.checked=on)
}
function copySelected(){
 const src=get(val('fromMealDay')).food,target=$('#mealTarget').selectedIndex
 const items=[...dlg.querySelectorAll('.mealPick input:checked')].map(b=>{
  const {name,meal,kcal,p,c,f}=src[b.value]
  return {name,meal:target?meals[target-1]:meal,kcal,p,c,f}
 })
 if(!items.length)return alert('Select food to copy.')
 if(items.some(x=>D().food.some(y=>x.name===y.name&&x.meal===y.meal))&&!confirm('Some items are already logged for this meal. Add them again?'))return
 appendFoodWithUndo(items,items.length+' items copied')
}
function nextAction(){
 if(day!==today())return ''
 const row=(icon,name,description,action)=>btn('<span class="symbol">'+I(icon)+'</span><span class="fill"><b>'+esc(name)+'</b><br><small>'+esc(description)+'</small></span>'+I('chevron-right'),action,'card left full')
 const r=study().run,draft=get(day).replay
 if(r)return row('timer',r.rest?'Break':r.subject,'Return to the focus timer','go(6)')
 if(draft)return row('dumbbell','Resume workout',draft.rows.filter(x=>x.done).length+' of '+draft.rows.length+' sets checked off','go(2);replaySheet()')
 const tasks=listFor('tasks'),due=tasks.filter(t=>!t.done&&t.due<=day).sort((a,b)=>a.due.localeCompare(b.due))[0]
 if(due)return row('book-open',due.name,(due.due===day?'Due today':'Overdue')+' · '+due.minutes+' min · Review task','go(6);taskEdit('+tasks.indexOf(due)+')')
 const count=dueCards().length
 return count?row('book-open','Revision cards',count+' due for review','go(6);cardsSheet()'):''
}
