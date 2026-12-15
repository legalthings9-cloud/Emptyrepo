function fdcLink(id,label){
 return '<a href="'+fdcUrl(id)+'" onclick="if(window.Phone?.openNutritionSource){Phone.openNutritionSource('+JSON.stringify(Number(id))+');return false}">USDA · '+esc(label)+'</a>'
}

function isNutritionQuestion(message){
 return /\b(calories?|kcal|macros?|nutrition|protein|carbs?|carbohydrates?|fat|fibre|fiber)\b/i.test(message)&&
  !/\b(log|save|record|add|edit|remove|delete|plan|logged|did i|have i|my totals?)\b/i.test(message)
}

function coachNutritionReply(request,data){
 const lookedUp=request.results.some(r=>r.panel==='foodSearch'&&Array.isArray(r.value))
 if(!isNutritionQuestion(request.message||'')&&!lookedUp)return data
 const verified=new Set(request.results.flatMap(r=>r.panel==='foodSearch'&&Array.isArray(r.value)?
  r.value.map(row=>row.foodId).filter(id=>Object.hasOwn(stapleFoods,id)):[]))
 const ids=Array.isArray(data.nutritionSources)?data.nutritionSources.filter(id=>verified.has(id)):[]
 const catalogHit=request.results.some(r=>r.panel==='foodSearch'&&Array.isArray(r.value)&&
  r.value.some(row=>row.foodId===data.catalogFoodId))
 const personalRecord=request.results.some(r=>r.panel==='food')
 const unverifiedAmount=lookedUp&&!ids.length&&!catalogHit&&!personalRecord&&
  /\d\s*(?:kcal|calories?|g\s+(?:protein|carbs?|fat))\b/i.test(data.text||'')
 return {...data,nutritionSources:ids,typicalEstimate:data.typicalEstimate===true||unverifiedAmount}
}
