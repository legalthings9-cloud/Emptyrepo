const catalogActionRules=[
 'Before proposing any food or exercise, search Pace using foodSearch and exerciseSearch. Search each specific item, review the returned matches, then reuse the exact returned foodId or exercise name. Never invent a catalog ID, a synonymous duplicate, or a new catalog item when a matching Pace entry exists. Do not create a food library record. A new exercise is allowed only when the user explicitly requests one and the search finds no exact or equivalent movement.',
 'For common nutrition questions look up the specific food in foodSearch first. A similar dish is not an exact match. If there is no relevant entry, give a clearly labeled typical estimate with an explicit food type, portion, preparation assumptions, and expected variation. No runtime web search is available. Do not invent citations or imply you verified a source outside the lookup results. Never present an estimate as a product label. Set typicalEstimate=true for an unsourced estimate. For a genuine match, set catalogFoodId to the returned food ID. Set nutritionSources to IDs of matching returned foods with a sourceUrl. Use only these sources. Never log or save an estimate automatically.',
 'For an explicitly requested new exercise, search exerciseSearch first. If an exact or equivalent movement exists, use its existing name and do not create another. Only when no equivalent exists may you use createExercise with exercise, muscle, equipment, level, category and optional instructions. Get valid choices from settings. Offer it for review. Do not claim it is saved or schedule the new exercise before approval.',
 'actions is an optional array of up to 12 reviewed changes. Each action has a kind and only the fields needed for that kind:',
 'food uses foodId, grams, meal and date. It must use a foodId returned by foodSearch, with the matching catalog name. Use a serving weight from search when the user asks for one serving. For an uncertain portion ask the user or clearly label the assumed grams. Never invent a foodId or create a duplicate food record.',
 'planExercise uses the exact exercise name returned by exerciseSearch and date. Workouts and workout plans must reuse existing library exercise names for matching movements. Do not invent new exercise names to represent an existing movement. createExercise is only for a new movement explicitly requested by the user after search confirms no equivalent exists. set uses an exact exercise name returned by search, reps, kg and date and only logs sets the user says they completed. Use 0 kg for bodyweight.',
 'water uses ml and date. task uses title, minutes and date (due date). habit uses title to create a new daily habit. goal uses metric (kcal, p, c, f, water, steps) and target to set a daily goal. The date defaults to the selected date. Log entries must be today or earlier. Explain what is proposed and let the user review before applying.',
 'moveFood and removeFood use entryRef and date from the food panel. moveFood also uses meal. updateSet and removeSet use entryRef and date from training. updateSet uses reps and kg. Only propose edits or removal when explicitly requested. Look up the entry first, and ask which one if several match. Never guess entryRef.',
 'open is an optional page name, one of Today, Food, Train, Focus, More, to offer a tap-to-open link when requested.'
].join(' ')

const actionSchema={type:'ARRAY',items:{type:'OBJECT',properties:{
 kind:{type:'STRING',enum:['food','planExercise','set','water','task','habit','goal','moveFood','removeFood','updateSet','removeSet','createExercise']},
 date:{type:'STRING'},entryRef:{type:'STRING'},foodId:{type:'STRING'},grams:{type:'NUMBER'},meal:{type:'STRING'},
 exercise:{type:'STRING'},muscle:{type:'STRING'},equipment:{type:'STRING'},level:{type:'STRING'},category:{type:'STRING'},instructions:{type:'STRING'},reps:{type:'INTEGER'},kg:{type:'NUMBER'},ml:{type:'INTEGER'},
 title:{type:'STRING'},minutes:{type:'INTEGER'},metric:{type:'STRING'},target:{type:'INTEGER'}
},required:['kind']}}

