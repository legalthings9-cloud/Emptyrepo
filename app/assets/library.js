const yogaMoves=[
 ['Mountain pose · Tadasana','quadriceps','abdominals','Stand with feet about hip-width apart and knees soft. Spread your toes and balance weight evenly. Lengthen through the crown and breathe comfortably.'],
 ['Tree pose · Vrikshasana','glutes','quadriceps','Stand near a wall and shift onto one foot. Rest the other foot against the ankle or calf, away from the knee joint. Keep your gaze steady and repeat on both sides.'],
 ['Chair pose · Utkatasana','quadriceps','glutes','Start standing with feet parallel. Bend your knees and sit your hips back as if reaching for a chair. Keep heels grounded and reach your arms forward.'],
 ['Cobra pose · Bhujangasana','lower back','chest','Lie face down with hands beside your chest. Keep your pelvis grounded and elbows close. Gently lift your chest using your back, then lower.'],
 ['Bridge pose · Setu Bandhasana','glutes','hamstrings','Lie on your back with knees bent and feet parallel. Press through your feet to raise your hips without turning your head. Lower slowly.'],
 ['Downward dog · Adho Mukha Svanasana','hamstrings','shoulders','Start on hands and knees, fingers spread. Tuck toes and lift hips up and back. Keep knees soft and your spine long, then lower to your knees.'],
 ['Warrior I · Virabhadrasana I','quadriceps','glutes','Step one foot back, turning the rear toes slightly outward. Bend the front knee in line with the toes. Keep the torso tall and reach upward if comfortable, then switch.'],
 ['Warrior II · Virabhadrasana II','quadriceps','shoulders','Step wide, turn one foot out and the other slightly in. Bend the front knee toward the middle toes. Reach arms to each side, then repeat on the other side.'],
 ['Triangle pose · Trikonasana','hamstrings','abdominals','Take a wide stance and turn one foot out. Hinge toward the front foot and rest the lower hand on a block or shin. Open your chest comfortably and repeat on both sides.'],
 ['Butterfly pose · Baddha Konasana','adductors','lower back','Sit tall and bring the soles of your feet together. Support the knees with cushions if needed. Let the knees relax outward without pressing them down.'],
 ['Sphinx pose · Salamba Bhujangasana','lower back','shoulders','Lie face down with elbows under shoulders. Keep hips heavy and press the forearms gently into the floor. Lift your chest and keep your gaze slightly forward.'],
 ['Locust pose · Shalabhasana','lower back','glutes','Lie on your stomach, arms by your sides. Reach your legs back and lift your chest slightly. Keep your neck long and ease down after a comfortable breath.'],
 ['Boat pose · Navasana','abdominals','quadriceps','Sit with knees bent and hold behind your thighs. Lean back slightly while keeping your chest lifted. Lift one foot at a time if steady and return slowly.'],
 ['Standing forward fold · Uttanasana','hamstrings','calves','Stand with soft knees and hinge at your hips. Rest your hands on a chair or blocks and keep the fold comfortable. Bend your knees and rise slowly.']
]
for(const [name,mainGroup,other,guide] of yogaMoves)
 movementDB.push([name,[mainGroup],[other],'body only',['Boat','Warrior','Triangle','Locust','Downward'].some(x=>name.startsWith(x))?'intermediate':'beginner','yoga',guide.split(/(?<=\.) /)])
