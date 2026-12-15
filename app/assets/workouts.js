// Keep the original numeric slots stable for programs and weekday suggestions.
// A null override hides a template. Scheduled days hold independent snapshots.
function workoutTemplates(){
 if(!db.workoutTemplates){
  db.workoutTemplates={}
  const previous=new Set()
  for(const [dateKey,entry] of Object.entries(db.days)){
   // Older sessions could run directly against a weekday suggestion.
   if(!entry.plan&&(entry.timer||entry.status==='done'))entry.plan=plan(dateKey)
   const p=entry.plan
   if(p?.type!=='Custom'||!Array.isArray(p.moves))continue
   const signature=JSON.stringify([p.name,p.min,p.moves])
   if(previous.has(signature))continue
   previous.add(signature)
   db.workoutTemplates['custom-'+dateKey]={...p,moves:[...p.moves]}
  }
 }
 return db.workoutTemplates
}
function rememberTemplate(workout){
 const templates=workoutTemplates()
 if(Object.values(templates).some(p=>p&&p.name===workout.name&&p.min===workout.min&&
  JSON.stringify(p.moves)===JSON.stringify(workout.moves)))return
 templates['custom-'+crypto.randomUUID()]={...workout,moves:[...workout.moves]}
}
function templateAt(id){
 const templates=workoutTemplates()
 if(Object.hasOwn(templates,id))return templates[id]
 if(!Number.isInteger(id)||!routines[id])return null
 const [name,min,type,moves]=routines[id]
 return {name,min,type,moves:moves.split('|')}
}
function routine(id){
 const p=templateAt(id)
 return p?{...p,moves:[...p.moves]}:{name:'Rest day',min:0,type:'Rest',moves:[]}
}
function workoutIds(){
 return [...Object.keys(workoutTemplates()).filter(id=>id.startsWith('custom-')), ...routines.keys()]
  .filter(id=>templateAt(id))
}
function workoutRows(manage=false){
 const ids=workoutIds()
 const customIds=ids.filter(id=>typeof id==='string')
 function group(title,items){
  if(!items.length)return ''
  return '<h3>'+title+'</h3><div>'+items.map(id=>{
   const p=templateAt(id),key=JSON.stringify(id)
   const content=btn('<span class="fill">'+esc(p.name)+'<br><small>'+esc(p.type)+
    (p.min?' · '+p.min+' min':'')+'</small></span>'+I('chevron-right'),(manage?'editWorkout(':'preview(')+key+')','item full left')
   return actionRow(content,p.name,[['Edit','editWorkout('+key+')'],['Delete','deleteWorkout('+key+')',true]])
  }).join('')+'</div>'
 }
 if(manage)return group('Saved routines',customIds)||'<small>No saved routines yet.</small>'
 return group('My workouts',customIds)+
  group('Ready-made workouts',ids.filter(Number.isInteger))
}
let routineManagement=false
function manageRoutines(){
 routineManagement=true
 sheet('My routines',btn('Add custom workout','custom()','primary')+workoutRows(true))
}
function editWorkout(id=null){
 const p=id===null?plan():templateAt(id)
 if(!p)return
 customWorkout={day,name:p.name,minutes:p.min,moves:[...p.moves],query:'',editing:true,id,type:p.type}
 showCustomWorkout()
}
function deleteWorkout(id=null){
 if(id===null){
  if(D().timer||D().status==='done')return toast('This session has already started')
  if(!confirm('Remove '+plan().name+' from '+nice(day)+'? Logged sets and activities will stay.'))return
  delete D().plan
  delete D().status
  D().hideSuggestion=true
  commit('Workout removed from this day')
  return
 }
 const p=templateAt(id)
 if(!p||!confirm('Delete '+p.name+' from Workouts? Scheduled copies and logs will stay.'))return
 if(typeof id==='string')delete workoutTemplates()[id]
 else workoutTemplates()[id]=null
 save()
 render()
 returnToRoutines()
}
function preview(id){
 const p=templateAt(id)
 if(!p)return
 sheet(esc(p.name),'<small>'+nice(day)+' · '+p.min+' min</small><ol>'+
  p.moves.map(m=>'<li>'+esc(m)+'</li>').join('')+'</ol>'+
  btn('Schedule for '+nice(day),'scheduleRoutine('+JSON.stringify(id)+')','primary'))
}

function returnToRoutines(){if(routineManagement)manageRoutines();else chooseWorkout()}