const coachPages={Today:0,Food:1,Train:2,Focus:6,More:7}
function catalogResults(panel,query){
 if(typeof query!=='string'||!query.trim()||query.length>120)return {error:'Enter a search query up to 120 characters'}
 if(panel==='foodSearch')return smartSearch.rank(dishIndex,query,'dish',r=>dishes[r.i][1]).slice(0,8).map(({i})=>{
  const [foodId,name,kcal,protein,carbs,fat,unit,grams]=dishes[i]
  const source=stapleFoods[foodId]
  return {foodId,name,per100g:{kcal,protein,carbs,fat},serving:{unit:unit||'grams',grams},
   ...(source?{sourceUrl:fdcUrl(source.fdc),valueType:'typical USDA reference'}:{})}
 })
 return smartSearch.rank(moveIndex,query,'move',r=>r.id).slice(0,8).map(({i})=>{
  const [exercise,primary,secondary,equipment,level,category]=movementDB[i]
  return {exercise,primary,secondary,equipment,level,category}
 })
}
function numberBetween(value,min,max,integer=false){
 return Number.isFinite(value)&&value>=min&&value<=max&&(!integer||Number.isInteger(value))
}
const coachGoalLimits={kcal:10000,p:500,c:1200,f:500,water:10000,steps:100000}
const coachGoalLabels={kcal:'Calories (kcal)',p:'Protein (g)',c:'Carbs (g)',f:'Fat (g)',water:'Water (ml)',steps:'Steps'}
const coachEditKinds={moveFood:'food',removeFood:'food',updateSet:'sets',removeSet:'sets'}
function coachEntryRef(date,index,entry){
 let hash=2166136261
 for(const char of JSON.stringify(entry))hash=Math.imul(hash^char.charCodeAt(0),16777619)
 return date+'/'+index+'/'+(hash>>>0).toString(36)
}
function getCoachEdit(action){
 const list=get(action.date)[coachEditKinds[action.kind]]||[]
 const index=Number(action.entryRef?.split('/')[1])
 const entry=list[index]
 if(!entry||coachEntryRef(action.date,index,entry)!==action.entryRef)return null
 return {list,index,entry}
}
function normalizeCoachActions(actions,selectedDay){
 if(!Array.isArray(actions)||!actions.length||actions.length>12)throw Error('Invalid actions')
 return actions.map(action=>{
  if(!action||typeof action!=='object')throw Error('Invalid action')
  const kind=action.kind,d=action.date??selectedDay
  if(typeof d!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(d)||key(date(d))!==d)throw Error('Invalid action date')
  if((['food','water','set'].includes(kind)||Object.hasOwn(coachEditKinds,kind))&&d>today())throw Error('A log date cannot be in the future')
  if(Object.hasOwn(coachEditKinds,kind)){
   const {entryRef,meal,reps,kg}=action
   const edit={kind,date:d,entryRef}
   if(typeof entryRef!=='string'||!getCoachEdit(edit))throw Error('Entry changed')
   if(kind==='moveFood'){
    if(!meals.includes(meal))throw Error('Invalid meal')
    edit.meal=meal
   }
   if(kind==='updateSet'){
    if(!numberBetween(reps,1,1000,true)||!numberBetween(kg,0,1500))throw Error('Invalid set')
    edit.reps=reps
    edit.kg=kg
   }
   return edit
  }
  if(kind==='food'){
   const {foodId,meal,grams}=action
   if(!dishes.some(row=>row[0]===foodId)||!meals.includes(meal)||!numberBetween(grams,1,5000))throw Error('Invalid food')
   return {kind,date:d,foodId,meal,grams:Math.round(grams*10)/10}
  }
  if(kind==='createExercise'){
   const [exercise,[muscle],,equipment,level,category,steps]=validatedExercise(action)
   return {kind,date:d,exercise,muscle,equipment,level,category,instructions:steps.join('\n')}
  }
  if(kind==='planExercise'||kind==='set'){
   const {exercise,kg,reps}=action
   if(!movementDB.some(row=>row[0]===exercise))throw Error('Invalid exercise')
   if(kind==='planExercise')return {kind,date:d,exercise}
   if(!numberBetween(reps,1,1000,true)||!numberBetween(kg,0,1500))throw Error('Invalid set')
   return {kind,date:d,exercise,kg,reps}
  }
  if(kind==='water'&&numberBetween(action.ml,1,5000,true))return {kind,date:d,ml:action.ml}
  if(kind==='task'&&typeof action.title==='string'&&action.title.trim()&&action.title.length<=120&&numberBetween(action.minutes,1,180,true))
   return {kind,date:d,title:action.title.trim(),minutes:action.minutes}
  if(kind==='habit'&&typeof action.title==='string'&&action.title.trim()&&action.title.length<=36)
   return {kind,date:d,title:action.title.trim()}
  if(kind==='goal'&&Object.hasOwn(coachGoalLimits,action.metric)&&numberBetween(action.target,1,coachGoalLimits[action.metric],true))
   return {kind,date:d,metric:action.metric,target:action.target}
  throw Error('Invalid action')
 })
}
function describeCoachAction(action,index){
 const {kind,date}=action
 let description
 if(kind==='food'){
  const index=dishes.findIndex(row=>row[0]===action.foodId)
  description=dishes[index][1]+' · '+action.grams+' g · '+action.meal+' · '+fmt(portionValues(index,action.grams).kcal)+' kcal'
 }
 if(kind==='createExercise')description='Create library exercise · '+action.exercise+' · '+[action.muscle,action.equipment,action.level,action.category].join(' · ')
 if(kind==='set')description=action.exercise+' · '+action.reps+' reps × '+action.kg+' kg'
 if(kind==='planExercise')description='Add to workout · '+action.exercise
 if(kind==='water')description='Log water · '+action.ml+' ml'
 if(kind==='task')description='Study task · '+action.title+' · '+action.minutes+' min'
 if(kind==='habit')description='Create daily habit · '+action.title
 if(kind==='goal')description=coachGoalLabels[action.metric]+' · '+db.goals[action.metric]+' → '+action.target
 if(Object.hasOwn(coachEditKinds,kind)){
  const edit=getCoachEdit(action)
  if(!edit)throw Error('Entry changed')
  const entry=edit.entry
  if(kind==='moveFood')description='Move '+entry.name+' · '+entry.meal+' → '+action.meal
  if(kind==='removeFood')description='Remove '+entry.name+' · '+entry.meal
  if(kind==='updateSet')description=entry.name+' · '+entry.reps+' × '+entry.kg+' kg → '+action.reps+' × '+action.kg+' kg'
  if(kind==='removeSet')description='Remove set · '+entry.name+' · '+entry.reps+' × '+entry.kg+' kg'
 }
 const when=kind==='createExercise'?'Exercise library':kind==='habit'||kind==='goal'?'Daily':nice(date,{day:'numeric',month:'short',year:'numeric'})
 const portion=kind==='food'?
  '<div class="grid">'+input('reviewGrams'+index,'Portion (g)',action.grams,'number')+
   select('reviewMeal'+index,'Meal',meals,action.meal)+'</div>':''
 return '<div class="item"><small>'+when+'</small><br><b>'+esc(description)+'</b>'+(kind==='createExercise'&&action.instructions?'<p class="coachPlain">'+esc(action.instructions)+'</p>':'')+portion+'</div>'
}
function reviewedCatalogActions(actions){
 return actions.map((action,index)=>{
  if(action.kind!=='food')return action
  return {...action,grams:Number(val('reviewGrams'+index)),meal:val('reviewMeal'+index)}
 })
}
function validateActionConflicts(actions,workouts){
 const edits=new Set()
 for(const action of actions.filter(action=>Object.hasOwn(coachEditKinds,action.kind))){
  const ref=coachEditKinds[action.kind]+'/'+action.entryRef
  if(edits.has(ref))return 'This proposal tries to change the same entry twice.'
  edits.add(ref)
 }
 const exercises=new Set()
 for(const action of actions){
  if(action.kind==='createExercise'){
   const name=action.exercise.toLowerCase().replace(/[^\p{L}\p{N}]/gu,'')
   if(exercises.has(name))return 'This proposal creates the same exercise twice.'
   exercises.add(name)
  }
  if(action.kind==='planExercise'&&locked(action.date))return 'A workout in this proposal has started or is complete.'
  if(action.kind==='planExercise'&&workouts?.some(w=>w.date===action.date))return 'Ask the coach to combine the two workout changes for the same date.'
 }
 return ''
}
function applyCatalogActions(actions){
 const edits=actions.filter(action=>Object.hasOwn(coachEditKinds,action.kind))
  .map(action=>({action,...getCoachEdit(action)}))
 // Work from the end of each day's list so removing an entry can't shift a later target.
 edits.sort((a,b)=>b.index-a.index)
 for(const {action,list,index,entry} of edits){
  if(action.kind==='moveFood'){
   const moved={...entry,meal:action.meal}
   delete moved.slot
   list[index]=moved
  }else if(action.kind==='updateSet')list[index]={...entry,reps:action.reps,kg:action.kg}
  else list.splice(index,1)
 }
 for(const action of actions){
  if(Object.hasOwn(coachEditKinds,action.kind))continue
  const {kind,date}=action
  if(kind==='createExercise'){
   persistExercise(validatedExercise(action))
   continue
  }
  if(kind==='goal'){
   db.goals[action.metric]=action.target
   continue
  }
  if(kind==='habit'){
   const habits=db.habits??=[]
   if(!habits.some(h=>h.name.toLowerCase()===action.title.toLowerCase()))habits.push({name:action.title,done:[]})
   continue
  }
  if(kind==='task'){
   const f=study()
   ;(f.tasks??=[]).push({name:action.title,minutes:action.minutes,due:date,done:false})
   continue
  }
  const entry=db.days[date]??=get(date)
  if(kind==='water')entry.water+=action.ml
  if(kind==='food'){
   const i=dishes.findIndex(row=>row[0]===action.foodId)
   entry.food.push({name:dishes[i][1]+' · '+action.grams+' g',meal:action.meal,...portionValues(i,action.grams)})
  }
  if(kind==='set')(entry.sets??=[]).push({name:action.exercise,reps:action.reps,kg:action.kg})
  if(kind==='planExercise'){
   const session=entry.plan||{name:'Custom workout',type:'Personal',min:20,moves:[]}
   if(!session.moves.includes(action.exercise))entry.plan={...session,moves:[...session.moves,action.exercise]}
  }
 }
}
