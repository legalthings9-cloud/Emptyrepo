function guardInfo(list=false){
 const base={limits:{},selected:[],apps:{},left:3,enabled:false,until:0}
 return {...base,...JSON.parse(window.Phone?.guardState?.(list)||'{}')}
}
function guardRow(){
 const s=guardInfo()
 const status=s.enabled?(s.until>Date.now()?'Strict mode':'On')+' · '+s.selected.length+' selected':'Set up time prompts'
 return btn(I('alarm-clock')+'<span class="fill">Distraction apps<br><small>'+status+'</small></span>'+I('chevron-right'),'guardSheet()','card full left')
}
function guardSheet(){
 const s=guardInfo(),active=s.enabled,locked=active&&s.until>Date.now()
 const end=s.until>1e15?'schedule ends':new Date(s.until).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})
 let setup=''
 if(!active && s.selected.length){
  if(!s.usage)setup=btn('Allow Usage access','Phone.usageSettings()','primary')
  else if(!s.overlay)setup=btn('Allow display over other apps','Phone.overlaySettings()','primary')
  else setup=btn('Turn on time prompts','switchPrompts(true)','primary')
 }
 sheet('Distraction apps','<div id="guardSetup" class="stack">'+
 '<div class="card study stack"><div class="tag">'+(locked?'Strict until '+end:active?'Time prompts on':'Time prompts off')+'</div>'+
 '<h2>How long will you use it?</h2><div class="choices">'+[2,5,10,15].map(n=>'<b>'+n+' min</b>').join('')+'</div>'+
 '<small>Emergency · 5 minutes · '+s.left+' of 3 left today</small></div>'+
 '<small>Regular time ends when you leave the app. Three emergency passes are shared across all selected apps and reset at local midnight.</small>'+
 (locked?'<b>Only emergency passes are available until '+end+'.</b>':btn('Choose apps & daily limits'+(s.selected.length?' · '+s.selected.length:''),'pickApps()','soft'))+
 (Object.keys(s.limits).length?'<small>'+Object.keys(s.limits).length+' daily limits set · '+(active?'Active until midnight, then reset':'Turn on time prompts to enforce')+'</small>':'')+
 (active&&!locked?'<h3>Strict mode</h3><small>Lock regular choices and app edits for a set time. Strict study sessions also do this automatically.</small><div class="grid three">'+[15,30,60].map(n=>btn(n+' min','lockPrompts('+n+')','soft')).join('')+'</div>':'')+
 (!active&&s.selected.length?'<small>Choose Pace Fitness in Android settings. Usage access detects app switches. Display over other apps shows the prompt. Pace checks locally while enabled, including outside study sessions. Android may show a persistent notification.</small>':'')+
 setup+(active?btn('Stop time prompts','switchPrompts(false)','warn'):'')+
 '<small>Use Go home to leave without spending a pass. You can always stop prompts in Pace or through the service notification. Restart prompts after reboot.</small></div>')
}
function switchPrompts(on){
 if(!on&&guardInfo().until>Date.now()&&!confirm('Stop all prompts? Strict mode will still apply if you restart before time is up.'))return
 Phone.switchGuard(on)
 const refresh=()=>{
  if($('#guardSetup'))guardSheet()
  if(page===6)render()
 }
 setTimeout(refresh,400)
 setTimeout(refresh,1800)
}
function lockPrompts(n){
 if(!confirm('Allow only emergency passes for '+n+' minutes?'))return
 Phone.strictGuard(n);guardSheet();render()
}
function pickApps(){
 if(!window.Phone?.guardState)return alert('Choose apps in Pace Fitness on Android.')
 const state=guardInfo(true),chosen=new Set(state.selected),draft={...state.limits}
 const apps=Object.entries(state.apps).sort(([a,x],[b,y])=>Number(chosen.has(b))-Number(chosen.has(a))||x.localeCompare(y))
 sheet('Daily app limits','<small>Choose an app and enter minutes per day. Leave blank for prompts without a daily limit. Limits reset at local midnight.</small>'+
 input('filterGuard','Search apps','','search')+
 '<div id="guardApps" class="deskList"></div><button class="primary" id="saveGuard"></button><small>Turn on time prompts to enforce limits. Emergency passes still work after time runs out.</small>')
 function count(){$('#saveGuard').textContent='Save selection · '+chosen.size}
 function showApps(){
  const q=val('filterGuard').toLowerCase()
  $('#guardApps').innerHTML=apps.map(([id,name],i)=>!name.toLowerCase().includes(q)?'':
   '<div class="guardItem"><label class="row"><input class="guardCheck" type="checkbox" data-i="'+i+'" '+(chosen.has(id)?'checked':'')+'><span class="fill">'+esc(name)+'<br><small>'+esc(id)+'</small></span></label>'+
   (chosen.has(id)?'<label class="row dailyCap"><span class="fill">Daily minutes</span><input type="number" inputmode="numeric" min="1" max="1440" step="1" data-i="'+i+'" placeholder="No limit" value="'+esc(draft[id]??'')+'"></label>':'')+'</div>').join('')||'<small>No matching apps.</small>'
 }
 $('#guardApps').onchange=e=>{
  if(e.target.type!=='checkbox')return
  const id=apps[Number(e.target.dataset.i)][0]
  if(e.target.checked)chosen.add(id)
  else chosen.delete(id)
  count();showApps()
 }
 $('#guardApps').oninput=e=>{
  if(e.target.type==='number')draft[apps[Number(e.target.dataset.i)][0]]=e.target.validity.badInput?'invalid':e.target.value
 }
 $('#saveGuard').onclick=()=>{
  const limits={}
  for(const id of chosen){
   if(draft[id]==null||draft[id]==='')continue
   const n=Number(draft[id])
   if(!Number.isInteger(n)||n<1||n>1440)return alert('For '+state.apps[id]+', use 1–1440 whole minutes or leave blank.')
   limits[id]=n
  }
  Phone.selectApps(JSON.stringify({selected:[...chosen],limits}))
  guardSheet();render()
 }
 $('#filterGuard').oninput=showApps
 count();showApps()
}
document.addEventListener('visibilitychange',()=>{
 if(!document.hidden&&$('#guardSetup'))guardSheet()
})
