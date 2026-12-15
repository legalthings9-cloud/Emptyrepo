const coachRules = [
 'You are Pace, a fitness and study coach. Propose real edits when requested. Do not claim they were saved. Only include fields requested by the user. Return one JSON object with text (short explanation) and any of these optional fields:',
 'For rich replies optionally include format. It contains ordered blocks with kind heading, paragraph, or bullet and spans, each with text and optional bold, underline, and tone (accent, positive, notice). Styles can be combined. Use the same wording in format and in the full readable text answer. Use headings and bullets where useful. Do not use HTML or rely on color for meaning.',
 'stepGoal: positive integer daily step goal. stepCount: corrected actual steps for the selected date, only when explicitly logging or correcting an exact count; never guess actual steps. If unclear ask whether goal or count.',
 'workouts: array of 1 to 7 sessions, each {date:"YYYY-MM-DD",name:string,min:integer 1-240,moves:[string]}. Search exerciseSearch for each movement and reuse the exact name of a matching library exercise. Do not invent synonyms or create near-duplicate exercises. Only propose createExercise if the user explicitly requests a new movement and search finds no equivalent. For one workout default to selected date. Allow recovery between sessions.',
 'diet: array of a full fixed daily menu, repeated from the selected date until changed. Search foodSearch for each food and use exact matching catalog names in meal descriptions. Do not invent new foods, synonyms, or food-library records for foods that already match. If no match exists, explain that and clearly label any estimate. Each entry {meal:"Breakfast"|"Lunch"|"Dinner"|"Snacks",time:"HH:MM",name:"specific foods with portions in grams or household units",kcal:number,p:number,c:number,f:number}. Give kcal and grams protein, carbs and fat per entire meal. Respect dietary constraints and allergies. Aim near the daily energy goal. Do not prescribe extreme restriction. Do not invent a medical diet.',
 'focus: optional study session settings {subject:string up to 60 characters,minutes:integer 1-180,rest:integer 1-60,rounds:integer 1-8,goal:integer 1-1440,strict:boolean,alerts:boolean}. Include only the requested fields. Suggest changes for review, never start a timer. Strict and alerts require an explicit request.',
 'widget: optional Android home-screen widget configuration {title:string up to 24 characters,primary:"calories"|"steps"|"water"|"workout"|"focus"|"focusTimer",secondary: same choices or "none",theme:"blue"|"lime"|"dark"}. Choose layout stack, split (side-by-side metrics), or center (centered metrics) to match the description. Design directly from the user request without asking them to choose a preset. Use two different metrics or none as secondary. Use focus for completed study minutes versus goal and focusTimer for the active phase and its end time. Use these for study widget requests. When asked for a widget, return this configuration and let the user preview and add it.',
 'Answer every part of mixed requests. For daily reviews cover logged meals and macros, steps and relevant completed activity, and say which requested data is missing. A null step count means unrecorded, not zero. For users under 18, keep their actual age and avoid prescribing fat-loss cuts, calorie deficits, or restrictive macro targets. Discuss fueling growth, regular balanced meals, enjoyable activity, strength, and getting personalized help from a trusted adult or qualified clinician. Answer concrete food questions directly.',
 catalogActionRules,
 'For follow-ups return the complete revised proposal, retaining unchanged proposed edits. For an ordinary question return text alone in the JSON object.'
].join(' ')
let draft,previous=null,draftChat=null
const stepsFor=d=>get(d).override??get(d).health?.steps??get(d).steps??0
const fixed=d=>db.diets?.[Object.keys(db.diets||{}).filter(k=>k<=d).sort().pop()]||null
const coachButton=(label,kind='coach')=>btn(I('wand-sparkles')+' '+label,`coach('${kind}')`,'primary')
function coach(kind='coach',revise=false){
 if(!revise)previous=null
 const presets={
 coach:['Pace coach','Set my goal to 9,000 steps, make a 30-minute workout and build a fixed vegetarian diet.'],
 workout:['Create workout','Build a strength workout for the selected day. Include sets, reps and rest.'],
 diet:['Create fixed diet','Create a fixed daily menu with times, portions and macros to match my goals.'],
 tools:['Coach · calculators','Help me understand my calculator results and use them to plan meals or workouts.'],
 widget:['Design a widget','Make a clean dark widget that shows my steps and water.'],
 focus:['Focus coach','Help me choose focus and break lengths and a realistic daily study goal.'],
 focusWidget:['Design a Focus widget','Create a dark Study Focus widget with my study minutes and active timer.'],
 steps:['Change steps','Set my daily step goal to 10,000.']
 }
 if(pending)return toast('A request is in progress')
 ai('coach')
 if(!dlg.open)return
 $('dialog h2').textContent=revise?'Revise changes':presets[kind][0]
 let t=$('#request')
 t.placeholder=revise?'What should change?':presets[kind][1]
 t.value=revise||kind==='coach'?'':presets[kind][1]
 t.insertAdjacentHTML('beforebegin',`<div class="between"><b>${nice(day)}</b><small>${fmt(db.goals.steps)} steps · ${fmt(db.goals.kcal)} kcal goal</small></div>${!revise&&kind==='coach'?`<div class="grid three">${['Steps','Workout','Diet','Focus'].map(s=>btn(s,`coach('${s.toLowerCase()}')`,'soft')).join('')}</div>`:''}`)
 t.insertAdjacentHTML('afterend',`<small>Include equipment, preferences and allergies as needed. You review changes before saving.${revise?' Your previous proposal will be included.':''}</small>`)
 if(!providerHasKey())$('dialog .stack').insertAdjacentHTML('beforeend',`<small>No key? Make changes locally</small><div class="grid three">${btn('Edit steps','metrics()','soft')}${btn('Custom','custom()','soft')}${btn('Diary','manualDiet()','soft')}</div>`)
}
function saveSteps(){
 let n=Number(val('steps')),g=Number(val('stepTarget'))
 if(!Number.isSafeInteger(g)||g<1||!Number.isSafeInteger(n)||n<0)return alert('Use whole steps and a positive goal.')
 db.goals.steps=g
 if(val('steps')!=='')D().override=n
 else delete D().override
 commit('Steps updated')
}
function checkedText(v){if(typeof v!=='string'||!v.trim()||v.length>600)throw Error();return v.trim()}
function checkCoach(x,selectedDay=day){
 let out={text:typeof x.text==='string'?x.text:''}
 const format=validatedCoachFormat(x.format,out.text)
 if(format)out.format=format
 if(Array.isArray(x.nutritionSources)&&x.nutritionSources.length)out.nutritionSources=x.nutritionSources
 if(x.typicalEstimate===true)out.typicalEstimate=true
 if(x.actions!=null&&!(Array.isArray(x.actions)&&!x.actions.length))out.actions=normalizeCoachActions(x.actions,selectedDay)
 if(typeof x.open==='string'&&Object.hasOwn(coachPages,x.open))out.open=x.open
 if(x.widget!=null)out.widget=validateWidget(x.widget)
 if(x.focus!=null)out.focus=validateFocusChanges(x.focus)
 for(let k of ['stepGoal','stepCount'])if(x[k]!=null){
  let n=Number(x[k]);if(!Number.isSafeInteger(n)||n<(k==='stepGoal'?1:0)||x[k]===''||typeof x[k]==='boolean')throw Error()
  out[k]=n
 }
 if(x.workouts?.length){
  if(!Array.isArray(x.workouts)||x.workouts.length>7)throw Error()
  let seen=new Set()
  out.workouts=x.workouts.map(w=>{
   let d=w.date||selectedDay
   if(typeof d!=='string'||key(date(d))!==d||seen.has(d)||!Number.isInteger(+w.min)||+w.min<1||+w.min>240||!w.moves?.length||w.moves.length>40)throw Error()
   seen.add(d)
   return {date:d,name:checkedText(w.name),min:+w.min,moves:w.moves.map(checkedText)}
  })
 }
 if(x.diet?.length){
  if(!Array.isArray(x.diet)||x.diet.length>12)throw Error()
  out.diet=x.diet.map(m=>{
   if(!meals.includes(m.meal)||typeof m.time!=='string'||!/^([01]\d|2[0-3]):[0-5]\d$/.test(m.time))throw Error()
   let item={name:checkedText(m.name),time:m.time,meal:m.meal}
   for(let k of ['kcal','p','c','f']){
    if(m[k]==null||!Number.isFinite(+m[k])||+m[k]<0||+m[k]>10000)throw Error()
    item[k]=Math.round(+m[k]*10)/10
   }
   return item
  }).sort((a,b)=>a.time.localeCompare(b.time))
 }
 if(!out.text&&Object.keys(out).length===1)throw Error()
 return out
}
const locked=d=>!!get(d).timer||get(d).status==='done'
function coachReview(x,chatMessage=null){
 draftChat=chatMessage
 draft=checkCoach(x,chatMessage?.date||day)
 let {text,stepGoal,stepCount,workouts,diet,widget,focus,actions,open}=draft
 let changes=actions||focus||stepGoal||stepCount!=null||diet||workouts?.some(w=>!locked(w.date))
 sheet(changes?'Review changes':'Pace coach',`${draft.typicalEstimate?'<small>Typical estimate · no verified nutrition source</small>':''}
 ${renderCoachText(text,draft.format)}
 ${nutritionLinks(draft.nutritionSources)}
 ${stepGoal?`<h3>Daily step goal</h3><div class="big">${fmt(db.goals.steps)} → ${fmt(stepGoal)}</div>`:''}
 ${stepCount!=null?`<h3>${nice(day)} · Pace step count</h3><div class="big">${fmt(stepsFor(day))} → ${fmt(stepCount)}</div><small>This overrides the displayed total in Pace only.</small>`:''}
 ${(workouts||[]).map(w=>`<div class="line"></div><small>${nice(w.date)} · ${w.min} min</small><h3>${esc(w.name)}</h3><p>${w.moves.map(esc).join('\n')}</p><b>${locked(w.date)?'Protected session · won’t replace':'Replaces '+esc(plan(w.date).name)}</b>`).join('')}
 ${diet?`<h3>Fixed daily diet · from ${nice(day)}</h3>${dietDetails(diet,false)}<small>Repeats until the next diet change. Check portions and allergens. Food is logged only when you mark it eaten.</small>`:''}
 ${focus?focusChangeReview(focus):''}
 ${actions?'<h3>Journal & plan additions</h3>'+actions.map(describeCoachAction).join(''):''}
 ${open?btn('Open '+open,'go('+coachPages[open]+')','soft'):''}
 ${widget?widgetPreview(widget)+btn('Add widget to home screen','pinWidget(draft.widget)','primary'):''}
 ${changes?btn('Apply changes','applyCoach()','primary'):''}
 ${chatMessage?btn('Back to chat','closeSheet()','soft'):btn('Revise or follow up',"previous=draft;coach('coach',true)",'soft')}`)
}
function applyCoach(){
 const chatMessage=draftChat
 if(chatMessage?.applied)return toast('These changes are already saved')
 let {stepGoal,stepCount,workouts,diet,focus,actions=[]}=draft
 if(actions.length){
  try{actions=normalizeCoachActions(reviewedCatalogActions(actions),chatMessage?.date||day)}
  catch{return alert('An entry changed or a portion is invalid. Check the review or ask the coach for a fresh proposal.')}
 }
 const conflict=validateActionConflicts(actions,workouts)
 if(conflict)return alert(conflict)
 if(focus&&study().run)return alert('Finish your current focus session before applying these changes.')
 if(chatMessage)day=chatMessage.date
 applyCatalogActions(actions)
 if(focus)Object.assign(study(),focus)
 if(focus?.alerts&&window.Phone?.notificationsEnabled?.()===false)Phone.enableNotifications()
 if(stepGoal)db.goals.steps=stepGoal
 if(stepCount!=null)D().override=stepCount
 for(let w of workouts||[]){
  if(locked(w.date))continue
  let d=db.days[w.date]??=get(w.date)
  d.plan={name:w.name,type:'Personal',min:w.min,moves:w.moves}
  delete d.status
 }
 if(diet){
  (db.diets??={})[day]=diet
  if(draft.fromDiary){
   let sorted=D().food.map((x,j)=>({j,time:x.time||['08:00','12:30','19:00','16:00'][meals.indexOf(x.meal)]})).sort((a,b)=>a.time.localeCompare(b.time))
   sorted.forEach(({j,time},i)=>D().food[j].slot=time+'-'+i+'-'+diet[i].name)
  }
 }
 if(chatMessage)chatMessage.applied=true
 save()
 let first=workouts?.find(w=>!locked(w.date))
 if(first&&!diet)day=first.date
 go(chatMessage?8:diet?1:first?2:focus?6:0)
 toast('Changes saved')
}
function dietDetails(list,log){
 let sum=k=>fmt(list.reduce((a,m)=>a+m[k],0))
 return `<div><b>${sum('kcal')} kcal</b> · goal ${fmt(db.goals.kcal)}<br><small>${sum('p')}g protein · ${sum('c')}g carbs · ${sum('f')}g fat</small></div>${list.map((m,i)=>{
 let j=D().food.findIndex(x=>x.slot===m.time+'-'+i+'-'+m.name)
 return `<div class="item"><div class="between"><b>${esc(m.time)} · ${m.meal}</b><small>${fmt(m.kcal)} kcal</small></div><p>${esc(m.name)}</p><small>P ${m.p}g · C ${m.c}g · F ${m.f}g</small>${log?btn(j<0?'Mark eaten':'Logged · edit',j<0?`eat(${i})`:`editFood(D().food[${j}],${j})`,'link full'):''}</div>`
 }).join('')}`
}
function dietCard(){
 let list=fixed(day)
 return list?`<section class="card stack">${head('Fixed diet','Change',"coach('diet')")}${dietDetails(list,true)}${btn('Stop repeating from this day','stopDiet()','link')}</section>`:`<div class="grid">${coachButton('Fixed diet','diet')}${btn('Use diary as diet','manualDiet()','soft')}</div>`
}
function stopDiet(){if(confirm('Stop this recurring menu from '+nice(day)+'? Logged foods will stay.')){db.diets[day]=null;commit('Repeating menu stopped')}}
function eat(i){
 let m=fixed(day)[i],slot=m.time+'-'+i+'-'+m.name
 if(day>today())return alert('You can log this meal on its scheduled day.')
 if(!D().food.some(x=>x.slot===slot))appendFoodWithUndo([{...m,slot}],'Meal logged')
}
function manualDiet(){
 if(!D().food.length)return sheet('Use diary as diet','<p>Log a day of meals in Food, then choose “Use diary as diet” to repeat them each day.</p>'+btn('Add a meal','addFood()','primary'))
 let diet=D().food.map(x=>({...x,time:x.time||['08:00','12:30','19:00','16:00'][meals.indexOf(x.meal)]}))
 if(diet.length>12)return alert('Use a day with up to 12 entries.')
 coachReview({diet,text:'Repeat the selected diary from this day forward.'});draft.fromDiary=true
}


