// Some WebViews resize only visualViewport. Avoid subtracting IME height twice.
;(()=>{
 const viewport=window.visualViewport,root=document.documentElement
 let frame=0,settled,base=innerHeight,width=innerWidth
 const typing=el=>el?.matches('textarea,input:not([type=checkbox],[type=radio],[type=range],[type=date],[type=time],[type=file],[type=button],[type=hidden])')&&!el.readOnly
 function reveal(){
  frame=0
  const field=document.activeElement,editing=!!typing(field)
  const zoom=viewport&&Math.abs(viewport.scale-1)>.01
  const h=viewport&&!zoom?Math.round(viewport.height):innerHeight
  const top=viewport&&!zoom?Math.round(viewport.offsetTop):0
  const bottom=Math.max(0,innerHeight-h-top)
  root.classList.toggle('typing',editing)
  if(width!==innerWidth){width=innerWidth;base=innerHeight}
  if(!editing||h>base)base=innerHeight
  root.classList.toggle("keyboard",editing&&(bottom>80||base-h>80))
  root.style.setProperty('--visibleH',h+'px')
  root.style.setProperty('--imeGap',bottom+'px')
  if(!editing||zoom)return
  const panel=field.closest('dialog')
  const bounds=panel?.getBoundingClientRect()
  const low=Math.min(top+h,bounds?.bottom??Infinity)-18
  const high=Math.max(top,bounds?.top??0)+16
  const box=field.getBoundingClientRect()
  const nested=field.closest('#guardApps')
  const nestedBounds=nested?.getBoundingClientRect()
  if(box.bottom>low||box.top<high||(nested&&(box.bottom>nestedBounds.bottom||box.top<nestedBounds.top))){
   field.scrollIntoView({block:'center',inline:'nearest',behavior:'instant'})
   const after=field.getBoundingClientRect()
   const dy=after.bottom>low?after.bottom-low:Math.min(0,after.top-high)
   if(Math.abs(dy)>1)(panel||window).scrollBy(0,dy)
  }
 }
 function schedule(){
  if(!frame)frame=requestAnimationFrame(reveal)
 }
 function settle(){
  schedule()
  clearTimeout(settled)
  settled=setTimeout(schedule,300)
 }
 for(const event of ['focusin','focusout','input'])document.addEventListener(event,settle)
 addEventListener('resize',settle)
 viewport?.addEventListener('resize',settle)
 viewport?.addEventListener('scroll',schedule)
 settle()
})()
