const activities=['Mostly seated','Lightly active','Moderately active','Very active','Extremely active']
const multipliers=[1.2,1.375,1.55,1.725,1.9]
const measurementNames=['Metric','US customary']
const sexNames=['Select equation','Female','Male']
const numeric=(label,min,max,initial='')=>({label,min,max,initial})
const choice=(label,options,initial=options[0])=>({label,options,initial})
const fieldWeight=()=>numeric('Weight (kg)',25,500)
const fieldAge=()=>numeric('Age (years)',18,100)
const result=(label,value,unit='')=>({label,value,unit})
const rounded=(value,places=0)=>Number(value.toFixed(places))
const clockTime=seconds=>{
 seconds=Math.round(seconds)
 return Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0')
}
const calculators={
 workload:{
  title:'Study workload',icon:'timer',detail:'Plan pages and rounds per day',group:'Study',
  fields:{pages:numeric('Pages left',1,100000),speed:numeric('Pages per hour',1,500,20),days:numeric('Study days',1,365,7),round:numeric('Round (min)',1,180,25)},
  method:'Divide pages evenly across study days. Round up daily minutes and the number of focus sessions. Breaks are extra.',
  calculate({pages,speed,days,round}){
   if(!Number.isInteger(days))throw Error('Use whole study days.')
   const minutes=Math.ceil(60*pages/speed/days)
   return [result('Focus per day',minutes,'min'),result('Daily pages',Math.ceil(pages/days)),result('Rounds per day',Math.ceil(minutes/round))]
  }
 },
 lecture:{
  title:'Lecture speed',icon:'play',detail:'Plan watch time with note-taking',group:'Study',
  fields:{length:numeric('Video minutes',1,10000),speed:numeric('Playback speed',0.25,4,1.5),notes:numeric('Notes (min)',0,1440,10)},
  method:'Watch time equals video duration divided by playback speed. Total time includes your notes.',
  calculate({length,speed,notes}){
   return [result('Total time',Math.ceil(length/speed+notes),'min'),result('Watch time',rounded(length/speed,1),'min'),result('Playback time saved',rounded(length-length/speed,1),'min')]
  }
 },
 grade:{
  title:'Target grade',icon:'chart-no-axes-column',detail:'Score needed on the final exam',group:'Study',
  fields:{current:numeric('Current grade (%)',0,100),target:numeric('Target (%)',0,100),share:numeric('Final weight (%)',1,100)},
  method:'Subtract the contribution of completed work from the target, then divide by the weight of the final exam. Assumes no extra credit.',
  calculate({current,target,share}){
   const score=Math.max(0,Math.ceil((100*target-current*(100-share))*100/share-1e-8)/100)
   return [result('Required score',score,'%'),result('Status',score>100?'Above 100%':score?'Within reach':'Already secured'),result('Maximum grade',rounded(current*(1-share/100)+share,2),'%')]
  }
 },
 energy:{
  title:'BMR & maintenance',icon:'flame',detail:'Resting and daily calorie needs',group:'Nutrition',
  fields:{age:fieldAge(),sex:choice('Equation category',sexNames),weight:fieldWeight(),height:numeric('Height (cm)',100,250),activity:choice('Typical activity',activities)},
  method:'Mifflin–St Jeor estimates adult BMR from weight, height, age and the selected equation category. Maintenance multiplies BMR by the activity factor, which is an estimate.',
  calculate({age,sex,weight,height,activity}){
   if(sex===sexNames[0])throw Error('Choose an equation category.')
   const bmr=10*weight+6.25*height-5*age+(sex==='Male'?5:-161)
   return [result('Basal metabolic rate',rounded(bmr),'kcal/day'),result('Maintenance estimate',rounded(bmr*multipliers[activities.indexOf(activity)]),'kcal/day')]
  }
 },
 macros:{
  title:'Macro calculator',icon:'utensils',detail:'Convert calorie percentages to grams',group:'Nutrition',
  fields:{calories:numeric('Calories per day',1,15000),protein:numeric('Protein (%)',0,100,25),carbs:numeric('Carbs (%)',0,100,45),fat:numeric('Fat (%)',0,100,30)},
  method:'Protein and carbs count as 4 kcal per gram. Fat counts as 9 kcal per gram. Choose percentages that add to 100.',
  calculate({calories,protein,carbs,fat}){
   if(Math.abs(protein+carbs+fat-100)>.001)throw Error('Macro percentages must add to 100%.')
   return [result('Daily target',calories,'kcal'),result('Protein',rounded(calories*protein/400,1),'g'),result('Carbs',rounded(calories*carbs/400,1),'g'),result('Fat',rounded(calories*fat/900,1),'g')]
  }
 },
 bmi:{
  title:'BMI & waist ratio',icon:'scale',detail:'Two body measurement indicators',group:'Body measurements',
  fields:{weight:fieldWeight(),height:numeric('Height (cm)',100,250),waist:numeric('Waist (cm) · optional',35,260)},
  method:'BMI divides weight in kg by height in meters squared. Waist-to-height uses the same units for both measurements. These screening indicators cannot determine body fat or diagnose a condition.',
  calculate({weight,height,waist}){return [result('Body mass index',rounded(weight/(height/100)**2,1)),...(waist?[result('Waist-to-height',rounded(waist/height,2))]:[])]}
 },
 bodyfat:{
  title:'Body fat estimate',icon:'person-standing',detail:'Tape measurements and lean mass',group:'Body measurements',
  fields:{sex:choice('Equation category',sexNames),height:numeric('Height (cm)',100,250),weight:fieldWeight(),waist:numeric('Waist / abdomen (cm)',35,260),neck:numeric('Neck (cm)',20,90),hip:numeric('Hips (cm) · female equation only',35,260)},
  method:'U.S. Navy circumference equations. Keep the tape level and snug. Measure neck just below the larynx. For the male equation use abdomen at the navel. For the female equation use the natural waist and widest hip. Results can vary with technique.',
  calculate({sex,height,weight,waist,neck,hip}){
   if(sex===sexNames[0])throw Error('Choose an equation category.')
   if(sex==='Female'&&!hip)throw Error('Enter the hip measurement for the female equation.')
   const circumference=sex==='Male'?waist-neck:waist+hip-neck
   if(circumference<=0)throw Error('Check your circumference measurements.')
   const a=Math.log10(circumference/2.54), b=Math.log10(height/2.54)
   const bf=sex==='Male'?86.010*a-70.041*b+36.76:163.205*a-97.684*b-78.387
   if(bf<=0||bf>=100)throw Error('These measurements fall outside this equation’s usable range.')
   return [result('Estimated body fat',rounded(bf,1),'%'),result('Estimated lean mass',rounded(weight*(1-bf/100),1),'kg')]
  }
 },
 strength:{
  title:'One-rep max',icon:'dumbbell',detail:'Estimated max and training loads',group:'Training',
  fields:{load:numeric('Weight lifted',.5,2000),unit:choice('Load units',['kg','lb']),reps:numeric('Clean reps (1–10)',1,10,5)},
  method:'Epley uses load × (1 + reps ÷ 30). A single rep uses the recorded load. Use a recent set with good form and treat the result as a training estimate.',
  calculate({load,unit,reps}){
   if(!Number.isInteger(reps))throw Error('Enter whole reps.')
   const max=reps===1?load:load*(1+reps/30)
   return [result('Estimated 1RM',rounded(max,1),unit),...([60,70,80,90].map(p=>result(p+'% of 1RM',rounded(max*p/100,1),unit)))]
  }
 },
 pace:{
  title:'Pace & speed',icon:'timer',detail:'Running, walking or cycling splits',group:'Training',
  fields:{distance:numeric('Distance',.01,1000),unit:choice('Distance units',['km','mi']),minutes:numeric('Elapsed minutes',0,10000),seconds:numeric('Extra seconds',0,59,0)},
  method:'Pace divides elapsed time by distance. Speed divides distance by elapsed hours.',
  calculate({distance,unit,minutes,seconds}){
   if(!Number.isInteger(minutes)||!Number.isInteger(seconds))throw Error('Enter whole minutes and seconds.')
   const time=minutes*60+seconds
   if(!time)throw Error('Enter an elapsed time above zero.')
   return [result('Average pace',clockTime(time/distance),'min/'+unit),result('Average speed',rounded(distance*3600/time,2),unit+'/h')]
  }
 },
 heart:{
  title:'Heart-rate zones',icon:'heart-pulse',detail:'Estimated training ranges',group:'Training',
  fields:{age:fieldAge(),rest:numeric('Resting heart rate (bpm) · optional',30,120)},
  method:'Tanaka estimates max heart rate as 208 − 0.7 × age. Adding resting heart rate uses the Karvonen heart-rate reserve method. Age-based estimates vary. Use clinician guidance if you have a heart condition or take medication that affects heart rate.',
  calculate({age,rest}){
   const max=208-.7*age,base=rest||0
   if(base>=max)throw Error('Check your resting heart rate.')
   return [result('Estimated max',rounded(max),'bpm'),...[50,60,70,80,90].map((p,i)=>result('Zone '+(i+1),rounded(base+(max-base)*p/100)+'–'+rounded(base+(max-base)*(p+10)/100),'bpm'))]
  }
 }
}

