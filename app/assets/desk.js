let deskTab=0
const listFor=k=>study()[k]??=[]
function deskNav(){
 const r=study().run
 return '<div class="deskTabs">'+[0,4,1,2,3].map(i=>btn(['Timer','Plan','Insights','Tools','Block'][i],'deskTab='+i+';render()',deskTab===i?'picked':'')).join('')+'</div>'+
 (deskTab&&r?btn(I('timer')+esc(r.rest?'Break':r.subject)+' · <span id="miniTime">'+clockText(r.end-Date.now())+'</span>','deskTab=0;render()','studyMini'):'')
}
function quickTask(){
 const i=listFor('tasks').findIndex(t=>!t.done)
 return i<0?'':head('Next task','All tasks','deskTab=1;render()')+taskRow(i)
}
function taskRow(i){
 const t=listFor('tasks')[i]
 return '<div class="row">'+btn(I(t.done?'check':'play')+'<span class="fill">'+esc(t.name)+'<br><small>'+nice(t.due)+' · '+t.minutes+' min</small></span>','taskEdit('+i+')','fill left')+btn(t.done?'Undo':'Done','toggleTask('+i+')','soft')+'</div>'
}
function toggleTask(i){
 const t=listFor('tasks')[i]
 t.done=!t.done
 commit()
}
function planDesk(){
 const tasks=listFor('tasks'),pending=tasks.filter(t=>!t.done)
 const f=study(),daysLeft=f.exam?Math.round((Date.parse(f.exam.date)-Date.parse(today()))/86400000):0
 return '<section class="card stack">'+head('Exam countdown',f.exam?'Edit':'Add exam','examEdit()')+
 (f.exam?'<h3 class="resource">'+esc(f.exam.name)+'</h3><div class="big">'+(daysLeft<0?'Passed':daysLeft===0?'Today':daysLeft+' days')+'</div><small>'+nice(f.exam.date)+' · '+Math.ceil(f.exam.hours*60/Math.max(1,daysLeft))+' min/day to cover '+f.exam.hours+' hours</small>':'<small>Set a date and split your remaining study hours across the days left.</small>')+'</section>'+
 head('Tasks','Add task','taskEdit()')+'<small>'+pending.length+' left · '+pending.reduce((n,t)=>n+t.minutes,0)+' min planned</small><div class="deskList">'+
 tasks.map((_,i)=>i).sort((a,b)=>Number(tasks[a].done)-Number(tasks[b].done)||tasks[a].due.localeCompare(tasks[b].due)).map(taskRow).join('')+'</div>'+
 menuRows([['alarm-clock',f.reminder?'Reminder · '+f.reminder+' · '+(f.weekdays?'Weekdays':'Daily'):'Study reminder','reminderDesk()'],['book-open','Revision cards · '+dueCards().length+' due','cardsSheet()'],['pencil','Distraction notes','notesSheet()']])
}
function examEdit(){
 const e=study().exam||{}
 sheet('Exam countdown',input('exam','Exam',e.name,'text','maxlength="60"')+input('examDay','Exam day',e.date||shift(today(),30),'date')+
 input('hoursLeft','Study hours remaining',e.hours||30)+btn('Save exam','saveExam()','primary')+(e.name?btn('Remove','delete study().exam;commit()','warn'):''))
}
function saveExam(){
 if(!val('exam')||!val('examDay')||val('examDay')<today()||!num('hoursLeft')||num('hoursLeft')>10000)return alert('Enter an exam, an upcoming date and the hours remaining.')
 study().exam={name:val('exam'),date:val('examDay'),hours:num('hoursLeft')}
 commit()
}
function taskEdit(i=-1){
 const t=listFor('tasks')[i]||{}
 sheet('Study task',input('task','Task',t.name,'text','maxlength="80"')+input('due','Due',t.due||today(),'date')+
 input('estimate','Focus minutes',t.minutes||study().minutes)+btn('Save task','saveTask('+i+',false)','primary')+
 (!study().run?btn('Start one round','saveTask('+i+',true)','soft'):'')+(i>=0?btn('Delete task','removeEntry("tasks",'+i+')','warn'):''))
}
function saveTask(i,start){
 const tasks=listFor('tasks'), minutes=num('estimate')
 if(!val('task')||!val('due')||!Number.isInteger(minutes)||minutes<1||minutes>180)return alert('Add a task, due date and 1–180 whole minutes.')
 const t={name:val('task'),minutes,due:val('due'),done:tasks[i]?.done||false}
 tasks[i<0?tasks.length:i]=t
 if(start&&!study().run){
  Object.assign(study(),{subject:t.name,minutes,rounds:1})
  deskTab=0;closeSheet();startStudy()
 }else commit()
}
function removeEntry(kind,i){
 if(confirm('Remove this entry?')){listFor(kind).splice(i,1);commit()}
}
function notesSheet(){
 sheet('Distraction notes','<small>Write down what can wait. Come back after your session.</small><textarea maxlength="1000" id="distraction" placeholder="After this round…"></textarea>'+
 btn('Save note','addNote()','primary')+listFor('notes').map((n,i)=>'<div class="between"><span class="fill studyText">'+esc(n)+'</span>'+link('Clear','removeEntry("notes",'+i+')')+'</div>').join(''))
}
function addNote(){
 if(!val('distraction'))return
 listFor('notes').unshift(val('distraction'));commit('Note saved')
}
function dueCards(){return listFor('cards').filter(c=>c.due<=today())}
function cardsSheet(){
 const cards=listFor('cards'),due=dueCards()
 sheet('Revision cards','<small>'+due.length+' due today · '+cards.length+' total</small>'+
 (due.length?btn('Review now','reviewCard()','primary'):'')+
 '<textarea id="front" maxlength="500" placeholder="Question"></textarea><textarea id="reverse" maxlength="1000" placeholder="Answer"></textarea>'+
 btn('Add card','addCard()','soft')+cards.map((c,i)=>'<div class="between"><span class="fill">'+esc(c.q)+'<br><small>'+nice(c.due)+'</small></span>'+link('Delete','removeEntry("cards",'+i+')')+'</div>').join(''))
}
function addCard(){
 if(!val('front')||!val('reverse'))return alert('Enter both sides.')
 listFor('cards').push({q:val('front'),a:val('reverse'),due:today(),level:0})
 save();render();cardsSheet()
}
function reviewCard(show=false){
 const c=dueCards()[0]
 if(!c)return commit('Review complete')
 sheet('Recall · '+dueCards().length+' left','<div class="flash studyText">'+esc(c.q)+'</div>'+
 (show?'<p class="studyText">'+esc(c.a)+'</p><div class="grid">'+btn('Again','rateCard(false)','soft')+btn('Got it','rateCard(true)','primary')+'</div>':btn('Show answer','reviewCard(true)','primary')))
}
function rateCard(ok){
 const c=dueCards()[0],cards=listFor('cards')
 c.level=ok?Math.min(5,c.level+1):0
 c.due=shift(today(),[0,1,3,7,14,30][c.level])
 cards.splice(cards.indexOf(c),1);cards.push(c)
 save();render();reviewCard()
}
function toolDesk(){
 return head('Study kit')+menuRows([
 ['book-open','Study sites & lectures','resourcesSheet()'],['list-checks','Revision cards','cardsSheet()'],
 ['waves','Sounds & themes','ambienceSheet()'],['pencil','Distraction notes','notesSheet()'],
 ['activity','Study group','groupSheet()']])+head('Calculators')+menuRows([
 ['timer','Study workload',"openCalculator('workload')"],['play','Lecture speed',"openCalculator('lecture')"],
 ['chart-no-axes-column','Target grade',"openCalculator('grade')"],['plus','All tools','go(5)']])
}
function insightsDesk(){
 const {week,streak}=studyTotals(),total=week.reduce((a,b)=>a+b,0),subjects=new Map()
 for(const h of study().history)if(h.day>=shift(today(),-6)&&h.day<=today())subjects.set(h.subject,(subjects.get(h.subject)||0)+h.minutes)
 return guardRow()+screenCard()+'<section class="card stack">'+head('This week','History','studyHistory()')+
 '<b>'+total+' min · '+streak+' day streak</b>'+weekly(week)+
 '<small>Last 7 days · '+week.filter(n=>n>=study().goal).length+' days reached your goal</small>'+
 [...subjects].sort((a,b)=>b[1]-a[1]).map(([k,v])=>'<div class="between"><span class="fill">'+esc(k)+'</span><b>'+v+' min</b></div>'+bar(v,total)).join('')+'</section>'+
 btn('Study group','groupSheet()','soft')
}
let usageSnapshot
function readReport(){
 if(!window.Phone?.readUsage)return alert('Available on Android.')
 sheet('Today’s app usage','<p>Reading local usage…</p><div id="usagePending"></div>')
 Phone.readUsage()
}
function usageResult(raw){
 if(!$('#usagePending'))return
 const data=JSON.parse(raw)
 if(data.denied)return sheet('Optional Usage access','<p>Allow Pace Fitness to read app activity and unlock events. The report stays on this device. Only totals you choose to save go into Trends.</p><small>Choose Pace Fitness in Android settings, then return and tap Read today’s app usage. You can revoke access there anytime.</small>'+btn('Open Usage access','closeSheet();Phone.usageSettings()','primary')+btn('Log manually','screenLog()','soft'))
 if(!data.apps)return sheet('No report','<p>Android did not return usage data. Try again or log minutes manually.</p>'+btn('Log minutes','screenLog()','soft'))
 usageSnapshot=data
 reportSheet()
}
function reportSheet(){
 const guard=guardInfo()
 const items=Object.entries(usageSnapshot.apps).sort((a,b)=>b[1].ms-a[1].ms)
 const minutes=Math.round(items.reduce((n,[,x])=>n+x.ms,0)/60000)
 sheet('Today’s app usage','<h2>'+minutes+' min · '+usageSnapshot.unlocks+' unlocks</h2><small>Estimates since midnight, including launcher time. Tap an app to set a goal. Goals are checked when you open this report.</small>'+
 btn('Review total for Trends','screenLog();$("#usage").value='+minutes,'primary')+
 (items.map(([id,x],i)=>{
 const cap=guard.limits[id],goal=study().budgets?.[id],m=Math.round(x.ms/60000)
 return btn('<span class="fill">'+esc(x.name)+'<br><small>'+x.visits+' visits'+(cap?' · '+cap+' min limit'+(!guard.enabled?' (off)':x.ms>=cap*60000?' reached':''):goal?' · '+goal+' min goal'+(m>=goal?' reached':''):'')+'</small></span>'+m+' min','budgetSheet('+i+')','full item left')+(cap||goal?bar(x.ms/60000,cap||goal,x.ms>=(cap||goal)*60000?'#d96730':'var(--blue)'):'')
 }).join('')||'<small>No app activity yet.</small>')+link('Manage Usage access','Phone.usageSettings()'))
}
function budgetSheet(i){
 const [id,x]=Object.entries(usageSnapshot.apps).sort((a,b)=>b[1].ms-a[1].ms)[i]
 sheet('App goal','<small>Goals are for tracking. For a daily time limit, select this app under Distraction apps.</small>'+btn('Distraction apps','guardSheet()','soft')+'<b class="resource">'+esc(x.name)+'</b>'+input('appGoal','Daily minutes (0 to remove)',study().budgets?.[id]||30)+
 btn('Save goal','saveAppBudget()','primary')+btn('Set Android limits','Phone.wellbeing()','soft'))
 window.saveAppBudget=()=>{
  const n=num('appGoal')
  if(!Number.isInteger(n)||n>1440)return alert('Use up to 1440 whole minutes.')
  const goals=study().budgets??={}
  if(n)goals[id]=n
  else delete goals[id]
  save();reportSheet()
 }
}

