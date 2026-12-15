// Small vector vignettes drawn directly in the page to stay crisp on tablets.
const sceneArt=(()=>{
 const svg=(body,view='0 0 180 88')=>'<svg class="scene" aria-hidden="true" viewBox="'+view+'" fill="none" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>'
 const spark=(x,y,c,s=1)=>'<path transform="translate('+x+' '+y+') scale('+s+')" fill="'+c+'" d="M0-8Q1-1 7 0Q1 1 0 8Q-1 1-7 0Q-1-1 0-8"/>'
 const shadow='<ellipse fill="#162550" opacity=".09" cx="96" cy="79" rx="65" ry="5"/>'
 const train=svg(shadow+`
 <circle cx="114" cy="42" r="38" fill="#d4fb72"/>
 <path d="M12 46h34M30 33h25M34 58h24" stroke="#3555ee" stroke-width="4" stroke-linecap="round"/>
 <g transform="rotate(9 102 55)">
 <path d="M47 29Q51 17 60 25L72 31L89 13Q94 9 102 18L131 41Q149 48 159 50Q168 53 163 63Q155 75 136 75L47 74Q35 73 35 65L39 43Z" fill="#19223e"/>
 <path d="M45 30L56 28Q69 41 81 34L97 21L131 41Q139 46 152 48L159 55L144 63L104 57L43 57L39 47Z" fill="#3559ef"/>
 <path d="M41 39L54 38L72 55L40 56ZM120 50L135 43L156 50L160 56L143 61Z" fill="#203bab"/>
 <path d="M90 30L70 57H80L100 33ZM105 34L88 57H98L114 38Z" fill="#d4fb72"/>
 <path d="M91 23L102 19M99 28L110 25M108 33L118 32M117 39L126 37" stroke="white" stroke-width="3" stroke-linecap="round"/>
 <path d="M35 56Q77 48 102 56T162 53L163 62Q149 75 103 67Q74 64 58 69L35 68Z" fill="white" stroke="#19223e" stroke-width="2"/>
 <path d="M46 61L65 59" stroke="#c0cbf6" stroke-width="4" stroke-linecap="round"/></g>`+spark(148,18,'#2948ed')+spark(31,20,'#ff805d',.7))
 const food=svg(shadow+`
 <circle cx="96" cy="42" r="39" fill="#ffdc9e"/>
 <path d="M108 49L136 6M115 52L151 10" stroke="#743323" stroke-width="5" stroke-linecap="round"/>
 <ellipse cx="90" cy="47" rx="57" ry="16" fill="#16203b"/>
 <path d="M45 46Q35 31 44 28Q48 19 60 30Q68 17 76 36Q79 49 61 56Z" fill="#36a577"/>
 <path d="M47 31L62 48M60 42L63 34" stroke="#134555" stroke-width="2"/>
 <path d="M62 47C56 33 68 30 74 31C76 19 97 18 102 28Q120 22 125 40L116 53Z" fill="#fffaf0"/>
 <circle cx="95" cy="37" r="11" fill="#ffac22"/><circle cx="91" cy="33" r="3" fill="#ffe693"/>
 <circle cx="71" cy="44" r="10" fill="#ff6d4a"/><circle cx="115" cy="41" r="8" fill="#54aa73"/><circle cx="133" cy="44" r="9" fill="#ff8154"/>
 <path d="M32 44Q91 55 148 44Q144 67 110 77H70Q37 68 32 44" fill="#2445ed"/>
 <path d="M40 50Q82 64 141 50" stroke="#a2cfff" stroke-width="3"/>
 <path d="M50 54Q59 69 78 72" stroke="#719bff" stroke-width="4" stroke-linecap="round"/>
 <rect x="68" y="74" width="45" height="6" rx="3" fill="#172450"/>`+spark(35,14,'#ff6744')+spark(160,38,'#147957',.8))
 const focus=svg(shadow+`
 <circle cx="97" cy="42" r="38" fill="#ffda91"/>
 <path d="M38 77H160M131 75L153 37L128 15" stroke="#19254d" stroke-width="5" stroke-linecap="round"/>
 <circle cx="151" cy="37" r="6" fill="#ff7656" stroke="#19254d" stroke-width="3"/>
 <path d="M100 24L63 68H123L128 36Z" fill="#fff7be"/>
 <path d="M97 24Q108-4 128 12Q142 20 134 40Z" fill="#304bed"/>
 <path d="M97 24L134 40" stroke="#1c2861" stroke-width="4" stroke-linecap="round"/>
 <path d="M33 63H107V75H33Q24 69 33 63" fill="#2445ed"/>
 <path d="M106 67H36V71H106Z" fill="#f9f5e3"/>
 <path d="M45 51H111Q120 57 111 63H45Z" fill="#f16649"/>
 <path d="M45 55H108V59H45" fill="white"/>
 <path d="M48 50Q40 41 41 30H66Q66 46 60 50Z" fill="#2445ed"/>
 <path d="M64 34C78 30 76 47 63 44" stroke="#2445ed" stroke-width="4"/>
 <path d="M50 24Q45 21 50 15M58 24Q53 18 59 11" stroke="#6f80b8" stroke-width="2"/>`+spark(86,14,'#243cef')+spark(30,24,'#ff7250',.8))
 const hills=svg(`<circle cx="117" cy="33" r="27" fill="#ffc351"/>
 <path d="M1 72L59 32L78 43L109 23L174 78H1" fill="#9db0ff"/>
 <path d="M75 54L109 23L133 43L114 37L107 44L100 37Z" fill="white"/>
 <path d="M9 78L65 46L116 78Z" fill="#2143cc"/>
 <path d="M24 78Q103 77 132 49L150 39L180 78Z" fill="#55a681"/>
 <path d="M51 78Q104 53 117 60Q144 70 179 66V78Z" fill="#16325d"/>
 <path d="M73 78Q147 66 117 60Q101 57 123 54" stroke="#d4fb72" stroke-width="3"/>
 <path d="M42 21L50 24L57 19M71 15L76 17L81 13" stroke="#172859" stroke-width="2.5" stroke-linecap="round"/>`)
 return [hills,food,train,hills,hills,train,focus,hills]
})()
function pageHeading(){
 if(!page)return week()
 if(page===8)return ''
 if(page===2)return '<div class="pageHeading"><h1>Training</h1>'+btn('Today','choose(today())','soft toDay')+'</div>'
 return '<div class="pageHeading title'+page+'"><h1>'+['','Food diary','Training','Weekly plan','Your trends','Tools','Study focus','More'][page]+'</h1>'+sceneArt[page]+'</div>'
}
function arrangePage(){
 const stack=main.firstElementChild
 stack.classList.add('view'+page)
 if(page===0)stack.querySelector('header .brand').insertAdjacentHTML('afterend',sceneArt[0])
 if(![0,1,2,6,7].includes(page)||page===6&&deskTab)return
 const nodes=Array.from(stack.children)
 const split=page===0?stack.querySelector('.hero'):page===1?stack.querySelector('.mealCard'):page===2?stack.querySelector('.trainDay'):page===6?stack.querySelector('.study')?.nextElementSibling:nodes[4]
 if(!split)return
 const first=page===6?3:2
 const cut=nodes.indexOf(split)
 if(cut<=first)return
 const left=document.createElement('div'),right=document.createElement('div')
 left.className='pane paneA';right.className='pane paneB'
 left.append(...nodes.slice(first,cut))
 right.append(...nodes.slice(cut))
 stack.append(left,right)
 const tail=(from,at)=>{
  const pane=document.createElement('div')
  pane.className='pane'
  pane.append(...Array.from(from.children).slice(at))
  stack.append(pane)
  return pane
 }
 if(page===0){
  const list=Array.from(right.children)
  const start=list.findIndex(el=>el.nextElementSibling?.classList.contains('work'))
  if(start>0){
   const session=tail(right,start)
   const check=Array.from(session.children).findIndex((el,i)=>i>1&&el.querySelector('h2'))
   if(check>0)tail(session,check)
  }
 }
 if(page===2)left.append(right.querySelector('.trainingTools'))
}
