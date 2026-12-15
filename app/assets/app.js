const $=s=>document.querySelector(s), main=$('main'),dlg=$('dialog'),nav=$('nav')
const esc=s=>String(s??'').replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;').replaceAll("'","&#39;")
const I=n=>icons[n]||'',btn=(label,action,c='')=>`<button class="${c}" onclick="${esc(action)}">${label}</button>`,round=(icon,fn)=>btn(I(icon),fn,'round'),link=(label,fn)=>btn(label,fn,'link')
const input=(id,title,v='',type='number',extra='')=>`<label>${title}<input id="${id}" type="${type}" value="${esc(v)}" ${type==='number'?'min="0" step="any"':''} ${extra}></label>`
const select=(id,title,arr,v)=>`<label>${title}<select id="${id}">${arr.map(x=>`<option ${x===v?'selected':''}>${esc(x)}</option>`).join('')}</select></label>`
const val=id=>$('#'+id).value.trim(),num=id=>Math.max(0,+val(id)||0),fmt=n=>Math.round(n).toLocaleString('en-US')
const date=d=>new Date(d+'T12:00:00'),key=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-'),today=()=>key(new Date()),shift=(d,i)=>{let a=date(d);a.setDate(a.getDate()+i);return key(a)},nice=(d,options={weekday:'short',month:'short',day:'numeric'})=>date(d).toLocaleDateString('en-US',options)
let day=today(),page=0,db=JSON.parse(localStorage.pace||'null')||{days:{},goals:{kcal:2100,p:120,c:250,f:70,water:2000,steps:8000},mode:'Firm',model:liteModel},sessionKey=keyRing.current(),toastTime
if(!db.model||(!db.modelVersion&&db.model==='gemini-flash-latest'))db.model=liteModel
db.modelVersion=1
loadCustomExercises()
const get=d=>db.days[d]||{food:[],logs:[],water:0},D=()=>db.days[day]??=(get(day)),save=()=>{localStorage.pace=JSON.stringify(db);publishDashboard()}
function toast(s){$('#toast').textContent=s;clearTimeout(toastTime);toastTime=setTimeout(()=>$('#toast').textContent='',3600)}
function closeSheet(){paceMotion.cancelCard();paceMotion.cancelDismiss();photo="";selectedImage=null;if(pending&&!pending.chat)pending.discard=true;dlg.close();dlg.innerHTML=''}
function sheet(title,body,{morph=false,prepare,retain}={}){
 paceMotion.cancelCard()
 const opened=dlg.open,same=dlg.querySelector('h2')?.innerHTML===title
 const markup=`<div class="stack"><div class="between"><h2>${title}</h2>${btn(I('x'),'paceMotion.dismiss()','clear')}</div>${body}</div>`
 if(retain){
  retain.inert=true
  retain.classList.add('parkedSheet')
  dlg.insertAdjacentHTML('afterbegin',markup)
 }else dlg.innerHTML=markup
 prepare?.()
 if(!opened)dlg.showModal()
 if(opened&&dlg.scrollTop)dlg.scrollTop=0
 paceMotion.panel(opened,same,morph)
}
dlg.oncancel=e=>{e.preventDefault();paceMotion.dismiss()}
dlg.onclick=e=>{if(e.target===dlg&&e.clientY<dlg.getBoundingClientRect().top)paceMotion.dismiss()}
function backPage(){if(dlg.open)paceMotion.dismiss();else if(page)go(0);else return false;return true}
function commit(msg){save();closeSheet();render();if(msg)toast(msg)}
function go(i){if(i===6)deskTab=0;page=i;closeSheet();render();window.scrollTo(0,0)}
function choose(d){day=d;go(page);autoSyncHealthDay(d)}
const total=(k,d=day)=>get(d).food.reduce((a,x)=>a+x[k],0)
const bar=(n,t,c='var(--blue)')=>`<div class="bar"><i style="width:${Math.min(n/t*100,100)}%;background:${c}"></i></div>`
const head=(t,a='',fn='')=>`<div class="between"><h2>${t}</h2>${a?link(a,fn):''}</div>`
function week(){
 let start=shift(day,-((date(day).getDay()+6)%7))
 return `<div class="week">${Array.from({length:7},(_,i)=>{let d=shift(start,i);return btn(`<small>${nice(d,{weekday:'short'})}</small>${date(d).getDate()}`,`choose('${d}')`,d===day?'selected':'')}).join('')}</div>`
}
function calendar(){sheet('Choose day',input('date','Journal date',day,'date')+btn('Open day',"if(val('date'))choose(val('date'))",'primary')+btn('Today','choose(today())','soft'))}
const tabs=['Today','Food','Train','Plan','Trends','Tools','Focus','More','Coach']
function more(){
 return head('Plan & review')+menuRows([['list-checks','Goals & habits','goalWeek()'],['chart-no-axes-column','Lift progress','progressSheet()'],['calendar-days','Weekly plan','go(3)'],['activity','Weekly review','weekSummary()'],['chart-no-axes-column','Trends','go(4)'],['scale','Measurements & photos','bodyReview()'],['flame','My challenge','challengeSheet()']])+
 head('Shortcuts')+menuRows([['alarm-clock','Block distractions','go(6);deskTab=4;render()'],['list-checks','Tools','go(5)'],['camera','Photo journal','journal()'],['settings','Settings','settings()']])
}
function menuRows(rows){
 return '<div class="card">'+rows.map(([icon,title,action])=>btn(I(icon)+'<span class="fill">'+title+'</span>'+I('chevron-right'),action,'full left item')).join('')+'</div>'
}
function render(){
 const chatPosition=coachScrollPosition()
 nav.innerHTML=navigationTabs.map(i=>btn(I(['house','utensils','dumbbell','calendar-days','chart-no-axes-column','list-checks','timer','settings','wand-sparkles'][i])+tabs[i],`go(${i})`,(page>=3&&page<=5?7:page)===i?'on':'')).join('')
 main.innerHTML=`<div class="stack">${page===8?'':`<header class="between"><div class="brand"><i class="logo"></i>Pace</div><div class="row">${page===2||page>=6?'':btn(nice(day)+I('calendar-days'),'calendar()','clear small')}${round('settings','settings()')}</div></header>`}${pageHeading()}${[home,food,train,planner,trends,tools,focusPage,more,coachChatPage][page]()}</div>`
 arrangePage()
 paceMotion.renderPage()
 tick()
 activateCoachChat(chatPosition)
}
function energy(){
 let g=db.goals,n=total('kcal'),pct=Math.round(n/g.kcal*100)
 return `<section class="hero"><div class="between"><div><div class="tag">Calories ${g.kcal>=n?'left':'over'}</div><div class="num">${fmt(Math.abs(g.kcal-n))}</div><div class="small">${fmt(n)} of ${fmt(g.kcal)} kcal</div></div><div class="arc"><svg viewBox="0 0 120 120"><g transform="rotate(-90 60 60)" fill="none" stroke-width="10"><circle cx="60" cy="60" r="52" stroke="#ffffff35"/><circle cx="60" cy="60" r="52" stroke="#d4fb72" stroke-dasharray="${Math.min(n/g.kcal,1)*326.73} 328"/><circle cx="60" cy="60" r="52" stroke="#2445ed" stroke-width="12" stroke-dasharray="1.3 5.507"/></g><circle cx="60" cy="8" r="5" fill="#d4fb72" transform="rotate(${Math.min(1,n/g.kcal)*360} 60 60)"/></svg><div><span class="big">${pct}%</span><small class="small">of goal</small></div></div></div><div class="line"></div><div class="grid three">${['p','c','f'].map((k,i)=>`<div><div class="small">${['Protein','Carbs','Fat'][i]}</div><b>${Math.round(total(k))}</b><small class="small"> / ${g[k]}g</small>${bar(total(k),g[k],['#d4fb72','#ffb890','#91dcff'][i])}</div>`).join('')}</div></section>`
}
function home(){
 return dailyPanel()+nextAction()+reminder()+`<div class="grid">${btn(I('plus')+' Log food','addFood()','dark')}${btn(I('dumbbell')+' Train','go(2)','primary')}</div>
 ${energy()}
 <div class="grid">${coachButton('Pace coach')}${btn(I('scan-line')+' Scan meal',"ai('meal')",'soft')}</div>
 ${btn(I('camera')+' Photos','journal()','soft')}
 ${db.challenge?btn(I('flame')+'<span class="fill">'+esc(db.challenge.kind)+' challenge</span>'+fmt(challengeValue(db.challenge.kind,day))+' / '+fmt(db.challenge.goal),'challengeSheet()','full left card'):''}
 ${head(day===today()?'Today’s session':'Session','View plan','go(3)')}${workCard()}${head('Daily check-in','Edit','checkin()')}${wellness()}${btn('Measurements & progress','bodyReview()','soft')}
 ${fixed(day)?btn('Open fixed diet','go(1)','soft'):''}`
}
function water(){sheet('Hydration',`<div class="big">${fmt(D().water)} ml</div><div class="grid three">${[150,250,500].map(n=>btn('+'+n,`addWater(${n})`,'soft')).join('')}</div>`+input('ml','Custom amount (ml)',250)+btn('Add water',"addWater(num('ml'))",'primary')+btn('Subtract amount',"addWater(-num('ml'))",'warn'))}
function addWater(n){D().water=Math.max(0,D().water+n);commit('Water updated')}
function reminder(){
 let prev=shift(day,-1),d=get(prev)
 if(day!==today()||!d.plan||!d.plan.min||d.status||D().dismissed===prev)return ''
 return `<div class="card stack"><b>${db.mode==='Firm'?'Yesterday’s commitment is still open.':'How did yesterday go?'}</b><p>${esc(d.plan.name)} has no completion logged. Check it off, reschedule or record a skip.</p><div class="between">${link('Review session',`choose('${prev}');session()`)}${link('Dismiss',`D().dismissed='${prev}';commit()`)}</div></div>`
}
const healthMetrics=[['steps','Steps'],['active','Active kcal'],['km','Distance (km)'],['minutes','Exercise (min)']]
const healthAttempts=new Map(),healthVersions=new Map()
const HEALTH_REFRESH_MS=120000
function healthState(){return window.Phone?.healthConnectState?.()||'unsupported'}
function autoHealthEnabled(){return db.healthAutoSync!==false}
function autoSyncHealthDay(d){
 if(!autoHealthEnabled()||document.hidden||d>today()||get(d).healthImportPaused)return
 if((healthAttempts.get(d)||0)+HEALTH_REFRESH_MS>Date.now())return
 if(healthState()!=='connected'||!window.Phone?.autoSyncHealth)return
 healthAttempts.set(d,Date.now())
 Phone.autoSyncHealth(d)
}
function refreshHealthConnect(includeRecent=false){
 const current=today()
 autoSyncHealthDay(current)
 if(includeRecent)autoSyncHealthDay(shift(current,-1))
 if(day!==current)autoSyncHealthDay(day)
 updateHealthPanel()
}
function setHealthAutoSync(on){
 db.healthAutoSync=on
 save()
 if(on){healthAttempts.clear();refreshHealthConnect(true)}
 updateHealthPanel()
}
function healthStatus(d){
 const state=healthState()
 if(state==='unsupported')return 'Health Connect sync is available on Android 14 and later.'
 if(state==='permission')return 'Tap Sync Health Connect to grant access.'
 if(!autoHealthEnabled())return 'Auto-sync is off. You can sync manually.'
 if(get(d).healthImportPaused)return 'Auto-sync is paused for this date. Sync manually to resume.'
 const stamp=get(d).healthSyncedAt
 const when=stamp?'Last refreshed '+new Date(stamp).toLocaleString([], {month:'short',day:'numeric',hour:'numeric',minute:'2-digit'})+'. ':''
 return when+'Refreshes while Pace is open.'
}
function healthRows(d){
 const h=get(d).health||{}
 return healthMetrics.map(([k,label])=>{
  const value=k==='km'?h.km?.toFixed(2):h[k]
  return '<div class="between">'+label+'<b>'+esc(value??'—')+'</b></div>'
 }).join('')
}
function updateHealthPanel(){
 const status=$('#healthStatus'),totals=$('#healthTotals')
 if(status)status.textContent=healthStatus(day)
 if(totals)totals.innerHTML=healthRows(day)
}
function metrics(){
 sheet('Activity',`<p class="small">Read activity totals from Health Connect. A manual step correction takes priority until you clear it.</p>
 ${toggle('healthAutoSync','Auto-sync Health Connect',autoHealthEnabled())}
 <small id="healthStatus" aria-live="polite">${esc(healthStatus(day))}</small>
 <div class="stack" id="healthTotals">${healthRows(day)}</div>
 ${btn(I('refresh-cw')+' Sync Health Connect',"if(window.Phone?.sync){closeSheet();toast('Syncing…');Phone.sync(day,false)}else alert('Available in the Android app')",'primary')}
 ${link('Request all four activity metrics',"if(window.Phone?.sync){closeSheet();Phone.sync(day,true)}else alert('Available in the Android app')")}
 ${input('stepTarget','Daily step goal',db.goals.steps)}${input('steps','Pace correction · '+nice(day),D().override??'','number','placeholder="Use synced or manual count"')}${btn('Save steps','saveSteps()','soft')}${coachButton('Change with coach','steps')}${D().health?btn('Remove imported totals','removeHealthTotals()','warn'):''}`)
 $('#healthAutoSync').onchange=event=>setHealthAutoSync(event.target.checked)
}
function removeHealthTotals(){
 delete D().health
 delete D().healthSyncedAt
 D().healthImportPaused=true
 commit()
}
function syncResult(data){applyHealthResult(data,false)}
function healthAutoResult(data){applyHealthResult(data,true)}
function applyHealthResult(data,automatic){
 let result
 try{result=JSON.parse(data)}
 catch{if(!automatic)toast(data);return}
 const {day:dateKey,sequence}=result||{}
 if(!/^\d{4}-\d{2}-\d{2}$/.test(dateKey)||dateKey>today())return
 if(automatic&&(!autoHealthEnabled()||get(dateKey).healthImportPaused))return
 if(Number.isFinite(sequence)){
  if(sequence<(healthVersions.get(dateKey)||0))return
  healthVersions.set(dateKey,sequence)
 }
 const totals={day:dateKey}
 for(const [k] of healthMetrics)if(Number.isFinite(result[k])&&result[k]>=0)totals[k]=result[k]
 const existing=get(dateKey),hasTotals=Object.keys(totals).length>1
 const changed=JSON.stringify(existing.health)!==JSON.stringify(totals)
 if(!automatic||hasTotals||existing.health){
  const entry=db.days[dateKey]??=existing
  entry.health=totals
  entry.healthSyncedAt=Date.now()
  if(!automatic)delete entry.healthImportPaused
  save()
 }
 healthAttempts.set(dateKey,Date.now())
 if(changed&&(!automatic||hasTotals||existing.health))render()
 updateHealthPanel()
 if(!automatic)toast(hasTotals?'Activity synced':'No shared records for this day')
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden)refreshHealthConnect(true)})
window.setTimeout(()=>refreshHealthConnect(true),0)
window.setInterval(()=>refreshHealthConnect(),HEALTH_REFRESH_MS)
function checkin(){let d=D();sheet('Daily check-in',input('sleep','Sleep (hours)',d.sleep)+input('weight','Weight (kg)',d.weight)+select('mood','Energy',['Unrated','Low','Steady','High'],d.mood)+`<textarea id="note" placeholder="How do you feel?">${esc(d.note)}</textarea>`+btn('Save check-in',"Object.assign(D(),{sleep:Math.min(24,num('sleep')),weight:num('weight'),mood:val('mood'),note:val('note')});commit()",'primary'))}
function wellness(){let d=D();return `<div class="card stack"><div class="between">${[['moon',d.sleep?d.sleep+' h':'Sleep'],['scale',d.weight?d.weight+' kg':'Weight'],['zap',d.mood||'Energy']].map(([i,t])=>`<span class="row small">${I(i)}${t}</span>`).join('')}</div>${d.note?`<p>${esc(d.note)}</p>`:''}</div>`}