appendMachineExercises()
const dishArtGroups=[
 [10,'Sweets',/kheer|halwa|barfi|burfi|ladd?oo|laddu|cake|jamun|jalebi|pudding|custard|kulfi|sweet |payas|chikki|rasgull|shrikhand|mishti|toffee|ice cream|sandesh|chocolate|biscuit|candy|pastry|rasmalai|tart|cookie|mithai|sugar|mousse|fudge|modak|mysore pak/],
 [11,'Drinks',/\btea\b|chai\b|coffee|juice|lassi|drink|milk shake|smoothie|sharbat|sherbet|beverage|lemonade|buttermilk|shake|cooler|jaljeera|shikanji|chaas|sol kadhi|squash/],
 [1,'Breakfast',/dosa|dosai|pesarattu|uttapam|chilla|cheela|pancake/],
 [4,'Breakfast',/idli|idly|idiyappam|puttu|appam/],
 [13,'Breakfast',/poha|upma|pongal|porridge|omele|vermicelli|dalia/],
 [2,'Breads',/roti|naan|paran?tha|chapati|parotta|bhatura|bhakri|poori|thepla|kulcha|flatbread|pav\b|bread|toast|sandwich|pizza|wrap|roll\b/],
 [9,'Chaat & snacks',/puri|golgappa|chaat|puchka|bhel|papdi/],
 [6,'Chaat & snacks',/samosa|pakor|pakod|vada|vadas|fritter|dhokla|cutlet|patty|patties|bajji|bhajiya|khandvi|snack|chips|tikki|momo|kachori|fry|fried|namkeen/],
 [0,'Rice & grains',/bir[iy]+ani|yakhni pulao|chicken pulao|mutton pulao/],
 [13,'Rice & grains',/rice|pulao|khich|khitc|bisi bele|millet|chawal|noodle|pasta|macaroni|spaghetti/],
 [14,'Sides',/raita|dahi|yog[hu]+rt|curd|dip\b|chutney|pickle|sauce|dressing/],
 [8,'Meat, fish & egg',/chicken|meat|mutton|kebab|kabab|keema|fish|prawn|lamb|shrimp|crab|pork|beef|bacon|sausage|\begg|anda\b|machli/],
 [7,'Curries',/palak|saag|spinach|methi|greens/],
 [3,'Curries',/paneer|korma|kofta|masala|makhan|curry|gravy|tikka|shahi/],
 [5,'Dal & soups',/dal\b|dhal|lentil|gram|bean|rajma|chana|channa|legume|soup|sambar|sambhar|rasam|kadhi|chole|chickpea|stew|broth/],
 [15,'Fruit & salads',/fruit|salad|banana|apple|orange|melon|mango|papaya|guava|berry/]
]
function dishTag(name){
 const s=name.toLowerCase()
 if(s.includes('vegetable biryani'))return [13,'Rice & grains']
 return dishArtGroups.find(x=>x[2].test(s))||[12,'Other dishes']
}
const dishIndex=dishes.map(([id,name],i)=>{
 const [,group]=dishTag(name)
 return {id,i,group,western:id.startsWith("PW"),staple:stapleFoodIds.has(id)}
})
const moveIndex=[]
function rebuildMoveIndex(){
 moveIndex.splice(0,moveIndex.length,...movementDB.map(([name,primary],i)=>({id:name,i,group:primary[0]})))
 moveIndex.sort((a,b)=>priority(popularMoves,a.id)-priority(popularMoves,b.id)||a.id.localeCompare(b.id))
}
const priority=(list,name)=>(list.indexOf(name)+1)||999
const popularFoods=['Masala dosa','Chicken biryani','Idli','Shahi paneer','Vegetable poha','Chapati/Roti','Dal tadka','Pani puri (Golgappa, Puchka)','Palak paneer','Tandoori chicken','Gulab jamun','Hot tea (Garam Chai)']
const popularMoves=['Pushups','Barbell Squat','Plank','Dumbbell Bicep Curl','Barbell Deadlift','Tree pose · Vrikshasana','Dumbbell Bench Press','Pullups','Barbell Lunge','Crunches']
rebuildMoveIndex()
dishIndex.sort((a,b)=>Number(b.staple)-Number(a.staple)||
 priority(popularFoods,dishes[a.i][1])-priority(popularFoods,dishes[b.i][1])||
 dishes[a.i][1].localeCompare(dishes[b.i][1]))
