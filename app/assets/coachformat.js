const coachTones = ['accent','positive','notice']
const coachReplySchema = {type:'ARRAY',items:{type:'OBJECT',properties:{
 kind:{type:'STRING',enum:['heading','paragraph','bullet']},
 spans:{type:'ARRAY',items:{type:'OBJECT',properties:{
  text:{type:'STRING'},bold:{type:'BOOLEAN'},underline:{type:'BOOLEAN'},
  tone:{type:'STRING',enum:coachTones}
 },required:['text']}}
},required:['kind','spans']}}

function validatedCoachFormat(format,fullText){
 if(!Array.isArray(format)||!format.length||format.length>24)return null
 let length=0
 for(const block of format){
  if(!['heading','paragraph','bullet'].includes(block?.kind)||!Array.isArray(block.spans)||
     !block.spans.length||block.spans.length>24)return null
  for(const span of block.spans){
   if(typeof span?.text!=='string'||(span.bold!=null&&typeof span.bold!=='boolean')||
      (span.underline!=null&&typeof span.underline!=='boolean')||
      (span.tone!=null&&!coachTones.includes(span.tone)))return null
   length+=span.text.length
  }
 }
 if(!length||length>8000)return null
 if(fullText!==undefined){
  const plain=format.map(block=>block.spans.map(span=>span.text).join('')).join(' ')
  const normalize=text=>text.trim().replace(/(?:^|\n)\s*(?:#{1,3}|[-*•])\s+/g,' ').replace(/\s+/g,' ').trim()
  if(normalize(plain)!==normalize(fullText))return null
 }
 return format
}

function renderCoachText(text,format){
 const body=validatedCoachFormat(format)
 if(!body)return '<p class="coachPlain">'+esc(text)+'</p>'
 let html='',inList=false
 for(const {kind,spans} of body){
  if(kind==='bullet'&&!inList){html+='<ul>';inList=true}
  if(kind!=='bullet'&&inList){html+='</ul>';inList=false}
  const tag={heading:'h3',paragraph:'p',bullet:'li'}[kind]
  const content=spans.map(({text,bold,underline,tone})=>{
   let fragment=esc(text)
   if(bold)fragment='<strong>'+fragment+'</strong>'
   if(underline)fragment='<u>'+fragment+'</u>'
   if(tone)fragment='<span class="coachTone-'+tone+'">'+fragment+'</span>'
   return fragment
  }).join('')
  html+='<'+tag+'>'+content+'</'+tag+'>'
 }
 return '<div class="coachFormatted">'+html+(inList?'</ul>':'')+'</div>'
}

function nutritionLinks(ids){
 if(!Array.isArray(ids))return ''
 const sources=[...new Set(ids.filter(id=>Object.hasOwn(stapleFoods,id)))]
 return sources.length?'<div class="coachNutritionSources"><small>Nutrition sources</small><ul>'+
  sources.map(id=>'<li>'+fdcLink(stapleFoods[id].fdc,stapleFoods[id].dish[1])+'</li>').join('')+'</ul></div>':''
}