let latestCalculation=null, toolAttachment=null
const optionalFields={bmi:['waist'],bodyfat:['hip'],heart:['rest']}
function tools(){
 const groups=['Nutrition','Body measurements','Training','Study']
 return `<div class="toolsintro"><div class="tag">Pace / Calculators</div><h2>Know your numbers</h2><p>Calculate targets, check measurements and plan training and study time.</p></div>
 <div class="grid">${btn(I('bookmark')+' Saved results','savedCalculations()','soft')}${coachButton('Ask the coach','tools')}</div>
 ${groups.map(group=>`<section class="card stack"><h2>${group}</h2><div>${Object.entries(calculators).filter(([,tool])=>tool.group===group).map(([id,tool])=>btn(
 `<span class="symbol">${I(tool.icon)}</span><span class="fill"><span>${tool.title}</span><br><small>${tool.detail}</small></span>${I('chevron-right')}`,`openCalculator('${id}')`,'item full left')).join('')}</div></section>`).join('')}`
}
function openCalculator(id,overrides={}){
 const tool=calculators[id]
 const match=db.calculations?.find(record=>record.id===id)
 const energy=db.calculations?.find(record=>record.id==='energy')
 const measurements=Object.entries(tool.fields).map(([k,field])=>{
  const existing=overrides[k]??match?.inputs[k]??(k==='weight'?get(day).weight||energy?.inputs.weight:energy?.inputs[k])
  const value=existing??(k==='calories'?db.goals.kcal:field.initial)
  return field.options?select('calc_'+k,field.label,field.options,value):input('calc_'+k,field.label,value)
 })
 sheet(tool.title,`<p class="small">${tool.detail}</p><form class="stack" onsubmit="event.preventDefault();runCalculator('${id}')"><div class="grid">${measurements.join('')}</div><button class="primary full">Calculate</button></form>
 <details><summary>How it’s calculated</summary><p class="small">${tool.method}</p></details>`)
}
function calculateValues(id,inputs){
 const tool=calculators[id],values={}
 for(const [k,field] of Object.entries(tool.fields)){
  const raw=inputs[k]
  if(field.options){
   if(!field.options.includes(raw))throw Error('Choose '+field.label.toLowerCase()+'.')
   values[k]=raw
  }else{
   if(raw===''||raw==null){
    if(optionalFields[id]?.includes(k))continue
    throw Error('Enter '+field.label.toLowerCase()+'.')
   }
   const value=Number(raw)
   if(!Number.isFinite(value)||value<field.min||value>field.max)throw Error(field.label+' must be between '+field.min+' and '+field.max+'.')
   values[k]=value
  }
 }
 return {id,date:day,inputs:values,outputs:tool.calculate(values)}
}
function runCalculator(id){
 try{
  const entries=Object.keys(calculators[id].fields).map(k=>[k,val('calc_'+k)])
  showCalculation(calculateValues(id,Object.fromEntries(entries)))
 }catch(error){alert(error.message)}
}
function showCalculation(record){
 latestCalculation=record
 const tool=calculators[record.id]
 const rows=record.outputs.map(({label,value,unit},i)=>`<div class="${i?'item between':'formularesult'}"><span>${esc(label)}</span><strong>${esc(value)} <small>${esc(unit)}</small></strong></div>`).join('')
 sheet(tool.title,`<div class="card">${rows}</div><p class="small">${tool.method}</p>
 ${record.id==='energy'?btn('Use maintenance in macro calculator',"openCalculator('macros',{calories:latestCalculation.outputs[1].value})",'soft'):''}
 ${record.id==='macros'?btn('Review as daily goals','reviewMacroGoals()','soft'):''}
 <div class="grid">${btn(I('bookmark')+' Save result','saveCalculation()','soft')}${btn(I('pencil')+' Edit inputs',"openCalculator(latestCalculation.id,latestCalculation.inputs)",'soft')}</div>
 ${btn(I('wand-sparkles')+' Discuss with coach','discussCalculation()','primary')}`)
}
function saveCalculation(){
 const history=db.calculations??=[]
 if(!history.some(record=>JSON.stringify(record)===JSON.stringify(latestCalculation))){
  history.unshift(latestCalculation)
  save()
 }
 toast('Result saved on this device')
}
function savedCalculations(){
 const history=db.calculations||[]
 sheet('Saved results',history.map((r,i)=>btn(`<span class="fill">${calculators[r.id].title}<br><small>${nice(r.date)} · ${r.outputs[0].value} ${r.outputs[0].unit}</small></span>${I('chevron-right')}`,`showSaved(${i})`,'item full left')).join('')||'<p>No saved calculations yet.</p>')
}
function showSaved(i){
 showCalculation(db.calculations[i])
 $('dialog .stack').insertAdjacentHTML('beforeend',btn('Delete saved result',`if(confirm("Delete this saved calculation?")){db.calculations.splice(${i},1);save();savedCalculations()}`,'warn'))
}
function reviewMacroGoals(){
 const {calories}=latestCalculation.inputs
 if(calories<1200||calories>6000)return alert('This calorie value is outside the range for applying a general wellness target from this tool.')
 const [_,p,c,f]=latestCalculation.outputs
 if([p,c,f].some(x=>x.value<=0))return alert('Use a positive amount for each macro before applying goals.')
 sheet('Review daily goals',`<p>${calories} kcal · ${p.value} g protein · ${c.value} g carbs · ${f.value} g fat</p><small>Updates your daily targets in Food and Today.</small>${btn('Apply goals','applyMacroGoals()','primary')}${link('Back to result','showCalculation(latestCalculation)')}`)
}
function applyMacroGoals(){
 const [k,p,c,f]=latestCalculation.outputs
 Object.assign(db.goals,{kcal:k.value,p:p.value,c:c.value,f:f.value})
 commit('Daily goals updated')
}
function discussCalculation(){
 if(pending)return toast('A request is in progress')
 coach('tools')
 toolAttachment=latestCalculation
 $('#request').value='Explain my '+calculators[latestCalculation.id].title+' result and suggest practical next steps.'
 $('#request').insertAdjacentHTML('afterend',`<small>Attached calculation · inputs and results will be sent to ${aiProvider()}.</small>${toggle('shareResult','Include this calculation',true)}`)
}
function calculationContext(){
 return toolAttachment&&$('#shareResult')?.checked?' Selected local calculator result: '+JSON.stringify(toolAttachment):''
}

