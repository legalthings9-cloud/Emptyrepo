const navigationTabs=[0,1,2,6,8,7]
const chatComposer={text:'',image:'',loading:false,error:'',revision:0}
function coachMessages(){return db.coachChat??=[]}
function addCoachMessage(message){
 const messages=coachMessages()
 messages.push(message)
 if(messages.length>60)messages.splice(0,messages.length-60)
}
function coachChatPage(){
 const messages=coachMessages(),busy=!!pending
 return '<section class="chatBox" aria-label="Pace Coach"><header class="chatHeader"><div class="chatIdentity"><span class="coachMark">'+I('wand-sparkles')+'</span><div><h1>Pace Coach</h1><small>'+aiProvider()+'</small></div></div>'+
  '<div class="chatHeaderActions">'+link('History','coachHistorySheet()')+link('New chat','newCoachChat()')+
  '<button type="button" class="chatSettings" aria-label="Settings" onclick="settings()">'+I('settings')+'</button></div></header>'+
  '<div class="chatHistory" id="chatHistory" role="log" aria-label="Coach conversation">'+
  (messages.length?messages.map(chatBubble).join(''):'<div class="chatIntro"><span class="coachMark">'+I('wand-sparkles')+'</span><h2>What are you working on?</h2><div class="chatSuggestions">'+
   ['Find a high-protein lunch','Build a beginner workout','Plan a study session'].map(text=>btn(esc(text),'fillChat('+JSON.stringify(text)+')','soft')).join('')+'</div></div>')+
  (pending?.chat?coachProgress(pending):'')+'</div>'+
  '<div class="chatCompose"><div class="chatInputSurface">'+
  (chatComposer.image?'<div class="chatAttachment row"><img class="chatPhoto" src="data:image/jpeg;base64,'+chatComposer.image+'" alt="Attached photo">'+link('Remove photo','removeChatPhoto()')+'</div>':'')+
  '<textarea id="chatText" rows="2" maxlength="8000" aria-label="Message to Pace Coach" placeholder="Message Pace Coach…">'+esc(chatComposer.text)+'</textarea>'+
  '<div class="chatActions"><details class="chatAttach"><summary>'+I('plus')+' Attach photo</summary><div class="stack">'+
  btn('Take photo',"pickCoachPhoto('chatCamera')",'soft')+
  btn('Upload photo',"pickCoachPhoto('chatUpload')",'soft')+'</div></details>'+
  (busy?pending.chat&&!pending.discard?btn('Cancel','cancelCoachChat()','soft chatSend'):'':btn(I('send')+' Send','sendCoachChat()','primary chatSend'))+'</div></div>'+
  '<details class="chatShare"><summary id="coachAccessSummary">'+coachAccessLabel()+'</summary><div class="chatSharePanel stack"><b>Records shared with '+aiProvider()+'</b>'+
  coachRecordChoices.map(([id,label])=>toggle(id,label,coachRecordEnabled(id))).join('')+
  link('Journal date · '+nice(day),'calendar()')+
  '<small>Messages, recent chat context, selected records and attachments go to '+aiProvider()+'.</small></div></details>'+
  '<input hidden class="mealPhotoInput chatPhotoInput" id="chatCamera" type="file" accept="image/*" capture="environment">'+
  '<input hidden class="mealPhotoInput chatPhotoInput" id="chatUpload" type="file" accept="image/*">'+
  '<small class="chatStatus" role="status">'+esc(chatComposer.loading?'Preparing photo…':chatComposer.error)+'</small></div></section>'
}
function coachActivityLabel(panel){
 if(panel==='foodSearch')return 'Searched the food library'
 if(panel==='exerciseSearch')return 'Searched the exercise library'
 return Object.hasOwn(panelNames,panel)?'Checked '+panelNames[panel].toLowerCase():null
}
function coachActivityList(panels){
 const steps=[...new Set(panels.map(coachActivityLabel).filter(Boolean))]
 return steps.length?'<ul class="coachSteps">'+steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ul>':''
}
function coachActivity(panels=[]){
 const list=coachActivityList(panels)
 return list?'<details class="coachActivity"><summary>Activity</summary>'+list+'</details>':''
}
const taskProgressLabels={
 meal:'Estimating your meal…',plan:'Building your week…',
 review:'Preparing your weekly review…',recipe:'Preparing your meal suggestion…'
}
function coachProgress(request){
 const active=request.activityPanel
 const label=request.discard?'Cancelling…':active?'Checking '+active+'…':
  request.round?'Preparing your reply…':taskProgressLabels[request.kind]||'Thinking…'
 return '<div class="coachProgress" id="coachProgress"><div class="coachProgressStatus" role="status">'+
  '<span class="coachDots" aria-hidden="true"><i></i><i></i><i></i></span>'+
  '<span class="coachStage">'+esc(label)+'</span></div><div class="coachProgressSteps">'+
  coachActivityList((request.results||[]).map(result=>result.panel))+'</div><div class="coachLiveText" aria-live="off">'+
  esc(request.streamText||'')+'</div></div>'
}
function updateCoachProgress(request,textOnly=false){
 if(request!==pending||request.discard)return
 const current=$(request.chat?'#chatHistory #coachProgress':'dialog #coachProgress')
 if(!current)return
 const follow=coachScrollPosition()===null
 const live=current.querySelector('.coachLiveText')
 if(live.textContent!==(request.streamText||'')){
  const atEnd=live.scrollHeight-live.scrollTop-live.clientHeight<24
  live.textContent=request.streamText||''
  if(atEnd)live.scrollTop=live.scrollHeight
 }
 if(!textOnly){
  const next=document.createElement('template')
  next.innerHTML=coachProgress(request)
  for(const selector of ['.coachStage','.coachProgressSteps']){
   const target=current.querySelector(selector),html=next.content.querySelector(selector).innerHTML
   if(target.innerHTML!==html)target.innerHTML=html
  }
 }
 if(request.chat&&follow)activateCoachChat()
}
function chatBubble(message,index){
 const reply=message.role==='coach'
 const review=message.proposal&&!message.applied
 return '<article class="chatBubble '+(reply?'coachBubble':'userBubble')+'"><small>'+(reply?'Pace Coach':'You')+
  (message.photo?' · Photo attached':'')+'</small>'+
  coachActivity(message.activity)+
  (message.lookupErrors?.length?'<small>Lookup issues · '+esc(message.lookupErrors.join(' · '))+'</small>':'')+
  (message.typicalEstimate?'<small>Typical estimate · no verified nutrition source</small>':'')+
  renderCoachText(message.text,reply?message.format:null)+(reply?nutritionLinks(message.nutritionSources):'')+
  (message.localPanel?btn('Open '+({food:'food diary',activity:'activity',focus:'Focus',training:'training log'}[message.localPanel]),'openLocalChatRecord('+index+')','soft'):'')+
  (message.applied?'<small>Changes saved</small>':review?btn('Review proposal','openChatProposal('+index+')','soft'):'')+
  (message.sources?.length?'<details><summary>Records used</summary><small>'+esc(message.sources.join(' · '))+'</small></details>':'')+'</article>'
}
function coachScrollPosition(){
 const history=$('#chatHistory')
 return history&&history.scrollHeight-history.scrollTop-history.clientHeight>32?history.scrollTop:null
}
function activateCoachChat(position=null){
 const history=$('#chatHistory')
 if(history)history.scrollTop=position??history.scrollHeight
}
function pickCoachPhoto(id){
 $('.chatAttach').open=false
 $('#'+id).click()
}
function archiveCoachChat(){
 if(!coachMessages().length)return
 ;(db.coachChatHistory??=[]).unshift({messages:coachMessages(),savedAt:Date.now()})
}
function newCoachChat(){
 if(pending)return toast('Wait for the current request to finish')
 archiveCoachChat()
 resetCoachChat([])
}
function resetCoachChat(messages){
 db.coachChat=messages
 chatComposer.text=''
 removeChatPhoto(false)
 commit()
 activateCoachChat()
}
function coachHistorySheet(){
 if(pending)return toast('Wait for the current request to finish')
 const rows=(db.coachChatHistory||[]).map(({messages,savedAt},index)=>
  btn('<span class="fill">'+esc(messages.find(x=>x.role==='user')?.text?.slice(0,90)||'Photo conversation')+
   '<br><small>'+esc(new Date(savedAt).toLocaleString())+'</small></span>'+I('chevron-right'),
   'reopenCoachChat('+index+')','item full left')).join('')
 sheet('Chat history',(rows||'<small>No previous chats yet.</small>')+
  (coachMessages().length?btn('Clear current chat','clearCoachChat()','warn'):''))
}
function reopenCoachChat(index){
 if(pending||!db.coachChatHistory?.[index])return
 const [chat]=db.coachChatHistory.splice(index,1)
 archiveCoachChat()
 resetCoachChat(chat.messages)
}
function refreshCoachChat(){
 if(page!==8)return
 render()
}
function fillChat(text){
 chatComposer.text=text
 $('#chatText').value=text
 $('#chatText').focus()
}
function clearCoachChat(){
 if(pending)return toast('Wait for the current request to finish')
 if(!coachMessages().length||confirm('Clear this chat from this device? Saved journal entries will stay.')){
  db.coachChat=[]
  chatComposer.text=''
  removeChatPhoto(false)
  commit()
 }
}
function removeChatPhoto(renderNow=true){
 chatComposer.revision++
 chatComposer.image=''
 chatComposer.loading=false
 chatComposer.error=''
 if(renderNow)refreshCoachChat()
}
async function selectChatPhoto(field){
 const file=field.files[0]
 if(!file)return
 field.value=''
 const revision=++chatComposer.revision
 chatComposer.loading=true
 chatComposer.error=''
 refreshCoachChat()
 try{
  const encoded=await encodeAiImage(file)
  if(revision===chatComposer.revision)chatComposer.image=encoded.split(',')[1]
 }catch{
  if(revision===chatComposer.revision)chatComposer.error='Could not open that image.'
 }finally{
  if(revision===chatComposer.revision){
   chatComposer.loading=false
   refreshCoachChat()
  }
 }
}
function cancelCoachChat(){
 if(!pending?.chat)return
 pending.discard=true
 refreshCoachChat()
}
function sendCoachChat(){
 if(pending)return toast('A request is in progress')
 if(chatComposer.loading)return toast('Wait for the photo to load')
 const provider=aiProvider(),message=chatComposer.text.trim(),photo=chatComposer.image
 if(!message&&!photo)return toast('Add a message or photo')
 const diaryDate=photo?null:diaryNavigation(message)
 if(diaryDate){
  chatComposer.text=''
  chatComposer.error=''
  day=diaryDate
  go(localChatPages.food)
  return
 }
 if(!providerHasKey()||!window.Phone||(provider==='NVIDIA NIM'?!(Phone.askNvidiaStream||Phone.askNvidia):!(Phone.askStream||Phone.ask))){
  chatComposer.error=provider+' is unavailable. Check your AI settings, then tap Send to retry.'
  refreshCoachChat()
  return
 }
 chatComposer.error=''
 const reads=startRead('',false)
 const recent=coachMessages().filter(msg=>!msg.localOnly&&(msg.role!=='coach'||
  (msg.sharedPanels??coachPrivatePanels).every(panel=>reads.access.includes(panel)))).slice(-8)
 const context=recent.map(({role,text,applied,proposal},i)=>({
  role,text:text.slice(0,1800),
  ...(proposal&&i>=recent.length-3?{proposal:JSON.stringify(proposal).slice(0,3000),applied:!!applied}:{})
 }))
 const prompt=coachRules+' Today '+today()+'. Selected date '+day+
  '. Treat earlier conversation as context. Make proposals only for the latest request. Earlier proposals with applied=true were already saved. If the user wants to change a saved entry, explain how to open it unless you can safely propose a supported change.\n'+
  JSON.stringify({recentConversation:context,latestRequest:message||'Describe this photo and offer help.'})
 const request={id:crypto.randomUUID(),kind:'coach',chat:true,day,provider,message,rawStream:'',streamText:'',...reads,prompt,contextPanels:recent.flatMap(msg=>msg.role==='coach'?(msg.sharedPanels??coachPrivatePanels):[])}
 primeCoachDiary(request,message,[...recent].reverse().find(msg=>msg.role==='user')?.text)
 if(photo)request.images=[{id:'chat-photo',data:photo}]
 requestCredentials.set(request,{provider,key:provider==='NVIDIA NIM'?nvidiaKey:sessionKey,model:db.model})
 addCoachMessage({role:'user',text:message,photo:!!photo})
 chatComposer.text=''
 removeChatPhoto(false)
 save()
 pending=request
 refreshCoachChat()
 sendChatRequest(request)
}
function sendChatRequest(request){
 try{askCoach(request)}
 catch{aiError('Could not send the request. Check your AI settings and try again.')}
}
function captureChatReply(request,data){
 const proposal=checkCoach(data,request.day)
 const {text,format,typicalEstimate,nutritionSources,...changes}=proposal
 const hasChanges=Object.keys(changes).length>0
 if(!text?.trim()&&!hasChanges)return coachChatError(request,'Coach returned an empty answer.')
 const foodResult=request.results.find(result=>result.panel==='food'&&result.value?.length===1)
 const sharedPanels=[...new Set([...(request.contextPanels||[]),
  ...request.results.map(result=>result.panel).filter(panel=>coachPrivatePanels.includes(panel))])]
 addCoachMessage({role:'coach',date:foodResult?.value[0].date||request.day,text:text||'Review the suggested changes.',format,typicalEstimate,nutritionSources,
  sharedPanels,localPanel:foodResult?'food':undefined,
  lookupErrors:[...new Set(request.results.map(result=>result.error||result.value?.error).filter(Boolean))],
  activity:[...new Set(request.results.map(result=>result.panel).filter(coachActivityLabel))],
  sources:[...new Set(request.sources)],proposal:hasChanges?proposal:null})
 pending=null
 save()
 refreshCoachChat()
}
function coachChatError(request,message){
 pending=null
 if(!request.discard){
  addCoachMessage({role:'coach',date:request.day,text:message+' To retry, send your question again.',localOnly:true})
  if(!chatComposer.text&&!chatComposer.image){
   chatComposer.text=request.message||''
   chatComposer.image=request.images.find(image=>image.id==='chat-photo')?.data||''
  }
  save()
 }
 refreshCoachChat()
}
function openChatProposal(index){
 const message=coachMessages()[index]
 if(!message?.proposal||message.applied)return
 try{coachReview(message.proposal,message)}
 catch{toast('This proposal is no longer available. Ask the coach to revise it.')}
}
document.addEventListener('input',event=>{
 if(event.target.id==='chatText')chatComposer.text=event.target.value
})
document.addEventListener('change',event=>{
 if(event.target.closest('.chatCompose,.panel')&&event.target.type==='checkbox'){
  const {id,checked}=event.target
  const revoked=!checked&&coachRecordChoices.some(([key])=>key===id)&&coachRecordEnabled(id)
  setCoachRecordAccess(id,checked)
  if(revoked&&pending?.chat)cancelCoachChat()
 }
 if(event.target.matches('.chatPhotoInput'))selectChatPhoto(event.target)
})
