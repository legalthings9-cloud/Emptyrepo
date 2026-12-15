const widgetPresets=[
 {title:'Today',primary:'calories',secondary:'steps',theme:'blue'},
 {title:'Activity',primary:'steps',secondary:'water',theme:'dark'},
 {title:'Training',primary:'workout',secondary:'steps',theme:'lime'},
 {title:'Hydration',primary:'water',secondary:'none',theme:'blue'},
 {title:'Study Focus',primary:'focus',secondary:'focusTimer',theme:'dark'}
]
const widgetMetrics=['calories','steps','water','workout','focus','focusTimer']
const widgetLayouts=['stack','split','center']
const widgetThemes=['blue','lime','dark']
function validateWidget(config){
 if(!config||typeof config.title!=='string'||!config.title.trim()||config.title.length>24||
  !widgetMetrics.includes(config.primary)||![...widgetMetrics,'none'].includes(config.secondary)||
  !widgetThemes.includes(config.theme)||(config.layout!=null&&!widgetLayouts.includes(config.layout))||config.primary===config.secondary)throw Error('Invalid widget')
 return {title:config.title.trim(),primary:config.primary,secondary:config.secondary,theme:config.theme,...(config.layout?{layout:config.layout}:{})}
}
function widgetLine(metric){
 const d=today()
 switch(metric){
 case 'calories':return fmt(total('kcal',d))+' kcal logged'
 case 'steps':return fmt(stepsFor(d))+' steps'
 case 'water':return fmt(get(d).water)+' ml water'
 case 'workout':return plan(d).name
 case 'focus':return studyMinutes(d)+' / '+study().goal+' min studied'
 case 'focusTimer':{
  const run=study().run
  return run&&run.end>Date.now()?(run.rest?'Break':'Focus')+' until '+focusClock(run.end):'Open Focus'
 }
 default:return 'Open Pace'
 }
}
function widgetPreview(w){
 return `<div class="widgetpreview ${w.theme} widget-layout-${w.layout||'stack'}"><div class="tag">Pace / ${esc(w.title)}</div>
 <div class="widgetMetrics"><b>${esc(widgetLine(w.primary))}</b><small>${esc(widgetLine(w.secondary))}</small></div></div>`
}
function focusClock(end){
 return new Date(end).toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})
}
function focusWidget(){previewWidget(widgetPresets.find(w=>w.primary==='focus'))}
let pinChoice
function widgets(){
 sheet('Home screen widgets',`<small>Tap a preset to preview and add it to Android’s home screen.</small>
 <div class="grid">${widgetPresets.map((w,i)=>btn(widgetPreview(w),`previewWidget(widgetPresets[${i}])`,'widgetoption')).join('')}</div>
 ${coachButton('Design with coach','widget')}`)
}
function previewWidget(w){
 pinChoice=validateWidget(w)
 sheet('Add widget',widgetPreview(pinChoice)+btn('Add to home screen','pinWidget(pinChoice)','primary')+link('All presets','widgets()')+([pinChoice.primary,pinChoice.secondary].some(metric=>metric.startsWith('focus'))?coachButton('Design with Focus coach','focusWidget'):''))
}
function pinWidget(w){
 if(window.Phone?.pinWidget?.(JSON.stringify(w)))toast('Confirm on your home screen')
 else sheet('Home screen widget','<p>This launcher doesn’t support adding widgets from inside Pace. Long-press the home screen, open Widgets and select Pace Today.</p>'+link('All presets','widgets()'))
}
function eveningSettings(){
 const r=db.evening||{}
 sheet('Evening reminder',`${toggle('evening','Remind me when something is unfinished',!!r.enabled)}
 ${input('eveningTime','Local time',r.time||'23:00','time')}
 <p class="small">Pace checks for a scheduled workout still open or meals left to review on your fixed plan. Android can delay delivery.</p>
 ${btn('Save reminder','saveEvening()','primary')}
 ${window.Phone?.notificationsEnabled?.()===false?btn('Allow notifications','Phone.enableNotifications()','soft'):''}`)
}
function saveEvening(){
 db.evening={enabled:$('#evening').checked,time:val('eveningTime')||'23:00'}
 commit('Evening reminder saved')
 if(db.evening.enabled&&window.Phone?.notificationsEnabled?.()===false)Phone.enableNotifications()
}
function pendingMeals(d){
 const logged=new Set(get(d).food.map(x=>x.slot))
 return (fixed(d)||[]).filter((m,i)=>!logged.has(m.time+'-'+i+'-'+m.name)).length
}
function dashboardData(){
 const current=today()
 const session=study(),run=session.run
 const dates=[...new Set([current,...Object.keys(db.days).filter(d=>d>=current)])]
 return {
  focus:{goal:session.goal,minutes:session.minutes,rest:session.rest,
   run:run?{end:run.end,finish:run.finish||run.end,rest:run.rest,minutes:run.minutes}:null},
  reminder:!!db.evening?.enabled,time:db.evening?.time||'23:00',
  diets:Object.fromEntries(Object.entries(db.diets||{}).map(([d,list])=>[d,list?.length||0])),
  days:Object.fromEntries(dates.map(d=>{
   const data=get(d)
   const status=data.status==='done'?' · done':data.status==='skip'?' · skipped':''
   return [d,{studyMinutes:studyMinutes(d),steps:stepsFor(d),water:data.water,kcal:total('kcal',d),
    workout:plan(d).name+status,openWorkout:!!data.plan?.min&&!data.status,openMeals:pendingMeals(d)}]
  }))
 }
}
function publishDashboard(){
 if(window.Phone?.dashboard)Phone.dashboard(JSON.stringify(dashboardData()))
}