const coachSchema=(()=>{
 const str={type:'STRING'},int={type:'INTEGER'},num={type:'NUMBER'}
 const array=items=>({type:'ARRAY',items})
 const object=(properties,required=Object.keys(properties))=>({type:'OBJECT',properties,required})
 return JSON.stringify(object({
  text:str,format:coachReplySchema,nutritionSources:array(str),catalogFoodId:str,typicalEstimate:{type:'BOOLEAN'},stepGoal:int,stepCount:int,actions:actionSchema,open:{type:'STRING',enum:Object.keys(coachPages)},
  focus:object({subject:str,minutes:int,rest:int,rounds:int,goal:int,strict:{type:'BOOLEAN'},alerts:{type:'BOOLEAN'}},[]),
  widget:object({title:str,primary:{type:'STRING',enum:widgetMetrics},secondary:{type:'STRING',enum:[...widgetMetrics,'none']},theme:{type:'STRING',enum:widgetThemes},layout:{type:'STRING',enum:widgetLayouts}},['title','primary','secondary','theme']),
  workouts:array(object({date:str,name:str,min:int,moves:array(str)})),
  diet:array(object({meal:{type:'STRING',enum:['Breakfast','Lunch','Dinner','Snacks']},time:str,name:str,kcal:num,p:num,c:num,f:num}))
 },['text']))
})()
