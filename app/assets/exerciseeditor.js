const exerciseMuscles = [...new Set(movementDB.flatMap(row=>row[1]))].sort()
const exerciseEquipment = [...new Set(movementDB.map(row=>row[3]).concat('other'))].sort()
const exerciseTypes = [...new Set(movementDB.map(row=>row[5]))].sort()
const exerciseLevels = ['beginner','intermediate','advanced']
const builtInExerciseCount=movementDB.length

function customExerciseRows(){return db.customExercises??=[]}
function loadCustomExercises(){
 for(const row of customExerciseRows())movementDB.push(row)
 rebuildMoveIndex()
}
function validatedExercise({exercise,muscle,equipment,level,category,instructions},except=-1){
 const name=typeof exercise==='string'?exercise.trim():''
 const steps=typeof instructions==='string'?instructions.trim().split(/\n+/).map(s=>s.trim()).filter(Boolean):[]
 if(!name||name.length>90||!exerciseMuscles.includes(muscle)||!exerciseEquipment.includes(equipment)||
    !exerciseLevels.includes(level)||!exerciseTypes.includes(category)||steps.length>20||
    steps.join('\n').length>1800)throw Error('Enter a name and select the exercise details.')
 const normalized=name.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
 if(!normalized)throw Error('Enter a name with letters or numbers.')
 if(movementDB.some(([n],i)=>i!==except&&n.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')===normalized))
  throw Error('An exercise with that name already exists.')
 return [name,[muscle],[],equipment,level,category,steps]
}
function persistExercise(row,index=-1){
 if(index<0){
  movementDB.push(row)
  customExerciseRows().push(row)
 }else{
  const previous=movementDB[index][0]
  movementDB[index]=row
  customExerciseRows()[index-builtInExerciseCount]=row
  const saved=db.librarySaved?.move
  if(saved?.includes(previous))saved[saved.indexOf(previous)]=row[0]
 }
 rebuildMoveIndex()
}
function exerciseEditor(index=-1,fromWorkout=false){
 if(index>=0&&index<builtInExerciseCount)return
 const [name,p,,gear,level,category,steps]=movementDB[index]||['',['abdominals'],[],'body only','beginner','strength',[]]
 sheet(index<0?'New exercise':'Edit library exercise',
  input('exerciseName','Exercise name',name,'text','maxlength="90"')+
  '<div class="grid">'+select('exerciseMuscle','Primary muscle',exerciseMuscles,p[0])+
  select('exerciseGear','Equipment',exerciseEquipment,gear)+
  select('exerciseLevel','Level',exerciseLevels,level)+select('exerciseType','Type',exerciseTypes,category)+'</div>'+
  '<label>Instructions (optional)<textarea id="exerciseInstructions" maxlength="1800">'+esc(steps.join('\n'))+'</textarea></label>'+
  btn('Save to exercise library','saveExerciseEditor('+index+','+fromWorkout+')','primary')+
  btn('Cancel',fromWorkout?'showCustomWorkout()':'openLibrary("move",true)','soft'))
}
function saveExerciseEditor(index,fromWorkout){
 let row
 try{
  row=validatedExercise({exercise:val('exerciseName'),muscle:val('exerciseMuscle'),
   equipment:val('exerciseGear'),level:val('exerciseLevel'),category:val('exerciseType'),
   instructions:val('exerciseInstructions')},index)
 }catch(error){return alert(error.message)}
 persistExercise(row,index)
 save()
 if(fromWorkout){customWorkout.moves.add(row[0]);showCustomWorkout()}
 else{openLibrary('move');$('#libSearch').value=row[0];filterLibrary()}
 toast('Exercise saved')
}
function deleteLibraryExercise(index){
 const row=movementDB[index]
 if(index<builtInExerciseCount||!row||!confirm('Delete '+row[0]+' from your exercise library? Logged sets will stay.'))return
 movementDB.splice(index,1)
 customExerciseRows().splice(index-builtInExerciseCount,1)
 building=building.filter(i=>i!==index).map(i=>i>index?i-1:i)
 if(db.librarySaved?.move)db.librarySaved.move=db.librarySaved.move.filter(name=>name!==row[0])
 rebuildMoveIndex()
 save()
 openLibrary('move',true)
 toast('Exercise deleted')
}

let customWorkout
function custom(){
 customWorkout={day,name:'',minutes:20,moves:new Set(),query:''}
 showCustomWorkout()
}
function showCustomWorkout(){
 sheet('Add custom workout',
  '<small>'+nice(customWorkout.day)+'</small>'+
  input('activity','Workout name',customWorkout.name,'text','maxlength="70"')+
  input('minutes','Minutes',customWorkout.minutes)+
  '<div id="selectedWorkoutMoves" class="stack"></div>'+
  '<label>Find exercises<input id="workoutSearch" type="search" value="'+esc(customWorkout.query)+'" placeholder="Search exercise library"></label>'+
  '<div id="workoutChoices"></div>'+
  btn('+ Create exercise','rememberWorkout();exerciseEditor(-1,true)','soft')+
  btn('Schedule workout','scheduleCustom()','primary'))
 $('#workoutSearch').oninput=showWorkoutChoices
 showWorkoutChoices()
}
function rememberWorkout(){
 customWorkout.name=val('activity')
 customWorkout.minutes=val('minutes')
 customWorkout.query=val('workoutSearch')
}
function showWorkoutChoices(){
 const chosen=customWorkout.moves
 $('#selectedWorkoutMoves').innerHTML=chosen.size?'<h3>Selected exercises</h3>'+[...chosen].map(name=>
  '<div class="between"><b>'+esc(name)+'</b>'+btn('Remove','toggleWorkoutExercise('+JSON.stringify(name)+')','soft')+'</div>').join(''):''
 const results=smartSearch.rank(moveIndex,val('workoutSearch'),'move',row=>row.id).slice(0,12)
 $('#workoutChoices').innerHTML=results.length?results.map(({id})=>
  '<label class="workoutOption"><input type="checkbox" '+(chosen.has(id)?'checked ':'')+
  'onchange="'+esc('toggleWorkoutExercise('+JSON.stringify(id)+')')+'">'+esc(id)+'</label>').join(''):'<p>No matching exercises.</p>'
}
function toggleWorkoutExercise(name){
 const chosen=customWorkout.moves
 if(chosen.has(name))chosen.delete(name)
 else chosen.add(name)
 // Keep the actual checkbox in place so focus stays on it during keyboard selection.
 const active=document.activeElement
 if(active?.matches('#workoutChoices input')){
  const idx=[...$('#workoutChoices').querySelectorAll('input')].indexOf(active)
  showWorkoutChoices()
  $('#workoutChoices').querySelectorAll('input')[idx]?.focus({preventScroll:true})
 }else showWorkoutChoices()
}
function scheduleCustom(){
 rememberWorkout()
 const {name,moves,day:scheduled}=customWorkout,min=Number(customWorkout.minutes)
 if(!name||!moves.size||!Number.isInteger(min)||min<1||min>360)return alert('Enter a name, 1–360 minutes and at least one exercise.')
 const entry=get(scheduled)
 if(entry.timer||entry.status==='done')return alert('Choose a date without an active or completed workout.')
 if(entry.plan&&!confirm('Replace the scheduled workout for '+nice(scheduled)+'?'))return
 day=scheduled
 assign({name,min,type:'Custom',moves:[...moves]})
}