function studyURL(value){
 const u=new URL(value)
 const host=u.hostname
 if(u.protocol!=='https:'||u.username||u.password||u.port||!host.includes('.')||!/[a-z]$/.test(host)||host.endsWith('.invalid'))throw Error('Use a public HTTPS link.')
 if(/(^|\.)(youtube\.com|youtu\.be|youtube-nocookie\.com)$/.test(host)){
  const video=host==='youtu.be'?u.pathname.slice(1):u.pathname==='/watch'?u.searchParams.get('v'):''
  if(!/^[\w-]{11}$/.test(video||''))throw Error('Use a direct YouTube watch link. Shorts and channel feeds are excluded.')
  return {url:'https://www.youtube-nocookie.com/embed/'+video+'?rel=0&playsinline=1',video,host:'YouTube lecture'}
 }
 return {url:u.href,host,video:''}
}
function resourcesSheet(){
 const locked=study().strict&&study().run
 sheet('Study sites & lectures','<small>Open a saved HTTPS site or a single YouTube lecture inside Pace. Main-page navigation stays on that host or video. Embedded content may load from other sites. Manage external filters in Focus → Block.</small>'+
 listFor('sites').map((s,i)=>'<div class="row">'+btn('<span class="fill">'+esc(s.title)+'<br><small>'+esc(s.host)+'</small></span>'+I('arrow-up-right'),'openSite('+i+')','fill item left')+(locked?'':link('Delete','removeEntry("sites",'+i+')'))+'</div>').join('')+
 (locked?'<small>Editing resumes after strict focus.</small>':input('siteTitle','Name','','text','maxlength="60"')+input('siteURL','Website or YouTube watch link','','url','placeholder="https://" maxlength="1500"')+btn('Save resource','addSite()','primary')))
}
function addSite(){
 if(study().strict&&study().run)return
 try{
  const s=studyURL(val('siteURL'))
  listFor('sites').push({...s,title:val('siteTitle')||s.host})
  save();resourcesSheet()
 }catch(e){alert(e.message)}
}
function openSite(i){
 const s=listFor('sites')[i]
 if(window.Phone?.readerBlocked?.(s.url))return alert('This address is paused by your website rules.')
 if(window.Phone?.studyReader)Phone.studyReader(s.url,s.video)
 else alert('Open saved resources in the Android app.')
}
const themes=['Midnight','Forest','Dusk','Ember']
function themeClass(){return ['','forest','dusk','ember'][themes.indexOf(study().theme)]||''}
let ambience
function stopAmbience(){
 if(ambience){ambience.close();ambience=null}
}
function playAmbience(){
 stopAmbience()
 const sound=study().sound
 if(!sound||sound==='Silent'||!window.AudioContext)return
 const c=ambience=new AudioContext(),volume=c.createGain()
 volume.gain.value=(study().volume??25)/100
 volume.connect(c.destination)
 if(sound==='Soft chords'){
  for(const hz of [130.81,196,246.94,293.66]){
   const tone=c.createOscillator(),g=c.createGain()
   tone.frequency.value=hz
   g.gain.value=0.065
   tone.connect(g);g.connect(volume);tone.start()
   const pulse=c.createOscillator(),depth=c.createGain()
   depth.gain.value=.05;pulse.frequency.value=hz/2000
   pulse.connect(depth);depth.connect(g.gain);pulse.start()
  }
 }else{
  const buffer=c.createBuffer(1,c.sampleRate*6,c.sampleRate),samples=buffer.getChannelData(0)
  let n=0
  for(let i=0;i<samples.length;i++){
   const w=2*Math.random()-1
   n=(n+.02*w)/1.02
   samples[i]=sound==='Brown noise'?n*3:w*.35
  }
  const source=c.createBufferSource(),filter=c.createBiquadFilter()
  filter.type='lowpass';filter.frequency.value=sound==='Rain'?3800:900
  source.buffer=buffer;source.loop=true;source.connect(filter);filter.connect(volume);source.start()
 }
}
function ambienceSheet(){
 const f=study()
 sheet('Sounds & themes',select('palette','Theme',themes,f.theme)+select('sound','During sessions',['Silent','Rain','Brown noise','Soft chords'],f.sound)+
 input('loudness','Volume',f.volume??25,'range','min="0" max="100"')+
 '<small>Generated on this device. Audio may pause when Pace is in the background.</small>'+btn('Apply','applyAmbience()','primary'))
}
function applyAmbience(){
 Object.assign(study(),{theme:val('palette'),sound:val('sound'),volume:num('loudness')})
 if(study().run)playAmbience()
 commit()
}
function groupSheet(){
 const weekStart=shift(today(),-((date(today()).getDay()+6)%7))
 const minutes=days(weekStart).reduce((sum,d)=>sum+studyMinutes(d),0)
 const rows=[{name:'You',minutes},...listFor('friends').filter(x=>x.week===weekStart)]
 sheet('Study group','<small>Local leaderboard · Week of '+nice(weekStart)+'. Enter friends’ totals manually. Only your own row updates automatically.</small>'+
 rows.sort((a,b)=>b.minutes-a.minutes).map((x,i)=>'<div class="between"><span class="fill">'+(i+1)+'. '+esc(x.name)+'</span><b>'+x.minutes+' min</b>'+(x.week?link('Remove','removeEntry("friends",'+listFor('friends').indexOf(x)+')'):'')+'</div>').join('')+
 btn('Share my week','shareDraft('+JSON.stringify('Pace · Week of '+weekStart+' · '+minutes+' study minutes')+')','soft')+
 input('friend','Friend','','text','maxlength="40"')+input('friendTime','This week (minutes)')+btn('Add or update','saveFriend()','soft'))
}
function saveFriend(){
 const name=val('friend'),minutes=num('friendTime'),week=shift(today(),-((date(today()).getDay()+6)%7))
 if(!name||name.toLowerCase()==='you'||!val('friendTime')||!Number.isInteger(minutes)||minutes>10080)return alert('Enter a friend and weekly minutes.')
 const friends=listFor('friends'),i=friends.findIndex(x=>x.week===week&&x.name.toLowerCase()===name.toLowerCase())
 friends[i<0?friends.length:i]={name,minutes,week}
 save();groupSheet()
}
function reminderDesk(){
 const f=study()
 sheet('Study reminder',input('studyWhen','Start time',f.reminder||'17:00','time')+
 select('studyRepeat','Repeat',['Daily','Weekdays'],f.weekdays?'Weekdays':'Daily')+
 '<small>Android notifications are optional and can arrive late. Tap the reminder to open Focus.</small>'+
 btn('Save study reminder','setStudyReminder(true)','primary')+(f.reminder?btn('Turn off','setStudyReminder(false)','warn'):''))
}
function setStudyReminder(on){
 const f=study()
 if(on&&!val('studyWhen'))return alert('Choose a time.')
 if(!window.Phone?.studyReminder)return alert('Study reminders are available on Android.')
 f.reminder=on?val('studyWhen'):''
 f.weekdays=val('studyRepeat')==='Weekdays'
 Phone.studyReminder(f.reminder,f.weekdays)
 if(on&&Phone.notificationsEnabled?.()===false)Phone.enableNotifications()
 commit(on?'Reminder scheduled':'Reminder removed')
}
