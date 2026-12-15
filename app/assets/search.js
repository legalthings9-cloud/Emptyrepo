// Index food names and exercise metadata separately to avoid partial alias collisions.
const smartSearch=(()=>{
 const groups={
 dish:[
 'chapati chapatti chapathi chappati phulka fulka roti रोटी चपाती','paratha parantha paranthe parathe पराठा','puri poori पूरी','dosa dosai dose डोसा','idli idly इडली','sambar sambhar सांभर','vada vadai wada','biryani biriyani biriani बिरयानी','pulao pulav pilaf','rice chawal chaawal चावल','dal daal dhal dahl lentils lentil दाल','tadka tarka tempering','chana channa chole chhole chickpea chickpeas छोले चना','rajma rajmah राजमा','moong mung','urad udad','khichdi khichri khitchdi kitchari खिचड़ी','dahi yogurt yoghurt curd curds दही','suji sooji rava rawa semolina','atta aata','poha pohe पोहा','chilla cheela chila','golgappa golgappe puchka phuchka gupchup panipuri','chai tea चाय','milk doodh dudh दूध','paneer panir पनीर','butter makhan मक्खन','chicken murgh murg चिकन','egg eggs anda ande अंडा','fish machli machhli','goat goatmeat','palak spinach पालक','gobhi gobi cauliflower','aloo alu potato potatoes आलू','baingan brinjal eggplant aubergine','bhindi okra भिंडी','peas matar mattar','onion pyaaz pyaz','tomato tamatar tomatoes','capsicum shimlamirch','coriander dhania cilantro','cucumber kheera khira','carrot gajar','pumpkin kaddu','lauki doodhi dudhi','tinda roundgourd','corn makki maize','peanut peanuts groundnut','kaju cashew cashews','almond almonds badam','banana kela','apple seb','mango aam','sugar chini cheeni','ghee घी','makhana foxnut','pav pao','bhaji bhaaji','bhature bhatura','jaggery gur gud','sugarcane ganna','soy soya','naan nan','coffee kaapi','lassi लस्सी','chaas chhach chaach buttermilk','bread doublebread','oats oat','noodle noodles','chutney chatni','kheer खीर','sabzi sabji subzi','vegetable vegetables veg','prawn prawns shrimp','wheat gehun','besan gramflour','ragi nachni','bajra bajri','jowar sorghum','til sesame','jeera cumin','water paani पानी'
 ],
 move:[
 'pushup pushups pressup pressups','pullup pullups','chinup chinups','situp situps','deadlift deadlifts dl','squat squats','lunge lunges','dip dips','curl curls','row rows rowing','bench benches','raise raises','fly flyes flies','extension extensions','crunch crunches','press presses','dumbbell dumbbells db','barbell barbells bb','kettlebell kettlebells kb','bodyweight bodyonly noequipment calisthenics','abdominals abs core abdomen absworkout','quadriceps quads quad','butt glutes glute gluteus','shoulder shoulders delts deltoid deltoids','chest pec pecs pectorals','lats latissimus lat','traps trapezius','biceps bicep','triceps tricep','hamstrings hamstring hams','calf calves','cardio endurance aerobic','beginner easy novice','intermediate moderate','advanced expert','bands band','yoga asana','lateral side','rear posterior','front anterior','incline inclined','pulldown pulldowns','leg legs','arm arms','plank planks','stretch stretches stretching'
 ]}
 const phrases={
 dish:[
 ['pani puri|paani puri|pani poori|gol gappa|पानी पुरी','panipuri'],['kidney beans?','rajma'],['cottage cheese','paneer'],['clarified butter','ghee'],['lady ?fingers?','bhindi'],['bottle gourd','lauki'],['green gram','moong'],['black gram','urad'],['fox nuts?','makhana'],['bell peppers?|shimla mirch','capsicum'],['gram flour','besan'],['wheat flour','atta'],['murgh makhani|murg makhani','butter chicken'],['pavbhaji','pav bhaji'],['rajmachawal','rajma chawal'],['dalmakhani','dal makhani'],['fried flatbread','puri']
 ],
 move:[
 ['push ups?|press ups?','pushups'],['pull ups?','pullups'],['chin ups?','chinups'],['sit ups?','situps'],['dead lifts?','deadlift'],['pull downs?','pulldown'],['benchpress','bench press'],['body only|body weight|no equipment|without equipment','bodyweight'],['dumb bells?','dumbbell'],['bar bells?','barbell'],['kettle bells?','kettlebell'],['rdl|rdls','romanian deadlift'],['ohp|overhead press','military press'],['bp','bench press'],['bss','bulgarian split squat'],['ez bar','ezbar'],['leg day','legs'],['pec deck','butterfly'],['tricep pushdown','triceps pushdown']
 ]}
 const normalize=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^\p{L}\p{N}\p{M}]+/gu,' ').trim()
 const maps={},patterns={}
 for(const t in groups){
  const m=maps[t]=new Map()
  for(const line of groups[t]){
   const words=normalize(line).split(' '),base=m.get(words[0])||words[0]
   for(const w of words)m.set(w,base)
  }
  patterns[t]=phrases[t].map(([p,v])=>[new RegExp('(^| )('+p+')(?= |$)','g'),'$1'+v])
 }
 function canon(raw,t){
  let s=normalize(raw)
  for(const [p,v] of patterns[t])s=s.replace(p,v)
  return s.split(' ').filter(Boolean).map(w=>maps[t].get(w)||w)
 }
 const cache=new Map()
 function index(name,t,other=''){
  const k=t+'|'+name+'|'+other
  if(cache.has(k))return cache.get(k)
  const w=canon(name,t),forms=name.split(/[(),/]/).map(v=>canon(v,t).sort().join(' ')).filter(Boolean)
  const record={name,plain:normalize(name),w,forms,joined:w.join(''),extra:other?canon(other,t):[]}
  if(cache.size<6000)cache.set(k,record)
  return record
 }
 const byName={dish:new Map(),move:new Map()}
 for(const r of dishIndex)byName.dish.set(dishes[r.i][1],r)
 for(const r of moveIndex)byName.move.set(r.id,r)
 function entry(t,name){
  const r=byName[t].get(name)
  if(!r)return index(name,t)
  if(!r.record)r.record=index(name,t,t==='move'?movementDB[r.i].slice(1,6).flat().join(' '):'')
  return r.record
 }
 function near(a,b){
  if(a.length<4||b.length<4||Math.abs(a.length-b.length)>1)return false
  let i=0
  while(i<a.length&&a[i]===b[i])i++
  if(a.length===b.length)return a.slice(i+1)===b.slice(i+1)||(a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2))
  return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i)
 }
 function score(x,q,words,t,sorted,joined){
  if(x.plain===q)return 0
  const aliases=[...(db.nicknames?.[t]?.[x.name]||[]),...(t==='move'?machineAliases[x.name]||[]:[])]
  if(Array.isArray(aliases)&&aliases.some(a=>normalize(a)===q))return 1
  if(t==='dish'&&Object.hasOwn(stapleAliases,x.name)&&stapleAliases[x.name].includes(q))return 1.5
  if(x.joined===joined)return 2
  if(x.forms.includes(sorted))return 2.5
  if(near(joined,x.joined)&&joined.length>5)return 5
  let penalty=0,typos=0
  for(const w of words){
   if(x.w.includes(w))continue
   if(x.w.some(a=>a.startsWith(w))){penalty+=4;continue}
   if(x.extra.includes(w)){penalty+=7;continue}
   if(t==='move'&&w==='legs'&&x.extra.some(v=>['quadriceps','hamstrings','calf','butt','adductors','abductors'].includes(v))){penalty+=10;continue}
   if(t==='move'&&w==='arm'&&x.extra.some(v=>['biceps','triceps','forearms'].includes(v))){penalty+=10;continue}
   if(w.length>=3&&x.extra.some(a=>a.startsWith(w))){penalty+=9;continue}
   if(aliases?.some?.(a=>canon(a,t).some(z=>z.startsWith(w)))){penalty+=5;continue}
   if(w.length>=3&&x.joined.includes(w)){penalty+=12;continue}
   if(x.w.some(a=>near(w,a))&&++typos<=1){penalty+=25;continue}
   return Infinity
  }
  return 3+penalty+(x.plain.startsWith(q)?0:1)+Math.min(3,x.w.length*.22)
 }
 function rank(rows,query,t,getName=x=>x){
  const q=normalize(query)
  if(!q)return rows
  const words=canon(q,t),sorted=[...words].sort().join(' '),joined=words.join('')
  return rows.map(row=>({row,n:score(entry(t,getName(row)),q,words,t,sorted,joined)})).filter(x=>Number.isFinite(x.n)).sort((a,b)=>a.n-b.n).map(x=>x.row)
 }
 function names(t,i){return t==='dish'?dishes[i][1]:movementDB[i][0]}
 function editor(t,i){
  const saved=db.nicknames?.[t]?.[names(t,i)]||[]
  return '<details><summary>My search names'+(saved.length?' · '+saved.length:'')+'</summary><div class="stack">'+input('myAliases','Separate names with commas',saved.join(', '),'text','maxlength="240"')+btn('Save search names',"smartSearch.saveNames('"+t+"',"+i+")",'soft')+'</div></details>'
 }
 function saveNames(t,i){
  const namesList=[...new Set(val('myAliases').split(/[,，]/).map(v=>v.trim()).filter(Boolean))]
  db.nicknames??={};db.nicknames[t]??={}
  db.nicknames[t][names(t,i)]=namesList
  save()
  $('#myAliases').closest('details').querySelector('summary').textContent='My search names · '+namesList.length+' saved'
  $('#myAliases').closest('details').open=false
 }
 return {rank,editor,saveNames}
})()