const foods=[
['Egg · large',72,6,0.4,5],['Oats · 40 g dry',152,5,27,3],['Banana · medium',105,1,27,0.4],['Greek yogurt · plain nonfat 170 g',100,17,6,0],['Chicken breast · cooked 100 g',165,31,0,4],['White rice · cooked 1 cup',205,4,45,0.4],['Apple · medium',95,0.5,25,0.3],['Avocado · 100 g',160,2,9,15],['Whole milk · 1 cup',149,8,12,8],['Wheat toast · 1 slice',80,4,14,1],['Peanut butter · 2 tbsp',190,7,7,16],['Salmon · cooked 100 g',206,22,0,12],['Firm tofu · 100 g',144,17,3,9],['Lentils · cooked 1 cup',230,18,40,1],['Roti · 1 medium',110,3,21,2],['Almonds · 28 g',164,6,6,14],['Olive oil · 1 tbsp',119,0,0,14],['Broccoli · cooked 100 g',35,2,7,0.4],['Coffee · black 1 cup',2,0,0,0],['Orange · medium',62,1,15,0],['Chickpeas · cooked 1 cup',269,15,45,4],['Potato · baked 180 g',168,5,38,0],['Paneer · 100 g',265,18,2,21],['Pasta · cooked 1 cup',220,8,43,1]
].map(([name,kcal,p,c,f])=>({name,kcal,p,c,f}))
const meals=['Breakfast','Lunch','Dinner','Snacks']
function food(){return libButton(true)+btn(I('calendar-days')+' Copy a meal','copyMenu()','soft full')+energy()+'<div class="grid">'+btn(I('salad')+' Plan meals','mealWizard()','soft')+btn(I('book-open')+' Recipes','kitchenSheet()','soft')+'</div>'+dietCard()+`<div class="grid">${btn('+ Log food','addFood()','dark')}${btn(I('camera')+' Estimate',"ai('meal')",'soft')}</div>`+meals.map((m,i)=>`<section class="card mealCard"><div class="between"><h3 class="row">${I(['coffee','sandwich','utensils','apple'][i])}${m}</h3><div class="row small">${fmt(D().food.filter(x=>x.meal===m).reduce((s,x)=>s+x.kcal,0))} kcal ${btn(I('plus'),`addFood(${i})`,'clear')}</div></div>${D().food.map((x,j)=>x.meal===m?actionRow(foodRow(x,`editFood(D().food[${j}],${j})`),x.name,[['Edit',`editFood(D().food[${j}],${j})`],['Delete',`deleteFood(${j})`,true]]):'').join('')}</section>`).join('')+btn(I('wand-sparkles')+' Suggest my next meal',"ai('recipe')",'primary')+btn('Log water','water()','soft')}
function foodRow(x,fn){return btn(foodThumb(x.name)+`<span class="fill">${esc(x.name)}</span><small>${fmt(x.kcal)} kcal</small>${I('chevron-right')}`,fn,'full left item')}
let options=[],recentFoodNames=new Set(),mealIndex=0
function addFood(i=[0,0,1,1,2,2,3][Math.floor(new Date().getHours()/4)]){
 mealIndex=i
 let recent=Object.keys(db.days).sort().reverse().flatMap(d=>get(d).food.slice().reverse())
 recentFoodNames=new Set(recent.map(x=>x.name))
 const unique=new Map()
 for(const item of [...recent,...foods,...foodExtras()])if(!unique.has(item.name))unique.set(item.name,item)
 options=[...unique.values()]
 sheet('Log food',libButton(true)+`<div class="grid">${btn('Custom food','editFood({})','dark')}${btn(I('camera')+' Estimate',"ai('meal')",'soft')}</div><input type="search" oninput="filterFood(this.value)" placeholder="Search foods, e.g. roti or दाल"><div id="foodShortcuts"></div><div id="foodlist"></div>`);filterFood('')
}
function filterFood(s){
 const opt=smartSearch.rank(options.map((x,j)=>({x,j})),s,'dish',r=>r.x.name)
 const idle=!s.trim(), recent=idle?opt.filter(({x})=>recentFoodNames.has(x.name)).slice(0,8):[]
 const visible=idle?opt.filter(({x})=>!recentFoodNames.has(x.name)):opt
 const row=({x,j})=>foodRow(x,`editFood(options[${j}])`)
 $('#foodShortcuts').innerHTML=idle?btn('Repeat last meal','repeatLastMeal()','soft full'):''
 $('#foodlist').innerHTML=(idle?
  (recent.length?'<h3>Recent foods</h3>'+recent.map(row).join(''):'')+'<h3>Suggested foods</h3>':'')+visible.map(({x,j})=>foodRow(x,`editFood(options[${j}])`)).join('')
 if(s.trim()){
  const matches=smartSearch.rank(dishIndex,s,'dish',r=>dishes[r.i][1])
  if(matches.length)$('#foodlist').insertAdjacentHTML('beforeend','<h3>Food library</h3>'+matches.slice(0,10).map(({i})=>btn(dishArt(i)+'<span class="fill">'+esc(dishes[i][1])+'<br><small>'+fmt(dishes[i][2])+' kcal / 100 g</small></span>'+I('chevron-right'),'library={type:"dish",q:'+JSON.stringify(s)+',group:"All",limit:20,scroll:0};dishDetail('+i+')','full left item catalogItem')).join(''))
 }
 if(!$('#foodlist').children.length)$('#foodlist').textContent='Try a custom food.'
}
function editFood(x,j=-1){
 sheet(j<0?'Review serving':'Edit entry',select('meal','Meal',meals,j<0?meals[mealIndex]:x.meal)+input('name','Food and portion',x.name,'text')+`<div class="grid">${input('kcal','Calories (kcal)',x.kcal)}${input('count','Servings',1)}</div><div class="grid three">${input('p','Protein (g)',x.p)}${input('c','Carbs (g)',x.c)}${input('f','Fat (g)',x.f)}</div><small>Estimates vary by recipe and serving. Check the portion before saving.</small>`+btn('Save food',`storeFood(${j})`,'primary')+(j<0?'':btn('Delete entry',`deleteFood(${j})`,'warn')))
}
function deleteFood(index){
 const entry=D().food[index]
 if(entry&&confirm('Delete '+entry.name+' from this diary?')){
  D().food.splice(index,1)
  commit('Food deleted')
 }
}
function storeFood(j){let x={slot:D().food[j]?.slot,meal:val('meal'),name:val('name')},n=num('count')
 if(!x.name||!n||!val('kcal')||num('kcal')*n>100000)return alert('Enter a name, calories and serving size.')
 for(let k of ['kcal','p','c','f'])x[k]=Math.round(num(k)*n*10)/10
 if(n!==1)x.name=n+' × '+x.name
 if(j<0)return appendFoodWithUndo([x],'Food saved')
 D().food[j]=x;commit('Food saved')}
