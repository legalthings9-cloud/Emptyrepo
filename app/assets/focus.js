function study(){
 return db.focus??={minutes:25,rest:5,goal:60,history:[]}
}
function publishFocus(){
 const f=study(), r=f.run
 window.Phone?.focusRules?.(JSON.stringify({
  alarm:f.alerts&&r?(r.finish||r.end):0,until:r&&(!r.rest||r.finish)?(r.finish||r.end):0,strict:!!f.strict}))
 save()
}
function clockText(ms){
 let s=Math.ceil(Math.max(0,ms)/1000)
 return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')
}
function startStudy(rest=false){
 const f=study()
 if(f.run)return
 const minutes=rest?f.rest:f.minutes
 f.run={end:Date.now()+minutes*60000,minutes,rest,subject:f.subject||'Study'}
 if(!rest && f.rounds>1){
  f.run.round=1
  f.run.finish=f.run.end+(f.rounds-1)*(minutes+f.rest)*60000
 }
 playAmbience()
 f.finished=false
 publishFocus()
 render()
}
function stopStudy(){
 const f=study()
 if(!f.run||((!f.run.rest||f.run.finish)&&f.strict))return
 if(!f.run.rest&&!confirm('End this session? Only completed sessions count toward your goal.'))return
 stopAmbience()
 delete f.run
 publishFocus()
 render()
}
function settleStudy(){
 const f=db.focus, r=f?.run
 if(!r||Date.now()<r.end)return false
 while(f.run&&Date.now()>=r.end){
  if(!r.rest)f.history.push({day:key(new Date(r.end-1)),minutes:r.minutes,subject:r.subject,end:r.end})
  if(!r.finish||r.end>=r.finish){
   f.finished=!r.rest
   delete f.run
   stopAmbience()
   break
  }
  r.rest=!r.rest
  if(!r.rest)r.round++
  r.minutes=r.rest?f.rest:f.minutes
  r.end+=r.minutes*60000
 }
 publishFocus()
 return true
}
function studyTick(){
 if(settleStudy()){
  if([0,4,6].includes(page))render()
  toast(study().run?(study().run.rest?'Time for a break':'Next round started'):study().finished?'Session complete · time for a break':'Break complete')
 }
 if($("#miniTime")&&study().run)$("#miniTime").textContent=clockText(study().run.end-Date.now())
 if($('#studyTime')&&study().run){
  const r=study().run, left=r.end-Date.now()
  $('#studyTime').textContent=clockText(left)
  $('.study .bar i').style.width=Math.max(0,100-left/(r.minutes*600))+'%'
 }
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden){studyTick();if(page===6)render()}
})
function studyOptions(){
 const f=study()
 sheet('Session settings',input('subject','What are you studying?',f.subject||'','text','maxlength="60" placeholder="Study"')+
 `<div class="grid">${input('length','Focus (min)',f.minutes)}${input('rest','Break (min)',f.rest)}</div>`+
 select('rounds','Automatic rounds including breaks',['1','2','3','4','5','6','7','8'],String(f.rounds||1))+
 '<small>All rounds run on the clock, even when Pace is closed. The optional alert is for the end of the set.</small>'+
 input('goal','Daily study goal (min)',f.goal)+select('modeFocus','Session mode',['Flexible','Strict'],f.strict?'Strict':'Flexible')+
 '<small>Strict locks the timer and limits selected apps to emergency passes while distraction reminders are on.</small>'+
 select('alerts','Finish alerts',['Silent','Notify me'],f.alerts?'Notify me':'Silent')+
 '<small>Android can delay notifications in the background.</small>'+
 btn('Save','saveStudy()','primary')+
 '<div class="grid">'+coachButton('Focus coach','focus')+btn('Focus widget','focusWidget()','soft')+'</div>')
}
function saveStudy(){
 const a=[num('length'),num('rest'),num('goal')]
 if(a.some((n,i)=>!Number.isInteger(n)||n<1||n>[180,60,1440][i]))return alert('Use whole minutes. Focus up to 180, breaks up to 60 and daily goals up to 1440.')
 if(study().run)return
 const alerts=val('alerts')==='Notify me'
 if(alerts&&!study().alerts&&window.Phone?.notificationsEnabled?.()===false)Phone.enableNotifications()
 Object.assign(study(),{rounds:num("rounds"),alerts,minutes:a[0],rest:a[1],goal:a[2],subject:val('subject'),strict:val('modeFocus')==='Strict'})
 commit()
}
function weekly(values){
 const max=Math.max(1,...values)
 return '<div class="rolling">'+values.map((v,i)=>`<div>${v}<i style="height:${Math.max(3,v/max*65)}px"></i>${nice(shift(today(),i-6),{weekday:'short'})}</div>`).join('')+'</div>'
}
function studyTotals(){
 const totals={}
 for(const h of study().history)totals[h.day]=(totals[h.day]||0)+h.minutes
 const week=days(shift(today(),-6)).map(d=>totals[d]||0)
 let streak=0,d=totals[today()]?today():shift(today(),-1)
 while(totals[d]){streak++;d=shift(d,-1)}
 return {week,streak}
}
function focusPage(){
 settleStudy()
 const f=study(),r=f.run,{week,streak}=studyTotals()
 const tabs=deskNav()
 if(deskTab)return tabs+[null,planDesk,insightsDesk,toolDesk,blockDesk][deskTab]()
 const presets=[25,50].includes(f.minutes)?[25,50,90]:[25,50,f.minutes]
 return tabs+`<section class="card stack study ${themeClass()}">
 <div class="tag">${f.rounds>1?(r?'Round '+r.round+' of '+f.rounds:f.rounds+' rounds')+' · ':''}${r?.rest?'Break':f.finished?'Session complete':esc(f.subject||'Study')}${f.strict&&!r?.rest?' · Strict':''}</div>
 <div class="clock" id="studyTime">${clockText(r?r.end-Date.now():f.minutes*60000)}</div>
 ${r?bar(1-(r.end-Date.now())/(r.minutes*60000),1,'var(--lime)')+
 ((r.rest&&!r.finish)||!f.strict?btn(r.rest&&!r.finish?'Skip break':'End session','stopStudy()'):'<small>Strict session in progress</small>'):
 `<div class="grid three">${presets.map(n=>btn(n+' min',`study().minutes=${n};save();render()`, n===f.minutes?'pick':'')).join('')}</div>`+
 (f.finished&&!(f.rounds>1)?btn('Take a '+f.rest+' min break','startStudy(true)','primary'):'')+
 btn(I('play')+(f.finished?'Study again':'Start focus'),'startStudy()',f.finished&&!(f.rounds>1)?'':'primary')+
 btn('Customize · '+f.rest+' min break','studyOptions()')}
 </section>
 <section class="card stack"><div class="between"><h2>Today</h2><b>${week[6]} / ${f.goal} min</b></div>${bar(week[6],f.goal)}
 ${link(streak+'-day streak · View study history','studyHistory()')}</section>
 <div class="grid">${btn(I('waves')+' Ambience','ambienceSheet()','soft')}${btn(I('book-open')+' Study sites','resourcesSheet()','soft')}</div>
 <div class="grid">${coachButton('Focus coach','focus')}${btn('Focus widget','focusWidget()','soft')}</div>
 ${blockShortcut()}
 ${quickTask()}`
}
function studyHistory(){
 const {week}=studyTotals()
 sheet('Study history','<b>'+week.reduce((a,b)=>a+b,0)+' min · Last 7 days</b>'+weekly(week)+
 (study().history.slice(-50).reverse().map(h=>`<div class="between"><span class="appname">${esc(h.subject)}<br><small>${nice(h.day)}</small></span><b>${h.minutes} min</b></div>`).join('')||'<small>Complete a session to log it here.</small>'))
}
function studyMinutes(d){
 return (db.focus?.history||[]).reduce((sum,h)=>sum+(h.day===d?h.minutes:0),0)
}
function studyRow(d){
 const f=study(),n=studyMinutes(d),live=f.run&&d===today()
 const label=live?(f.run.rest?'Break':'Studying')+' until '+new Date(f.run.end).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):n+' / '+f.goal+' min'
 return btn(I('book-open')+'<span class="fill">Study focus</span><small>'+esc(label)+'</small>'+I('chevron-right'),d===today()?'go(6)':'studyHistory()','full left card')
}
function screenCard(){
 const f=study(),used=f.screen?.[today()],goal=f.screenGoal
 const status=used==null?'Log minutes':used+' min'+(goal?' / '+goal:'')
 return '<section class="card stack">'+head('Screen time',status,'screenLog()')+
 (used!=null&&goal?bar(used,goal,used>goal?'#eb8452':'var(--blue)')+
 '<small>'+Math.abs(goal-used)+' min '+(used>goal?'over your goal':'left today')+'</small>':'')+
 btn('Read today’s app usage','readReport()','primary')+
 '<small>Optional Usage access lets Pace estimate time by app on this device. Set daily limits above in Distraction apps.</small>'+
 btn('Open Digital Wellbeing',"window.Phone?.wellbeing?Phone.wellbeing():alert('Find Digital Wellbeing in Android Settings')",'soft')+
 (used==null?'':link('Edit screen time','screenLog()'))+'</section>'
}
function screenLog(){
 const f=study()
 sheet('Screen time',input('screenDate','Journal date',today(),'date','max="'+today()+'"')+
 input('usage','Screen time (minutes)',f.screen?.[today()]??'')+
 input('budget','Daily goal (minutes, optional)',f.screenGoal||'')+
 btn('Save screen time','saveScreen()','primary')+link('View trends',"metric='Screen time (min)';choose(today());go(4)"))
 $('#screenDate').onchange=()=>$('#usage').value=f.screen?.[val('screenDate')]??''
}
function saveScreen(){
 const d=val('screenDate'),used=Number(val('usage')),goal=Number(val('budget'))
 if(!d||d>today()||!val('usage')||[used,goal].some(n=>!Number.isInteger(n)||n<0||n>1440))return alert('Choose today or earlier and enter whole minutes up to 1440.')
 const f=study()
 f.screen??={}
 f.screen[d]=used
 f.screenGoal=goal
 commit('Screen time saved')
}


