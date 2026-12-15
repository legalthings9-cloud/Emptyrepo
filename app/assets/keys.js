const liteModel='gemini-3.1-flash-lite'
// Only the opt-in, Keystore-encrypted native preference holds persistent keys.
const keyRing=(()=>{
 let items=[],active=0,draft=[],dirty=false,lookup=0
 const stored=window.Phone?.savedKey?.()||''
 if(stored.startsWith('{"paceKeys":')){
  try{
   const o=JSON.parse(stored)
   if(Array.isArray(o.paceKeys)&&o.paceKeys.every(k=>typeof k.name==='string'&&typeof k.value==='string')){
    items=o.paceKeys;active=items[o.active]?o.active:0
   }
  }catch{}
 }else if(stored)items=[{name:'Main',value:stored}]
 function current(){return items[active]?.value||''}
 function form(){
  draft=items.map(k=>({...k}))
  if(!draft.length&&sessionKey)draft.push({name:'Session',value:sessionKey})
  dirty=false
  return '<details><summary>Gemini settings</summary><div class="stack">'+
   input('model','Google AI Studio model',db.model,'text','autocomplete="off" spellcheck="false"')+
   link('Use 3.1 Flash-Lite', "document.querySelector('#model').value=liteModel")+
   btn('Check available models','keyRing.discover()','soft')+'<div id="geminiModels" aria-live="polite"></div>'+
   '<div id="keyRows" class="stack">'+rows(active)+'</div>'+
   '<div class="keyBox stack">'+input('keyLabel','Key name','','text','placeholder="Personal or work" maxlength="36" autocomplete="off"')+
   input('newKey','New Gemini API key','','password','autocomplete="new-password" spellcheck="false"')+
   btn(I('plus')+' Add key','keyRing.add()','soft')+'</div>'+
   '<label class="row"><input style="width:20px;height:20px;flex:none" type="checkbox" id="remember" '+(db.remember?'checked':'')+'>Remember keys on this device with Android Keystore</label>'+
   '<small>Save settings to apply changes. With Remember off, keys last only for this session and any saved copies are removed. Only the selected key is used. Keys in one project share its quota.</small></div></details>'
 }
 function rows(selected){
  return draft.length?'<b>Default key</b>'+draft.map((k,i)=>'<div class="keyRow"><label><input type="radio" name="keyPick" value="'+i+'" '+(i===selected?'checked':'')+'><span class="fill">'+esc(k.name)+'</span></label>'+link('Remove','keyRing.remove('+i+')')+'</div>').join(''):'<small>No keys added yet.</small>'
 }
 function selected(){return Number($('input[name="keyPick"]:checked')?.value||0)}
 function add(){
  const value=val('newKey'),name=val('keyLabel')||'Key '+(draft.length+1)
  if(!value||/\s/.test(value))return alert('Enter a Gemini key without spaces.')
  if(draft.some(k=>k.value===value))return alert('That key is already listed.')
  if(draft.some(k=>k.name.toLowerCase()===name.toLowerCase()))return alert('Choose a different key name.')
  const pick=selected()
  draft.push({name,value})
  dirty=true
  $('#newKey').value='';$('#keyLabel').value=''
  $('#keyRows').innerHTML=rows(pick)
  return true
 }
 function remove(i){
  const pick=selected()
  draft.splice(i,1);dirty=true
  $('#keyRows').innerHTML=rows(pick===i?0:pick>i?pick-1:pick)
 }
 function discover(){
  const key=val('newKey')||draft[selected()]?.value||sessionKey
  const output=$('#geminiModels')
  if(!key){output.textContent='Enter a Gemini key first.';return}
  if(!window.Phone?.listModels){output.textContent='Model checks are available in the Android app.';return}
  const id=String(++lookup)
  output.dataset.lookup=id
  output.textContent='Checking models with Google…'
  Phone.listModels(key,id)
 }
 function showModels(result){
  const output=$('#geminiModels')
  if(!output||output.dataset.lookup!==result.id)return
  if(result.error){output.textContent=result.error;return}
  const choices=[...new Set(result.models)].filter(name=>/^[A-Za-z0-9.-]+$/.test(name))
  if(!choices.length){output.textContent='Google listed no Gemini models for this key.';return}
  const available=choices.includes(val('model'))
  const preferred=[liteModel,'gemini-2.5-flash-lite','gemini-3.5-flash-lite'].find(model=>choices.includes(model))
  output.innerHTML='<div class="stack"><small>'+(available?'Google lists your current model for this key.':'Google did not list your current model for this key.')+' Choose a model and save settings.</small>'+
   select('availableModel','Available model',choices,available?val('model'):preferred||choices[0])+
   btn('Use selected model', "$('#model').value=val('availableModel');toast('Model selected. Save settings to use it.')",'soft')+'</div>'
 }
 function apply(){
  if((val('newKey')||val('keyLabel'))&&!add())return false
  const pick=selected(),remember=$('#remember').checked&&!!draft.length
  if(dirty||pick!==active||remember!==!!db.remember||draft.length!==items.length){
   if(remember&&!window.Phone?.saveKey)return alert('Persistent key storage requires the Android app.')
   if(window.Phone?.saveKey&&!Phone.saveKey(remember?JSON.stringify({paceKeys:draft,active:pick}):''))return alert('Key storage failed. Settings were not applied.')
   active=pick;items=draft.map(k=>({...k}));db.remember=remember
   sessionKey=current()
  }
  return true
 }
 function selector(){
  if(items.length<2)return ''
  return '<label>Key for this request<select id="requestKey">'+items.map((k,i)=>'<option value="'+i+'" '+(active===i?'selected':'')+'>'+esc(k.name)+'</option>').join('')+'</select></label>'
 }
 function request(){return $('#requestKey')?items[Number(val('requestKey'))]?.value:sessionKey}
 return {discover,showModels,current,form,apply,add,remove,selector,request}
})()
// Hold the selected credential outside the serializable coach prompt and journal.
const requestCredentials=new WeakMap()