let foodUndo
function appendFoodWithUndo(items,message){
 const date=day
 D().food.push(...items)
 commit(message)
 foodUndo={date,items}
 $('#toast').append(' ',Object.assign(document.createElement('button'),{textContent:'Undo',onclick:undoFoodAdd}))
 clearTimeout(toastTime)
 toastTime=setTimeout(()=>{$('#toast').textContent='';foodUndo=null},9000)
}
function undoFoodAdd(){
 if(!foodUndo)return
 const {date,items}=foodUndo
 foodUndo=null
 const entry=get(date)
 entry.food=entry.food.filter(item=>!items.includes(item))
 save()
 render()
 toast('Food added just now was removed')
}
const routines=[
 ['Full body',20,'Strength','Chair squats|Wall push-ups|Glute bridges|Bird dogs|Calf raises'],
 ['Easy miles',25,'Cardio','Walk briskly|Easy jog|Walk at a comfortable pace|Easy jog|Slow walk'],
 ['Core control',12,'Strength','Dead bugs|Knee plank|Bird dogs|Glute bridges'],
 ['Mobility flow',10,'Mobility','Shoulder rolls|Cat-cow|Hip circles|Ankle circles|Gentle side bends'],
 ['Upper body',16,'Strength','Wall push-ups|Light dumbbell rows|Biceps curls|Wall slides'],
 ['Leg day',18,'Strength','Chair squats|Low step-ups|Calf raises|Glute bridges|Supported lunges|Side steps'],
 ['Power walk',15,'Cardio','Warm-up walk|Brisk walk|Easy walk'],
 ['Recovery',0,'Rest','Take a rest day']
]
routines.push(...gymPrograms)
pantry.push(...dishes.map(([,n,k,p,c,f])=>[n,k,p,c,f]))
function plan(d=day){
 const entry=get(d)
 if(entry.plan)return entry.plan
 if(entry.hideSuggestion)return {name:'No workout planned',type:'Rest',min:0,moves:[]}
 return routine([7,0,1,3,4,5,6][date(d).getDay()])
}
const art=`<svg viewBox="0 0 175 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g transform="skewX(-23)" fill="#bee65a"><path d="M94 0h24v180H94zM129 0h24v180h-24zM164 0h24v180h-24z"/></g><g transform="rotate(-24 88 90)"><rect x="8" y="83" width="161" height="14" rx="4" fill="#323747"/><path d="M55 84h63v5H55z" fill="#9196a4"/><g fill="#151821"><rect x="18" y="56" width="22" height="68" rx="6"/><rect x="37" y="42" width="25" height="96" rx="7"/><rect x="116" y="42" width="25" height="96" rx="7"/><rect x="138" y="56" width="22" height="68" rx="6"/></g><path d="M43 47v85M24 61v58M122 47v85M146 61v58" stroke="#393e4e" stroke-width="6"/><path d="M56 51v16M135 51v16" stroke="#d4fb72" stroke-width="3"/></g></svg>`
function workCard(){
 let p=plan(),s=D().status
 return `<div class="work">${art}<div class="tag">${p.min?p.type+' · '+p.min+' min':'Recovery'}</div><h2>${esc(p.name)}</h2><div style="height:12px"></div>${btn(s==='done'?I('check')+' Complete':s==='skip'?'Revisit':p.min?I('play')+(D().timer?' Log exercises':' Start workout'):'View day',p.min&&s!=='done'?'startWorkout()':'session()','dark')}</div>`+(s==='skip'?`<div class="card stack"><b>${db.mode==='Firm'?'You skipped a commitment. Own the next step.':'Plans change. Pick a fresh time.'}</b><p>Rest if you need it, or move this session to another day.</p>${btn('Reschedule','movePlan()','soft')}</div>`:'')
}
function foodRowActivity(x,i){return btn(`<span class="fill">${esc(x.name)}<br><small>${esc(x.notes)}</small></span>${x.min} min ${I('pencil')}`,`logActivity(${i})`,'item full left')}
function logActivity(i=-1){let x=D().logs[i]||{};sheet('Activity log',input('activity','Activity',x.name,'text')+input('minutes','Minutes',x.min)+input('notes','Sets, reps, load or distance',x.notes,'text')+btn('Save activity',`record(${i})`,'primary')+(i<0?'':btn('Delete',`if(D().logs[${i}].planned)delete D().status;D().logs.splice(${i},1);commit()`,'warn')))}
function record(i){if(!val('activity')||!num('minutes'))return alert('Add activity and duration');D().logs[i<0?D().logs.length:i]={...D().logs[i],name:val('activity'),min:num('minutes'),notes:val('notes')};commit()}
function assign(p){delete D().hideSuggestion;D().plan=p;delete D().status;delete D().timer;D().logs.forEach(x=>delete x.planned);commit('Session scheduled')}
function movePlan(){sheet('Reschedule',input('when','Move workout to',shift(day,1),'date')+`<small>Swaps the two planned sessions. Completed sessions stay in place.</small>`+btn('Swap sessions','swap()','primary'))}
function swap(){let d=val('when');if(!d||d===day||get(d).status||get(d).timer)return alert('Pick a different, unstarted day');let p=plan();D().plan=plan(d);delete D().status;delete D().timer;day=d;assign(p)}