const dishByIndex=new Map(dishIndex.map(x=>[x.i,x]))
function dishArt(i,detail=false){
 const [id,name]=dishes[i],entry=foodPhotos[id]
 if(!entry)return '<span class="dishArt dishPhotoMissing" aria-hidden="true">'+I('utensils')+'</span>'
 return '<img class="dishArt dishPhoto" src="foodphotos/'+entry.asset+'" alt="'+(detail?esc(name):'')+'" loading="'+(detail?'eager':'lazy')+'" decoding="async">'
}
function photoCredit(id){
 const photo=foodPhotos[id]
 if(!photo)return '<small>Photo unavailable for this dish.</small>'
 if(photo.generated)return '<small class="generatedFoodLabel">AI-generated illustration. Appearance and serving may vary.</small>' 
 return '<details class="dishCredit"><summary>Photo credit</summary><small>'+esc(photo.author)+' · '+esc(photo.license)+
  '<br>'+esc(photo.source)+(photo.licenseUrl?'<br>'+esc(photo.licenseUrl):'')+'</small></details>'
}
const regions={abdominals:'abs',shoulders:'deltoids',lats:'upper-back','middle back':'upper-back','lower back':'lower-back',hamstrings:'hamstring',glutes:'gluteal',abductors:'gluteal',forearms:'forearm',traps:'trapezius'}
const regionFor=g=>regions[g]||g
const anatomicalParts=Object.entries(musclePaths).flatMap(([side,parts])=>Object.entries(parts).map(([key,paths])=>[side,key,paths.join(' ')]))
function muscleDefs(){
 return '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>'+anatomicalParts.map(([side,k,path])=>'<path id="bone'+side+k+'" d="'+path+'"/>').join('')+'</defs></svg>'
}
function muscleArt(i,small=false){
 const [,p,s]=movementDB[i],a=p.map(regionFor),b=s.map(regionFor)
 const back=['upper-back','lower-back','gluteal','trapezius','triceps','calves','hamstring'].includes(a[0])
 const view=small?(back?'724 0 724 1448':'0 0 724 1448'):'0 0 1448 1448'
 return '<svg role="img" aria-label="'+esc(p.join(', '))+' muscle diagram" class="bodyMap" viewBox="'+view+'">'+anatomicalParts.filter(([side])=>!small||(side==='Back')===back).map(([side,k])=>'<use href="#bone'+side+k+'" fill="'+(a.includes(k)?'#2346ee':b.includes(k)?'#f59333':'#ccd4e0')+'"/>').join('')+'</svg>'
}
let library={type:'dish'},building=[]
const titleCase=s=>s.replace(/\b\w/g,v=>v.toUpperCase())
function libButton(food){
 return btn((food?dishArt(dishes.findIndex(r=>r[1]==='Masala dosa')):I('dumbbell'))+'<span class="fill">'+(food?'Food library':'Exercise library')+'<br><small>'+(food?dishes.length+' dishes · Portions & macros':movementDB.length+' exercises · Muscle maps')+'</small></span>'+I('chevron-right'),food?'openLibrary("dish")':'openLibrary("move")','full left card libEntry')
}
function openLibrary(type,resume=false){
 if(!resume)library={type,q:'',group:'All',gear:'All equipment',level:'All levels',kind:'All types',fav:false,limit:20,scroll:0}
 const food=type==='dish',idx=food?dishIndex:moveIndex
 const values=(n,first)=>[first,...new Set(movementDB.map(x=>x[n]).sort())]
 const groups=['All',...new Set(idx.map(x=>x.group).sort())]
 sheet(food?'Food library':'Exercise library',
 '<div id="libTop" class="stack"><input type="search" id="libSearch" aria-label="Search" placeholder="'+(food?'Try roti, carbonara, cheeseburger…':'Try DB bench, RDL, abs…')+'" value="'+esc(library.q)+'">'+
 '<div class="libFilters">'+select('libGroup',food?'Dish group':'Muscle',groups,library.group)+
 (food?select('libCuisine','Collection',['All dishes','Everyday staples','Western'],library.cuisine||'All dishes'):'')+
 (food?'':select('libGear','Equipment',values(3,'All equipment'),library.gear))+btn(I('bookmark')+' Saved','library.fav=!library.fav;this.className=library.fav?"primary":"soft";filterLibrary()' ,library.fav?'primary':'soft')+'</div>'+
 (!food?'<details '+(library.level!=='All levels'||library.kind!=='All types'?'open':'')+'><summary>Level & type</summary><div class="grid">'+select('libLevel','Difficulty',values(4,'All levels'),library.level)+select('libKind','Exercise type',values(5,'All types'),library.kind)+'</div></details>':'')+
 '<div class="between"><small id="libCount"></small>'+link('Reset','openLibrary(library.type)')+'</div></div>'+
 '<div id="libList"></div><div id="libNext"></div>'+(food?'':btn('+ Create exercise','exerciseEditor()','soft')+btn('Build workout · '+building.length,'workoutBasket()','primary libBuild')),{prepare(){
  $('#libSearch').oninput=()=>filterLibrary()
  dlg.querySelectorAll('#libTop select').forEach(x=>x.onchange=()=>filterLibrary())
  filterLibrary(true)
 }})
 if(resume)dlg.scrollTop=library.scroll
}
function filterLibrary(keepLimit=false,more=false){
 const f=library.type==='dish',rows=f?dishIndex:moveIndex
 library.q=val('libSearch');library.group=val('libGroup')
 if(f)library.cuisine=val('libCuisine')
 if(!f){library.level=val('libLevel');library.gear=val('libGear');library.kind=val('libKind')}
 if(!keepLimit)library.limit=20
 const favs=new Set(db.librarySaved?.[library.type])
 const filtered=rows.filter(({id,i,group,western,staple})=>{
  if(library.fav&&!favs.has(id))return false
  if(f)return (library.cuisine!=='Western'||western)&&(library.cuisine!=='Everyday staples'||staple)&&(library.group==='All'||library.group===group)
  const [,p,s,gear,level,kind]=movementDB[i]
  return (library.group==='All'||p.includes(library.group))&&(library.gear==='All equipment'||gear===library.gear)&&(library.level==='All levels'||level===library.level)&&(library.kind==='All types'||kind===library.kind)
 })
 const found=smartSearch.rank(filtered,library.q,library.type,r=>f?dishes[r.i][1]:r.id)
 $('#libCount').textContent=found.length+' '+(f?'dishes · per 100 g':'exercises · primary muscle')
 const list=$('#libList')
 const start=more?list.querySelectorAll('.actionRow').length:0
 const items=found.slice(start,library.limit).map(({i,id})=>{
  const x=f?dishes[i]:movementDB[i]
  const sub=f?fmt(x[2])+' kcal · '+x[3]+'g protein':titleCase(x[1].join(', '))+' · '+x[3]
  const content=btn((f?dishArt(i):'<span class="muscleThumb">'+muscleArt(i,true)+'</span>')+'<span class="fill"><b>'+esc(x[f?1:0])+'</b><br><small>'+esc(sub)+'</small></span>'+I(favs.has(id)?'bookmark':'chevron-right'),'library.scroll=dlg.scrollTop;'+(f?'dishDetail('+i+',this)':'moveDetail('+i+')'),'item full left catalogItem')
  const detail=(f?'dishDetail':'moveDetail')+'('+i+')'
  const saveAction=[favs.has(id)?'Unsave':'Save','toggleLibrarySaved("'+library.type+'",'+i+');filterLibrary(true)']
  const actions=f?[['Serving',detail],saveAction]:i>=builtInExerciseCount?
   [['Edit','exerciseEditor('+i+')'],['Delete','deleteLibraryExercise('+i+')',true]]:
   [['Guide',detail],saveAction]
  return actionRow(content,x[f?1:0],actions)
 }).join('')
 if(more)list.insertAdjacentHTML('beforeend',items)
 else list.innerHTML=(f?'':muscleDefs())+items+(found.length?'':'<p>No matches. Try a different search or reset the filters.</p>')
 $('#libNext').innerHTML=found.length>library.limit?btn('Show more','library.limit+=20;filterLibrary(true,true)','soft full'):''
}
function toggleLibrarySaved(type,i){
 const saved=db.librarySaved??={}
 const entries=saved[type]??=[]
 const id=(type==='dish'?dishes:movementDB)[i][0],j=entries.indexOf(id)
 if(j<0)entries.push(id);else entries.splice(j,1)
 save()
 return j<0
}
function saveLibrary(type,i){
 $('#saveLibrary').textContent=toggleLibrarySaved(type,i)?'Saved ✓':'Save'
}
function libTop(type,i,back){
 const id=(type==='dish'?dishes:movementDB)[i][0]
 return '<div class="between">'+link('‹ '+(type==='dish'?'Foods':'Exercises'),back)+'<button id="saveLibrary" class="link" onclick="saveLibrary(\''+type+'\','+i+')">'+(db.librarySaved?.[type]?.includes(id)?'Saved ✓':'Save')+'</button></div>'
}
function dishDetail(i,trigger){
 const list=dlg.querySelector('#libList')&&library.type==='dish'?dlg.firstElementChild:null
 const scroll=list?dlg.scrollTop:0
 const focused=trigger||document.activeElement?.closest('.actionRow')?.querySelector('.catalogItem')
 const source=paceMotion.captureCard(trigger)
 const [id,name,k,p,c,f,unit,g,fibre]=dishes[i]
 const portion=unit?(/^[¼½¾]/.test(unit)?unit:'1 '+unit)+' · ~'+g+' g':'100 g'
 const wasSaved=db.librarySaved?.dish?.includes(id)||false
 const namesBefore=db.nicknames?.dish?.[name]
 sheet('Food details',libTop('dish',i,'if(!paceMotion.collapseCard())openLibrary("dish",true)')+
 '<section class="dishHero">'+dishArt(i,true)+'<div><small>'+dishByIndex.get(i).group+'</small><h2>'+esc(name)+'</h2></div></section>'+
 select('dishMeal','Meal',meals,meals[mealIndex])+
 '<div class="grid">'+input('dishQuantity','Quantity',1)+select('dishUnit','Portion',[portion,...(unit?['100 g']:[]),'Grams'],portion)+'</div>'+
 '<div id="dishValues" class="stack"></div>'+btn('Add to diary','logDish('+i+')','primary')+
 smartSearch.editor('dish',i)+'<small>'+(stapleFoods[id]?fdcLink(stapleFoods[id].fdc,'nutrition reference')+' · Typical values. Household portions and product labels vary.':'Approximate values · '+(id.startsWith('P')?'Pace estimate':'Indian Nutrient Databank · '+esc(id))+'. Serving weights, oils and ingredients vary.')+'</small>'+photoCredit(id),{morph:!!source,retain:list})
 function update(){
  const amount=dishGrams(i),m=portionValues(i,amount)
  $('#dishValues').innerHTML='<div class="between"><b>'+fmt(amount)+' g</b><h2>'+fmt(m.kcal)+' kcal</h2></div>'+
   '<div class="grid three">'+['Protein','Carbs','Fat'].map((v,n)=>'<div class="macroBox"><b>'+m[['p','c','f'][n]]+' g</b><br><small>'+v+'</small></div>').join('')+'</div>'+
   (fibre==null?'':'<small>Fibre · '+Math.round(fibre*amount/10)/10+' g</small>')
 }
 $('#dishQuantity').oninput=update
 $('#dishUnit').onchange=()=>{$('#dishQuantity').value=val('dishUnit')==='Grams'?g:1;update()}
 update()
 if(list)paceMotion.expandCard(source,$('.dishHero'),()=>{
  dlg.firstElementChild.remove()
  list.inert=false
  list.classList.remove('parkedSheet')
  if(wasSaved!==(db.librarySaved?.dish?.includes(id)||false)||namesBefore!==db.nicknames?.dish?.[name]){
   filterLibrary(true)
  }
  dlg.scrollTop=scroll
  const row=focused?.isConnected?focused:
   [...dlg.querySelectorAll('.catalogItem')].find(el=>el.getAttribute('onclick')===trigger?.getAttribute('onclick'))
  row?.focus({preventScroll:true})
 })
}
function dishGrams(i){return num('dishQuantity')*(val('dishUnit')==='Grams'?1:val('dishUnit')==='100 g'?100:dishes[i][7])}
function portionValues(i,grams){
 const x=dishes[i]
 return Object.fromEntries(macroKeys.map((k,n)=>[k,Math.round(x[n+2]*grams/10)/10]))
}
function logDish(i){
 const grams=dishGrams(i)
 if(grams<1||grams>5000)return alert('Use a portion between 1 and 5,000 g.')
 appendFoodWithUndo([{name:dishes[i][1]+' · '+(Math.round(grams*10)/10)+' g',meal:val('dishMeal'),...portionValues(i,grams)}],'Added to food diary')
}
function moveDetail(i,inside=false){
 const [name,p,s,e,l,kind,steps]=movementDB[i]
 const added=building.includes(i)
 sheet('Exercise guide',muscleDefs()+libTop('move',i,inside?'session()':'openLibrary("move",true)')+
 '<h2 class="resource">'+esc(name)+'</h2><small>'+esc([titleCase(l),e,kind].join(' · '))+'</small>'+
 '<div class="anatomy">'+muscleArt(i)+'<div><b>Primary</b><p>'+esc(titleCase(p.join(', ')))+'</p>'+(s.length?'<b class="assist">Supporting</b><p>'+esc(titleCase(s.join(', ')))+'</p>':'')+'</div></div>'+
 '<small>Front and back · approximate muscle regions</small>'+
 '<div class="grid">'+btn(added?'Remove from plan':'+ Workout','basketChange('+i+','+inside+')','soft')+btn('Log sets','setsSheet(movementDB['+i+'][0],'+inside+')','primary')+'</div>'+
 (building.length?link('Review workout · '+building.length,'workoutBasket()'):'')+
 smartSearch.editor('move',i)+'<h3>How to do it</h3>'+steps.map((step,n)=>'<div class="guideStep"><b>'+(n+1)+'</b><p>'+esc(step)+'</p></div>').join('')+
 '<small>Use a comfortable range of motion. Stop if you feel pain. Learn technical lifts with qualified supervision.</small>')
}
function basketChange(i,inside){
 if(building.includes(i))building=building.filter(n=>n!==i)
 else building.push(i)
 moveDetail(i,inside)
}
function workoutBasket(){
 sheet('Build workout',link('‹ Exercise library','openLibrary("move",true)')+
 (building.length?input('routineTitle','Workout name','My workout','text','maxlength="70"')+input('routineTime','Minutes',30)+input('routineDay','Schedule for',day,'date')+
 building.map((i,n)=>'<div class="between"><b class="fill">'+(n+1)+'. '+esc(movementDB[i][0])+'</b>'+link('Remove','building.splice('+n+',1);workoutBasket()')+'</div>').join('')+btn('Save to My workouts','saveBasketToLibrary()','soft')+btn('Schedule workout','saveBasket()','primary'):'<p>Open an exercise and tap + Workout to add it here.</p>'))
}
function saveBasketToLibrary(){
 const name=val('routineTitle'),min=num('routineTime')
 if(!name||!building.length||min<1||min>360||!Number.isInteger(min))
  return alert('Enter a name, 1–360 minutes and at least one exercise.')
 rememberTemplate({name,min,type:'Custom',moves:building.map(i=>movementDB[i][0])})
 save()
 building=[]
 render()
 chooseWorkout()
 toast('Saved to My workouts')
}
function saveBasket(){
 const d=val('routineDay'),name=val('routineTitle'),min=num('routineTime'),x=get(d)
 if(!d||!name||min<1||min>360||!Number.isInteger(min))return alert('Enter a date, name and 1–360 whole minutes.')
 if(x.status||x.timer||x.sets?.length)return alert('Pick a day without a started or logged workout.')
 if(x.plan&&!confirm('Replace the planned workout on '+nice(d)+'?'))return
 day=d;D().plan={name,min,type:'Custom',moves:building.map(i=>movementDB[i][0])}
 rememberTemplate(D().plan)
 building=[];commit('Workout scheduled')
}
function moveGuides(p){
 const m=p.moves.map(name=>movementDB.findIndex(x=>x[0]===name))
 return m.some(i=>i>=0)?'<details><summary>Illustrated exercise guides</summary>'+m.filter(i=>i>=0).map(i=>btn(esc(movementDB[i][0])+I('chevron-right'),'moveDetail('+i+',true)','full left item')).join('')+'</details>':''
}
function pantrySelect(){
 const options=smartSearch.rank(pantry.map(([n],i)=>[n,i]),val('recipeSearch'),'dish',row=>row[0]).slice(0,120)
 $('#ingredient').innerHTML=options.map(([n,i])=>'<option value="'+i+'">'+esc(n)+'</option>').join('')||'<option value="">No matching ingredient</option>'
 if(val('recipeSearch'))showIngredients()
 else $('#ingredientMatches').innerHTML=''
}

