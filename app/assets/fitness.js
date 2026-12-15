// Approximate kcal, protein, carbohydrate and fat per 100 g, edible portion.
const pantry=[
 ['Cooked rice',130,2.7,28,.3],['Cooked dal',116,9,20,.4],['Roti',297,9,49,7],
 ['Paneer',265,18,2,21],['Tofu',144,17,3,9],['Cooked chicken breast',165,31,0,4],
 ['Cooked chickpeas',164,9,27,2.6],['Curd',61,3.5,4.7,3.3],['Soy milk',43,3,5,1.5],
 ['Poha cooked with vegetables',150,3,26,4],['Idli',146,4,29,1],['Sambar',63,3,9,2],
 ['Plain dosa',185,4,31,5],['Cooked rajma',127,9,23,.5],['Mixed vegetables',65,3,13,.5],
 ['Banana',89,1,23,.3],['Boiled egg',155,13,1,11],['Almonds',579,21,22,50],
 ['Soy chunks dry',345,52,33,.5],['Cooked quinoa',120,4,21,2],['Whole milk',61,3,5,3],
 ['Moong sprouts',30,3,6,.2],['Makhana dry',347,10,77,.1],['Oil',884,0,0,100],
 ['Cooked fish',128,26,0,3],['Cooked millet',119,3.5,24,1],['Upma',135,3,23,4],
 ['Peanut butter',588,25,20,50],['Wheat bread',247,13,41,3],['Mango',60,.8,15,.4],
 ['Apple',52,.3,14,.2],['Spinach',23,3,4,.4],['Cucumber',15,.7,4,.1],
 ['Sweet potato',90,2,21,.2],['Chana roasted',370,22,60,6],['Besan',387,22,58,7],
 ['Ghee',900,0,0,100],['Whey powder',400,80,8,5],['Greek yogurt plain',59,10,4,.4],
 ['Peanuts',567,26,16,49],['Masoor dal dry',352,25,63,1],['Rice dry',365,7,80,.7],
 ['Carrot',41,1,10,.2],['Onion',40,1,9,.1],['Tomato',18,.9,4,.2],
 ['Atta dry',340,13,72,2.5],['Chia seeds',486,17,42,31],['Oat flakes dry',379,13,68,7],
 ['Coconut chutney',230,4,12,19],['Khichdi cooked',125,4,21,3],['Bajra roti',271,8,49,5],
 ['Bhindi cooked',80,2,10,4],['Aloo gobi',100,3,15,4],['Palak paneer',151,7,6,11],
 ['Chicken curry',176,18,5,9],['Fish curry',140,14,5,7],['Raita',64,3,5,3],
 ['Orange',47,1,12,.1],['Watermelon',30,.6,8,.2],['Dates',282,2,75,.4],
 ['Bread white',266,9,49,3],['Brown rice cooked',123,3,26,1],['Prawns cooked',99,24,0,.3]
]
const macroKeys=['kcal','p','c','f']
function weigh(parts,divide=1){
 const m={}
 macroKeys.forEach((k,i)=>m[k]=Math.round(parts.reduce((sum,[id,g])=>sum+pantry[id][i+1]*g/100,0)*10/divide)/10)
 return m
}
const describeParts=parts=>parts.map(([id,g])=>pantry[id][0]+' '+g+' g').join(' + ')
const nutrients=m=>fmt(m.kcal)+' kcal · '+m.p+'g protein · '+m.c+'g carbs · '+m.f+'g fat'
function foodExtras(){
 return [...(db.recipes||[]),...pantry.slice(0,pantry.length-dishes.length).map((x,i)=>({name:x[0]+' · 100 g',...weigh([[i,100]])}))]
}
let kitchen
function kitchenSheet(){
 sheet('Recipes',btn('+ Build a recipe','editRecipe()','primary')+
 '<small>Weigh ingredients in grams. Saved recipes are available in Log food.</small>'+
 (db.recipes||[]).map((r,i)=>'<div class="stack card"><h3 class="resource">'+esc(r.name)+'</h3><small>'+esc(describeParts(r.parts))+'</small><b>'+nutrients(r)+' per serving</b><div class="grid">'+btn('Log serving','editFood(db.recipes['+i+'])','soft')+btn('Edit recipe','editRecipe('+i+')','soft')+'</div></div>').join(''))
}
function editRecipe(i=-1){
 const r=db.recipes?.[i]||{parts:[],servings:1}
 kitchen={i,parts:r.parts.slice()}
 sheet('Recipe builder',input('recipeTitle','Recipe name',r.name,'text','maxlength="70"')+
 input('recipeYield','Servings in this batch',r.servings)+
 input('recipeSearch','Search ingredients & dishes','','search','oninput="pantrySelect()" placeholder="Rice, dal, paneer…"')+
 '<div id="ingredientMatches"></div><div class="grid"><label>Ingredient<select id="ingredient" onchange="if(val(\'recipeSearch\'))showIngredients()"></select></label>'+input('grams','Grams',100)+'</div>'+
 btn('Add ingredient','addIngredient()','soft')+'<div class="stack" id="recipeParts"></div><small>Estimated nutrition. Include cooking oils and adjust ingredients to match your recipe.</small>'+btn('Save recipe','saveRecipe()','primary')+
 (i<0?'':btn('Delete recipe','if(confirm("Delete this recipe? Diary entries will stay.")){db.recipes.splice(kitchen.i,1);save();kitchenSheet()}','warn')))
 pantrySelect()
 $('#recipeYield').oninput=drawRecipe
 drawRecipe()
}
function drawRecipe(){
 $('#recipeParts').innerHTML=kitchen.parts.map((x,i)=>'<div class="between">'+describeParts([x])+link('Remove','kitchen.parts.splice('+i+',1);drawRecipe()')+'</div>').join('')+
 '<b>Per serving · '+nutrients(weigh(kitchen.parts,num('recipeYield')||1))+'</b>'
}
function addIngredient(){
 if(!val('ingredient'))return alert('Choose an ingredient.')
 const n=num('grams')
 if(n<1||n>10000)return alert('Enter 1–10,000 grams.')
 kitchen.parts.push([num('ingredient'),n]);drawRecipe()
}
function saveRecipe(){
 const name=val('recipeTitle'),servings=num('recipeYield'),{i,parts}=kitchen
 if(!name||!parts.length||!Number.isInteger(servings)||servings<1||servings>200)return alert('Enter a name, ingredients and 1–200 servings.')
 const rs=db.recipes??=[]
 rs[i<0?rs.length:i]={name,servings,parts,...weigh(parts,servings)}
 save();kitchenSheet()
}
const mealChoices=[
 [[[10,160],[11,180],[15,100]],[[9,220],[34,30],[57,100]],[[47,50],[8,220],[15,80],[46,10]]],
 [[[0,180],[13,170],[14,130]],[[2,90],[6,150],[32,100]],[[19,170],[1,200],[14,100]]],
 [[[2,80],[1,160],[31,120],[23,5]],[[61,170],[14,180],[23,5]],[[25,180],[11,200],[14,100]]],
 [[[30,140],[17,22]],[[34,40],[29,100]],[[15,120],[27,20]]]
]
let menuDraft
function mealWizard(){
 sheet('Meal planner',select('preference','Food preference',['Vegetarian','Plant based','Includes chicken & fish'],'Vegetarian')+
 select('portion','Portions',['Standard','Match my calorie goal'],'Standard')+
 '<small>Preview four meals, swap dishes and check ingredients before applying. Estimates vary by recipe. Check for allergens and dietary restrictions.</small>'+
 btn('Preview menu','makeMenu()','primary'))
}
function makeMenu(){
 const target=val('portion')==='Standard'?0:db.goals.kcal
 if(target&&(target<1200||target>4500))return alert('Choose standard portions and review your daily goal.')
 menuDraft={kind:$('#preference').selectedIndex,target,choices:[0,0,1,0]}
 showMenu()
}
function showMenu(){
 const m=menuDraft
 const parts=m.choices.map((j,i)=>{
  const list=mealChoices[i][j].slice()
  if(i===2||i===1)list.push([[3,80],[4,120],i===1?[5,110]:[24,120]][m.kind])
  return list
 })
 const scale=m.target?m.target/weigh(parts.flat()).kcal:1
 m.list=parts.map((xs,i)=>{
  const sized=xs.map(([id,g])=>[id,Math.round(g*scale)])
  return {meal:meals[i],time:['08:00','13:00','19:30','16:30'][i],name:describeParts(sized),...weigh(sized)}
 })
 const total=k=>Math.round(m.list.reduce((s,x)=>s+x[k],0))
 sheet('Daily menu','<h3>'+total('kcal')+' kcal · '+total('p')+' g protein</h3>'+bar(total('kcal'),db.goals.kcal)+
 '<small>Your goals · '+db.goals.kcal+' kcal and '+db.goals.p+' g protein</small>'+
 m.list.map((x,i)=>'<div class="stack card">'+head(x.meal,'Swap','menuDraft.choices['+i+']=(menuDraft.choices['+i+']+1)%3;showMenu()')+'<p>'+x.name+'</p><small>'+nutrients(x)+'</small></div>').join('')+
 btn('Repeat from '+nice(day),'applyMenu()','primary')+btn('Adjust menu','mealWizard()','soft'))
}
function applyMenu(){
 if(fixed(day)&&!confirm('Replace the repeating menu from this date? Logged meals will stay.'))return
 db.diets??={};db.diets[day]=menuDraft.list
 commit('Menu saved · mark each meal when eaten')
}