const cues={
 'Chair squats':'Stand in front of a stable chair. Sit back slowly, tap the seat and stand.',
 'Wall push-ups':'Hands on the wall at chest height. Bend your elbows, then press away.',
 'Glute bridges':'Lie on your back with knees bent. Lift your hips without arching your back.',
 'Bird dogs':'From hands and knees, extend opposite arm and leg. Switch sides slowly.',
 'Calf raises':'Hold a steady support. Lift your heels, pause and lower slowly.',
 'Dead bugs':'Lie on your back, knees bent above hips. Slowly lower opposite arm and heel. Alternate.',
 'Knee plank':'Rest on forearms and knees. Keep a straight line from shoulders to knees. Hold 10–20 seconds.',
 'Light dumbbell rows':'Hinge at your hips, keep your back neutral and pull light weights toward your ribs.',
 'Biceps curls':'Keep elbows by your sides. Curl weights up and lower slowly.',
 'Wall slides':'Stand against a wall and slide your arms up only as far as comfortable.',
 'Low step-ups':'Step onto a stable low step, then back down. Alternate leading legs.',
 'Supported lunges':'Hold a sturdy support. Step back and bend both knees a little. Alternate sides.',
 'Side steps':'Keep knees soft and take controlled steps to each side.'
}
function session(){
 let p=plan(),entry=D(),t=entry.timer??{elapsed:0,checked:[]}
 if(entry.status==='done'){
  const checked=entry.workoutCompletion?.checked||[]
  sheet(esc(p.name),'<small>Completed workout</small>'+
   '<ol>'+p.moves.map((name,i)=>'<li>'+esc(name)+(checked.includes(i)?' · Done':'')+'</li>').join('')+'</ol>'+
   moveGuides(p)+btn('Close','closeSheet()','soft'))
  return
 }
 sheet(esc(p.name),`<small>${p.min?p.min+' minutes · '+(p.type==='Strength'?'Try 6–10 controlled reps per move. Repeat at your pace.':p.type==='Cardio'?'Split your time evenly across the intervals.':'Move at your own pace.')+' Rest as needed.':'Recovery day'}</small>${p.min?`<div class="between"><div id="time" class="num"></div>${btn(I(t.start?'pause':'play')+(t.start?'Pause':'Start'),D().timer?'toggleTimer()':'startWorkout()','dark')}</div>`:''}
 ${p.min?btn(I('dumbbell')+' Log sets & rest','setsSheet("",true)','soft'):''}
 ${moveGuides(p)}<div>${p.moves.map((m,i)=>btn(I(t.checked.includes(i)?'check':'plus')+`<span class="fill">${esc(m)}${Object.hasOwn(cues,m)?'<br><small>'+cues[m]+'</small>':''}</span>`,`toggleMove(${i})`,t.checked.includes(i)?'full left soft':'full left')).join('')}</div>
 ${D().status==='done'?btn('Completed '+I('check'),'closeSheet()','soft'):btn('Mark complete','finish()','primary')}
 ${D().status!=='done'&&p.min?`<div class="grid">${btn('Reschedule','movePlan()','soft')}${btn('Skip session',"D().status='skip';delete D().timer;commit()",'warn')}</div>`:''}${btn('Change workout','go(2);chooseWorkout()','link')}`)
 tick()
}
function seconds(){let t=D().timer||{elapsed:0};return Math.floor((t.elapsed+(t.start?Date.now()-t.start:0))/1000)}
function tick(){
 const targets=document.querySelectorAll('#time,#workoutElapsed')
 if(!targets.length)return
 const s=seconds(),value=Math.floor(s/60)+':'+String(s%60).padStart(2,'0')
 targets.forEach(target=>{if(target.textContent!==value)target.textContent=value})
}
setInterval(tick,500)
function toggleTimer(){D().plan??=plan();let t=D().timer??={elapsed:0,checked:[]};if(t.start){t.elapsed+=Date.now()-t.start;delete t.start}else t.start=Date.now();save();session()}
function toggleMove(i){D().plan??=plan();let t=D().timer??={elapsed:0,checked:[]};t.checked=t.checked.includes(i)?t.checked.filter(j=>j!==i):[...t.checked,i];const scroll=dlg.scrollTop;save();session();dlg.scrollTop=scroll;paceMotion.pop(dlg.querySelectorAll('[onclick^="toggleMove("]')[i]?.querySelector('svg'))}
function finish(){
 if(day>today())return alert('This session is in the future.')
 const entry=D()
 if(entry.status==='done')return
 const workout=plan(),elapsed=seconds()
 if(workout.min){
  const min=elapsed?Math.max(1,Math.round(elapsed/60)):workout.min
  entry.logs.push({name:workout.name,min,notes:'Planned workout',planned:true})
 }
 entry.plan??=workout
 if(entry.timer)entry.workoutCompletion={id:entry.timer.id,checked:[...entry.timer.checked]}
 else delete entry.workoutCompletion
 entry.status='done'
 delete entry.timer
 commit('Session complete')
}
function days(start,n=7){return Array.from({length:n},(_,i)=>shift(start,i))}
function planner(){
 let list=days(day),next=list.find(d=>get(d).menu)
 return `<div class="grid">${coachButton('Workout','workout')}${coachButton('Fixed diet','diet')}</div><div class="card stack"><div class="between"><h3>Next seven days</h3>${I('calendar-days')}</div><p class="small">Your starter week mixes strength, cardio and recovery. Build a personal week with Gemini or edit any day.</p>${btn(I('wand-sparkles')+' Build a plan',"ai('plan')",'primary')}</div>
 <div class="card">${list.map(d=>{let p=plan(d),x=get(d);return btn(`<div style="width:45px"><small>${nice(d,{weekday:'short'})}</small><div class="big">${date(d).getDate()}</div></div><div class="fill">${esc(p.name)}<br><small>${x.status==='done'?'Completed':x.status==='skip'?'Skipped':p.min?p.min+' min':'Rest'}${fixed(d)?' · Fixed diet':x.menu?' · Meal plan':''}</small></div>${I('chevron-right')}`,`dayPlan('${d}')`,'full left item')}).join('')}</div>${next?btn('Shopping list','shopping()','soft'):''}`}
