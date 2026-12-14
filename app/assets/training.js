function changeTrainMonth(step){
 const t=date(day),n=t.getDate()
 t.setDate(1)
 t.setMonth(t.getMonth()+step)
 const end=new Date(t.getFullYear(),t.getMonth()+1,0).getDate()
 t.setDate(Math.min(n,end))
 choose(key(t))
}
function trainMonth(){
 const start=day.slice(0,8)+'01',offset=(date(start).getDay()+6)%7
 const count=new Date(date(start).getFullYear(),date(start).getMonth()+1,0).getDate()
 const now=today()
 let cells=''
 for(let i=0;i<count;i++){
  const d=shift(start,i),x=get(d)
  const state=x.sets?.length||x.logs.length||x.status==='done'?'Logged':x.status==='skip'?'Skipped':x.plan?'Planned':''
  cells+='<button aria-label="'+nice(d)+(state?', '+state:'')+'" aria-pressed="'+(d===day)+'" class="calDay '+state+(d===now?' current':'')+'" '+(!i?'style="grid-column:'+(offset+1)+'"':'')+' onclick="choose(\''+d+'\')">'+(i+1)+'</button>'
 }
 return '<section class="card trainMonth"><div class="between"><h2>'+nice(start,{month:'long',year:'numeric'})+'</h2><div class="row"><button aria-label="Previous month" onclick="changeTrainMonth(-1)">'+I('chevron-left')+'</button><button aria-label="Next month" onclick="changeTrainMonth(1)">'+I('chevron-right')+'</button></div></div><div class="calDays">'+['Mo','Tu','We','Th','Fr','Sa','Su'].map(x=>'<small>'+x+'</small>').join('')+cells+'</div><div class="calKey"><span class="Logged">Logged</span><span class="Planned">Planned</span><span class="Skipped">Skipped</span></div></section>'
}
function liftText(x){return (x.kg?x.kg+' kg':'Bodyweight')+' × '+x.reps}
function train(){
 const x=get(day),sets=setsOn(day),future=day>today(),names=[...new Set(sets.map(s=>s.name))]
 const title=(day===today()?'Today · ':'')+nice(day,{weekday:'short',day:'numeric',month:'short'})
 const entries=names.map(name=>{
  const group=sets.filter(s=>s.name===name)
  const index=sets.findIndex(s=>s.name===name)
  return actionRow(btn('<span class="symbol">'+I('dumbbell')+'</span><span class="fill">'+esc(name)+'<br><small>'+group.map(liftText).join(' • ')+'</small></span>'+I('pencil'),'liftEditor('+index+')','item left full liftLine'),name,[['Edit','liftEditor('+index+')'],['Delete','deleteLift('+index+')',true]])
 }).join('')+x.logs.map((v,i)=>foodRowActivity(v,i)).join('')
 return trainMonth()+'<section class="card stack dayLog"><div class="between"><h2>'+title+'</h2>'+(future?'':link(I('scale')+' '+(x.weight?x.weight+' kg':'Body weight'),'bodySheet()'))+'</div>'+
 (sets.length?'<div class="liftSummary">'+names.length+' exercise'+(names.length===1?'':'s')+' · '+sets.length+' set'+(sets.length===1?'':'s')+' · '+Number(volume(day).toFixed(2))+' kg lifted</div>':'')+
 (future?btn('Plan workout','custom()','primary'):'<div class="liftActions">'+btn(I('plus')+' Exercise','liftEditor()','primary')+btn('Activity','logActivity()','soft')+'</div>')+
 (future?'':'<div class="grid replayNav">'+btn(I('timer')+(x.replay?' Resume workout':' Repeat workout'),x.replay?'replaySheet()':'replayPick()','soft')+btn(I('chart-no-axes-column')+' Lift progress','progressSheet()','soft')+'</div>')+
 (entries?'<div>'+entries+'</div>':future?'<small>Schedule a workout below. Log sets on the day.</small>':'<small>No workouts logged. Add an exercise for weights and reps, or an activity for time and distance.</small>')+'</section>'+
 '<h3>'+(x.plan?'Scheduled workout':'Suggested workout')+'</h3>'+trainingTools()
}
function previousLift(name){
 const d=Object.keys(db.days).filter(k=>k<day).sort().reverse().find(k=>setsOn(k).some(s=>s.name.toLowerCase()===name.toLowerCase()))
 return d?{d,sets:setsOn(d).filter(s=>s.name.toLowerCase()===name.toLowerCase())}:null
}
function liftEditor(index=-1){
 const original=setsOn(day)[index]?.name
 sheet(original?'Edit exercise':'Add exercise','<small>'+nice(day,{weekday:'long',month:'long',day:'numeric',year:'numeric'})+'</small>'+
 input('trainName','Exercise',original||'','text','maxlength="90" placeholder="Search or type your own" autocomplete="off" oninput="suggestLift()"')+
 '<div id="liftMatches"></div><div id="liftHistory"></div><div class="liftGrid"><small>Set</small><small>Weight (kg)</small><small>Reps</small></div><div id="liftRows" class="stack"></div>'+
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
 $('#liftMatches').innerHTML=matches.map(n=>btn(esc(n),'pickLift('+JSON.stringify(n)+')','liftChip')).join('')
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
 prev.sets.forEach(x=>addLiftRow(x))
}
function addLiftRow(x){
 const rows=$('#liftRows'),last=rows.lastElementChild
 const row=document.createElement('div')
 row.className='liftGrid'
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
  next.push({name,reps,kg})
 }
 const result=sets.filter(s=>s.name!==original)
 result.splice(index<0?result.length:index,0,...next)
 D().sets=result
 commit('Saved for '+nice(day))
}
