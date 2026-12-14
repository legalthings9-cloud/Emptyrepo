function replayPick(){
 if(day>today())return toast('Choose today or a past date')
 const prev=pastEntries('sets')
 sheet('Repeat workout',prev.length?'<small>Choose a past day. Adjust each set and check it off as you go. Nothing counts until you save.</small>'+prev.map(d=>{
  const rows=setsOn(d),names=[...new Set(rows.map(x=>x.name))]
  return btn('<span class="fill">'+nice(d,{day:'numeric',month:'short',year:'numeric'})+' · '+rows.length+' sets<br><small>'+names.map(esc).join(' · ')+'</small></span>'+I('chevron-right'),"startReplay('"+d+"')",'item left full')
 }).join(''):'<p>Once you log sets on an earlier date, you can repeat that workout here.</p>'+btn('Add exercise','liftEditor()','primary'))
}
function startReplay(d){
 if(D().replay||d>=day||day>today())return
 D().replay={source:d,rest:db.restSeconds??60,rows:setsOn(d).map(({name,kg,reps})=>({name,kg,reps}))}
 save();render();replaySheet()
}
function replaySheet(){
 const r=D().replay
 if(!r)return
 const rows=r.rows,done=rows.filter(x=>x.done).length
 sheet('Repeat workout','<div class="replayBanner liveRest"><div class="between"><b>'+nice(day)+'</b><span>'+done+' / '+rows.length+' sets</span></div>'+bar(done,rows.length,'var(--lime)')+'<div id="replayClock"></div></div>'+
 '<small>Based on '+nice(r.source)+'. Changes stay in this draft when you close it. Check off finished sets.</small>'+
 (day===today()?select('replayRest','Rest timer (seconds)',['0','30','60','90','120','180'],String(r.rest)):'')+
 '<div class="liftGrid"><small>Set</small><small>kg</small><small>Reps</small><small>Done</small></div>'+
 rows.map((x,i)=>{
  const start=i===0||rows[i-1].name!==x.name
  return (start?'<b class="replayName">'+esc(x.name)+'</b>':'')+'<div class="liftGrid replaySet '+(x.done?'done':'')+'"><b>'+(i+1)+'</b>'+
  ['kg','reps'].map(k=>'<input aria-label="'+k+' set '+(i+1)+'" type="number" min="0" step="any" inputmode="'+(k==='kg'?'decimal':'numeric')+'" value="'+esc(x[k])+'" '+(x.done?'disabled':'')+' oninput="D().replay.rows['+i+'].'+k+'=this.value;save()">').join('')+
  '<button class="setCheck" aria-label="Complete set '+(i+1)+'" aria-pressed="'+!!x.done+'" onclick="toggleReplay('+i+')">'+I('check')+'</button></div>'
 }).join('')+btn('Save completed sets','finishReplay()','primary')+btn('Discard draft','discardReplay()','warn'))
 if($('#replayRest'))$('#replayRest').onchange=()=>{r.rest=num('replayRest');save()}
 replayTick()
}
function replayTick(){
 const out=$('#replayClock')
 if(!out)return
 const left=get(day).replay?.until-Date.now()
 out.textContent=left>0?'Rest · '+clockText(left):''
}
function toggleReplay(i){
 const r=D().replay,x=r.rows[i]
 if(!x.done&&(''+x.kg===''||!(+x.kg>=0&&+x.kg<=1500)||!Number.isInteger(+x.reps)||+x.reps<1||+x.reps>1000))return alert('Enter 0–1500 kg and 1–1000 whole reps.')
 x.done=!x.done
 r.until=x.done&&day===today()?Date.now()+1000*r.rest:0
 const pos=dlg.scrollTop
 save();replaySheet();dlg.scrollTop=pos;paceMotion.checked(i,x.done)
}
function discardReplay(){
 if(!confirm('Discard this workout draft? Your saved workouts will stay.'))return
 delete D().replay;commit('Draft removed')
}
function finishReplay(){
 const rows=D().replay.rows,done=rows.filter(x=>x.done).map(x=>({name:x.name,kg:+x.kg,reps:+x.reps}))
 if(day>today()||!done.length)return alert('Check off a completed set for today or an earlier day.')
 if(done.length<rows.length&&!confirm('Save '+done.length+(done.length===1?' completed set':' completed sets')+' and discard the unchecked rows?'))return
 const best=liftRecords(),newBest=[...new Set(done.filter(x=>best.has(x.name)&&x.kg>best.get(x.name).kg).map(x=>x.name))]
 D().sets??=[]
 D().sets.push(...done)
 delete D().replay
 commit()
 sheet('Workout logged','<div class="replayBanner"><h2>'+done.length+(done.length===1?' set · ':' sets · ')+Number(done.reduce((n,x)=>n+x.kg*x.reps,0).toFixed(2))+' kg lifted</h2><p>'+nice(day)+'</p></div>'+
 (newBest.length?'<b>New weight best</b><p>'+newBest.map(esc).join(', ')+'</p>':'')+
 btn('View progress','progressSheet('+JSON.stringify(done[0].name)+')','primary')+btn('Done','closeSheet()','soft'))
}
function progressSheet(name,metric=0,span=12){
 const dates=Object.keys(db.days).filter(d=>d<=day&&setsOn(d).length).sort().reverse()
 const exercises=[...new Set(dates.flatMap(d=>setsOn(d).map(x=>x.name)))]
 if(!exercises.length)return sheet('Lift progress','<p>Log your first set to see your progress through '+nice(day)+'.</p>'+btn('Open Train','go(2)','primary'))
 if(!exercises.includes(name))name=exercises[0]
 const history=dates.map(d=>({d,sets:setsOn(d).filter(x=>x.name===name)})).filter(x=>x.sets.length)
 const modes=['Top weight','Total volume','Total reps'],unit=metric===2?'reps':'kg'
 const series=history.slice(0,span).reverse().map(({sets,d})=>({d,n: +[Math.max(...sets.map(x=>x.kg)),sets.reduce((a,x)=>a+x.reps*x.kg,0),sets.reduce((a,x)=>a+x.reps,0)][metric].toFixed(2)}))
 const max=Math.max(...series.map(x=>x.n)),last=series.at(-1),first=series[0],diff=+(last.n-first.n).toFixed(2)
 const points=series.map((x,i)=>[series.length===1?150:10+280*i/(series.length-1),100-87*x.n/(max||1)])
 const chart='<svg viewBox="0 0 300 112" role="img" aria-label="'+modes[metric]+' over '+series.length+' sessions"><path d="M10 13H290 M10 56H290 M10 100H290" stroke="#ffffff30" stroke-dasharray="4 4"/><polyline stroke="#d4fb72" stroke-width="3" stroke-linejoin="round" fill="none" points="'+points.map(p=>p.join(',')).join(' ')+'"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i===points.length-1?5:3)+'" fill="#d4fb72"/>').join('')+'</svg>'
 sheet('Lift progress',select('progressName','Exercise',exercises,name)+'<div class="grid">'+select('progressMode','Metric',modes,modes[metric])+select('progressSpan','Latest sessions',['6','12','24'],String(span))+'</div>'+
 '<div class="replayBanner"><div class="between"><h2>'+last.n+' '+unit+'</h2><b>'+(series.length===1?'First session':(diff>0?'+':'')+diff+' '+unit+' since '+nice(first.d,{month:'short',day:'numeric'}))+'</b></div>'+chart+'<div class="between"><span>'+series.length+(series.length===1?' session':' sessions')+'</span><span>Best · '+max+' '+unit+'</span></div></div>'+
 '<small>One point per training day through '+nice(day)+'. Volume is weight × reps, summed across sets.</small>'+
 history.slice(0,span).map(({d,sets})=>btn('<span class="fill">'+nice(d,{month:'short',day:'numeric',year:'numeric'})+'<br><small>'+sets.map(liftText).join(' • ')+'</small></span><b>'+series.find(x=>x.d===d).n+' '+unit+'</b>'+I('chevron-right'),"page=2;choose('"+d+"')",'full item left')).join(''))
 for(const id of ['progressName','progressMode','progressSpan'])$('#'+id).onchange=()=>progressSheet(val('progressName'),$('#progressMode').selectedIndex,num('progressSpan'))
}