function dayPlan(d){day=d;render();sheet(nice(d),workCard()+(fixed(d)?btn("View fixed diet","go(1)","soft"):"")+`<h3>Meal ideas</h3><textarea id="menu" placeholder="Breakfast, lunch, dinner…">${esc(D().menu)}</textarea>`+btn('Save meal ideas',"D().menu=val('menu');commit()",'soft')+btn('Choose workout','go(2);chooseWorkout()','dark'))}
function shopping(){let items=[...new Set(days(day).flatMap(d=>get(d).items||[]))];sheet('Shopping list',items.map((x,i)=>`<label class="row"><input style="width:22px;height:22px" type="checkbox" onchange="(db.bought??={})[this.value]=this.checked;save()" value="${esc(x)}" ${db.bought?.[x]?'checked':''}>${esc(x)}</label>`).join('')||'Build an AI plan to generate a grocery list.')}
let metric='Calories'
function trends(){
 let list=days(shift(day,-6)),series={'Calories':d=>total('kcal',d),'Protein (g)':d=>total('p',d),'Steps':stepsFor,'Water (ml)':d=>get(d).water,'Study (min)':studyMinutes,'Screen time (min)':d=>db.focus?.screen?.[d],'Training (min)':d=>get(d).logs.reduce((s,x)=>s+x.min,0),'Weight (kg)':d=>get(d).weight,'Sleep (h)':d=>get(d).sleep}
 series['Volume (kg)']=volume
 for(const [k,l] of Object.entries(bodyFields))series[l]=d=>get(d)[k]
 let a=list.map(d=>series[metric](d)||0),max=Math.max(1,...a)
 return btn("Progress review","bodyReview()","soft")+`<div class="card stack"><div class="between"><h3>Last 7 days</h3><small>${nice(list[0])} – ${nice(day)}</small></div>${select('metric','Measure',Object.keys(series),metric).replace('<select','<select onchange="metric=this.value;render()"')}<div class="bars">${a.map((x,i)=>`<div>${x?+x.toFixed(1):'–'}<i style="height:${x/max*95+2}px"></i>${nice(list[i],{weekday:'short'})}</div>`).join('')}</div><small>Average on days with a positive entry</small><div class="big">${+(a.reduce((s,x)=>s+x,0)/Math.max(1,a.filter(Boolean).length)).toFixed(1)} ${metric}</div></div>
 <div class="grid">${['done','skip'].map((s,i)=>`<div class="card"><div class="big">${list.filter(d=>get(d).status===s).length}</div>${i?'Skipped':'Completed'} sessions</div>`).join('')}</div>${btn('Review my week',"ai('review')",'primary')}${head('Check-in','Edit','checkin()')}${wellness()}${btn('Health Connect','metrics()','soft')}`
}
const systemAppearance=matchMedia('(prefers-color-scheme: dark)')
function appearance(){return ['System','Light','Dark'].includes(db.appearance)?db.appearance:'System'}
function applyAppearance(){
 const mode=appearance()
 const dark=mode==='Dark'||(mode==='System'&&systemAppearance.matches)
 document.documentElement.dataset.theme=dark?'dark':'light'
 window.Phone?.setAppearance?.(dark)
}
systemAppearance.addEventListener?.('change',applyAppearance)
applyAppearance()
function settings(){
 sheet('Settings',select('appearance','Appearance',['System','Light','Dark'],appearance())+`<h3>Daily goals</h3><small>Starter values are examples. Set your own targets.</small><div class="grid">${Object.entries(db.goals).map(([k,v],i)=>input(k,['Calories (kcal)','Protein (g)','Carbs (g)','Fat (g)','Water (ml)','Steps'][i],v)).join('')}</div>`+select('mode','Accountability',['Firm','Gentle'],db.mode)+select('aiProvider','AI provider',['Gemini','NVIDIA NIM'],aiProvider())+keyRing.form()+nvidiaSettings()+btn('Save settings','updateSettings()','primary')+btn('Health Connect','metrics()','soft')+btn('Home screen widgets','widgets()','soft')+btn('Evening reminder','eveningSettings()','soft')+`<p class="small">Logs stay on this device. AI requests send selected data to the provider you choose. Review estimates and training plans before using them. This is a wellness journal, not medical advice.</p>`+btn('Erase local history','erase()','warn'))
 $('#appearance').onchange=()=>{db.appearance=val('appearance');save();applyAppearance()}
 $('#aiProvider').onchange=()=>{
  if(val('aiProvider')==='NVIDIA NIM')$('#nvidiaSettings').open=true
 }
}
function updateSettings(){let ks=Object.keys(db.goals);if(ks.some(k=>!num(k))||!val('model'))return alert('Enter positive goals and a model name');if(!/^[a-zA-Z0-9.-]+$/.test(val('model')))return alert('Enter a valid Gemini model ID.');if(!validateNvidiaSettings()||!keyRing.apply()||!applyNvidiaSettings())return;ks.forEach(k=>db.goals[k]=num(k));db.model=val('model');db.mode=val('mode');commit('Settings saved')}
async function erase(){if(confirm('Permanently erase photos, logs and plans on this device?')){try{await photoOp('clear')}catch{return alert('Could not erase photo storage. Use Android app storage settings to clear Pace.')} window.Phone?.saveKey?.('');window.Phone?.saveNvidiaKey?.('');window.Phone?.dashboard?.('{}');window.Phone?.clearFocus?.();localStorage.removeItem("filters");localStorage.removeItem("pace");sessionKey='';location.reload()}}

