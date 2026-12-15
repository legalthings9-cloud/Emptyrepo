function trainingState(d){
 const entry=get(d)
 if(entry.sets?.length||entry.logs.length||entry.status==='done')return 'Logged'
 if(entry.status==='skip')return 'Skipped'
 return entry.plan||entry.timer?'Planned':''
}
function trainMonth(month=day.slice(0,7)){
 const first=month+'-01',start=date(first)
 const offset=(start.getDay()+6)%7
 const count=new Date(start.getFullYear(),start.getMonth()+1,0).getDate()
 const arrow=(step,label)=>{
  const next=new Date(start.getFullYear(),start.getMonth()+step,1,12)
  return `<button aria-label="${label} month" onclick="trainMonth('${key(next).slice(0,7)}')">${I(step<0?'chevron-left':'chevron-right')}</button>`
 }
 const cells=days(first,count).map((d,i)=>{
  const state=trainingState(d)
  return `<button aria-label="${nice(d)} ${state}" aria-pressed="${d===day}" class="calDay ${state} ${d===today()?'current':''}"
   ${i?'':'style="grid-column:'+(offset+1)+'"'} onclick="choose('${d}')">${i+1}</button>`
 }).join('')
 sheet('Training calendar',`<div class="trainMonth">
  <div class="between">${arrow(-1,'Previous')}<h2>${nice(first,{month:'long',year:'numeric'})}</h2>${arrow(1,'Next')}</div>
  <div class="calDays">${['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<small>'+x+'</small>').join('')}${cells}</div>
  <div class="calKey"><span class="Logged">Logged</span><span class="Planned">Planned</span><span class="Skipped">Skipped</span></div>
 </div>`+btn('Today','choose(today())','soft'))
}
function trainingWeek(){
 const monday=shift(day,-((date(day).getDay()+6)%7))
 const labels=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']
 const dates=days(monday).map((d,i)=>{
  const state=trainingState(d)
  return `<button class="calDay ${state} ${d===today()?'current':''}" aria-label="${nice(d)} ${state}"
   aria-pressed="${d===day}" onclick="choose('${d}')"><small>${labels[i]}</small>${date(d).getDate()}</button>`
 }).join('')
 const title=nice(day,{weekday:'long',month:'short',day:'numeric'})
 return `<section class="trainWeek card" aria-label="Training dates">
  <div class="between trainDateBar">
   <h2>${day===today()?'<span>Today</span> ':''}${title}</h2>
   <button class="datePicker soft" onclick="trainMonth()" aria-label="Open training calendar, ${nice(day)}">
   ${I('calendar-days')} Calendar</button>
  </div>
  <div class="trainWeekStrip">
   <button aria-label="Previous week" onclick="choose(shift(day,-7))">${I('chevron-left')}</button>
   <div class="trainingDates">${dates}</div>
   <button aria-label="Next week" onclick="choose(shift(day,7))">${I('chevron-right')}</button>
  </div>
  ${day===today()?'':link('Back to today','choose(today())')}
 </section>`
}
function scheduleRoutine(i){
 const entry=get(day)
 if(entry.timer||entry.status==='done')return alert('Choose a day without an active or completed workout.')
 if(entry.plan&&!confirm('Replace the scheduled workout for '+nice(day)+'?'))return
 assign(routine(i))
}
function chooseWorkout(){
 routineManagement=false
 sheet('Choose workout',`<small>For ${nice(day)}</small>`+
  btn(I('plus')+' Add custom workout','custom()','primary')+
  btn(I('wand-sparkles')+' Build with Coach',"coach('workout')",'soft')+
  btn(I('calendar-days')+' Multi-week program','programSheet()','soft')+
  workoutRows())
}
function trainingProgress(){
 const weekDays=days(shift(day,-6))
 const active=weekDays.filter(d=>trainingState(d)==='Logged').length
 const count=weekDays.reduce((n,d)=>n+setsOn(d).length,0)
 const lifted=weekDays.reduce((n,d)=>n+volume(d),0)
 sheet('Training progress','<small>'+nice(weekDays[0])+' – '+nice(day)+'</small>'+
  `<div class="trainStats"><span><b>${active}</b>Active days</span><span><b>${count}</b>Sets</span><span><b>${fmt(lifted)}</b>kg lifted</span></div>`+
  menuRows([['chart-no-axes-column','Lift progress','progressSheet()'],['dumbbell','Personal records','recordSheet()'],
   ['scale','Measurements','bodySheet()'],['activity','Sync activity','metrics()']]))
}
function plannedSession(){
 const entry=get(day),workout=plan(),future=day>today()
 const done=entry.status==='done',skipped=entry.status==='skip',timer=entry.timer
 const state=done?'Workout finished':timer?'Workout in progress':skipped?'Workout skipped':entry.plan?'Scheduled workout':'Suggested workout'
 const count=workout.moves.length
 const details=workout.min?[workout.type,workout.min+' min',count+(count===1?' exercise':' exercises')].filter(Boolean).join(' · '):'Rest day'
 let controls
 if(timer){
  controls=`<div class="trainTimer"><div><span id="workoutElapsed" aria-label="Elapsed workout time"></span>
   <small id="workoutTimerStatus">${timer.start?'Elapsed time':'Timer paused'}</small></div>
   ${btn(timer.start?'Pause timer':'Resume timer','pauseWorkoutTimer(this)','soft')}</div>
   <div class="trainPlanButtons">${btn('Finish workout','finishActiveWorkout()','primary')}
   ${link('Workout options','trainingWorkoutDetails(this)')}</div>`
 }else if(done){
  controls=btn(I('check')+' View session',entry.workoutCompletion?'focusWorkoutSection("#workoutExercisesTitle")':'session()','primary')
 }else if(future){
  controls=btn('View plan','trainingWorkoutDetails(this)','primary')
 }else{
  controls=btn(I(workout.min?'play':'calendar-days')+(workout.min?' Start workout':' View rest day'),workout.min?'startWorkout()':'session()','primary')+
   (workout.min?link(skipped?'Reschedule':'Workout details',skipped?'movePlan()':'trainingWorkoutDetails(this)'):'')
 }
 const card=`<section class="trainPlan ${timer?'trainActive':''}">
  <div class="trainPlanStatus">${I(done?'check':timer?'timer':'dumbbell')}${state}</div>
  <h2 id="trainPlanTitle" tabindex="-1">${esc(workout.name)}</h2>
  <p>${esc(details)}</p>
  ${timer?controls:`<div class="trainPlanButtons">${controls}</div>`}
 </section>`
 if(done||timer)return card
 return '<div class="workoutSwipe">'+actionRow(card,workout.name,[['Edit','editWorkout()'],['Delete','deleteWorkout()',true]])+'</div>'
}
function startWorkout(){
 const entry=D()
 if(day>today()||entry.status==='done'||!plan().min)return
 entry.plan??=plan()
 if(!entry.timer){
  entry.timer={id:crypto.randomUUID(),start:Date.now(),elapsed:0,checked:[]}
  delete entry.status
  save()
 }
 go(2)
 focusWorkoutSection('#trainPlanTitle')
}
function focusWorkoutSection(selector){
 const heading=$(selector)
 heading?.focus({preventScroll:true})
 heading?.scrollIntoView({block:'start'})
}
function workoutExerciseList(){
 const entry=get(day),run=entry.timer||(entry.status==='done'?entry.workoutCompletion:null)
 if(!run)return ''
 const moves=plan().moves
 const active=!!entry.timer
 const firstIncomplete=active?moves.findIndex((_,index)=>!run.checked.includes(index)):-1
 const count=run.checked.length
 return `<section class="stack workoutExercises" aria-labelledby="workoutExercisesTitle">
  <div class="workoutExerciseHeading">
   <div class="between"><h2 id="workoutExercisesTitle" tabindex="-1">Exercises</h2>
   <small id="workoutExerciseCount" aria-live="polite">${count} of ${moves.length} complete</small></div>
   ${moves.length?`<progress id="workoutProgress" max="${moves.length}" value="${count}" aria-label="Exercises completed"></progress>`:''}
  </div>
  ${moves.map((name,index)=>workoutExerciseCard(name,index,run,active,index===firstIncomplete)).join('')}
 </section>`
}
function workoutExerciseCard(name,index,run,active,open){
 const complete=run.checked.includes(index)
 const sets=run.id?setsOn(day).filter(set=>set.workoutId===run.id&&set.moveIndex===index):[]
 const sameExercise=set=>set.name.toLowerCase()===name.toLowerCase()
 const last=setsOn(day).findLast(sameExercise)||previousLift(name)?.sets.at(-1)
 const bodyId='workoutExerciseBody'+index
 const heading=`<span class="fill"><strong>${esc(name)}</strong><small class="workoutSetCount">${workoutSetCount(sets.length)}</small></span>`
 const canExpand=active||sets.length
 return `<article class="card workoutExercise" data-complete="${complete}">
  <div class="workoutExerciseTop">
   ${canExpand?`<button class="workoutExpand" aria-expanded="${open}" aria-controls="${bodyId}" onclick="toggleWorkoutExerciseDetails(this)">${heading}${I('chevron-right')}</button>`:
    `<div class="workoutExpand">${heading}</div>`}
   ${active?`<label class="workoutCheck"><input type="checkbox" aria-label="Complete ${esc(name)}" onchange="markWorkoutExercise(${index},this.checked)" ${complete?'checked':''}> Done</label>`:
    `<small class="workoutCheck">${complete?'Done':'Unfinished'}</small>`}
  </div>
  <div id="${bodyId}" class="workoutExerciseBody" ${open?'':'hidden'}>
   <ol class="workoutSetList" aria-label="Logged sets for ${esc(name)}">${sets.map(workoutSetText).join('')}</ol>
   ${active?`<form class="workoutSetForm" aria-label="Log a set for ${esc(name)}" onsubmit="event.preventDefault();logWorkoutSet(${index},this)">
    <label>Weight (kg)<input name="kg" type="number" inputmode="decimal" min="0" max="1500" step="any" required value="${last?.kg??0}"></label>
    <label>Reps<input name="reps" type="number" inputmode="numeric" min="1" max="1000" step="1" required placeholder="10" value="${last?.reps??''}"></label>
    <button type="submit" class="primary">Log set</button>
   </form><small>0 kg for bodyweight</small>`:''}
  </div>
 </article>`
}
function toggleWorkoutExerciseDetails(button){
 const body=document.getElementById(button.getAttribute('aria-controls'))
 body.hidden=!body.hidden
 button.setAttribute('aria-expanded',String(!body.hidden))
}
function workoutSetCount(count){
 return count?count+(count===1?' set logged':' sets logged'):'No sets logged'
}
function workoutSetText(set){
 return '<li>'+esc(liftText(set))+'</li>'
}
function logWorkoutSet(index,form){
 const entry=D(),name=plan().moves[index]
 if(!entry.timer||name===undefined||day>today()||!form.reportValidity())return
 const set={
  name,kg:form.elements.kg.valueAsNumber,reps:form.elements.reps.valueAsNumber,
  workoutId:entry.timer.id??=crypto.randomUUID(),moveIndex:index
 }
 entry.sets??=[]
 entry.sets.push(set)
 save()
 const list=form.previousElementSibling
 list.insertAdjacentHTML('beforeend',workoutSetText(set))
 form.closest('.workoutExercise').querySelector('.workoutSetCount').textContent=workoutSetCount(list.children.length)
 const log=$('.dayLog')
 if(log)log.outerHTML=trainingLog()
 toast('Set logged')
}
function markWorkoutExercise(index,complete){
 const timer=D().timer,moves=plan().moves
 if(!timer||moves[index]===undefined)return
 const checked=new Set(timer.checked)
 if(complete)checked.add(index)
 else checked.delete(index)
 timer.checked=[...checked]
 save()
 document.getElementById('workoutExerciseBody'+index).closest('.workoutExercise').dataset.complete=String(complete)
 $('#workoutExerciseCount').textContent=checked.size+' of '+moves.length+' complete'
 $('#workoutProgress').value=checked.size
}
function pauseWorkoutTimer(button){
 const timer=D().timer
 if(!timer)return
 if(timer.start){
  timer.elapsed+=Date.now()-timer.start
  delete timer.start
 }else timer.start=Date.now()
 save()
 button.textContent=timer.start?'Pause timer':'Resume timer'
 $('#workoutTimerStatus').textContent=timer.start?'Elapsed time':'Timer paused'
 tick()
}
function finishActiveWorkout(){
 const timer=D().timer
 if(!timer)return
 const remaining=plan().moves.length-timer.checked.length
 if(remaining&&!confirm('Finish with '+remaining+(remaining===1?' exercise':' exercises')+' still unchecked? Logged sets will stay.'))return
 finish()
}
function trainingWorkoutDetails(trigger){
 const source=paceMotion.captureCard(trigger?.closest('.trainPlan'))
 const entry=get(day),workout=plan(),future=day>today()
 sheet('Workout details','<section class="trainPlan workoutDetailHero"><div class="trainPlanStatus">'+I('dumbbell')+esc(nice(day))+'</div><h2>'+esc(workout.name)+'</h2></section>'+
  '<ol class="workoutPreviewMoves">'+workout.moves.map(name=>'<li>'+esc(name)+'</li>').join('')+'</ol>'+
  moveGuides(workout)+
  (entry.timer?'':(!future&&workout.min?btn('Start workout','startWorkout()','primary'):'')+btn('Change workout','chooseWorkout()','soft'))+
  btn('Reschedule',entry.timer?"if(confirm('Reschedule this workout? Its timer and checkmarks will reset. Logged sets will stay.'))movePlan()":'movePlan()','soft')+
  (!future&&workout.min?btn('Skip session',"skipTrainingSession()",'warn'):''),{morph:!!source})
 if(trigger)paceMotion.expandCard(source,$('.workoutDetailHero'),()=>{
  closeSheet()
  trigger.focus({preventScroll:true})
 })
}
function skipTrainingSession(){
 const entry=D()
 if(entry.timer&&!confirm('Skip this workout? Logged sets will stay.'))return
 entry.status='skip'
 delete entry.timer
 commit('Workout skipped')
}
function liftText(x){return (x.kg?x.kg+' kg':'Bodyweight')+' × '+x.reps}
function trainingLog(){
 const entry=get(day),sets=setsOn(day)
 const names=[...new Set(sets.map(s=>s.name))]
 const entries=names.map(name=>{
  const group=sets.filter(s=>s.name===name)
  const index=sets.findIndex(s=>s.name===name)
  const content=btn('<span class="symbol">'+I('dumbbell')+'</span><span class="fill">'+esc(name)+
   '<br><small>'+group.map(liftText).join(' • ')+'</small></span>','liftEditor('+index+')','item left full liftLine')
  return actionRow(content,name,[['Edit','liftEditor('+index+')'],['Delete','deleteLift('+index+')',true]])
 }).join('')+entry.logs.map((v,i)=>foodRowActivity(v,i)).join('')
 const summary=[sets.length?sets.length+(sets.length===1?' set':' sets')+' · '+Number(volume(day).toFixed(2))+' kg lifted':'',
  entry.logs.length?entry.logs.length+(entry.logs.length===1?' activity':' activities'):''].filter(Boolean).join(' · ')
 return `<section class="card stack dayLog">
  <div class="between"><h2>Workout log</h2>${summary?`<small>${summary}</small>`:''}</div>
  ${entries?'<div>'+entries+'</div>':'<p>No exercises or activities logged on this date.</p>'}
 </section>`
}
function trainingQuickLog(){
 const entry=get(day)
 const replay=entry.replay?link(I('play')+' Resume workout','replaySheet()'):
  pastEntries('sets').length?link(I('timer')+' Repeat workout','replayPick()'):''
 return `<section class="card stack trainQuickLog">
  <h2>Quick log</h2>
  <div class="grid trainLogButtons">
   ${btn(I('dumbbell')+'<span><span>Log exercise</span><small>Weight and reps</small></span>','liftEditor()','soft left')}
   ${btn(I('activity')+'<span><span>Log activity</span><small>Time and notes</small></span>','logActivity()','soft left')}
  </div>
  <div class="trainLogLinks">${link(I('timer')+' Log sets with rest timer','setsSheet()')}${replay}
   ${link(I('scale')+' '+(entry.weight?entry.weight+' kg':'Body weight'),'bodySheet()')}</div>
 </section>`
}
function previousActiveWorkout(){
 if(day!==today()||get(day).timer)return ''
 const previous=Object.keys(db.days).filter(d=>d<day&&get(d).timer).sort().at(-1)
 if(!previous)return ''
 return `<div class="card trainResume"><div class="fill"><strong>${esc(plan(previous).name)}</strong>
  <small>Workout in progress · ${nice(previous)}</small></div>
  ${btn('Resume session',`choose('${previous}');focusWorkoutSection('#trainPlanTitle')`,'soft')}</div>`
}
function train(){
 const entry=get(day),past=day<today(),future=day>today()
 const showPlan=entry.plan||entry.timer||entry.status||(!future&&!past&&!entry.hideSuggestion&&plan().moves.length)
 const tools=[['calendar-days','Workouts','chooseWorkout()'],['dumbbell','Exercise library','openLibrary("move")'],['chart-no-axes-column','Progress','trainingProgress()']]
 return trainingWeek()+`<div class="trainLayout">
  <div class="stack trainDay">
   ${entry.timer?btn('Resume workout','focusWorkoutSection("#workoutExercisesTitle")','primary full'):previousActiveWorkout()}
   ${btn('My routines','manageRoutines()','soft full')}
   ${showPlan?plannedSession():`<section class="card trainEmpty"><h2>No workout planned</h2>${btn(I('plus')+' Plan workout','chooseWorkout()','primary')}</section>`}
   ${workoutExerciseList()}
  </div>
  <div class="stack trainSide">
   ${future?'':trainingQuickLog()}
   <div class="trainingTools" role="group" aria-label="Training tools">${tools.map(([icon,label,action])=>btn(I(icon)+label,action)).join('')}</div>
   ${future?'':trainingLog()}
  </div>
 </div>`
}
function previousLift(name){
 const d=Object.keys(db.days).filter(k=>k<day).sort().reverse().find(k=>setsOn(k).some(s=>s.name.toLowerCase()===name.toLowerCase()))
 return d?{d,sets:setsOn(d).filter(s=>s.name.toLowerCase()===name.toLowerCase())}:null
}
function liftEditor(index=-1){
 const original=setsOn(day)[index]?.name
 sheet(original?'Edit exercise':'Add exercise','<small>'+nice(day,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'</small>'+
 input('trainName','Exercise',original||'','text','maxlength="90" placeholder="Search or type your own" autocomplete="off" oninput="suggestLift()"')+
 muscleDefs()+'<div id="liftMatches"></div><div id="liftHistory"></div><div class="liftGrid"><small>Set</small><small>Weight (kg)</small><small>Reps</small></div><div id="liftRows" class="stack"></div>'+
 btn(I('plus')+' Add set','addLiftRow()','soft')+'<small>Use 0 kg for bodyweight. New sets repeat the previous row.</small>'+
 btn(original?'Save changes':'Save exercise','saveLiftRows('+index+')','primary')+
 (original?btn('Delete exercise','deleteLift('+index+')','warn'):''))
 if(original){
  $('#liftHistory').insertAdjacentHTML('afterend',link('View lift progress','progressSheet('+JSON.stringify(original)+')'))
  setsOn(day).filter(x=>x.name===original).forEach(x=>addLiftRow(x))
  showLiftHistory()
 }else{addLiftRow();suggestLift()}
}
function suggestLift(){
 const q=val('trainName'),recent=Object.keys(db.days).filter(d=>d<=day).sort().reverse().flatMap(d=>setsOn(d).map(s=>s.name))
 const names=[...new Set([...recent,...plan().moves,...movementDB.map(x=>x[0])])]
 const matches=smartSearch.rank(names,q,'move').slice(0,5)
 $('#liftMatches').innerHTML=matches.map(n=>btn(illustratedLift(n),'pickLift('+JSON.stringify(n)+')','liftChip')).join('')
 showLiftHistory()
}
function pickLift(n){$('#trainName').value=n;$('#liftMatches').innerHTML='';showLiftHistory()}
function showLiftHistory(){
 const prev=previousLift(val('trainName'))
 $('#liftHistory').innerHTML=prev?'<small>Last time · '+nice(prev.d)+'<br>'+prev.sets.map(liftText).join(' • ')+'</small><br>'+link('Use previous sets','reuseLift()'):''
}
function reuseLift(){
 const prev=previousLift(val('trainName'))
 if(!prev)return
 if([...$('#liftRows').querySelectorAll('input')].some(i=>i.value)&&!confirm('Replace these rows with the previous sets?'))return
 $('#liftRows').innerHTML=''
 prev.sets.forEach(({kg,reps})=>addLiftRow({kg,reps}))
}
const editedSetLinks=new WeakMap()
function addLiftRow(x){
 const rows=$('#liftRows'),last=rows.lastElementChild
 const row=document.createElement('div')
 row.className='liftGrid'
 if(x?.workoutId)editedSetLinks.set(row,{workoutId:x.workoutId,moveIndex:x.moveIndex})
 row.innerHTML='<b></b><input aria-label="Weight in kilograms" type="number" inputmode="decimal" step="any" min="0" placeholder="0"><input aria-label="Reps" type="number" inputmode="numeric" min="1" placeholder="10"><button aria-label="Remove set" class="clear" onclick="this.parentNode.remove();numberLiftRows()">'+I('x')+'</button>'
 row.children[1].value=x?.kg??last?.children[1].value??''
 row.children[2].value=x?.reps??last?.children[2].value??''
 rows.appendChild(row)
 if(!x&&last)paceMotion.rise(row)
 numberLiftRows()
}
function numberLiftRows(){
 const rows=$('#liftRows').children
 Array.from(rows).forEach((r,i)=>{r.firstChild.textContent=i+1;r.lastChild.disabled=rows.length===1})
}
function deleteLift(index){
 const n=setsOn(day)[index].name
 if(confirm('Delete all sets of '+n+' for '+nice(day)+'?')){
  D().sets=setsOn(day).filter(x=>x.name!==n)
  commit('Exercise removed')
 }
}
function saveLiftRows(index){
 const name=val('trainName'),sets=setsOn(day),original=sets[index]?.name
 if(!name||day>today())return alert('Enter an exercise for today or a past date.')
 const next=[]
 for(const row of $('#liftRows').children){
  const kg=row.children[1].valueAsNumber,reps=row.children[2].valueAsNumber
  if(!Number.isFinite(kg)||kg<0||kg>1500||!Number.isInteger(reps)||reps<1||reps>1000)return alert('Enter 0–1500 kg and 1–1000 whole reps for each set.')
  next.push({name,reps,kg,...(name===original?editedSetLinks.get(row):null)})
 }
 const result=sets.filter(s=>s.name!==original)
 result.splice(index<0?result.length:index,0,...next)
 D().sets=result
 commit('Saved for '+nice(day))
}