const gymPrograms=[
 ['Full body A',40,'Strength','Goblet squat|Dumbbell bench press|Seated row|Dumbbell Romanian deadlift|Plank'],
 ['Full body B',40,'Strength','Leg press|Dumbbell shoulder press|Lat pulldown|Hip thrust|Dead bugs'],
 ['Push',35,'Strength','Dumbbell bench press|Incline press|Dumbbell shoulder press|Lateral raises|Triceps pushdown'],
 ['Pull',35,'Strength','Lat pulldown|Seated row|Face pulls|Hammer curls|Biceps curls'],
 ['Lower body',40,'Strength','Leg press|Dumbbell Romanian deadlift|Low step-ups|Leg curl|Calf raises'],
 ['Upper body gym',40,'Strength','Dumbbell bench press|Lat pulldown|Seated row|Lateral raises|Biceps curls'],
 ['Lower body gym',40,'Strength','Goblet squat|Hip thrust|Leg curl|Calf raises|Dead bugs'],
 ['Cycle intervals',25,'Cardio','Warm up 5 min|Alternate 1 minute brisk and 2 minutes easy five times|Cool down 5 min'],
 ['Easy yoga',15,'Mobility','Comfortable breathing|Cat-cow|Child’s pose|Seated side bend|Relax on your back'],
 ['No equipment',20,'Strength','Chair squats|Wall push-ups|Supported lunges|Calf raises|Knee plank'],
 ['Core and glutes',20,'Strength','Glute bridges|Dead bugs|Bird dogs|Side steps|Knee plank']
]
function programSheet(){
 sheet('Training program',select('trainType','Goal',['Build strength','Mix strength & cardio','Move more'],'Build strength')+
 select('gear','Equipment',['Home · no equipment','Gym'],'Home · no equipment')+
 select('perWeek','Sessions per week',['2','3','4','5'],'3')+select('weeks','Weeks',['1','2','4','6','8'],'4')+
 input('begin','Start date',day<today()?today():day,'date')+
 '<small>Choose comfortable movements and loads. Take breaks when needed. Existing plans, active workouts and completed days are protected.</small>'+
 btn('Preview program','previewProgram()','primary'))
}
let programDraft
function previewProgram(){
 const start=val('begin'),n=num('perWeek'),weeks=num('weeks'),gym=$('#gear').selectedIndex,goal=$('#trainType').selectedIndex
 if(!start||start<today())return alert('Choose today or a future date.')
 const slots={2:[0,3],3:[0,2,4],4:[0,1,3,4],5:[0,1,2,4,5]}[n]
 const pool=goal===2?[6,16,1,3,6]:goal===1?(gym?[8,15,9,6,16]:[0,6,17,1,16]):gym?(n>=4?[13,14,10,11,12]:[8,9]):[0,18,17,2,4]
 const available=pool.filter(i=>templateAt(i))
 if(!available.length)return alert('No matching workouts left. Choose another program.')
 let k=0
 programDraft=days(start,7*weeks).map((d,i)=>{
  const x=get(d),skip=!!(x.status||x.timer||x.plan||x.sets?.length)
  const session=routine(slots.includes(i%7)?available[k++%available.length]:7)
  return {d,skip,session}
 })
 sheet('Your program','<b>'+weeks+' weeks · '+n+' sessions per week</b><small>'+programDraft.filter(x=>x.skip).length+' existing days will stay unchanged.</small>'+
 Array.from({length:weeks},(_,i)=>'<details '+(i===0?'open':'')+'><summary>Week '+(i+1)+'</summary>'+programDraft.slice(i*7,i*7+7).map(x=>'<div class="between item"><small>'+nice(x.d)+'</small><b>'+(x.skip?'Keep existing':esc(x.session.name))+'</b></div>').join('')+'</details>').join('')+
 btn('Add to calendar','scheduleProgram()','primary')+btn('Change program','programSheet()','soft'))
}
function scheduleProgram(){
 for(const {d,skip,session} of programDraft)if(!skip){
  const x=db.days[d]??=get(d)
  x.plan=session
 }
 day=programDraft[0].d
 save();go(3)
}
function setsOn(d){return get(d).sets||[]}
function liftRecords(before=day){
 const best=new Map()
 Object.keys(db.days).filter(d=>d<=before).sort().forEach(d=>setsOn(d).forEach(x=>{
  const prev=best.get(x.name)
  if(!prev||x.kg>prev.kg||x.kg===prev.kg&&x.reps>prev.reps)best.set(x.name,{...x,d})
 }))
 return best
}
function volume(d){return setsOn(d).reduce((s,x)=>s+x.reps*x.kg,0)}
function setsSheet(name='',inside=false){
 const done=setsOn(day),p=plan(),last=done.at(-1)
 const list=[...new Set([...p.moves,...liftRecords().keys()])]
 sheet('Set tracker','<small>'+nice(day)+' · '+done.length+' sets · '+fmt(volume(day))+' kg lifted</small>'+
 muscleDefs()+input('lift','Exercise',name||last?.name||p.moves[0],'text','autocomplete="off" maxlength="90"')+'<small id="bestLift"></small><div id="setMatches"></div>'+
 '<div class="grid">'+input('reps','Reps',last?.reps||10)+input('load','Load (kg)',last?.kg||0)+'</div>'+
 select('restSeconds','Rest after set',['0','30','60','90','120','180'],String(db.restSeconds??60))+
 btn('Log set','logSet('+inside+')','primary')+'<div id="restClock" class="big"></div>'+
 done.map((x,i)=>'<div class="between"><span class="fill">'+esc(x.name)+'<br><small>'+x.reps+' reps · '+x.kg+' kg</small></span>'+link('Remove','D().sets.splice('+i+',1);save();render();setsSheet("",'+inside+')')+'</div>').reverse().join('')+
 (inside?btn('Back to workout','session()','soft'):btn('Personal records','recordSheet()','soft')))
 const records=liftRecords()
 $('#lift').oninput=e=>{
  const query=val('lift')
  const choices=e?smartSearch.rank([...new Set([...list,...movementDB.map(x=>x[0])])],query,'move').slice(0,5):[]
  $('#setMatches').innerHTML=choices.map(n=>btn(illustratedLift(n),'pickSetName('+JSON.stringify(n)+')','liftChip')).join('')
  const x=records.get(val('lift'))
  $('#bestLift').textContent=x?'Best · '+x.kg+' kg × '+x.reps+' on '+nice(x.d):'Use 0 kg for bodyweight exercises.'
 }
 $('#lift').oninput();restTick()
}
function pickSetName(name){$('#lift').value=name;$('#lift').oninput()}
function logSet(inside){
 const name=val('lift'),reps=num('reps'),kg=Number(val('load'))
 if(day>today()||!name||!Number.isInteger(reps)||reps<1||reps>1000||kg<0||kg>1500||!Number.isFinite(kg))return alert('Log a valid exercise, reps and load on today or an earlier date.')
 D().sets??=[]
 D().sets.push({name,reps,kg})
 db.restSeconds=num('restSeconds')
 db.restEnd=Date.now()+db.restSeconds*1000
 save();render();setsSheet(name,inside)
}
function restTick(){
 const el=$('#restClock')
 if(el&&db.restEnd)el.textContent=db.restEnd>Date.now()?'Rest · '+clockText(db.restEnd-Date.now()):''
}
function recordSheet(){
 const list=[...liftRecords()]
 sheet('Personal records','<small>Heaviest logged load per exercise through '+nice(day)+'. Reps break ties.</small>'+
 (list.map(([name,x])=>'<div class="between"><span class="fill">'+esc(name)+'<br><small>'+nice(x.d)+'</small></span><b>'+x.kg+' kg × '+x.reps+'</b></div>').join('')||'<p>Start logging sets to see records here.</p>')+btn('Log sets','setsSheet()','primary'))
}
const bodyFields={weight:'Weight (kg)',waist:'Waist (cm)',hips:'Hips (cm)',chest:'Chest (cm)',arm:'Arm (cm)',thigh:'Thigh (cm)',restPulse:'Resting pulse (bpm)',hrv:'HRV (ms)',sleep:'Sleep (h)'}
function bodySheet(){
 sheet('Measurements','<small>Manual check-in · '+nice(day)+'. Leave unknown fields blank.</small><div class="grid">'+Object.entries(bodyFields).map(([k,l])=>input('body'+k,l,D()[k]||'')).join('')+'</div>'+
 btn('Save measurements','saveBody()','primary')+btn('Compare check-ins','bodyReview()','soft'))
}
function saveBody(){
 const values={}
 for(const k of Object.keys(bodyFields)){
  const raw=val('body'+k),n=Number(raw)
  if(raw&&(n<=0||n>(k==='sleep'?24:1000)))return alert('Check '+bodyFields[k])
  if(raw)values[k]=n
 }
 for(const k of Object.keys(bodyFields))delete D()[k]
 Object.assign(D(),values)
 save();render();bodyReview()
}
function bodyReview(){
 const records=Object.keys(db.days).filter(d=>d<=day).sort().reverse()
 sheet('Progress review',Object.entries(bodyFields).map(([k,l])=>{
  const dates=records.filter(d=>get(d)[k]>0),d=dates[0],prior=dates[1]
  if(!d)return ''
  const delta=prior?+(get(d)[k]-get(prior)[k]).toFixed(1):0
  return '<div class="between"><div>'+l+'<br><small>'+nice(d)+(prior?' vs '+nice(prior):'')+'</small></div><b>'+get(d)[k]+(prior?' ('+(delta>0?'+':'')+delta+')':'')+'</b></div>'
 }).join('')+btn('Log measurements','bodySheet()','primary')+btn('Compare photos','comparePhotos()','soft')+btn('Personal records','recordSheet()','soft'))
}
async function comparePhotos(){
 const list=(await photoOp('list')).sort((a,b)=>a.day.localeCompare(b.day)||a.id-b.id)
 if(list.length<2)return sheet('Compare photos','<p>Save two entries in the photo journal first.</p>'+btn('Open journal','journal(true)','primary'))
 const picker=(id,index)=>'<select id="'+id+'">'+list.map((x,i)=>'<option value="'+i+'" '+(i===index?'selected':'')+'>'+esc(x.day+' · '+(x.type||'Photo')+' #'+(i+1))+'</option>').join('')+'</select>'
 sheet('Compare photos','<div class="grid">'+picker('early',0)+picker('late',list.length-1)+'</div><div id="sideBySide" class="grid"></div><small>Photos stay on this device. Tap a date above to change the comparison.</small>')
 const target=$('#sideBySide')
 let version=0
 async function redraw(){
  const request=++version
  const images=await Promise.all(['early','late'].map(k=>photoOp('load',list[num(k)].id)))
  if(request===version)target.replaceChildren(...images.map(url=>{const img=new Image();img.src=pic(url);img.style.cssText='width:100%;border-radius:16px';return img}))
 }
 $('#early').onchange=$('#late').onchange=redraw
 await redraw()
}