let pending=null,photo='',proposal
const tasks={
 meal:['Estimate meal','Describe portions or select a food photo.','Estimate the entire meal. Include the assumed serving in the name and account for visible sides. Return {"name":"food and portion","kcal":number,"p":grams protein,"c":grams carbs,"f":grams fat}.'],
 plan:['Build a week','Goals, equipment, schedule, dietary needs and allergies','Plan 7 consecutive days starting on the specified date. Include recovery. Return {"days":[{"name":"short workout title","min":integer minutes or 0 for rest,"moves":["exercise with sets and reps or time"],"menu":"breakfast, lunch, dinner and snack suggestions with portions","items":["ingredient"]}]}.'],
 coach:['Ask your coach','Ask about training, habits or recovery…','Answer as a supportive fitness coach. Return {"text":"concise plain text answer"}.'],
 review:['Weekly review','What should your coach focus on?','Review the 7 days of journal totals. Zeros may mean missing logs. Give three specific observations and a realistic next step. Return {"text":"plain text"}.'],
 recipe:['Next meal','Ingredients, time, allergies, preferences…','Suggest a meal with ingredients, portions, instructions and estimated macros. Return {"text":"plain text recipe","name":"meal name","kcal":number,"p":number,"c":number,"f":number}.']
}
function ai(kind){
 if(pending)return toast('A request is in progress')
 toolAttachment=null
 photo=''
 const [title,hint]=tasks[kind],provider=aiProvider()
 sheet(title,`<textarea id="request" placeholder="${hint}"></textarea>${kind==='meal'?mealPhotoControls():''}
 ${provider==='NVIDIA NIM'?(nvidiaKey?'':input('api','NVIDIA NIM key · held for this session','','password','autocomplete="off"')):sessionKey?keyRing.selector():input('api','Google AI Studio key · held for this session','','password','autocomplete="off"')}
 ${kind==='coach'?panelConsent():''}<p class="small">Send your message${kind==='meal'?' and selected image':kind==='coach'?', goals and permitted records':', goals and '+(kind==='review'?'seven days of':'the selected day’s')+' food totals and manually logged workout minutes'} to ${provider==='Gemini'?'Google Gemini':provider}. Avoid personal details. AI can make mistakes.</p>
 ${btn(I('send')+' Send to '+provider,`sendAI('${kind}')`,'primary')}`)
}
function mealPhotoControls(){
 return '<div class="grid">'+btn(I('camera')+' Take photo', "$('#mealCamera').click()", 'soft')+
  btn('Upload photo', "$('#mealUpload').click()", 'soft')+'</div>'+
  '<input hidden id="mealCamera" class="mealPhotoInput" type="file" accept="image/*" capture="environment">'+
  '<input hidden id="mealUpload" class="mealPhotoInput" type="file" accept="image/*">'+
  '<img class="frame" id="preview" alt="Selected photo">'+
  '<small id="mealPhotoStatus" aria-live="polite"></small>';
}
async function encodeAiImage(file){
  const bitmap=await createImageBitmap(file)
  const canvas=document.createElement('canvas')
  const scale=Math.min(1,1024/Math.max(bitmap.width,bitmap.height))
  canvas.width=Math.max(1,Math.round(bitmap.width*scale))
  canvas.height=Math.max(1,Math.round(bitmap.height*scale))
  try{canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height)}
  finally{bitmap.close()}
  return canvas.toDataURL('image/jpeg',.82)
}
let photoRevision=0
async function resizePhoto(field){
 const file=field.files[0]
 if(!file)return
 field.value=''
 const revision=++photoRevision
 const previous=photo||''
 const status=$('#mealPhotoStatus')
 photo=null
 status.textContent='Preparing photo…'
 try{
  const data=await encodeAiImage(file)
  if(!field.isConnected||revision!==photoRevision)return
  $('#preview').src=data
  photo=data.split(',')[1]
  status.textContent='Photo ready'
 }catch{
  if(!field.isConnected||revision!==photoRevision)return
  photo=previous||$('#preview').getAttribute('src')?.split(',')[1]||''
  status.textContent='Could not open that photo. Try another image.'
 }
}
document.addEventListener('change',event=>{
 if(event.target.matches('.mealPhotoInput'))resizePhoto(event.target)
})
function sendAI(kind){
 if(pending)return
 const message=val('request')
 if(!window.Phone)return alert('AI requests run inside the Android app.')
 const provider=aiProvider()
 if(provider==='NVIDIA NIM'){
  if(!(Phone.askNvidiaStream||Phone.askNvidia))return alert('NVIDIA NIM requires the updated Android app.')
  if($('#api')){
   const value=val('api')
   if(!nvidiaValidKey(value))return alert('Enter your NVIDIA NIM key.')
   nvidiaKey=value
  }
  if(!nvidiaValidKey(nvidiaKey))return alert('Enter your NVIDIA NIM key.')
 }else{
  if($('#api'))sessionKey=val('api')
  if(!sessionKey)return alert('Enter your Google AI Studio key.')
 }
 if(photo===null)return alert('Wait for the photo to load.')
 if(!val('request')&&!photo&&['meal','coach'].includes(kind))return alert('Add a message or photo.')
 let prompt='Respond in JSON only. General wellness only. Avoid diagnosis, restriction, shame and compensatory exercise. Respect recovery. '
 if(kind==='coach'){
  prompt+=coachRules+' Today '+today()+'. Selected date '+day+'.'+
   (previous?' Prior proposal '+JSON.stringify(previous):'')+calculationContext()
 }else{
  prompt+=tasks[kind][2]
  if(kind!=='meal'){
   const journal=days(kind==='review'?shift(day,-6):day,kind==='review'?7:1)
    .map(d=>[d,...['kcal','p','c','f'].map(k=>total(k,d)),get(d).logs.reduce((n,x)=>n+x.min,0)])
   prompt+=' Goals '+JSON.stringify(db.goals)+' Journal [date,kcal,protein,carbs,fat,exercise minutes] '+JSON.stringify(journal)
  }
 }
 prompt+=' Request: '+message
 pending={id:crypto.randomUUID(),kind,day,provider,message,rawStream:'',streamText:''}
 requestCredentials.set(pending,{provider,key:provider==='NVIDIA NIM'?nvidiaKey:keyRing.request(),model:db.model})
 const request=pending,image=photo
 if(kind==='coach'){
  Object.assign(request,startRead(prompt))
  primeCoachDiary(request,message)
 }
 selectedImage=null
 photo=''
 sheet(kind==='coach'?'Pace Coach':tasks[kind][0],coachProgress(request)+
  btn('Discard reply','closeSheet()','soft'))
 try{
  if(kind==='coach')askCoach(request)
  else sendProviderRequest(request,prompt,image)
 }catch{
  if(pending===request)aiError('Could not send the request. Check your AI settings and try again.')
 }
}
function openProviderSettings(provider){
 settings()
 const field=$(provider==='NVIDIA NIM'?'#nvidiaKey':'#model')
 field.closest('details').open=true
 field.scrollIntoView()
}
function aiError(s){
 if(pending?.chat)return coachChatError(pending,s)
 const provider=pending?.provider||aiProvider(),show=!pending?.discard
 pending=null
 if(show)sheet(provider,`<p>${esc(s)}</p>`+
  btn(provider==='Gemini'?'Gemini settings':'NVIDIA NIM settings','openProviderSettings('+JSON.stringify(provider)+')','soft'))
}
function aiStreamChunk(event){
 try{
  const {id,value}=JSON.parse(event)
  if(!pending||pending.id!==id||pending.discard||typeof value!=='string')return
  pending.rawStream+=value
  pending.streamText=partialJsonText(pending.rawStream)
  updateCoachProgress(pending,true)
 }catch{}
}
function aiStreamDone(event){
 try{
  const {id,value}=JSON.parse(event)
  if(!pending||pending.id!==id)return
  if(pending.discard){const chat=pending.chat;pending=null;if(chat)refreshCoachChat();return}
  if(typeof value!=='string')return
  aiResult(value)
 }catch{if(pending)aiError('Could not read the streaming reply. Try again.')}
}
function aiStreamFailure(event){
 try{
  const {id,value}=JSON.parse(event)
  if(pending?.id===id){
   if(pending.discard){const chat=pending.chat;pending=null;if(chat)refreshCoachChat()}
   else aiError(value||'The reply could not be streamed.')
  }
 }catch{}
}
function coachTextStart(source){
 const prefix=/^\s*(?:<think>[\s\S]*?<\/think>\s*)?(?:```(?:json)?\s*)?\{/.exec(source)
 if(!prefix)return -1
 // Scan complete keys and values until the top-level text string starts.
 // This also accepts replies that emit optional properties before text.
 const tokens=/"(?:[^"\\]|\\[\s\S])*"|[\[\]{}:,]/g
 tokens.lastIndex=prefix[0].length
 let depth=1,keyExpected=true
 for(let token;(token=tokens.exec(source));){
  const value=token[0]
  if(depth===1&&keyExpected){
   if(!value.startsWith('"'))return -1
   if(value==='"text"'){
    const start=/^\s*:\s*"/.exec(source.slice(tokens.lastIndex))
    return start?tokens.lastIndex+start[0].length:-1
   }
   keyExpected=false
  }
  if(value==='{'||value==='[')depth++
  if(value==='}'||value===']')depth--
  if(depth<1)return -1
  if(depth===1&&value===',')keyExpected=true
 }
 return -1
}
function partialJsonText(source){
 const start=coachTextStart(source)
 if(start<0)return ''
 let text=''
 for(let i=start;i<source.length;i++){
  const char=source[i]
  if(char==='"')break
  if(char!=='\\'){text+=char;continue}
  if(++i>=source.length)break
  const escaped=source[i]
  if(escaped==='n')text+='\n'
  else if(escaped==='r')text+='\r'
  else if(escaped==='t')text+='\t'
  else if(escaped==='b')text+='\b'
  else if(escaped==='f')text+='\f'
  else if(escaped==='"'||escaped==='\\'||escaped==='/')text+=escaped
  else if(escaped==='u'){
   const hex=source.slice(i+1,i+5)
   if(hex.length!==4||!/^[\da-f]{4}$/i.test(hex))break
   text+=String.fromCharCode(parseInt(hex,16))
   i+=4
  }
 }
 return text
}
function aiResult(s){
 if(!pending||pending.discard){const chat=pending?.chat;pending=null;if(chat)refreshCoachChat();return}
 let kind=pending.kind
 try{
 const response=pending.provider==='NVIDIA NIM'?s.trim().replace(/^```(?:json)?\s*([\s\S]*?)\s*```$/i,'$1'):s
 let data=JSON.parse(response)
 if(kind==='coach'&&Array.isArray(data.read)&&data.read.length){
  if(pending.round<3)return readPanels(pending,data.read)
  return aiError('Coach did not finish after checking your records. Try a shorter request.')
 }
 if(kind==='coach')data=coachNutritionReply(pending,data)
 if(pending.chat)return captureChatReply(pending,data)
 day=pending.day;render()
 if(kind==='coach'){coachReview(data);showCoachLookupDetails(pending)}else if(kind==='plan'){
 if(data.days.length!==7)throw Error()
 proposal=data.days.map((x,i)=>{
 if(typeof x.name!=='string'||!Array.isArray(x.moves)||!Number.isInteger(x.min)||x.min<0||x.min>240||typeof x.menu!=='string'||!Array.isArray(x.items))throw Error()
 return {d:shift(day,i),plan:{name:x.name,type:'Personal',min:x.min,moves:x.moves.map(String)},menu:x.menu,items:x.items.map(String)}
 })
 sheet('Review your week',proposal.map(x=>`<h3>${nice(x.d)} · ${esc(x.plan.name)} · ${x.plan.min} min</h3><p>${esc(x.plan.moves.join(' • '))}</p><p class="small">${esc(x.menu)}</p>`).join('')+'<small>Replaces meal plans and unstarted workouts for these dates. Check ingredients for allergens.</small>'+btn('Apply seven days','applyPlan()','primary'))
 }else{
 if(['recipe','meal'].includes(kind)){
 if(typeof data.name!=='string'||['kcal','p','c','f'].some(k=>!Number.isFinite(data[k])||data[k]<0))throw Error()
 proposal=data
 }
 if(kind==='meal')editFood(data)
 else{if(typeof data.text!=='string')throw Error();sheet(tasks[kind][0],`<p>${esc(data.text)}</p>`+(kind==='recipe'?btn('Review serving','editFood(proposal)','primary'):''))}
 }
 pending=null
 }catch{aiError('Could not read the response. Try adding more detail.')}
}
function applyPlan(){proposal.forEach(x=>{let d=db.days[x.d]??=get(x.d);if(!d.status&&!d.timer)d.plan=x.plan;d.menu=x.menu;d.items=x.items});db.bought={};save();go(3)}
render()


publishDashboard()
document.addEventListener("visibilitychange",()=>{if(!document.hidden)publishDashboard()})

// Start timers only after the journal and UI helpers are initialized.
setInterval(studyTick,500)
setInterval(restTick,500)
setInterval(replayTick,500)
