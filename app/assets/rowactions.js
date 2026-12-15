function actionRow(content,label,actions){
 return '<div class="actionRow"><div class="actionFront">'+content+
  '<button class="rowMore" type="button" aria-label="Actions for '+esc(label)+'" aria-expanded="false">⋯</button></div>'+
  '<div class="actionTray" inert>'+actions.map(([name,fn,danger])=>btn(name,fn,danger?'rowDanger':'')).join('')+
  '</div></div>'
}
let revealedRow=null
function revealRow(row,open){
 if(revealedRow&&revealedRow!==row)revealRow(revealedRow,false)
 row.classList.toggle('actionsOpen',open)
 row.querySelector('.actionTray').inert=!open
 row.querySelector('.rowMore').setAttribute('aria-expanded',String(open))
 revealedRow=open?row:null
}
let rowDrag=null
let suppressRowClick=null
document.addEventListener('pointerdown',event=>{
 if(!event.isPrimary||event.button!==0)return
 suppressRowClick=null
 const row=event.target.closest('.actionFront')?.parentElement
 if(revealedRow&&revealedRow!==event.target.closest('.actionRow'))revealRow(revealedRow,false)
 if(!row||event.target.closest('.rowMore'))return
 const width=row.querySelector('.actionTray').offsetWidth
 rowDrag={row,width,id:event.pointerId,x:event.clientX,y:event.clientY,horizontal:false,
  start:row.classList.contains('actionsOpen')?-width:0}
})
document.addEventListener('pointermove',event=>{
 if(rowDrag?.id!==event.pointerId)return
 const dx=event.clientX-rowDrag.x,dy=event.clientY-rowDrag.y
 if(!rowDrag.horizontal&&Math.abs(dy)>12&&Math.abs(dy)>Math.abs(dx)){rowDrag=null;return}
 if(Math.abs(dx)>16&&Math.abs(dx)>Math.abs(dy))rowDrag.horizontal=true
 if(rowDrag.horizontal){
  const drag=rowDrag
  drag.shift=Math.min(0,Math.max(-drag.width,drag.start+dx))
  if(!drag.frame)drag.frame=requestAnimationFrame(()=>{
   drag.frame=0
   if(rowDrag!==drag)return
   drag.row.classList.add('actionsDragging')
   drag.row.style.setProperty('--row-shift',drag.shift+'px')
  })
 }
})
document.addEventListener('pointerup',event=>{
 if(rowDrag?.id!==event.pointerId)return
 const {row,x,horizontal}=rowDrag
 rowDrag=null
 row.classList.remove('actionsDragging')
 row.style.removeProperty('--row-shift')
 if(!horizontal)return
 suppressRowClick=row
 const dx=event.clientX-x
 if(dx<-35)revealRow(row,true)
 if(dx>35)revealRow(row,false)
})
document.addEventListener('pointercancel',event=>{
 if(rowDrag?.id!==event.pointerId)return
 rowDrag.row.classList.remove('actionsDragging')
 rowDrag.row.style.removeProperty('--row-shift')
 rowDrag=null
})
document.addEventListener('click',event=>{
 const row=event.target.closest('.actionRow')
 if(row&&row===suppressRowClick&&event.target.closest('.actionFront')&&event.detail>0){
  suppressRowClick=null
  event.preventDefault()
  event.stopPropagation()
  return
 }
 const more=event.target.closest('.rowMore')
 if(more){
  const open=!row.classList.contains('actionsOpen')
  revealRow(row,open)
  if(open&&event.detail===0)row.querySelector('.actionTray button')?.focus()
 }
 if(row&&event.target.closest('.actionTray'))revealRow(row,false)
},true)
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&revealedRow?.isConnected){
  const row=revealedRow
  revealRow(row,false)
  row.querySelector('.rowMore').focus()
  event.preventDefault()
  event.stopPropagation()
 }
},true)