function weekSummary(){
 const week=days(shift(day,-6)),dietDays=week.filter(d=>get(d).food.length)
 const mean=k=>dietDays.length?fmt(dietDays.reduce((n,d)=>n+total(k,d),0)/dietDays.length):'—'
 const sets=week.reduce((n,d)=>n+setsOn(d).length,0)
 const mins=week.reduce((n,d)=>n+get(d).logs.reduce((a,x)=>a+x.min,0),0)
 const sessions=week.filter(d=>get(d).status==='done').length
 const planned=week.filter(d=>get(d).plan?.min).length
 const studyTime=week.reduce((n,d)=>n+studyMinutes(d),0)
 const lines=['Pace · '+week[0]+' to '+day,sessions+' completed workouts · '+mins+' logged minutes',sets+' sets · '+fmt(week.reduce((n,d)=>n+volume(d),0))+' kg lifted',dietDays.length+' days with meals logged']
 if(dietDays.length)lines.push('Daily average on logged days · '+mean('kcal')+' kcal · '+mean('p')+' g protein')
 lines.push('Water goal reached on '+week.filter(d=>get(d).water>=db.goals.water).length+' days',studyTime+' min of study')
 sheet('Weekly review','<small>Week ending '+nice(day)+' · '+planned+' scheduled training days</small>'+
 lines.slice(1).map(x=>'<div class="item">'+esc(x)+'</div>').join('')+
 btn('Review before sharing','shareDraft('+JSON.stringify(lines.join('\n'))+')','soft')+
 btn('Measurements & photos','bodyReview()','soft')+btn('See trends','go(4)','primary'))
}
function shareDraft(text){
 sheet('Share summary','<small>Edit the summary first. You choose the recipient in Android. Nothing is sent automatically.</small><textarea style="min-height:220px" maxlength="5000" id="summaryDraft">'+esc(text)+'</textarea>'+
 btn('Choose sharing app','if(window.Phone?.shareReview)Phone.shareReview(val("summaryDraft"));else alert("Use Android or copy the text above.")','primary'))
}
function challengeSheet(){
 const c=db.challenge
 if(!c)return newChallenge()
 const dates=days(c.start,c.length),results=dates.map(d=>d<=today()&&challengeValue(c.kind,d)>=c.goal)
 const count=results.filter(Boolean).length
 sheet('My challenge','<h2>'+esc(c.kind)+'</h2><small>'+nice(dates[0])+' – '+nice(dates.at(-1))+' · Daily target '+c.goal+'</small><div class="big">'+count+' / '+dates.length+' days</div>'+bar(count,dates.length)+
 '<div class="challenge">'+dates.map((d,i)=>btn(date(d).getDate(), 'choose('+JSON.stringify(d)+')',results[i]?'primary':'soft')).join('')+'</div><small>Highlighted dates met the goal. Tap a date to view the journal.</small>'+
 btn('Replace challenge','newChallenge()','soft'))
}
function challengeValue(kind,d){
 return kind==='Steps'?stepsFor(d):kind==='Study minutes'?studyMinutes(d):kind==='Water (ml)'?get(d).water:kind==='Training minutes'?get(d).logs.reduce((n,x)=>n+x.min,0):setsOn(d).length
}
function newChallenge(){
 const goals={'Steps':db.goals.steps,'Study minutes':study().goal,'Water (ml)':db.goals.water,'Training minutes':20,'Workout sets':5}
 sheet('Start a challenge',select('track','Track automatically',Object.keys(goals),'Steps')+input('dailyTarget','Daily target',db.goals.steps)+select('spanDays','Days',['7','14','21','30'],'7')+input('startOn','Start',today(),'date')+btn('Start challenge','saveChallenge()','primary'))
 $('#track').onchange=()=>$('#dailyTarget').value=goals[val('track')]
}
function saveChallenge(){
 const goal=num('dailyTarget'),start=val('startOn')
 if(!goal||!Number.isInteger(goal)||!start)return alert('Enter a whole-number target and start date.')
 db.challenge={kind:val('track'),start,goal,length:num('spanDays')}
 save();render();challengeSheet()
}
