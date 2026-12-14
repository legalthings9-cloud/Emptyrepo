function fdcLink(id,label){
 return '<a href="'+fdcUrl(id)+'" onclick="if(window.Phone?.openNutritionSource){Phone.openNutritionSource('+JSON.stringify(Number(id))+');return false}">USDA · '+esc(label)+'</a>'
}

function isNutritionQuestion(message){
 return /\b(calories?|kcal|macros?|nutrition|protein|carbs?|carbohydrates?|fat|fibre|fiber)\b/i.test(message)&&
  !/\b(log|save|record|add|edit|remove|delete|plan|logged|did i|have i|my totals?)\b/i.test(message)
}

// Use the searchable catalog first. The reference rows are also available offline
// if a plain-milk lookup returns only related dishes or no match.
function plainMilkAnswer(message){
 const q=message.toLowerCase()
 if(!isNutritionQuestion(q)||!/\b(milk|doodh)\b/.test(q))return null
 if(/\b(almond|oat|soy|buffalo|condensed|powder|shake|buttermilk|coconut|goat|lactose|chocolate|flavoured|flavored|sweetened|evaporated|formula|breast|tea|coffee|toned|skimmed powder)\b/.test(q))return null
 if(/\b(with|plus|recipe|versus|mixed)\b/.test(q)&&!/\b(fat levels|milk fat)\b/.test(q))return null
 const specified=q.match(/\b(whole|full[- ]fat|3\.25\s*%|2\s*%|reduced[- ]fat|1\s*%|low[- ]fat|skim(?:med)?|nonfat|0\s*%)\b|\b(\d+(?:\.\d+)?)\s*%/)
 const variant=specified?.[0].trim()
 const byVariant=[[/whole|full|3\.25/,'PS001'],[/^2|reduced/,'PS002'],[/^1|low/,'PS003'],[/skim|nonfat|^0/,'PS004']]
 const matched=variant&&byVariant.find(([pattern])=>pattern.test(variant))
 if(variant&&!matched)return null
 const ids=matched?[matched[1]]:byVariant.map(([,id])=>id)
 const explicit=q.match(/\b(\d+(?:\.\d+)?)\s*(millilit(?:er|re)s?|ml|grams?|g|cups?)\b/)
 if(/\b(oz|ounces?|lit(?:er|re)s?|gallons?|pints?|tablespoons?|tbsp)\b/.test(q)||/\b\d+\/\d+\s*(cups?|ml|g)\b/.test(q))return null
 const amount=explicit?Number(explicit[1]):1
 if(!Number.isFinite(amount)||amount<=0||amount>5000)return null
 const unit=explicit?.[2]||'cup'
 const lines=ids.map(id=>{
  const ref=stapleFoods[id]
  const hit=catalogResults('foodSearch',ref.dish[1]).find(row=>row.foodId===id)
  const [,name,kcal,protein,carbs,fat,,cup]=ref.dish
  const values=hit?.per100g||{kcal,protein,carbs,fat}
  const grams= /^g/.test(unit)?amount:/^c/.test(unit)?amount*cup:amount*cup/240
  const rounded=n=>Math.round(n*grams/10)/10
  return name+' · ~'+rounded(values.kcal)+' kcal · '+rounded(values.protein)+' g protein · '+rounded(values.carbs)+' g carbs · '+rounded(values.fat)+' g fat'
 })
 const serving=amount+' '+unit+(explicit?'':' (about 240 mL)')
 const text='Typical values for '+serving+' of plain cow’s milk\n'+lines.join('\n')+
  '\nUSDA reference values. Cup and mL conversions are approximate. Check the package for your brand’s values.'
 return {text,nutritionSources:ids}
}

function coachNutritionReply(request,data){
 const lookedUp=request.results.some(r=>r.panel==='foodSearch'&&Array.isArray(r.value))
 if(!isNutritionQuestion(request.message||'')&&!lookedUp)return data
 const verified=new Set(request.results.flatMap(r=>r.panel==='foodSearch'&&Array.isArray(r.value)?
  r.value.map(row=>row.foodId).filter(id=>Object.hasOwn(stapleFoods,id)):[]))
 const ids=Array.isArray(data.nutritionSources)?data.nutritionSources.filter(id=>verified.has(id)):[]
 const catalogHit=request.results.some(r=>r.panel==='foodSearch'&&Array.isArray(r.value)&&
  r.value.some(row=>row.foodId===data.catalogFoodId))
 return {...data,nutritionSources:ids,typicalEstimate:isNutritionQuestion(request.message||'')&&
  (data.typicalEstimate===true||(!ids.length&&!catalogHit))}
}