const focusCaps={minutes:180,rest:60,rounds:8,goal:1440}
const focusLabels={subject:'Study subject',minutes:'Focus minutes',rest:'Break minutes',rounds:'Rounds',goal:'Daily goal (min)',strict:'Strict mode',alerts:'Finish alerts'}
function validateFocusChanges(input){
 if(!input||typeof input!=='object'||Array.isArray(input))throw Error('Invalid focus settings')
 const out={}
 for(const [field,value] of Object.entries(input)){
  if(Object.hasOwn(focusCaps,field)&&Number.isInteger(value)&&value>0&&value<=focusCaps[field])out[field]=value
  else if(field==='subject'&&typeof value==='string'&&value.length<=60)out.subject=value.trim()
  else if((field==='strict'||field==='alerts')&&typeof value==='boolean')out[field]=value
  else throw Error('Invalid focus setting')
 }
 if(!Object.keys(out).length)throw Error('Empty focus settings')
 return out
}
function focusChangeReview(changes){
 const label=v=>typeof v==='boolean'?(v?'On':'Off'):esc(String(v))
 const current={subject:'Study',rounds:1,strict:false,alerts:false,...study()}
 return '<h3>Focus settings</h3>'+Object.entries(changes).map(([field,value])=>
  '<div class="between"><span>'+focusLabels[field]+'</span><b>'+label(current[field])+' → '+label(value)+'</b></div>'
 ).join('')
}
function focusCoachData(start,count){
 const f=study()
 return {settings:{subject:f.subject||'',minutes:f.minutes,rest:f.rest,rounds:f.rounds||1,
  goal:f.goal,strict:!!f.strict,alerts:!!f.alerts},
  days:Array.from({length:count},(_,i)=>{
   const d=shift(start,i)
   return {date:d,completedMinutes:studyMinutes(d),sessions:f.history.filter(h=>h.day===d).length}
  }) }
}