function geminiModels(json){keyRing.showModels(JSON.parse(json))}

let savedNvidiaKey=window.Phone?.savedNvidiaKey?.()||''
let nvidiaKey=savedNvidiaKey

function aiProvider(){return db.aiProvider==='NVIDIA NIM'?'NVIDIA NIM':'Gemini'}
function providerHasKey(){return Boolean(aiProvider()==='NVIDIA NIM'?nvidiaKey:sessionKey)}
function nvidiaSettings(){
 return '<details id="nvidiaSettings"'+(aiProvider()==='NVIDIA NIM'?' open':'')+'><summary>NVIDIA NIM settings</summary><div class="stack">'+
  '<small>Nemotron 3.5 Super VL · thinking enabled for Coach</small>'+
  input('nvidiaKey','NVIDIA NIM API key',nvidiaKey,'password','autocomplete="new-password" spellcheck="false"')+
  toggle('rememberNvidia','Remember NVIDIA key on this device',!!savedNvidiaKey)+
  '<small>Clear the field and save to remove the key.</small></div></details>'
}
function validateNvidiaSettings(){
 const key=val('nvidiaKey')
 if(key&&!nvidiaValidKey(key)){
  alert('Enter a valid NVIDIA NIM key starting with nvapi-.')
  return false
 }
 if(val('aiProvider')==='NVIDIA NIM'&&!key){
  $('#nvidiaSettings').open=true
  $('#nvidiaKey').focus()
  alert('Add an NVIDIA NIM key or select Gemini.')
  return false
 }
 return true
}
function applyNvidiaSettings(){
 const key=val('nvidiaKey')
 const persistent=$('#rememberNvidia').checked?key:''
 if(persistent!==savedNvidiaKey){
  if(!window.Phone?.saveNvidiaKey?.(persistent)){
   alert('Could not save the NVIDIA key on this device.')
   return false
  }
  savedNvidiaKey=persistent
 }
 nvidiaKey=key
 db.aiProvider=val('aiProvider')
 return true
}
function nvidiaValidKey(key){return /^nvapi-[A-Za-z0-9_-]+$/.test(key)}
function sendProviderRequest(request,prompt,images,schema=''){
 const auth=requestCredentials.get(request)
 if(!auth)return aiError('Select an AI provider and enter its API key.')
 request.rawStream=''
 request.streamText=''
 updateCoachProgress(request)
 if(auth.provider==='NVIDIA NIM'){
  const format=schema?'\nReturn one JSON object using this schema: '+schema:''
  if(Phone.askNvidiaStream)Phone.askNvidiaStream(request.id,auth.key,prompt+format,images,request.kind==='plan',request.kind==='coach')
  else Phone.askNvidia(auth.key,prompt+format,images,request.kind==='plan',request.kind==='coach')
 }else if(Phone.askStream)Phone.askStream(request.id,auth.key,auth.model,prompt,images,schema)
 else Phone.ask(auth.key,auth.model,prompt,images,schema)
}
