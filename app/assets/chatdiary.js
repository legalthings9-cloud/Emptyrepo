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
// Only complete UI commands qualify. Journal questions, including follow-ups,
// are handled by the selected provider.
function diaryNavigation(message,selectedDay=day){
 const match=/^(?:open|show)(?: me)? (?:my |the )?(?:food diary|food log)(?: (?:for )?(today|yesterday|\d{4}-\d{2}-\d{2}))?[.!?]?$/i.exec(message)
 if(!match)return null
 const when=match[1]?.toLowerCase()
 const d=when==='today'?today():when==='yesterday'?shift(today(),-1):when||selectedDay
 return key(date(d))===d?d:null
}
const localChatPages={food:1,activity:0,focus:6,training:2}
function openLocalChatRecord(index){
 const message=coachMessages()[index]
 if(!message||!Object.hasOwn(localChatPages,message.localPanel))return
 day=message.date
 go(localChatPages[message.localPanel])
}

// Give the model fresh journal facts on relevant questions with the category enabled.
function primeCoachDiary(request,message,previousQuestion=""){
 if(!message)return
 const q=message.toLowerCase()
 if(/\b(week|month|year|between|ago)\b/.test(q))return
 const foodTopics=/\b(ate|eaten|diet|food|meal|breakfast|lunch|dinner|snacks?|calories?|kcal|macros?|protein|carbs?|carbohydrates?|hydration|water)\b/i
 const journalReference=/\b(my|logged|recorded|did i|have i|i (?:ate|eat|had|logged|consumed)|yesterday|today)\b/i
 const foodFollowup=/^(?:and |what about\b)/.test(q)&&foodTopics.test(previousQuestion)&&journalReference.test(previousQuestion)
 function mentionedDate(text){
  return text.match(/\b\d{4}-\d{2}-\d{2}\b/)?.[0]||
   (/\byesterday\b/i.test(text)?shift(today(),-1):/\btoday\b/i.test(text)?today():null)
 }
 const d=mentionedDate(q)||(foodFollowup?mentionedDate(previousQuestion):null)||request.day
 if(key(date(d))!==d || d>today())return
 if(request.access.includes('food')&&foodTopics.test(q)&&(journalReference.test(q)||foodFollowup)){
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
