const coachRecordChoices=[
 ['readLogs','Food and training journal'],['readFocus','Focus settings and study totals'],
 ['readHealth','Health and check-ins'],['readCalculations','Saved calculations'],
 ['readPhotos','Reviewable photo journal']
]
function coachRecordEnabled(id){return db.coachRecordAccess?.[id]!==false}
function setCoachRecordAccess(id,on){
 if(!coachRecordChoices.some(([key])=>id===key))return
 ;(db.coachRecordAccess??={})[id]=on
 save()
 const summary=$('#coachAccessSummary')
 if(summary)summary.textContent=coachAccessLabel()
}
function coachAccessLabel(){
 const count=coachRecordChoices.filter(([id])=>coachRecordEnabled(id)).length
 return count?'Records to share · '+count+' of '+coachRecordChoices.length+' enabled':'Records to share · None (0 of '+coachRecordChoices.length+')'
}
function diaryQuestion(message){
 const q=message.toLowerCase().replace(/[’']/g,'').trim()
 if(!q||/\b(log|record|add|delete|remove|change|replace|edit|update|suggest|recommend|should|plan)\b/.test(q)||
  /\b(week|month|year|average|compare|between|ago|tomorrow|monday|tuesday|wednesday|thursday|friday|saturday|sunday)\b/.test(q))return null
 // Route advice and mixed requests to Coach instead of ending with a diary card.
 if(/\b(how (?:can|should|do) (?:i|my)|can i (?:eat|drink|reduce)|lose|losing|cutting|deficit|review)\b/.test(q)||
  (/\b(steps|activity|training|workout)\b/.test(q)&&/\b(diet|food|meals|macros|carbs|protein)\b/.test(q)))return null
 const explicit=q.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
 const previous=coachMessages().slice().reverse().find(item=>item.localPanel)
 const followup=/^(and|what about)\b/.test(q)
 const d=explicit||(/\byesterday\b/.test(q)?shift(today(),-1):/\btoday\b/.test(q)?today():followup&&previous?previous.date:day)
 if(key(date(d))!==d)return null
 const meal=meals.find(label=>new RegExp('\\b'+label.toLowerCase()+'\\b').test(q))
 const start=/^(can (?:u|you) tell me |tell me |show me )?what (did )?i (eat|ate|have|had)\b/
 const foodQuery=start.test(q)||/^(show (?:me )?)?(my )?(food diary|food log|meals)( (for )?(today|yesterday|\d{4}-\d{2}-\d{2}))?[?.!]*$/.test(q)||
  (!!meal&&/^(what|show|and|tell me)\b/.test(q)&&/\b(my|logged|did i|today|yesterday)\b/.test(q))
 const nutrition=/\b(calories|kcal|protein|carbs|carbohydrates|fat|macros)\b/.test(q)&&(/\b(my (?:daily |total )?(?:calories|kcal|protein|carbs|carbohydrates|fat|macros)|did i|have i|i logged|i ate|logged)\b/.test(q)||
  (followup&&previous?.localPanel==='food'&&!/\bin\b/.test(q)))
 const entry=get(d),label=nice(d,{weekday:'short',month:'short',day:'numeric'})
 if(foodQuery||nutrition){
  const rows=meal?entry.food.filter(item=>item.meal===meal):entry.food
  const title=meal?meal+' · '+label:'Food diary · '+label
  if(!rows.length)return {panel:'food',date:d,text:title+'\nNo food entries logged.'}
  const sum=k=>fmt(rows.reduce((value,item)=>value+Number(item[k]||0),0))
  const totals=sum('kcal')+' kcal · '+sum('p')+' g protein · '+sum('c')+' g carbs · '+sum('f')+' g fat'
  const groups=meal?[meal]:[...new Set(rows.map(item=>item.meal||'Other'))]
  const list=groups.map(group=>group+': '+rows.filter(item=>(item.meal||'Other')===group).map(item=>item.name).join(', '))
  return {panel:'food',date:d,text:[title,...(foodQuery?list:[]),totals].join('\n')}
 }
 if(/^(how many steps|what (were|are) my steps|show (me )?my steps|my steps)\b/.test(q))
  return {panel:'activity',date:d,text:fmt(stepsFor(d))+' steps · '+label}
 if(/^(how much water|show (me )?my water|my water)\b/.test(q))
  return {panel:'activity',date:d,text:fmt(entry.water)+' ml water logged · '+label}
 if(/^(how (much|long|many minutes) did i (study|focus)|how many (study|focus) minutes|my study (time|minutes))\b/.test(q))
  return {panel:'focus',date:d,text:fmt(studyMinutes(d))+' study minutes completed · '+label}
 if(/^(what (exercises? did i (do|log)|did i (train|work out))|my workout log|show (me )?my workout log)\b/.test(q)){
  const lines=[...(entry.sets||[]).map(s=>s.name+' · '+s.reps+' reps × '+s.kg+' kg'),...entry.logs.map(w=>w.name+' · '+w.min+' min')]
  return {panel:'training',date:d,text:['Training log · '+label,...(lines.length?lines:['No completed workouts or sets logged.'])].join('\n')}
 }
 return null
}
const localChatPages={food:1,activity:0,focus:6,training:2}
function openLocalChatRecord(index){
 const message=coachMessages()[index]
 if(!message||!Object.hasOwn(localChatPages,message.localPanel))return
 day=message.date
 go(localChatPages[message.localPanel])
}

// Give the model fresh journal facts on relevant questions with the category enabled.
function primeCoachDiary(request,message){
 if(!message)return
 const q=message.toLowerCase()
 if(/\b(week|month|year|between|ago)\b/.test(q))return
 const explicit=q.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]
 const d=explicit||(/\byesterday\b/.test(q)?shift(today(),-1):/\btoday\b/.test(q)?today():request.day)
 if(key(date(d))!==d || d>today())return
 if(request.access.includes('food')&&/\b(ate|eaten|diet|food|meal|breakfast|lunch|dinner|snacks?|calories|macros|protein|carbs|hydration|water)\b/.test(q)){
  const record=readDay('food',d,request)
  // The usual lookup remains available for longer logs.
  if(JSON.stringify(record).length<=10000){
   request.results.push({panel:'food',value:[record]})
   request.sources.push('Food diary · '+nice(d))
  }
 }
 if(request.access.includes('training')&&/\b(exercise|workout|training|sets|reps|activity)\b/.test(q)){
  const record=readDay('training',d,request)
  if(JSON.stringify(record).length<=10000){
   request.results.push({panel:'training',value:[record]})
   request.sources.push('Training · '+nice(d))
  }
 }
 if(request.access.includes('health')&&/\b(steps|activity)\b/.test(q)){
  const entry=get(d)
  request.results.push({panel:'health',value:[{date:d,steps:loggedCoachSteps(entry),activeMinutes:entry.health?.minutes??null,distanceKm:entry.health?.km??null}]})
  request.sources.push('Activity · '+nice(d))
 }
}

function loggedCoachSteps(entry){return entry.override??entry.health?.steps??entry.steps??null}