function exerciseThumb(index){
 if(index<0)return '<span class="symbol" aria-hidden="true">'+I('dumbbell')+'</span>'
 return '<span class="muscleThumb" aria-hidden="true">'+muscleArt(index,true)+'</span>'
}
function illustratedLift(name){
 const index=movementDB.findIndex(row=>row[0].toLowerCase()===name.toLowerCase())
 return exerciseThumb(index)+'<span class="fill">'+esc(name)+'</span>'
}
const foodThumbnails=new Map(dishes.map(([id,name],i)=>[name.toLowerCase(),i]))
for(const [name,aliases] of Object.entries(stapleAliases)){
 const index=foodThumbnails.get(name.toLowerCase())
 if(index!=null)for(const alias of aliases)foodThumbnails.set(alias,index)
}
// Short labels in quick logging use the same art as the full catalog entries.
for(const [name,id] of Object.entries({
 lentils:'PS013',banana:'PS014',apple:'PS015',orange:'PS016',broccoli:'PS018',
 chickpeas:'PS023','greek yogurt':'PS024'
})){
 const index=dishes.findIndex(row=>row[0]===id)
 if(index>=0)foodThumbnails.set(name,index)
}
const quickFoodIcons=new Map(Object.entries({
 'chicken breast':'🍗',avocado:'🥑','wheat toast':'🍞','peanut butter':'🥜',
 salmon:'🐟',roti:'🫓',almonds:'🌰','olive oil':'🫒',
 coffee:'☕',potato:'🥔',paneer:'🧀',pasta:'🍝'
}))
function foodThumb(name){
 const base=name.replace(/^\d+(?:\.\d+)? × /,'').split(' · ')[0].trim().toLowerCase()
 const index=foodThumbnails.get(base)
 if(index>=0)return dishArt(index)
 if(quickFoodIcons.has(base))return '<span class="symbol" aria-hidden="true">'+quickFoodIcons.get(base)+'</span>'
 return '<span class="symbol" aria-hidden="true">'+I('utensils')+'</span>'
}
function showIngredients(){
 const selected=$('#ingredient')
 $('#ingredientMatches').innerHTML=Array.from(selected.options).filter(o=>o.value).map(o=>{
  const i=Number(o.value),dish=i-(pantry.length-dishes.length)
  const thumb=dish>=0?dishArt(dish):foodThumb(o.textContent)
  return '<button type="button" class="ingredientOption" aria-pressed="'+o.selected+
   '" onclick="selectIngredient('+i+')">'+thumb+'<span class="fill">'+esc(o.textContent)+'</span>'+
   (o.selected?I('check'):'')+'</button>'
 }).join('')
}
function selectIngredient(index){
 $('#ingredient').value=index
 showIngredients()
}
