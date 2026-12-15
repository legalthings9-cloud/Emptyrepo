// Keep navigation and journal writes synchronous. Animations are presentation only.
const paceMotion=(()=>{
 const preference=matchMedia('(prefers-reduced-motion: reduce)')
 const root=document.documentElement
 let previous=null,enabled=false,opening,closing,detail
 const ease='cubic-bezier(.18,.78,.22,1)'
 function refresh(){
  enabled=!preference.matches&&window.Phone?.motionEnabled?.()!==false&&!!Element.prototype.animate
  root.classList.toggle('motion',enabled)
  if(!enabled)document.getAnimations?.().forEach(a=>a.cancel())
 }
 refresh()
 preference.addEventListener?.('change',refresh)
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()})
 function play(el,frames,duration=250,delay=0){
  if(!el||!enabled||document.hidden)return
  return el.animate(frames,{duration,delay,easing:ease,fill:'backwards'})
 }
 function rise(el,delay=0,offset=10){
  return play(el,[{opacity:.35,transform:'translateY('+offset+'px)'},{opacity:1,transform:'none'}],245,delay)
 }
 function pop(el){
  play(el,[{transform:'scale(.86)'},{transform:'scale(1.06)',offset:.55},{transform:'scale(1)'}],290)
 }
 function renderPage(){
  const stack=main.firstElementChild
  const index=navigationTabs.indexOf(page)
  const current={page,day,tab:deskTab,idx:index<0?navigationTabs.indexOf(7):index,ratios:[],bars:[],cal:0}
  const old=previous
  previous=current
  nav.style.setProperty('--place',current.idx)
  if(!enabled)return
  const fresh=old?.page!==page,changed=old?.day!==day,desk=page===6&&old?.tab!==deskTab
  if(fresh||desk){
   const start=desk&&!fresh?3:1
   Array.from(stack.children).slice(start).flatMap(el=>el.classList.contains('pane')?[...el.children]:[el]).slice(0,6).forEach((el,i)=>rise(el,22*i))
   if(fresh)pop(nav.querySelector('.on svg'))
   if(desk)pop(main.querySelector('.deskTabs .picked'))
  }else if(changed){
   const direction=day>old.day?1:-1
   if(page===2){
    if(day.slice(0,7)!==old.day.slice(0,7))rise(main.querySelector('.calDays'),0,direction*10)
    pop(main.querySelector('.calDay[aria-pressed=true]'))
    rise(main.querySelector('.dayLog'),0,direction*9)
   }else{
    pop(main.querySelector('.week .selected'))
    rise(stack.children[2])
   }
  }
  main.querySelectorAll('.ringButton g').forEach((g,i)=>{
   const arc=g.querySelector('[stroke-dasharray]'),to=parseFloat(arc?.getAttribute('stroke-dasharray'))||0
   const from=old?.ratios[i]||0
   current.ratios.push(to)
   if(to!==from)play(arc,[{strokeDasharray:from+' 100'},{strokeDasharray:to+' 100'}],fresh?650:400,fresh?60+i*45:0)
  })
  const arc=main.querySelector('.hero .arc circle[stroke="#d4fb72"]')
  if(arc){
   const to=current.cal=parseFloat(arc.getAttribute('stroke-dasharray')),from=old?.cal||0
   if(from!==to){
    play(arc,[{strokeDasharray:from+' 328'},{strokeDasharray:to+' 328'}],540)
    const dot=main.querySelector('.hero .arc circle[r="5"]')
    if(dot){
     dot.style.transformOrigin='60px 60px'
     dot.style.transform='rotate('+to*360/326.73+'deg)'
     play(dot,[{transform:'rotate('+from*360/326.73+'deg)'},{transform:dot.style.transform}],540)
    }
   }
  }
  main.querySelectorAll('.hero .bar i').forEach((bar,i)=>{
   const to=parseFloat(bar.style.width),from=old?.bars[i]||0
   current.bars.push(to)
   if(to&&from!==to)play(bar,[{transform:'scaleX('+from/to+')'},{transform:'none'}],450)
  })
 }
 function cancelDismiss(){
  if(!closing)return
  const anim=closing
  closing=null
  anim.cancel()
  dlg.classList.remove('leaving')
 }
 function captureCard(source){
  if(!enabled||!source?.isConnected)return null
  return source.getBoundingClientRect()
 }
 function morphFrames(source,target){
  const box=target.getBoundingClientRect()
  if(!source?.width||!source.height||!box.width||!box.height)return null
  return [{transformOrigin:'0 0',transform:'translate('+(source.left-box.left)+'px,'+
   (source.top-box.top)+'px) scale('+source.width/box.width+','+source.height/box.height+')'},{transformOrigin:'0 0',transform:'none'}]
 }
 function expandCard(source,target,back){
  opening?.cancel()
  const frames=source&&target&&morphFrames(source,target)
  detail={frames,target,back,width:innerWidth,height:innerHeight,animation:frames&&play(target,frames,210)}
 }
 function collapseCard(){
  if(!detail)return false
  const state=detail
  if(state.closing){
   state.animation?.cancel()
   detail=null
   state.back()
   return true
  }
  let animation=state.animation
  const canReverse=enabled&&state.frames&&state.width===innerWidth&&state.height===innerHeight
  if(canReverse&&animation?.playState==='running'&&animation.currentTime>0){
   animation.reverse()
  }else{
   const completed=animation?.playState==='finished'
   animation?.cancel()
   animation=canReverse&&completed&&play(state.target,[...state.frames].reverse(),170)
  }
  if(!animation){
   detail=null
   state.back()
   return true
  }
  state.closing=true
  state.animation=animation
  animation.onfinish=animation.oncancel=()=>{
   if(detail!==state)return
   detail=null
   state.back()
  }
  return true
 }
 function cancelCard(){
  const state=detail
  detail=null
  state?.animation?.cancel()
 }
 function dismiss(){
  if(collapseCard())return
  if(closing)return
  if(!enabled||document.hidden||!dlg.open||pending)return closeSheet()
  const reverse=opening?.effect?.target===dlg&&opening.playState==='running'&&opening.currentTime>0
  dlg.classList.add('leaving')
  if(reverse)opening.reverse()
  else opening?.cancel()
  const anim=closing=reverse?opening:play(dlg,[{transform:'none',opacity:1},{transform:'translateY(30px)',opacity:0}],145)
  opening=null
  anim.oncancel=anim.onfinish=()=>{
   if(closing!==anim)return
   closing=null
   dlg.classList.remove('leaving')
   closeSheet()
  }
 }
 function panel(wasOpen,same,morph=false){
  cancelDismiss()
  opening?.cancel()
  if(!enabled||morph)return
  if(!wasOpen){
   opening=play(dlg,[{opacity:.45,transform:'translateY(42px)'},{opacity:1,transform:'none'}],245)
  }else if(!same)opening=rise(dlg.firstElementChild,0,8)
  const graph=dlg.querySelector('.replayBanner polyline')
  if(graph){
   graph.setAttribute('pathLength','100')
   play(graph,[{strokeDasharray:'0 100'},{strokeDasharray:'100 100'}],550)
   dlg.querySelectorAll('.replayBanner circle').forEach((el,i,all)=>play(el,[{opacity:0},{opacity:1}],140,420*i/all.length))
  }
 }
 function checked(i,done){
  const el=dlg.querySelectorAll('.replaySet')[i]
  pop(el?.querySelector('.setCheck'))
  if(done)play(el?.querySelector('.setCheck svg'),[{strokeDasharray:'0 30'},{strokeDasharray:'30 30'}],330)
  const bar=dlg.querySelector('.liveRest .bar i')
  if(bar){
   const n=get(day).replay.rows.length,to=parseFloat(bar.style.width)
   const from=to+(done?-100:100)/n
   play(bar,[{width:Math.max(0,from)+'%'},{width:to+'%'}],300)
  }
 }
 return {captureCard,expandCard,collapseCard,cancelCard,dismiss,cancelDismiss,renderPage,panel,checked,pop,rise,refresh}
})()
